// ============ TYPES ============

export type LeadStatus = "Ny" | "Kontaktet" | "Svarte ikke telefon" | "Ikke fått tak i ennå" | "Kvalifisert" | "Ikke aktuelt" | "Konvertert til salg" | "Konvertert til partner";
export type LeadKilde = "Nettside" | "LinkedIn" | "Partner" | "Referanse" | "Kald outbound" | "E-post" | "Telefon" | "Annet";

export type SalgsmulighetStatus = "Møte booket" | "Behov avklart" | "Løsning presentert" | "Demo gjennomført" | "Demo-prosjekt" | "Tilbud sendt" | "Kontrakt sendt" | "Vunnet" | "Tapt";
export type Tapsaarsak = "Pris" | "Ikke riktig timing" | "Valgte annen leverandør" | "Ikke behov" | "Teknisk / integrasjon" | "Annet";

export type ProsjektStatus = "Ny" | "Skjema mottatt" | "I produksjon" | "Test med kunde" | "Klar for live" | "Live" | "Blokkert";
export type Integrasjon = "Ingen" | "GastroPlanner" | "HubSpot" | "Lime" | "Salesforce" | "API" | "Annet";

export type Kundestatus = "Ikke kunde" | "Pilot" | "Live" | "Pause" | "Kansellert";
export type OnboardingStatus = "Ikke startet" | "Pågår" | "Venter på kunde" | "Klar for live" | "Ferdig";
export type Kundetilstand = "Bra" | "Usikker" | "Risiko";
export type Kanselleringsaarsak = "Pris" | "Lav bruk" | "Teknisk utfordring" | "Manglende verdi" | "Byttet leverandør" | "Midlertidig stopp" | "Annet";

export type OppgaveStatus = "Åpen" | "Pågår" | "Ferdig";
export type Prioritet = "Lav" | "Medium" | "Høy";

// Partner types
export type Partnertype = "Provisjonspartner" | "Integrasjonspartner" | "Salgspartner" | "Strategisk partner";
export type Partnerstatus = "Aktiv" | "Under onboarding" | "Inaktiv";
export type PartnerPipelineStatus = "Ny partnermulighet" | "Introduksjon" | "Demo / gjennomgang" | "Forhandling" | "Aktiv partner";
export type Provisjonstype = "Engangsprovisjon" | "Løpende provisjon" | "Hybrid";
export type Kilde = "Direkte salg" | "Partner" | "Inbound" | "Outbound";

// ============ INTERFACES ============

export type KonvertertTil = "" | "salg" | "partner";

export interface Lead {
  id: string;
  firmanavn: string;
  kontaktperson: string;
  e_post: string;
  telefon: string;
  kilde: LeadKilde;
  status: LeadStatus;
  ansvarlig: string;
  neste_steg: string;
  notater: string;
  opprettet_dato: string;
  sist_aktivitet: string;
  /** Dato for neste planlagte oppfølging (settes automatisk ved logging, kan overstyres). */
  neste_oppfolging?: string;
  konvertert_dato: string;
  konvertert_til: KonvertertTil;
  rolle_i_firma: string;
  use_case: string;
  videresendt_til_partner_id: string;
  videresendt_dato: string;
  /** Kort notat som vises direkte på kortet i listen. */
  pinned_notat?: string;
  pinned_notat_av?: string;
  pinned_notat_dato?: string;
  /** «Senere»: parkert til denne datoen (yyyy-mm-dd). */
  senere_til?: string;
  /** Produkter AI-en ser at leadet er ute etter, lest ut av notatene. */
  produkt_interesse?: string[];
  produkt_oppsummering?: string;
  /** Brønnøysund-matching (skrives av brreg-match, aldri av storen). */
  orgnr?: string;
  brreg?: BrregFelt | null;
}

/** Brønnøysund-felt som lagres på leads og selskaper. */
export interface BrregFelt {
  status: "sikker" | "usikker" | "ingen" | "manuell" | null;
  kandidater: unknown[] | null;
  data: Record<string, any> | null;
  hentet: string | null;
}

export type KontraktStatus = "Ikke sendt" | "Sendt" | "Åpnet" | "Signert" | "Utløpt";

export interface Salgsmulighet {
  id: string;
  navn: string;
  selskap_id: string;
  kontakt_id: string;
  ansvarlig: string;
  status: SalgsmulighetStatus;
  forventet_mrr: number;
  sla: number;
  oppstartskostnad: number;
  kontraktslengde_mnd: number;
  sannsynlighet: number;
  forventet_lukkedato: string;
  vunnet_dato: string;
  tapt_dato: string;
  tapsaarsak: Tapsaarsak | "";
  neste_steg: string;
  notater: string;
  opprettet_dato: string;
  sist_aktivitet: string;
  kilde: Kilde;
  partner_id: string;
  partner_provisjon: number;
  partner_kostnad: number;
  netto_inntekt: number;
  rolle_i_firma: string;
  use_case: string;
  kontaktperson: string;
  e_post: string;
  telefon: string;
  kontrakt_status: KontraktStatus;
  kontrakt_signert_dato: string;
  dealbuilder_dokument_id: string;
  valgt_pakke: string;
  /** Flere valgte moduler/pakker. valgt_pakke er oppsummering (navn sammenkjørt med " + "). */
  valgte_pakker: PakkeLinje[];
  /** Kontraktens startdato (fra opplastet kontrakt eller manuelt). */
  kontrakt_startdato?: string;
  /** Leadet salgsmuligheten ble konvertert fra. Settes kun ved faktisk konvertering. */
  kilde_lead_id?: string;
  videresendt_til_partner_id?: string;
  videresendt_dato?: string;
  /** Kort notat som vises direkte på kortet i kanban. */
  pinned_notat?: string;
  pinned_notat_av?: string;
  pinned_notat_dato?: string;
}

// Package definitions
export type PakkeKategori = "Samlet" | "Telefon" | "Chat" | "AI-e-post" | "Møter" | "Annet" | "Tidligere pakker";

export interface PakkeDef {
  navn: string;
  mrr: number | null; // null = custom
  /** Kort beskrivelse av inkludert kapasitet per måned. */
  minutter: string;
  kategori: PakkeKategori;
  /** Sats for ekstra bruk, eks. mva. */
  merbruk?: string;
  /** Gamle pakker som beholdes for historiske avtaler. */
  utgatt?: boolean;
}

/** Én valgt pakkelinje på en salgsmulighet — kunden kan velge flere moduler. */
export interface PakkeLinje {
  pakke: string;
  pris: number;
  minutter: string;
}

/** Årsbetaling gir 10 % rabatt på abonnementet (priser eks. mva). */
export const AARSRABATT = 0.1;

/** Møter Ubegrenset prises per bruker per måned, eks. mva. */
export const MOETER_UBEGRENSET_PRIS_PER_BRUKER = 499;

/** Prisliste per 21.09.2026, jf. snakk.ai/priser. Alle priser eks. mva, månedsbetaling. */
export const PAKKER: PakkeDef[] = [
  // Alt samlet — telefon, chat, AI-e-post og møter
  { navn: "Samlet Start", mrr: 6990, minutter: "500 min · 1 500 chat · 1 500 e-post · 10 møtetimer · 5 plasser", kategori: "Samlet", merbruk: "4,5 kr/min" },
  { navn: "Samlet Bedrift", mrr: 14990, minutter: "2 000 min · 3 000 chat · 3 000 e-post · 30 møtetimer · 10 plasser", kategori: "Samlet", merbruk: "4 kr/min" },
  { navn: "Samlet Pro", mrr: 34990, minutter: "5 000 min · 8 000 chat · 8 000 e-post · 60 møtetimer · 20 plasser", kategori: "Samlet", merbruk: "3,9 kr/min" },
  // Kun AI-telefon
  { navn: "Telefon Basis", mrr: 990, minutter: "100 min · 3 plasser", kategori: "Telefon", merbruk: "4,9 kr/min" },
  { navn: "Telefon Start", mrr: 2490, minutter: "500 min · 3 plasser", kategori: "Telefon", merbruk: "4,5 kr/min" },
  { navn: "Telefon Pro", mrr: 3990, minutter: "1 000 min · 3 plasser", kategori: "Telefon", merbruk: "4,2 kr/min" },
  { navn: "Telefon Pluss", mrr: 7490, minutter: "2 000 min · 3 plasser", kategori: "Telefon", merbruk: "4 kr/min" },
  { navn: "Telefon Volum", mrr: 13990, minutter: "4 000 min · 3 plasser", kategori: "Telefon", merbruk: "3,9 kr/min" },
  // Kun chat
  { navn: "Kun chat Start", mrr: 990, minutter: "500 AI-svar · 3 plasser", kategori: "Chat", merbruk: "0,5 kr/svar" },
  { navn: "Kun chat Bedrift", mrr: 1490, minutter: "1 500 AI-svar · 3 plasser", kategori: "Chat", merbruk: "0,5 kr/svar" },
  { navn: "Kun chat Pro", mrr: 2490, minutter: "4 000 AI-svar · 3 plasser", kategori: "Chat", merbruk: "0,5 kr/svar" },
  // AI-e-post
  { navn: "AI-e-post Start", mrr: 1490, minutter: "500 AI-e-postsvar · 3 plasser", kategori: "AI-e-post", merbruk: "1,99 kr/svar" },
  { navn: "AI-e-post Bedrift", mrr: 2990, minutter: "1 500 AI-e-postsvar · 3 plasser", kategori: "AI-e-post", merbruk: "1,99 kr/svar" },
  { navn: "AI-e-post Pro", mrr: 4990, minutter: "3 000 AI-e-postsvar · 3 plasser", kategori: "AI-e-post", merbruk: "1,99 kr/svar" },
  // Møter og transkribering
  { navn: "Møter Start", mrr: 499, minutter: "10 møtetimer · 100 spørsmål · 3 plasser", kategori: "Tidligere pakker", merbruk: "69 kr/time", utgatt: true },
  { navn: "Møter Bedrift", mrr: 1390, minutter: "30 møtetimer · 300 spørsmål · 3 plasser", kategori: "Tidligere pakker", merbruk: "69 kr/time", utgatt: true },
  { navn: "Møter Pro", mrr: 2490, minutter: "60 møtetimer · 600 spørsmål · 3 plasser", kategori: "Tidligere pakker", merbruk: "69 kr/time", utgatt: true },
  { navn: "Møter Ubegrenset", mrr: MOETER_UBEGRENSET_PRIS_PER_BRUKER, minutter: "Ubegrenset møtetimer og AI-spørsmål · pris per bruker", kategori: "Møter", merbruk: "Ingen merbruk" },
  // Åpne alternativer
  { navn: "Enterprise", mrr: null, minutter: "Tilpasset kapasitet", kategori: "Annet" },
  { navn: "Tilpasset", mrr: null, minutter: "", kategori: "Annet" },
  // Historiske pakker — beholdes så gamle avtaler vises riktig
  { navn: "Chatbot + 100 min", mrr: 990, minutter: "100 min", kategori: "Tidligere pakker", utgatt: true },
  { navn: "Starter", mrr: 2500, minutter: "500 min", kategori: "Tidligere pakker", utgatt: true },
  { navn: "800 min", mrr: 4000, minutter: "800 min", kategori: "Tidligere pakker", utgatt: true },
  { navn: "Vekst", mrr: 7500, minutter: "1 500 min", kategori: "Tidligere pakker", utgatt: true },
  { navn: "Pro", mrr: 12500, minutter: "2 500 min", kategori: "Tidligere pakker", utgatt: true },
  { navn: "Team", mrr: 15000, minutter: "3 000 min", kategori: "Tidligere pakker", utgatt: true },
  { navn: "Bedrift", mrr: 30000, minutter: "6 000 min", kategori: "Tidligere pakker", utgatt: true },
];

export const PAKKE_KATEGORIER: PakkeKategori[] = ["Samlet", "Telefon", "Chat", "AI-e-post", "Møter", "Annet", "Tidligere pakker"];

/** Engangspriser for oppsett, eks. mva. */
export const OPPSETT_PRISER = [
  { navn: "Sett opp selv", pris: 0 },
  { navn: "Samlet standardoppsett", pris: 9990 },
  { navn: "Chat-agent", pris: 3990 },
  { navn: "Telefonagent", pris: 6990 },
  { navn: "Én e-postinnboks", pris: 2990 },
  { navn: "Én kalenderkobling", pris: 1490 },
];

/** Timepris for tilpasninger og integrasjoner, eks. mva. */
export const TILPASNING_TIMEPRIS = 1490;

/** Løpende tillegg, eks. mva. */
export const TILLEGGSPRISER = {
  ekstraMedarbeider: 249,
  ekstraTelefonnummer: 99,
  smsSegment: 1.99,
  moteSporsmaal100: 49,
  lagring20Gb: 99,
};

export interface Prosjekt {
  id: string;
  prosjektnavn: string;
  selskap_id: string;
  salgsmulighet_id: string;
  ansvarlig: string;
  status: ProsjektStatus;
  startdato: string;
  forventet_go_live: string;
  go_live_dato: string;
  oppstartskostnad: number;
  oppstart_fakturert: boolean;
  oppstart_faktura_dato: string;
  oppstart_betalt: boolean;
  integrasjon: Integrasjon;
  notater: string;
  onboarding_type: string;
  onboarding_steg: string[];
  timepris: number;
  notater_ansvarlig: string;
  /** Settes av databasen, brukes til «dager siden opprettet». */
  created_at?: string;
  /** Kort notat som vises direkte på prosjektkortet. */
  pinned_notat?: string;
  pinned_notat_av?: string;
  pinned_notat_dato?: string;
}

export interface Selskap {
  id: string;
  firmanavn: string;
  bransje: string;
  kundeansvarlig: string;
  kundestatus: Kundestatus;
  live_status: boolean;
  onboarding_status: OnboardingStatus;
  mrr: number;
  arr: number;
  oppstartskostnad: number;
  go_live_dato: string;
  kansellert_dato: string;
  kanselleringsaarsak: Kanselleringsaarsak | "";
  kanselleringsnotat: string;
  kundetilstand: Kundetilstand;
  sist_aktivitet: string;
  neste_steg: string;
  notater: string;
  // Partner/kilde fields
  kilde: Kilde;
  partner_id: string;
  partner_pakke_id?: string | null;
  /** Snakks partnerinntekt (fakturert via partner). Adskilt fra mrr/arr. */
  partner_mrr?: number;
  partner_arr?: number;
  partner_mrr_kilde?: string;
  lukkedato: string;
  domene: string;
  orgnr: string;
  firmaadresse: string;
  postadresse: string;
  brreg?: BrregFelt | null;
}

export interface Kontakt {
  id: string;
  navn: string;
  selskap_id: string;
  rolle: string;
  e_post: string;
  telefon: string;
  linkedin: string;
  notater: string;
}

export interface Oppgave {
  id: string;
  oppgave: string;
  lead_id: string;
  selskap_id: string;
  salgsmulighet_id: string;
  kontakt_id: string;
  ansvarlig: string;
  frist: string;
  frist_tid: string;
  prioritet: Prioritet;
  status: OppgaveStatus;
  paaminnelse: boolean;
  notater: string;
}

export interface Partner {
  id: string;
  partnernavn: string;
  partnertype: Partnertype;
  kontaktperson: string;
  e_post: string;
  telefon: string;
  partnerstatus: Partnerstatus;
  pipeline_status: PartnerPipelineStatus;
  ansvarlig: string;
  provisjonsprosent: number;
  provisjonstype: Provisjonstype | "";
  selskap_id: string;
  opprettet_dato: string;
  sist_aktivitet: string;
  notater: string;
}

// ============ HELPERS ============

export function beregnArr(mrr: number) { return mrr * 12; }
export function beregnTotalMrr(s: Salgsmulighet) { return s.forventet_mrr + (s.sla || 0); }
export function beregnTotalKontraktsverdi(s: Salgsmulighet) {
  return (s.forventet_mrr * s.kontraktslengde_mnd) + s.oppstartskostnad;
}
export function beregnVektetPipeline(s: Salgsmulighet) {
  return beregnTotalKontraktsverdi(s) * (s.sannsynlighet / 100);
}

// ============ SEED DATA ============

const today = "2026-03-10";

const defaultKilde: Kilde = "Direkte salg";

export const initialSelskaper: Selskap[] = [
  { id: "S-0001", firmanavn: "Jobbkort AS", bransje: "HR Tech", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0002", firmanavn: "Sporty Norge AS", bransje: "E-handel", kundeansvarlig: "", kundestatus: "Live", live_status: true, onboarding_status: "Ferdig", mrr: 12990, arr: 155880, oppstartskostnad: 15000, go_live_dato: "2026-01-15", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "2026-01-10", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0003", firmanavn: "Protect Vakthold og Sikkerhet Sande AS", bransje: "Sikkerhet", kundeansvarlig: "", kundestatus: "Live", live_status: true, onboarding_status: "Ferdig", mrr: 2999, arr: 35988, oppstartskostnad: 5000, go_live_dato: "2026-02-01", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "2026-01-25", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0004", firmanavn: "Uni Micro AS", bransje: "ERP", kundeansvarlig: "", kundestatus: "Live", live_status: true, onboarding_status: "Ferdig", mrr: 12900, arr: 154800, oppstartskostnad: 43700, go_live_dato: "2025-11-01", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "2025-10-15", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0005", firmanavn: "Gastro Planner AS", bransje: "Restaurant Tech", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0006", firmanavn: "RSA", bransje: "Enterprise", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 4999, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0007", firmanavn: "Trenogmat AS", bransje: "Mat & Drikke", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 13997, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0008", firmanavn: "Innlandet Legesenter AS", bransje: "Helse", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 10300, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0009", firmanavn: "Drifti AS", bransje: "SaaS", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 5000, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0010", firmanavn: "LP RESTAURANTDRIFT AS", bransje: "Restaurant", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 8997, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0011", firmanavn: "Belron Solutions AS", bransje: "Enterprise", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0012", firmanavn: "Outwork AS", bransje: "SaaS", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 12900, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0013", firmanavn: "Nimbus Direct AS", bransje: "Logistikk", kundeansvarlig: "", kundestatus: "Live", live_status: true, onboarding_status: "Ferdig", mrr: 12900, arr: 154800, oppstartskostnad: 24500, go_live_dato: "2025-12-01", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "2025-11-20", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0014", firmanavn: "Vanylven Kommune", bransje: "Offentlig", kundeansvarlig: "", kundestatus: "Live", live_status: true, onboarding_status: "Ferdig", mrr: 12900, arr: 154800, oppstartskostnad: 0, go_live_dato: "2025-10-15", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "2025-10-01", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0015", firmanavn: "Nordic BIM Group", bransje: "Bygg & Anlegg", kundeansvarlig: "", kundestatus: "Live", live_status: true, onboarding_status: "Ferdig", mrr: 12900, arr: 154800, oppstartskostnad: 49000, go_live_dato: "2025-09-01", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "2025-08-15", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0016", firmanavn: "USA kunde (navn mangler)", bransje: "Annet", kundeansvarlig: "", kundestatus: "Live", live_status: true, onboarding_status: "Ferdig", mrr: 990, arr: 11880, oppstartskostnad: 0, go_live_dato: "2026-01-01", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "2025-12-20", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0017", firmanavn: "Defigo AS", bransje: "PropTech", kundeansvarlig: "", kundestatus: "Live", live_status: true, onboarding_status: "Ferdig", mrr: 10000, arr: 120000, oppstartskostnad: 98000, go_live_dato: "2025-08-01", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "2025-07-15", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0018", firmanavn: "Fair Collection AS", bransje: "Finans", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 80000, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0019", firmanavn: "BOB Trafikkskole AS", bransje: "Utdanning", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 5000, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0020", firmanavn: "Zen Finans AS", bransje: "Finans", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 60000, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0021", firmanavn: "Eger Group", bransje: "Retail", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0022", firmanavn: "FF Rollerskis AS", bransje: "Sport", kundeansvarlig: "", kundestatus: "Live", live_status: true, onboarding_status: "Ferdig", mrr: 990, arr: 11880, oppstartskostnad: 0, go_live_dato: "2026-02-15", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "2026-02-05", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0023", firmanavn: "Kravia AI", bransje: "Fintech", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0024", firmanavn: "Bilskadesenteret Telemark AS", bransje: "Bil", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0025", firmanavn: "Carzone", bransje: "Bil", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0026", firmanavn: "TAFJORD", bransje: "Energi", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0027", firmanavn: "Koa Camping", bransje: "Reiseliv", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0028", firmanavn: "Handelsdata AS", bransje: "Data", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0029", firmanavn: "Reco Bygg og Skadeteknikk AS", bransje: "Bygg & Anlegg", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0030", firmanavn: "Servit Catering AS", bransje: "Catering", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0031", firmanavn: "Recharge", bransje: "Energi", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0032", firmanavn: "Spenst", bransje: "Trening", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
  { id: "S-0033", firmanavn: "Current Eco AS", bransje: "Energi", kundeansvarlig: "", kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "", kilde: defaultKilde, partner_id: "", lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "" },
];

export const initialKontakter: Kontakt[] = [
  { id: "K-0001", selskap_id: "S-0002", navn: "Lars Hansen", e_post: "lars@sportynorge.no", telefon: "+47 900 11 222", rolle: "CEO", linkedin: "", notater: "" },
  { id: "K-0002", selskap_id: "S-0004", navn: "Maria Olsen", e_post: "maria@unimicro.no", telefon: "+47 900 33 444", rolle: "CTO", linkedin: "", notater: "" },
  { id: "K-0003", selskap_id: "S-0013", navn: "Erik Johansen", e_post: "erik@nimbusdirect.no", telefon: "+47 900 55 666", rolle: "Salgssjef", linkedin: "", notater: "" },
  { id: "K-0004", selskap_id: "S-0015", navn: "Kari Nordmann", e_post: "kari@nordicbim.no", telefon: "+47 900 77 888", rolle: "IT-leder", linkedin: "", notater: "" },
  { id: "K-0005", selskap_id: "S-0017", navn: "Thomas Berg", e_post: "thomas@defigo.no", telefon: "+47 900 99 000", rolle: "CEO", linkedin: "", notater: "" },
  { id: "K-0006", selskap_id: "S-0018", navn: "Anne Kristiansen", e_post: "anne@faircollection.no", telefon: "+47 901 11 222", rolle: "COO", linkedin: "", notater: "" },
  { id: "K-0007", selskap_id: "S-0020", navn: "Petter Svendsen", e_post: "petter@zenfinans.no", telefon: "+47 901 33 444", rolle: "CTO", linkedin: "", notater: "" },
  { id: "K-0008", selskap_id: "S-0009", navn: "Silje Dahl", e_post: "silje@drifti.no", telefon: "+47 901 55 666", rolle: "Grunnlegger", linkedin: "", notater: "" },
  { id: "K-0009", selskap_id: "S-0014", navn: "Olav Moen", e_post: "olav@vanylven.kommune.no", telefon: "+47 901 77 888", rolle: "IT-leder", linkedin: "", notater: "" },
  { id: "K-0010", selskap_id: "S-0001", navn: "Henrik Lie", e_post: "henrik@jobbkort.no", telefon: "+47 901 99 000", rolle: "CEO", linkedin: "", notater: "" },
];

const smDefaults = { kilde: "Direkte salg" as Kilde, partner_id: "", partner_provisjon: 0, partner_kostnad: 0, netto_inntekt: 0, rolle_i_firma: "", use_case: "", kontaktperson: "", e_post: "", telefon: "", kontrakt_status: "Ikke sendt" as KontraktStatus, kontrakt_signert_dato: "", dealbuilder_dokument_id: "", valgt_pakke: "", valgte_pakker: [] as PakkeLinje[] };

export const initialSalgsmuligheter: Salgsmulighet[] = [
  { id: "SM-0001", navn: "Outbound Info agent", selskap_id: "S-0001", kontakt_id: "K-0010", ansvarlig: "", status: "Kontrakt sendt", forventet_mrr: 990, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 100, forventet_lukkedato: "2026-04-15", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "Avventer svar", notater: "", opprettet_dato: "2026-03-01", sist_aktivitet: today, ...smDefaults },
  { id: "SM-0002", navn: "Restaurant agenter", selskap_id: "S-0005", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 0, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "2026-05-01", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "Gjennomfør demo", notater: "", opprettet_dato: "2026-02-20", sist_aktivitet: today, ...smDefaults },
  { id: "SM-0003", navn: "Internt system rapportering", selskap_id: "S-0006", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 12900, sla: 0, oppstartskostnad: 4999, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "2026-04-30", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "Demo planlagt", notater: "", opprettet_dato: "2026-02-15", sist_aktivitet: today, ...smDefaults },
  { id: "SM-0004", navn: "Support agent", selskap_id: "S-0007", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 2999, sla: 0, oppstartskostnad: 13997, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "2026-04-20", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "", opprettet_dato: "2026-02-10", sist_aktivitet: today, ...smDefaults },
  { id: "SM-0005", navn: "Resepsjonist", selskap_id: "S-0008", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 12900, sla: 0, oppstartskostnad: 10300, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "2026-04-25", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "", opprettet_dato: "2026-02-05", sist_aktivitet: today, ...smDefaults },
  { id: "SM-0006", navn: "Support og salgs agent", selskap_id: "S-0009", kontakt_id: "K-0008", ansvarlig: "", status: "Kontrakt sendt", forventet_mrr: 12900, sla: 0, oppstartskostnad: 5000, kontraktslengde_mnd: 12, sannsynlighet: 100, forventet_lukkedato: "2026-04-10", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "Venter på signering", notater: "", opprettet_dato: "2026-01-20", sist_aktivitet: today, ...smDefaults },
  { id: "SM-0007", navn: "Matbestilling", selskap_id: "S-0010", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 2999, sla: 0, oppstartskostnad: 8997, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "2026-05-15", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "", opprettet_dato: "2026-02-25", sist_aktivitet: today, ...smDefaults },
  { id: "SM-0008", navn: "Booking system", selskap_id: "S-0011", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 5990, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "2026-05-01", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "", opprettet_dato: "2026-02-18", sist_aktivitet: today, ...smDefaults },
  { id: "SM-0009", navn: "Møte booking", selskap_id: "S-0012", kontakt_id: "", ansvarlig: "", status: "Kontrakt sendt", forventet_mrr: 12900, sla: 0, oppstartskostnad: 12900, kontraktslengde_mnd: 12, sannsynlighet: 100, forventet_lukkedato: "2026-04-05", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "Signering neste uke", notater: "", opprettet_dato: "2026-01-15", sist_aktivitet: today, ...smDefaults },
  { id: "SM-0010", navn: "Support agent", selskap_id: "S-0018", kontakt_id: "K-0006", ansvarlig: "", status: "Møte booket", forventet_mrr: 80000, sla: 0, oppstartskostnad: 80000, kontraktslengde_mnd: 24, sannsynlighet: 50, forventet_lukkedato: "2026-06-01", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "Enterprise demo", notater: "", opprettet_dato: "2026-01-10", sist_aktivitet: today, ...smDefaults },
  { id: "SM-0011", navn: "Chatbot", selskap_id: "S-0019", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 990, sla: 0, oppstartskostnad: 5000, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "2026-05-20", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "Første kontakt", notater: "", opprettet_dato: "2026-03-01", sist_aktivitet: today, ...smDefaults },
  { id: "SM-0012", navn: "Support agent og salg", selskap_id: "S-0020", kontakt_id: "K-0007", ansvarlig: "", status: "Møte booket", forventet_mrr: 92900, sla: 0, oppstartskostnad: 60000, kontraktslengde_mnd: 24, sannsynlighet: 50, forventet_lukkedato: "2026-06-15", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "Teknisk gjennomgang", notater: "", opprettet_dato: "2026-01-05", sist_aktivitet: today, ...smDefaults },
  { id: "SM-0013", navn: "Support agent", selskap_id: "S-0023", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 0, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "Enterprise", opprettet_dato: today, sist_aktivitet: today, ...smDefaults },
  { id: "SM-0014", navn: "Support agent", selskap_id: "S-0021", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 0, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "SMB", opprettet_dato: today, sist_aktivitet: today, ...smDefaults },
  { id: "SM-0015", navn: "Support agent", selskap_id: "S-0024", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 0, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "SMB", opprettet_dato: today, sist_aktivitet: today, ...smDefaults },
  { id: "SM-0016", navn: "Support agent", selskap_id: "S-0025", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 0, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "SMB", opprettet_dato: today, sist_aktivitet: today, ...smDefaults },
  { id: "SM-0017", navn: "Support agent og chat", selskap_id: "S-0026", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 0, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "Enterprise", opprettet_dato: today, sist_aktivitet: today, ...smDefaults },
  { id: "SM-0018", navn: "Support agent", selskap_id: "S-0027", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 0, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "SMB", opprettet_dato: today, sist_aktivitet: today, ...smDefaults },
  { id: "SM-0019", navn: "Support agent", selskap_id: "S-0028", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 0, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "SMB", opprettet_dato: today, sist_aktivitet: today, ...smDefaults },
  { id: "SM-0020", navn: "Support agent", selskap_id: "S-0029", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 0, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "Enterprise", opprettet_dato: today, sist_aktivitet: today, ...smDefaults },
  { id: "SM-0021", navn: "Support agent", selskap_id: "S-0030", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 0, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "Enterprise", opprettet_dato: today, sist_aktivitet: today, ...smDefaults },
  { id: "SM-0022", navn: "Support agent", selskap_id: "S-0031", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 0, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "Enterprise", opprettet_dato: today, sist_aktivitet: today, ...smDefaults },
  { id: "SM-0023", navn: "Support agent", selskap_id: "S-0032", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 0, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "SMB", opprettet_dato: today, sist_aktivitet: today, ...smDefaults },
  { id: "SM-0024", navn: "Support agent", selskap_id: "S-0033", kontakt_id: "", ansvarlig: "", status: "Møte booket", forventet_mrr: 0, sla: 0, oppstartskostnad: 0, kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "", vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "Enterprise", opprettet_dato: today, sist_aktivitet: today, ...smDefaults },
];

export const initialLeads: Lead[] = [
  { id: "L-0001", firmanavn: "Eger Group", kontaktperson: "Nina Enger", e_post: "nina@egergroup.no", telefon: "+47 902 11 222", kilde: "LinkedIn", status: "Ny", ansvarlig: "", neste_steg: "Første kontakt", notater: "", opprettet_dato: "2026-03-08", sist_aktivitet: today, konvertert_dato: "", konvertert_til: "", rolle_i_firma: "", use_case: "", videresendt_til_partner_id: "", videresendt_dato: "" },
  { id: "L-0002", firmanavn: "Fjord Tech AS", kontaktperson: "Anders Fjord", e_post: "anders@fjordtech.no", telefon: "+47 902 33 444", kilde: "Nettside", status: "Kontaktet", ansvarlig: "", neste_steg: "Sende info", notater: "Interessert i support agent", opprettet_dato: "2026-03-05", sist_aktivitet: today, konvertert_dato: "", konvertert_til: "", rolle_i_firma: "", use_case: "", videresendt_til_partner_id: "", videresendt_dato: "" },
  { id: "L-0003", firmanavn: "Bergen Eiendom AS", kontaktperson: "Lise Berg", e_post: "lise@bergeneiendom.no", telefon: "+47 902 55 666", kilde: "Referanse", status: "Kvalifisert", ansvarlig: "", neste_steg: "Booke demo", notater: "Henvist fra Defigo", opprettet_dato: "2026-03-02", sist_aktivitet: today, konvertert_dato: "", konvertert_til: "", rolle_i_firma: "", use_case: "", videresendt_til_partner_id: "", videresendt_dato: "" },
];

export const initialProsjekter: Prosjekt[] = [];

export const initialOppgaver: Oppgave[] = [
  { id: "O-0001", oppgave: "Følg opp Drifti AS tilbud", lead_id: "", selskap_id: "S-0009", salgsmulighet_id: "SM-0006", kontakt_id: "", ansvarlig: "", frist: "2026-03-12", frist_tid: "", prioritet: "Høy", status: "Åpen", paaminnelse: true, notater: "" },
  { id: "O-0002", oppgave: "Send kontrakt til Outwork AS", lead_id: "", selskap_id: "S-0012", salgsmulighet_id: "SM-0009", kontakt_id: "", ansvarlig: "", frist: "2026-03-14", frist_tid: "", prioritet: "Høy", status: "Åpen", paaminnelse: true, notater: "" },
  { id: "O-0003", oppgave: "Demo for Fair Collection", lead_id: "", selskap_id: "S-0018", salgsmulighet_id: "SM-0010", kontakt_id: "", ansvarlig: "", frist: "2026-03-18", frist_tid: "", prioritet: "Høy", status: "Åpen", paaminnelse: true, notater: "" },
  { id: "O-0004", oppgave: "Følg opp Zen Finans møte", lead_id: "", selskap_id: "S-0020", salgsmulighet_id: "SM-0012", kontakt_id: "", ansvarlig: "", frist: "2026-03-15", frist_tid: "", prioritet: "Høy", status: "Åpen", paaminnelse: true, notater: "" },
  { id: "O-0005", oppgave: "Forbered onboarding Jobbkort", lead_id: "", selskap_id: "S-0001", salgsmulighet_id: "SM-0001", kontakt_id: "", ansvarlig: "", frist: "2026-03-20", frist_tid: "", prioritet: "Medium", status: "Åpen", paaminnelse: false, notater: "" },
];

export const initialPartnere: Partner[] = [];
