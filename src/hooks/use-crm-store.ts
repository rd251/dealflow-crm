// CRM global store - backed by Supabase
import { useState, useCallback, useEffect, useRef, createContext, useContext, createElement, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { loggAktivitet } from "@/lib/activity-logging";
import { varsleCrm, type CrmVarselPayload } from "@/lib/crm-varsel";
import {
  Lead, LeadStatus, Salgsmulighet, SalgsmulighetStatus, Prosjekt, Selskap, Kontakt, Oppgave, Partner,
} from "@/data/crm-data";

// Map DB row to app type (handle nulls)
function rowToBrreg(r: any) {
  return r.brreg_status || r.brreg_data
    ? { status: r.brreg_status ?? null, kandidater: r.brreg_kandidater ?? null, data: r.brreg_data ?? null, hentet: r.brreg_hentet ?? null }
    : null;
}
function brregTilRad(b: Selskap["brreg"]) {
  return b ? { brreg_status: b.status, brreg_kandidater: b.kandidater as any, brreg_data: b.data, brreg_hentet: b.hentet } : {};
}

function rowToLead(r: any): Lead {
  return {
    orgnr: r.orgnr || "", brreg: rowToBrreg(r),
    id: r.id, firmanavn: r.firmanavn, kontaktperson: r.kontaktperson || "",
    e_post: r.e_post || "", telefon: r.telefon || "", kilde: r.kilde || "Annet",
    status: r.status || "Ny", ansvarlig: r.ansvarlig || "", neste_steg: r.neste_steg || "",
    notater: r.notater || "", opprettet_dato: r.opprettet_dato || "", sist_aktivitet: r.sist_aktivitet || "",
    neste_oppfolging: r.neste_oppfolging || "",
    konvertert_dato: r.konvertert_dato || "", konvertert_til: r.konvertert_til || "",
    rolle_i_firma: r.rolle_i_firma || "", use_case: r.use_case || "",
    videresendt_til_partner_id: r.videresendt_til_partner_id || "",
    videresendt_dato: r.videresendt_dato || "",
    pinned_notat: r.pinned_notat || "",
    pinned_notat_av: r.pinned_notat_av || "",
    pinned_notat_dato: r.pinned_notat_dato || "",
    senere_til: r.senere_til || "",
    produkt_interesse: r.produkt_interesse || [],
    produkt_oppsummering: r.produkt_oppsummering || "",
  };
}
function rowToSelskap(r: any): Selskap {
  return {
    id: r.id, firmanavn: r.firmanavn, bransje: r.bransje || "", kundeansvarlig: r.kundeansvarlig || "",
    kundestatus: r.kundestatus || "Ikke kunde", live_status: r.live_status || false,
    onboarding_status: r.onboarding_status || "Ikke startet", mrr: Number(r.mrr) || 0,
    arr: Number(r.arr) || 0, oppstartskostnad: Number(r.oppstartskostnad) || 0,
    go_live_dato: r.go_live_dato || "", kansellert_dato: r.kansellert_dato || "",
    kanselleringsaarsak: r.kanselleringsaarsak || "", kanselleringsnotat: r.kanselleringsnotat || "",
    kundetilstand: r.kundetilstand || "Bra", sist_aktivitet: r.sist_aktivitet || "",
    neste_steg: r.neste_steg || "", notater: r.notater || "",
    kilde: r.kilde || "Direkte salg", partner_id: r.partner_id || "", partner_pakke_id: r.partner_pakke_id || null,
    partner_mrr: Number(r.partner_mrr) || 0, partner_arr: Number(r.partner_arr) || 0, partner_mrr_kilde: r.partner_mrr_kilde || "",
    lukkedato: r.lukkedato || "", domene: r.domene || "", orgnr: r.orgnr || "",
    firmaadresse: r.firmaadresse || "", postadresse: r.postadresse || "",
    brreg: rowToBrreg(r),
  };
}
function rowToKontakt(r: any): Kontakt {
  return {
    id: r.id, selskap_id: r.selskap_id || "", navn: r.navn, rolle: r.rolle || "",
    e_post: r.e_post || "", telefon: r.telefon || "", linkedin: r.linkedin || "", notater: r.notater || "",
  };
}
function rowToSalgsmulighet(r: any): Salgsmulighet {
  return {
    id: r.id, navn: r.navn, selskap_id: r.selskap_id || "", kontakt_id: r.kontakt_id || "",
    ansvarlig: r.ansvarlig || "", status: r.status || "Møte booket",
    forventet_mrr: Number(r.forventet_mrr) || 0, sla: Number(r.sla) || 0,
    oppstartskostnad: Number(r.oppstartskostnad) || 0, kontraktslengde_mnd: r.kontraktslengde_mnd || 12,
    sannsynlighet: r.sannsynlighet || 50, forventet_lukkedato: r.forventet_lukkedato || "",
    vunnet_dato: r.vunnet_dato || "", tapt_dato: r.tapt_dato || "", tapsaarsak: r.tapsaarsak || "",
    neste_steg: r.neste_steg || "", notater: r.notater || "", opprettet_dato: r.opprettet_dato || "",
    sist_aktivitet: r.sist_aktivitet || "", kilde: r.kilde || "Direkte salg",
    partner_id: r.partner_id || "", partner_provisjon: Number(r.partner_provisjon) || 0,
    partner_kostnad: Number(r.partner_kostnad) || 0, netto_inntekt: Number(r.netto_inntekt) || 0,
    rolle_i_firma: r.rolle_i_firma || "", use_case: r.use_case || "",
    kontaktperson: r.kontaktperson || "", e_post: r.e_post || "", telefon: r.telefon || "",
    kontrakt_status: r.kontrakt_status || "Ikke sendt",
    kontrakt_signert_dato: r.kontrakt_signert_dato || "",
    dealbuilder_dokument_id: r.dealbuilder_dokument_id || "",
    valgt_pakke: r.valgt_pakke || "",
    valgte_pakker: Array.isArray(r.valgte_pakker) ? r.valgte_pakker : [],
    kontrakt_startdato: r.kontrakt_startdato || "",
    ai_recap: r.ai_recap || null,
    videresendt_til_partner_id: r.videresendt_til_partner_id || "",
    videresendt_dato: r.videresendt_dato || "",
    pinned_notat: r.pinned_notat || "",
    pinned_notat_av: r.pinned_notat_av || "",
    pinned_notat_dato: r.pinned_notat_dato || "",
  } as Salgsmulighet;
}
function rowToProsjekt(r: any): Prosjekt {
  return {
    id: r.id, prosjektnavn: r.prosjektnavn, selskap_id: r.selskap_id || "",
    salgsmulighet_id: r.salgsmulighet_id || "", ansvarlig: r.ansvarlig || "",
    status: r.status || "Ny", startdato: r.startdato || "", forventet_go_live: r.forventet_go_live || "",
    go_live_dato: r.go_live_dato || "", oppstartskostnad: Number(r.oppstartskostnad) || 0,
    oppstart_fakturert: r.oppstart_fakturert || false, oppstart_faktura_dato: r.oppstart_faktura_dato || "",
    oppstart_betalt: r.oppstart_betalt || false, integrasjon: r.integrasjon || "Ingen", notater: r.notater || "",
    onboarding_type: r.onboarding_type || "Selvbetjening",
    onboarding_steg: Array.isArray(r.onboarding_steg) ? r.onboarding_steg : [],
    timepris: Number(r.timepris) || 1500,
    notater_ansvarlig: r.notater_ansvarlig || "",
    created_at: r.created_at || undefined,
    pinned_notat: r.pinned_notat || "",
    pinned_notat_av: r.pinned_notat_av || "",
    pinned_notat_dato: r.pinned_notat_dato || "",
  };
}
function rowToOppgave(r: any): Oppgave {
  return {
    id: r.id, oppgave: r.oppgave, lead_id: r.lead_id || "", selskap_id: r.selskap_id || "",
    salgsmulighet_id: r.salgsmulighet_id || "", kontakt_id: r.kontakt_id || "", ansvarlig: r.ansvarlig || "",
    frist: r.frist || "", frist_tid: r.frist_tid || "", prioritet: r.prioritet || "Medium", status: r.status || "Åpen",
    paaminnelse: r.paaminnelse ?? true, notater: r.notater || "",
  };
}
function rowToPartner(r: any): Partner {
  return {
    id: r.id, partnernavn: r.partnernavn, partnertype: r.partnertype || "Salgspartner",
    kontaktperson: r.kontaktperson || "", e_post: r.e_post || "", telefon: r.telefon || "",
    partnerstatus: r.partnerstatus || "Under onboarding", pipeline_status: r.pipeline_status || "Ny partnermulighet",
    ansvarlig: r.ansvarlig || "", provisjonsprosent: Number(r.provisjonsprosent) || 0,
    provisjonstype: r.provisjonstype || "", selskap_id: r.selskap_id || "",
    opprettet_dato: r.opprettet_dato || "", sist_aktivitet: r.sist_aktivitet || "", notater: r.notater || "",
  };
}

// Convert empty strings to null for DB
function emptyToNull(v: string | undefined) { return v === "" || v === undefined ? null : v; }
function numOrNull(v: number | undefined) { return v === 0 || v === undefined ? 0 : v; }

// Seed function only available in dev mode, triggered manually
/** Auth-låsen i nettleseren kan «stjeles» av en annen fane/forespørsel. Prøv på nytt før vi viser feil. */
const LAAS_RETRY_ANTALL = 3;
const LAAS_RETRY_VENT_MS = 300;
async function medLaasRetry<T>(fn: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      const msg = (e as Error)?.message || "";
      if (i >= LAAS_RETRY_ANTALL || !/lock/i.test(msg)) throw e;
      await new Promise(r => setTimeout(r, LAAS_RETRY_VENT_MS * (i + 1)));
    }
  }
}

export async function seedDatabase(userId: string) {
  if (!import.meta.env.DEV) {
    console.warn("seedDatabase is only available in development mode");
    return;
  }

  const { initialSelskaper, initialKontakter, initialSalgsmuligheter, initialLeads, initialOppgaver } = await import("@/data/crm-data");

  // Build ID mapping: old string IDs → new UUIDs
  const idMap = new Map<string, string>();
  for (const s of initialSelskaper) idMap.set(s.id, crypto.randomUUID());
  for (const k of initialKontakter) idMap.set(k.id, crypto.randomUUID());
  for (const sm of initialSalgsmuligheter) idMap.set(sm.id, crypto.randomUUID());
  for (const l of initialLeads) idMap.set(l.id, crypto.randomUUID());
  for (const o of initialOppgaver) idMap.set(o.id, crypto.randomUUID());
  const mapId = (oldId: string) => idMap.get(oldId) || oldId;

  const selskaperRows = initialSelskaper.map(s => ({
    id: mapId(s.id), firmanavn: s.firmanavn, bransje: emptyToNull(s.bransje),
    kundeansvarlig: emptyToNull(s.kundeansvarlig), kundestatus: s.kundestatus as any,
    live_status: s.live_status, onboarding_status: s.onboarding_status as any,
    mrr: s.mrr, arr: s.arr, oppstartskostnad: s.oppstartskostnad,
    go_live_dato: emptyToNull(s.go_live_dato), kansellert_dato: emptyToNull(s.kansellert_dato),
    kanselleringsaarsak: emptyToNull(s.kanselleringsaarsak) as any,
    kanselleringsnotat: emptyToNull(s.kanselleringsnotat),
    kundetilstand: s.kundetilstand as any, sist_aktivitet: emptyToNull(s.sist_aktivitet),
    neste_steg: emptyToNull(s.neste_steg), notater: emptyToNull(s.notater),
    kilde: s.kilde as any, partner_id: emptyToNull(s.partner_id),
    lukkedato: emptyToNull(s.lukkedato),
  }));
  await supabase.from("selskaper").upsert(selskaperRows, { onConflict: "id" });

  const kontakterRows = initialKontakter.map(k => ({
    id: mapId(k.id), selskap_id: k.selskap_id ? mapId(k.selskap_id) : null,
    navn: k.navn, rolle: emptyToNull(k.rolle), e_post: emptyToNull(k.e_post),
    telefon: emptyToNull(k.telefon), linkedin: emptyToNull(k.linkedin), notater: emptyToNull(k.notater),
  }));
  await supabase.from("kontakter").upsert(kontakterRows, { onConflict: "id" });

  const smRows = initialSalgsmuligheter.map(sm => ({
    id: mapId(sm.id), navn: sm.navn, selskap_id: sm.selskap_id ? mapId(sm.selskap_id) : null,
    kontakt_id: sm.kontakt_id ? mapId(sm.kontakt_id) : null,
    ansvarlig: emptyToNull(sm.ansvarlig), status: sm.status as any,
    forventet_mrr: sm.forventet_mrr, sla: sm.sla, oppstartskostnad: sm.oppstartskostnad,
    kontraktslengde_mnd: sm.kontraktslengde_mnd, sannsynlighet: sm.sannsynlighet,
    forventet_lukkedato: emptyToNull(sm.forventet_lukkedato),
    vunnet_dato: emptyToNull(sm.vunnet_dato), tapt_dato: emptyToNull(sm.tapt_dato),
    tapsaarsak: emptyToNull(sm.tapsaarsak) as any, neste_steg: emptyToNull(sm.neste_steg),
    notater: emptyToNull(sm.notater), opprettet_dato: emptyToNull(sm.opprettet_dato),
    sist_aktivitet: emptyToNull(sm.sist_aktivitet), kilde: sm.kilde as any,
    partner_id: sm.partner_id ? mapId(sm.partner_id) : null,
    partner_provisjon: sm.partner_provisjon, partner_kostnad: sm.partner_kostnad,
    netto_inntekt: sm.netto_inntekt,
    rolle_i_firma: emptyToNull(sm.rolle_i_firma), use_case: emptyToNull(sm.use_case),
  }));
  await supabase.from("salgsmuligheter").upsert(smRows, { onConflict: "id" });

  const leadRows = initialLeads.map(l => ({
    id: mapId(l.id), firmanavn: l.firmanavn, kontaktperson: emptyToNull(l.kontaktperson),
    e_post: emptyToNull(l.e_post), telefon: emptyToNull(l.telefon),
    kilde: l.kilde as any, status: l.status as any, ansvarlig: emptyToNull(l.ansvarlig),
    neste_steg: emptyToNull(l.neste_steg), notater: emptyToNull(l.notater),
    opprettet_dato: emptyToNull(l.opprettet_dato), sist_aktivitet: emptyToNull(l.sist_aktivitet),
    konvertert_dato: emptyToNull(l.konvertert_dato),
    rolle_i_firma: emptyToNull(l.rolle_i_firma), use_case: emptyToNull(l.use_case),
  }));
  if (leadRows.length > 0) await supabase.from("leads").upsert(leadRows, { onConflict: "id" });

  const oppgaveRows = initialOppgaver.map(o => ({
    id: mapId(o.id), oppgave: o.oppgave, user_id: userId,
    lead_id: o.lead_id ? mapId(o.lead_id) : null,
    selskap_id: o.selskap_id ? mapId(o.selskap_id) : null,
    salgsmulighet_id: o.salgsmulighet_id ? mapId(o.salgsmulighet_id) : null,
    ansvarlig: emptyToNull(o.ansvarlig), frist: emptyToNull(o.frist),
    prioritet: o.prioritet as any, status: o.status as any,
    paaminnelse: o.paaminnelse, notater: emptyToNull(o.notater),
  }));
  if (oppgaveRows.length > 0) await supabase.from("oppgaver").upsert(oppgaveRows, { onConflict: "id" });

  console.log("Database seeded with initial CRM data (dev only)");
}

type CrmStore = ReturnType<typeof useCrmStoreInternal>;
const CrmContext = createContext<CrmStore | null>(null);

function useCrmStoreInternal() {
  const { user, session, loading: authLoading } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [salgsmuligheter, setSalgsmuligheter] = useState<Salgsmulighet[]>([]);
  const [prosjekter, setProsjekter] = useState<Prosjekt[]>([]);
  const [selskaper, setSelskaper] = useState<Selskap[]>([]);
  const [kontakter, setKontakter] = useState<Kontakt[]>([]);
  const [oppgaver, setOppgaver] = useState<Oppgave[]>([]);
  const [partnere, setPartnere] = useState<Partner[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Direct PostgREST helpers to bypass Supabase client auth lock
  const API_URL = import.meta.env.VITE_SUPABASE_URL + '/rest/v1';
  const getApiHeaders = useCallback(async () => {
    let activeSession = session ?? (await supabase.auth.getSession()).data.session;

    // Refresh if token is missing or expires within 60 seconds
    const expiresAt = activeSession?.expires_at ?? 0;
    const nowSec = Math.floor(Date.now() / 1000);
    if (!activeSession?.access_token || expiresAt - nowSec < 60) {
      const { data, error } = await supabase.auth.refreshSession();
      if (!error && data.session) {
        activeSession = data.session;
      } else {
        // Fallback to whatever getSession returns now
        activeSession = (await supabase.auth.getSession()).data.session;
      }
    }

    const token = activeSession?.access_token;
    if (!token) {
      throw new Error("Ingen aktiv innlogging for CRM-data");
    }

    return {
      'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }, [session]);


  // Foreign-key columns that must be null (not empty string) when unset
  const FK_COLUMNS = new Set(["selskap_id", "kontakt_id", "partner_id", "partner_pakke_id", "salgsmulighet_id", "lead_id", "prosjekt_id", "user_id"]);

  const sanitizePayload = (data: Record<string, any>) =>
    Object.fromEntries(
      Object.entries(data)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => [key, FK_COLUMNS.has(key) && value === "" ? null : value])
    );

  const readResponseBody = async (res: Response) => {
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  };

  const fetchTable = async (table: string) => {
    const apiHeaders = await getApiHeaders();
    const res = await fetch(`${API_URL}/${table}?select=*`, {
      headers: { ...apiHeaders, 'Prefer': 'return=representation' },
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Failed to fetch ${table}: ${res.status} ${await res.text()}`);
    return readResponseBody(res);
  };

  const dbUpsert = async (table: string, data: Record<string, any>) => {
    const payload = sanitizePayload(data);
    const apiHeaders = await getApiHeaders();
    console.log(`[CRM-SYNC] UPSERT ${table}`, JSON.stringify(payload).substring(0, 200));
    const res = await fetch(`${API_URL}/${table}?on_conflict=id`, {
      method: 'POST',
      headers: { ...apiHeaders, 'Prefer': 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify(payload),
    });

    const bodyText = await res.text();
    console.log(`[CRM-SYNC] UPSERT ${table} response: ${res.status}`, bodyText.substring(0, 200));
    if (!res.ok) {
      throw new Error(`Upsert ${table} failed: ${res.status} ${bodyText}`);
    }

    const rows = bodyText ? JSON.parse(bodyText) : null;
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error(`Upsert ${table} returned no rows`);
    }
  };

  const dbUpdate = async (table: string, id: string, data: Record<string, any>) => {
    const payload = sanitizePayload(data);
    const apiHeaders = await getApiHeaders();
    console.log(`[CRM-SYNC] UPDATE ${table} id=${id}`, JSON.stringify(payload).substring(0, 200));
    const res = await fetch(`${API_URL}/${table}?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { ...apiHeaders, 'Prefer': 'return=representation' },
      body: JSON.stringify(payload),
    });

    const bodyText = await res.text();
    console.log(`[CRM-SYNC] UPDATE ${table} response: ${res.status}`, bodyText.substring(0, 200));
    if (!res.ok) {
      throw new Error(`Update ${table} failed: ${res.status} ${bodyText}`);
    }

    const rows = bodyText ? JSON.parse(bodyText) : null;
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error(`Update ${table} matched no rows for id ${id}`);
    }
  };

  const dbDelete = async (table: string, id: string) => {
    console.log(`[CRM-SYNC] DELETE ${table} id=${id}`);
    const apiHeaders = await getApiHeaders();

    // Archive the record before deleting
    try {
      const fetchRes = await fetch(`${API_URL}/${table}?id=eq.${encodeURIComponent(id)}&select=*`, {
        headers: { ...apiHeaders, 'Prefer': 'return=representation' },
        cache: 'no-store',
      });
      if (fetchRes.ok) {
        const rows = await fetchRes.json();
        if (Array.isArray(rows) && rows.length > 0) {
          await supabase.from("deleted_items" as any).insert({
            table_name: table,
            record_id: id,
            record_data: rows[0],
            deleted_by: user?.id || null,
          });
        }
      }
    } catch (archiveErr) {
      console.warn(`[CRM-SYNC] Failed to archive ${table} id=${id}:`, archiveErr);
    }

    const res = await fetch(`${API_URL}/${table}?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { ...apiHeaders, 'Prefer': 'return=representation' },
    });

    const bodyText = await res.text();
    console.log(`[CRM-SYNC] DELETE ${table} response: ${res.status}`, bodyText.substring(0, 200));
    if (!res.ok) {
      throw new Error(`Delete ${table} failed: ${res.status} ${bodyText}`);
    }
  };

  // Fetch all data (robust: one failed table should not block all data)
  // silent=true keeps existing data on screen (used for background refreshes)
  const refresh = useCallback(async (silent = false) => {
    if (authLoading) return;

    if (!session?.access_token) {
      console.warn("[CRM] Hopper over datalasting uten aktiv innlogging");
      setLoaded(true);
      return;
    }

    console.log("[CRM] refresh() called, fetching data...");
    if (!silent) setLoaded(false);

    try {
      const [r1, r2, r3, r4, r5, r6, r7] = await Promise.allSettled([
        fetchTable("leads"),
        fetchTable("salgsmuligheter"),
        fetchTable("prosjekter"),
        fetchTable("selskaper"),
        fetchTable("kontakter"),
        fetchTable("oppgaver"),
        fetchTable("partnere"),
      ]);

      console.log("[CRM] All queries settled:", [r1, r2, r3, r4, r5, r6, r7].map((r, i) => {
        const tables = ["leads", "salgsmuligheter", "prosjekter", "selskaper", "kontakter", "oppgaver", "partnere"];
        if (r.status === "rejected") return `${tables[i]}: REJECTED - ${r.reason}`;
        return `${tables[i]}: ${(r.value as any[])?.length ?? 0} rows`;
      }));

      const apply = (result: PromiseSettledResult<any[]>, tableName: string, setter: (rows: any[]) => void) => {
        if (result.status === "rejected") {
          console.error(`[CRM] Fetch rejected (${tableName}):`, result.reason);
          return;
        }
        setter(result.value ?? []);
      };

      apply(r1, "leads", rows => setLeads(rows.map(rowToLead)));
      apply(r2, "salgsmuligheter", rows => setSalgsmuligheter(rows.map(rowToSalgsmulighet)));
      apply(r3, "prosjekter", rows => setProsjekter(rows.map(rowToProsjekt)));
      apply(r4, "selskaper", rows => setSelskaper(rows.map(rowToSelskap)));
      apply(r5, "kontakter", rows => setKontakter(rows.map(rowToKontakt)));
      apply(r6, "oppgaver", rows => setOppgaver(rows.map(rowToOppgave)));
      apply(r7, "partnere", rows => setPartnere(rows.map(rowToPartner)));
    } catch (err) {
      console.error("[CRM] refresh() unexpected error:", err);
    }

    setLoaded(true);
  }, [authLoading, session?.access_token, getApiHeaders]);

  useEffect(() => { refresh(); }, [refresh]);

  // Auto-refresh when the tab becomes visible again or window regains focus,
  // so KPI cards and lists pick up changes made elsewhere (other tabs, edge
  // functions, other users) without requiring a manual reload.
  useEffect(() => {
    if (!session?.access_token) return;
    let lastRefresh = Date.now();
    const MIN_INTERVAL_MS = 15_000;
    const maybeRefresh = () => {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      if (now - lastRefresh < MIN_INTERVAL_MS) return;
      lastRefresh = now;
      refresh(true);
    };
    document.addEventListener("visibilitychange", maybeRefresh);
    window.addEventListener("focus", maybeRefresh);
    return () => {
      document.removeEventListener("visibilitychange", maybeRefresh);
      window.removeEventListener("focus", maybeRefresh);
    };
  }, [refresh, session?.access_token]);

  // Use refs to always have latest state available in sync callbacks
  const leadsRef = useRef(leads);
  leadsRef.current = leads;
  const selskaperRef = useRef(selskaper);
  selskaperRef.current = selskaper;
  const kontakterRef = useRef(kontakter);
  kontakterRef.current = kontakter;
  const salgsmuligheterRef = useRef(salgsmuligheter);
  salgsmuligheterRef.current = salgsmuligheter;
  const prosjekterRef = useRef(prosjekter);
  prosjekterRef.current = prosjekter;
  const oppgaverRef = useRef(oppgaver);
  oppgaverRef.current = oppgaver;
  const partnereRef = useRef(partnere);
  partnereRef.current = partnere;

  // Serialize sync operations per table to avoid race conditions on rapid edits
  const leadsSyncQueueRef = useRef<Promise<void>>(Promise.resolve());
  const selskaperSyncQueueRef = useRef<Promise<void>>(Promise.resolve());
  const kontakterSyncQueueRef = useRef<Promise<void>>(Promise.resolve());
  const salgsmuligheterSyncQueueRef = useRef<Promise<void>>(Promise.resolve());
  const prosjekterSyncQueueRef = useRef<Promise<void>>(Promise.resolve());
  const oppgaverSyncQueueRef = useRef<Promise<void>>(Promise.resolve());
  const partnereSyncQueueRef = useRef<Promise<void>>(Promise.resolve());

  // On sync failure: show a toast AND roll local state back to the value it
  // had before the optimistic update, so the UI never shows unsaved changes
  // as if they were stored.
  const syncErrorHandler = <T,>(
    module: string,
    prev: T[],
    ref: { current: T[] },
    setter: (rows: T[]) => void,
  ) => (e: Error) => {
    console.error(`sync${module} error:`, e);
    ref.current = prev;
    setter(prev);
    toast.error(`Lagring feilet: ${module}`, {
      description: e.message?.substring(0, 120) || "Ukjent feil",
    });
  };


  const updateLeads = useCallback((fn: (prev: Lead[]) => Lead[]) => {
    const prev = leadsRef.current;
    const next = fn(prev);
    leadsRef.current = next;
    setLeads(next);
    leadsSyncQueueRef.current = leadsSyncQueueRef.current
      .then(() => medLaasRetry(() => syncLeads(prev, next)))
      .catch(syncErrorHandler("Leads", prev, leadsRef, setLeads));
  }, []);

  const updateSelskaper = useCallback((fn: (prev: Selskap[]) => Selskap[]) => {
    const prev = selskaperRef.current;
    const next = fn(prev);
    selskaperRef.current = next;
    setSelskaper(next);
    selskaperSyncQueueRef.current = selskaperSyncQueueRef.current
      .then(() => medLaasRetry(() => syncSelskaper(prev, next)))
      .catch(syncErrorHandler("Selskaper", prev, selskaperRef, setSelskaper));
  }, []);

  const updateKontakter = useCallback((fn: (prev: Kontakt[]) => Kontakt[]) => {
    const prev = kontakterRef.current;
    const next = fn(prev);
    kontakterRef.current = next;
    setKontakter(next);
    kontakterSyncQueueRef.current = kontakterSyncQueueRef.current
      .then(() => selskaperSyncQueueRef.current)
      .then(() => medLaasRetry(() => syncKontakter(prev, next)))
      .catch(syncErrorHandler("Kontakter", prev, kontakterRef, setKontakter));
  }, []);

  const updateSalgsmuligheter = useCallback((fn: (prev: Salgsmulighet[]) => Salgsmulighet[]) => {
    const prev = salgsmuligheterRef.current;
    const next = fn(prev);
    salgsmuligheterRef.current = next;
    setSalgsmuligheter(next);
    salgsmuligheterSyncQueueRef.current = salgsmuligheterSyncQueueRef.current
      .then(() => Promise.all([selskaperSyncQueueRef.current, kontakterSyncQueueRef.current]))
      .then(() => medLaasRetry(() => syncSalgsmuligheter(prev, next)))
      .catch(syncErrorHandler("Salgsmuligheter", prev, salgsmuligheterRef, setSalgsmuligheter));
  }, []);

  const updateProsjekter = useCallback((fn: (prev: Prosjekt[]) => Prosjekt[]) => {
    const prev = prosjekterRef.current;
    const next = fn(prev);
    prosjekterRef.current = next;
    setProsjekter(next);
    prosjekterSyncQueueRef.current = prosjekterSyncQueueRef.current
      .then(() => selskaperSyncQueueRef.current)
      .then(() => medLaasRetry(() => syncProsjekter(prev, next)))
      .catch(syncErrorHandler("Prosjekter", prev, prosjekterRef, setProsjekter));
  }, []);

  const updateOppgaver = useCallback((fn: (prev: Oppgave[]) => Oppgave[]) => {
    const prev = oppgaverRef.current;
    const next = fn(prev);
    oppgaverRef.current = next;
    setOppgaver(next);
    oppgaverSyncQueueRef.current = oppgaverSyncQueueRef.current
      .then(() => selskaperSyncQueueRef.current)
      .then(() => medLaasRetry(() => syncOppgaver(prev, next)))
      .catch(syncErrorHandler("Oppgaver", prev, oppgaverRef, setOppgaver));
  }, []);

  const updatePartnere = useCallback((fn: (prev: Partner[]) => Partner[]) => {
    const prev = partnereRef.current;
    const next = fn(prev);
    partnereRef.current = next;
    setPartnere(next);
    partnereSyncQueueRef.current = partnereSyncQueueRef.current
      .then(() => selskaperSyncQueueRef.current)
      .then(() => medLaasRetry(() => syncPartnere(prev, next)))
      .catch(syncErrorHandler("Partnere", prev, partnereRef, setPartnere));
  }, []);

  // Interne varslings-e-poster sendes først når raden faktisk er lagret, slik at
  // edge-funksjonen finner den igjen i databasen.
  const varsleEtterLagring = useCallback(
    (ko: { current: Promise<void> }, payload: CrmVarselPayload) => {
      ko.current = ko.current.then(() => varsleCrm(payload)).catch(() => {});
    },
    [],
  );

  /** Varsler ansvarlig om at et nytt prosjekt er tildelt. */
  const varsleProsjektTildelt = useCallback((prosjektId: string) => {
    varsleEtterLagring(prosjekterSyncQueueRef, { hendelse: "prosjekt_tildelt", prosjekt_id: prosjektId });
  }, [varsleEtterLagring]);

  /** Varsler ansvarlig om en ny tildelt oppgave. */
  const varsleOppgaveTildelt = useCallback((oppgaveId: string) => {
    varsleEtterLagring(oppgaverSyncQueueRef, { hendelse: "oppgave_tildelt", oppgave_id: oppgaveId });
  }, [varsleEtterLagring]);

  // Sync helpers - detect new/updated/deleted items
  async function syncLeads(prev: Lead[], next: Lead[]) {
    const prevIds = new Set(prev.map(i => i.id));
    const nextIds = new Set(next.map(i => i.id));
    for (const item of next) {
      if (!prevIds.has(item.id)) {
        await dbUpsert("leads", {
          id: item.id, firmanavn: item.firmanavn, kontaktperson: emptyToNull(item.kontaktperson),
          e_post: emptyToNull(item.e_post), telefon: emptyToNull(item.telefon),
          kilde: item.kilde, status: item.status, ansvarlig: emptyToNull(item.ansvarlig),
          neste_steg: emptyToNull(item.neste_steg), notater: emptyToNull(item.notater),
          opprettet_dato: emptyToNull(item.opprettet_dato), sist_aktivitet: emptyToNull(item.sist_aktivitet),
          neste_oppfolging: emptyToNull(item.neste_oppfolging),
          konvertert_dato: emptyToNull(item.konvertert_dato),
          rolle_i_firma: emptyToNull(item.rolle_i_firma), use_case: emptyToNull(item.use_case),
          videresendt_til_partner_id: emptyToNull(item.videresendt_til_partner_id),
          videresendt_dato: emptyToNull(item.videresendt_dato),
          pinned_notat: emptyToNull(item.pinned_notat),
          pinned_notat_av: emptyToNull(item.pinned_notat_av),
          pinned_notat_dato: emptyToNull(item.pinned_notat_dato),
          senere_til: emptyToNull(item.senere_til),
        });
      }
    }
    for (const item of next) {
      const old = prev.find(p => p.id === item.id);
      if (old && JSON.stringify(old) !== JSON.stringify(item)) {
        await dbUpdate("leads", item.id, {
          firmanavn: item.firmanavn, kontaktperson: emptyToNull(item.kontaktperson),
          e_post: emptyToNull(item.e_post), telefon: emptyToNull(item.telefon),
          kilde: item.kilde, status: item.status, ansvarlig: emptyToNull(item.ansvarlig),
          neste_steg: emptyToNull(item.neste_steg), notater: emptyToNull(item.notater),
          opprettet_dato: emptyToNull(item.opprettet_dato), sist_aktivitet: emptyToNull(item.sist_aktivitet),
          neste_oppfolging: emptyToNull(item.neste_oppfolging),
          konvertert_dato: emptyToNull(item.konvertert_dato),
          rolle_i_firma: emptyToNull(item.rolle_i_firma), use_case: emptyToNull(item.use_case),
          videresendt_til_partner_id: emptyToNull(item.videresendt_til_partner_id),
          videresendt_dato: emptyToNull(item.videresendt_dato),
          pinned_notat: emptyToNull(item.pinned_notat),
          pinned_notat_av: emptyToNull(item.pinned_notat_av),
          pinned_notat_dato: emptyToNull(item.pinned_notat_dato),
        });
      }
    }
    for (const item of prev) {
      if (!nextIds.has(item.id)) await dbDelete("leads", item.id);
    }
  }

  async function syncSelskaper(prev: Selskap[], next: Selskap[]) {
    const prevIds = new Set(prev.map(i => i.id));
    const nextIds = new Set(next.map(i => i.id));
    for (const item of next) {
      if (!prevIds.has(item.id)) {
        await dbUpsert("selskaper", {
          id: item.id, firmanavn: item.firmanavn, bransje: emptyToNull(item.bransje),
          orgnr: item.orgnr || "", domene: item.domene || "",
          firmaadresse: item.firmaadresse || "", postadresse: item.postadresse || "",
          kundeansvarlig: emptyToNull(item.kundeansvarlig), kundestatus: item.kundestatus,
          live_status: item.live_status, onboarding_status: item.onboarding_status,
          mrr: item.mrr, arr: item.arr, oppstartskostnad: item.oppstartskostnad,
          go_live_dato: emptyToNull(item.go_live_dato), kansellert_dato: emptyToNull(item.kansellert_dato),
          kanselleringsaarsak: emptyToNull(item.kanselleringsaarsak),
          kanselleringsnotat: emptyToNull(item.kanselleringsnotat),
          kundetilstand: item.kundetilstand, sist_aktivitet: emptyToNull(item.sist_aktivitet),
          neste_steg: emptyToNull(item.neste_steg), notater: emptyToNull(item.notater),
          kilde: emptyToNull(item.kilde), partner_id: emptyToNull(item.partner_id),
          partner_pakke_id: emptyToNull(item.partner_pakke_id as any),
          partner_mrr: Number(item.partner_mrr) || 0, partner_arr: Number(item.partner_arr) || 0,
          partner_mrr_kilde: emptyToNull(item.partner_mrr_kilde || ""),
          lukkedato: emptyToNull(item.lukkedato),
          ...brregTilRad(item.brreg),
        });
      }
    }
    for (const item of next) {
      const old = prev.find(p => p.id === item.id);
      if (old && JSON.stringify(old) !== JSON.stringify(item)) {
        await dbUpdate("selskaper", item.id, {
          firmanavn: item.firmanavn, bransje: emptyToNull(item.bransje),
          orgnr: item.orgnr || "", domene: item.domene || "",
          firmaadresse: item.firmaadresse || "", postadresse: item.postadresse || "",
          kundeansvarlig: emptyToNull(item.kundeansvarlig), kundestatus: item.kundestatus,
          live_status: item.live_status, onboarding_status: item.onboarding_status,
          mrr: item.mrr, arr: item.arr, oppstartskostnad: item.oppstartskostnad,
          go_live_dato: emptyToNull(item.go_live_dato), kansellert_dato: emptyToNull(item.kansellert_dato),
          kanselleringsaarsak: emptyToNull(item.kanselleringsaarsak),
          kanselleringsnotat: emptyToNull(item.kanselleringsnotat),
          kundetilstand: item.kundetilstand, sist_aktivitet: emptyToNull(item.sist_aktivitet),
          neste_steg: emptyToNull(item.neste_steg), notater: emptyToNull(item.notater),
          kilde: emptyToNull(item.kilde), partner_id: emptyToNull(item.partner_id),
          partner_pakke_id: emptyToNull(item.partner_pakke_id as any),
          partner_mrr: Number(item.partner_mrr) || 0, partner_arr: Number(item.partner_arr) || 0,
          partner_mrr_kilde: emptyToNull(item.partner_mrr_kilde || ""),
          lukkedato: emptyToNull(item.lukkedato),
          ...(item.brreg && item.brreg !== old.brreg ? brregTilRad(item.brreg) : {}),
        });
      }
    }
    for (const item of prev) {
      if (!nextIds.has(item.id)) await dbDelete("selskaper", item.id);
    }
  }

  async function syncKontakter(prev: Kontakt[], next: Kontakt[]) {
    const prevIds = new Set(prev.map(i => i.id));
    const nextIds = new Set(next.map(i => i.id));
    for (const item of next) {
      if (!prevIds.has(item.id)) {
        await dbUpsert("kontakter", {
          id: item.id, selskap_id: emptyToNull(item.selskap_id), navn: item.navn,
          rolle: emptyToNull(item.rolle), e_post: emptyToNull(item.e_post),
          telefon: emptyToNull(item.telefon), linkedin: emptyToNull(item.linkedin),
          notater: emptyToNull(item.notater),
        });
      }
    }
    for (const item of next) {
      const old = prev.find(p => p.id === item.id);
      if (old && JSON.stringify(old) !== JSON.stringify(item)) {
        await dbUpdate("kontakter", item.id, {
          selskap_id: emptyToNull(item.selskap_id), navn: item.navn,
          rolle: emptyToNull(item.rolle), e_post: emptyToNull(item.e_post),
          telefon: emptyToNull(item.telefon), linkedin: emptyToNull(item.linkedin),
          notater: emptyToNull(item.notater),
        });
      }
    }
    for (const item of prev) {
      if (!nextIds.has(item.id)) await dbDelete("kontakter", item.id);
    }
  }

  async function syncSalgsmuligheter(prev: Salgsmulighet[], next: Salgsmulighet[]) {
    const prevIds = new Set(prev.map(i => i.id));
    const nextIds = new Set(next.map(i => i.id));
    for (const item of next) {
      if (!prevIds.has(item.id)) {
        await dbUpsert("salgsmuligheter", {
          id: item.id, navn: item.navn, selskap_id: emptyToNull(item.selskap_id),
          kontakt_id: emptyToNull(item.kontakt_id), ansvarlig: emptyToNull(item.ansvarlig),
          status: emptyToNull(item.status), forventet_mrr: item.forventet_mrr, sla: item.sla,
          oppstartskostnad: item.oppstartskostnad, kontraktslengde_mnd: item.kontraktslengde_mnd,
          sannsynlighet: item.sannsynlighet, forventet_lukkedato: emptyToNull(item.forventet_lukkedato),
          vunnet_dato: emptyToNull(item.vunnet_dato), tapt_dato: emptyToNull(item.tapt_dato),
          tapsaarsak: emptyToNull(item.tapsaarsak), neste_steg: emptyToNull(item.neste_steg),
          notater: emptyToNull(item.notater), opprettet_dato: emptyToNull(item.opprettet_dato),
          sist_aktivitet: emptyToNull(item.sist_aktivitet), kilde: emptyToNull(item.kilde),
          partner_id: emptyToNull(item.partner_id), partner_provisjon: item.partner_provisjon,
          partner_kostnad: item.partner_kostnad, netto_inntekt: item.netto_inntekt,
          rolle_i_firma: emptyToNull(item.rolle_i_firma), use_case: emptyToNull(item.use_case),
          kontaktperson: emptyToNull(item.kontaktperson), e_post: emptyToNull(item.e_post),
          telefon: emptyToNull(item.telefon),
          videresendt_til_partner_id: emptyToNull(item.videresendt_til_partner_id),
          videresendt_dato: emptyToNull(item.videresendt_dato),
          pinned_notat: emptyToNull(item.pinned_notat),
          pinned_notat_av: emptyToNull(item.pinned_notat_av),
          pinned_notat_dato: emptyToNull(item.pinned_notat_dato),
          valgte_pakker: item.valgte_pakker || [],
          kontrakt_startdato: emptyToNull(item.kontrakt_startdato),
          // Eksplisitt lead→salg-relasjon; skrives bare ved oppretting, aldri ved senere oppdateringer.
          kilde_lead_id: emptyToNull(item.kilde_lead_id),
        });
      }
    }
    for (const item of next) {
      const old = prev.find(p => p.id === item.id);
      if (old && JSON.stringify(old) !== JSON.stringify(item)) {
        await dbUpdate("salgsmuligheter", item.id, {
          navn: item.navn, selskap_id: emptyToNull(item.selskap_id),
          kontakt_id: emptyToNull(item.kontakt_id), ansvarlig: emptyToNull(item.ansvarlig),
          status: emptyToNull(item.status), forventet_mrr: item.forventet_mrr, sla: item.sla,
          oppstartskostnad: item.oppstartskostnad, kontraktslengde_mnd: item.kontraktslengde_mnd,
          sannsynlighet: item.sannsynlighet, forventet_lukkedato: emptyToNull(item.forventet_lukkedato),
          vunnet_dato: emptyToNull(item.vunnet_dato), tapt_dato: emptyToNull(item.tapt_dato),
          tapsaarsak: emptyToNull(item.tapsaarsak), neste_steg: emptyToNull(item.neste_steg),
          notater: emptyToNull(item.notater), opprettet_dato: emptyToNull(item.opprettet_dato),
          sist_aktivitet: emptyToNull(item.sist_aktivitet), kilde: emptyToNull(item.kilde),
          partner_id: emptyToNull(item.partner_id), partner_provisjon: item.partner_provisjon,
          partner_kostnad: item.partner_kostnad, netto_inntekt: item.netto_inntekt,
          rolle_i_firma: emptyToNull(item.rolle_i_firma), use_case: emptyToNull(item.use_case),
          kontaktperson: emptyToNull(item.kontaktperson), e_post: emptyToNull(item.e_post),
          telefon: emptyToNull(item.telefon),
          videresendt_til_partner_id: emptyToNull(item.videresendt_til_partner_id),
          videresendt_dato: emptyToNull(item.videresendt_dato),
          pinned_notat: emptyToNull(item.pinned_notat),
          pinned_notat_av: emptyToNull(item.pinned_notat_av),
          pinned_notat_dato: emptyToNull(item.pinned_notat_dato),
          valgte_pakker: item.valgte_pakker || [],
          kontrakt_startdato: emptyToNull(item.kontrakt_startdato),
        });
      }
    }
    for (const item of prev) {
      if (!nextIds.has(item.id)) await dbDelete("salgsmuligheter", item.id);
    }
  }

  async function syncProsjekter(prev: Prosjekt[], next: Prosjekt[]) {
    const prevIds = new Set(prev.map(i => i.id));
    const nextIds = new Set(next.map(i => i.id));
    for (const item of next) {
      if (!prevIds.has(item.id)) {
        await dbUpsert("prosjekter", {
          id: item.id, prosjektnavn: item.prosjektnavn, selskap_id: emptyToNull(item.selskap_id),
          salgsmulighet_id: emptyToNull(item.salgsmulighet_id), ansvarlig: emptyToNull(item.ansvarlig),
          status: item.status, startdato: emptyToNull(item.startdato),
          forventet_go_live: emptyToNull(item.forventet_go_live), go_live_dato: emptyToNull(item.go_live_dato),
          oppstartskostnad: item.oppstartskostnad, oppstart_fakturert: item.oppstart_fakturert,
          oppstart_faktura_dato: emptyToNull(item.oppstart_faktura_dato), oppstart_betalt: item.oppstart_betalt,
          integrasjon: item.integrasjon, notater: emptyToNull(item.notater),
          onboarding_type: item.onboarding_type || "Selvbetjening",
          onboarding_steg: item.onboarding_steg || [],
          timepris: item.timepris ?? 1500,
          notater_ansvarlig: emptyToNull(item.notater_ansvarlig || ""),
          pinned_notat: emptyToNull(item.pinned_notat),
          pinned_notat_av: emptyToNull(item.pinned_notat_av),
          pinned_notat_dato: emptyToNull(item.pinned_notat_dato),
        });
      }
    }
    for (const item of next) {
      const old = prev.find(p => p.id === item.id);
      if (old && JSON.stringify(old) !== JSON.stringify(item)) {
        await dbUpdate("prosjekter", item.id, {
          prosjektnavn: item.prosjektnavn, selskap_id: emptyToNull(item.selskap_id),
          salgsmulighet_id: emptyToNull(item.salgsmulighet_id), ansvarlig: emptyToNull(item.ansvarlig),
          status: item.status, startdato: emptyToNull(item.startdato),
          forventet_go_live: emptyToNull(item.forventet_go_live), go_live_dato: emptyToNull(item.go_live_dato),
          oppstartskostnad: item.oppstartskostnad, oppstart_fakturert: item.oppstart_fakturert,
          oppstart_faktura_dato: emptyToNull(item.oppstart_faktura_dato), oppstart_betalt: item.oppstart_betalt,
          integrasjon: item.integrasjon, notater: emptyToNull(item.notater),
          onboarding_type: item.onboarding_type || "Selvbetjening",
          onboarding_steg: item.onboarding_steg || [],
          timepris: item.timepris ?? 1500,
          notater_ansvarlig: emptyToNull(item.notater_ansvarlig || ""),
          pinned_notat: emptyToNull(item.pinned_notat),
          pinned_notat_av: emptyToNull(item.pinned_notat_av),
          pinned_notat_dato: emptyToNull(item.pinned_notat_dato),
        });
      }
    }
    for (const item of prev) {
      if (!nextIds.has(item.id)) await dbDelete("prosjekter", item.id);
    }
  }

  async function syncOppgaver(prev: Oppgave[], next: Oppgave[]) {
    const prevIds = new Set(prev.map(i => i.id));
    const nextIds = new Set(next.map(i => i.id));
    for (const item of next) {
      if (!prevIds.has(item.id)) {
        await dbUpsert("oppgaver", {
          id: item.id, oppgave: item.oppgave, user_id: user?.id ?? null,
          lead_id: emptyToNull(item.lead_id), selskap_id: emptyToNull(item.selskap_id),
          salgsmulighet_id: emptyToNull(item.salgsmulighet_id), kontakt_id: emptyToNull(item.kontakt_id),
          ansvarlig: emptyToNull(item.ansvarlig),
          frist: emptyToNull(item.frist), frist_tid: emptyToNull(item.frist_tid), prioritet: item.prioritet,
          status: item.status, paaminnelse: item.paaminnelse, notater: emptyToNull(item.notater),
        });
      }
    }
    for (const item of next) {
      const old = prev.find(p => p.id === item.id);
      if (old && JSON.stringify(old) !== JSON.stringify(item)) {
        await dbUpdate("oppgaver", item.id, {
          oppgave: item.oppgave, lead_id: emptyToNull(item.lead_id),
          selskap_id: emptyToNull(item.selskap_id), salgsmulighet_id: emptyToNull(item.salgsmulighet_id),
          kontakt_id: emptyToNull(item.kontakt_id),
          ansvarlig: emptyToNull(item.ansvarlig), frist: emptyToNull(item.frist),
          frist_tid: emptyToNull(item.frist_tid),
          prioritet: item.prioritet, status: item.status,
          paaminnelse: item.paaminnelse, notater: emptyToNull(item.notater),
        });
      }
    }
    for (const item of prev) {
      if (!nextIds.has(item.id)) await dbDelete("oppgaver", item.id);
    }
  }

  async function syncPartnere(prev: Partner[], next: Partner[]) {
    const prevIds = new Set(prev.map(i => i.id));
    const nextIds = new Set(next.map(i => i.id));
    for (const item of next) {
      if (!prevIds.has(item.id)) {
        await dbUpsert("partnere", {
          id: item.id, partnernavn: item.partnernavn, partnertype: item.partnertype,
          kontaktperson: emptyToNull(item.kontaktperson), e_post: emptyToNull(item.e_post),
          telefon: emptyToNull(item.telefon), partnerstatus: item.partnerstatus,
          pipeline_status: item.pipeline_status, ansvarlig: emptyToNull(item.ansvarlig),
          provisjonsprosent: item.provisjonsprosent,
          provisjonstype: emptyToNull(item.provisjonstype),
          selskap_id: emptyToNull(item.selskap_id),
          opprettet_dato: emptyToNull(item.opprettet_dato), sist_aktivitet: emptyToNull(item.sist_aktivitet),
          notater: emptyToNull(item.notater),
        });
      }
    }
    for (const item of next) {
      const old = prev.find(p => p.id === item.id);
      if (old && JSON.stringify(old) !== JSON.stringify(item)) {
        await dbUpdate("partnere", item.id, {
          partnernavn: item.partnernavn, partnertype: item.partnertype,
          kontaktperson: emptyToNull(item.kontaktperson), e_post: emptyToNull(item.e_post),
          telefon: emptyToNull(item.telefon), partnerstatus: item.partnerstatus,
          pipeline_status: item.pipeline_status, ansvarlig: emptyToNull(item.ansvarlig),
          provisjonsprosent: item.provisjonsprosent,
          provisjonstype: emptyToNull(item.provisjonstype),
          selskap_id: emptyToNull(item.selskap_id),
          opprettet_dato: emptyToNull(item.opprettet_dato), sist_aktivitet: emptyToNull(item.sist_aktivitet),
          notater: emptyToNull(item.notater),
        });
      }
    }
    for (const item of prev) {
      if (!nextIds.has(item.id)) await dbDelete("partnere", item.id);
    }
  }

  // ID generator - uses crypto UUID now
  const generateId = useCallback((_prefix: string, _items: { id: string }[]) => {
    return crypto.randomUUID();
  }, []);

  // Convert lead → salgsmulighet + selskap + kontakt
  const konverterLead = useCallback((leadId: string, customNavn?: string, enrichment?: { orgnr?: string; bransje?: string; firmaadresse?: string; postadresse?: string }, valg?: { selskapId?: string; ansvarlig?: string; forventet_mrr?: number; forventet_lukkedato?: string }): string | undefined => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead) return undefined;
    const today = new Date().toISOString().split("T")[0];

    let selskapId = valg?.selskapId || selskaper.find(s => s.firmanavn.toLowerCase() === lead.firmanavn.toLowerCase())?.id;
    if (!selskapId) {
      selskapId = crypto.randomUUID();
      const nyttSelskap: Selskap = {
        id: selskapId, firmanavn: lead.firmanavn, bransje: enrichment?.bransje || "", kundeansvarlig: lead.ansvarlig,
        kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet",
        mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "",
        kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra",
        sist_aktivitet: today, neste_steg: "", notater: "",
        kilde: "Direkte salg", partner_id: "", lukkedato: "", domene: "", orgnr: enrichment?.orgnr || "",
        firmaadresse: enrichment?.firmaadresse || "", postadresse: enrichment?.postadresse || "",
        brreg: lead.brreg?.data?.orgnr ? lead.brreg : null,
      };
      updateSelskaper(prev => [...prev, nyttSelskap]);
    } else if (enrichment) {
      // Update existing selskap with enrichment data if fields are empty
      updateSelskaper(prev => prev.map(s => s.id === selskapId ? {
        ...s,
        ...(enrichment.orgnr && !s.orgnr ? { orgnr: enrichment.orgnr } : {}),
        ...(enrichment.bransje && !s.bransje ? { bransje: enrichment.bransje } : {}),
        ...(enrichment.firmaadresse && !s.firmaadresse ? { firmaadresse: enrichment.firmaadresse } : {}),
        ...(enrichment.postadresse && !s.postadresse ? { postadresse: enrichment.postadresse } : {}),
        ...(lead.brreg?.data?.orgnr && !s.brreg?.data?.orgnr ? { brreg: lead.brreg } : {}),
      } : s));
    }

    let kontaktId = kontakter.find(k => k.e_post.toLowerCase() === lead.e_post.toLowerCase())?.id;
    if (!kontaktId && lead.kontaktperson) {
      kontaktId = crypto.randomUUID();
      const nyKontakt: Kontakt = {
        id: kontaktId, selskap_id: selskapId, navn: lead.kontaktperson,
        e_post: lead.e_post, telefon: lead.telefon, rolle: lead.rolle_i_firma || "", linkedin: "", notater: "",
      };
      updateKontakter(prev => [...prev, nyKontakt]);
    }

    const smId = crypto.randomUUID();
    const nySm: Salgsmulighet = {
      id: smId, navn: customNavn || lead.use_case || lead.firmanavn, selskap_id: selskapId, kontakt_id: kontaktId || "",
      ansvarlig: valg?.ansvarlig || lead.ansvarlig, status: "Møte booket", forventet_mrr: valg?.forventet_mrr || 0, sla: 0, oppstartskostnad: 0,
      kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: valg?.forventet_lukkedato || "", vunnet_dato: "",
      tapt_dato: "", tapsaarsak: "", neste_steg: lead.neste_steg, notater: lead.notater,
      opprettet_dato: today, sist_aktivitet: today,
      kilde: "Direkte salg", partner_id: "", partner_provisjon: 0, partner_kostnad: 0, netto_inntekt: 0,
      rolle_i_firma: lead.rolle_i_firma || "", use_case: lead.use_case || "",
      kontaktperson: lead.kontaktperson || "", e_post: lead.e_post || "", telefon: lead.telefon || "",
      kontrakt_status: "Ikke sendt", kontrakt_signert_dato: "", dealbuilder_dokument_id: "", valgt_pakke: "", valgte_pakker: [],
      kilde_lead_id: leadId,
    };
    updateSalgsmuligheter(prev => [...prev, nySm]);

    updateLeads(prev => prev.map(l =>
      l.id === leadId ? { ...l, status: "Konvertert til salg" as LeadStatus, konvertert_til: "salg" as const, konvertert_dato: today, sist_aktivitet: today } : l
    ));
    varsleEtterLagring(salgsmuligheterSyncQueueRef, { hendelse: "lead_konvertert", salgsmulighet_id: smId, lead_id: leadId });
    return smId;
  }, [leads, selskaper, kontakter, updateLeads, updateSalgsmuligheter, updateSelskaper, updateKontakter, varsleEtterLagring]);

  const konverterTilPartner = useCallback((leadId: string, enrichment?: { orgnr?: string; bransje?: string; firmaadresse?: string; postadresse?: string }) => {
    const lead = leads.find(l => l.id === leadId);
    if (!lead) return;
    const today = new Date().toISOString().split("T")[0];

    // Create selskap for partner
    let selskapId = selskaper.find(s => s.firmanavn.toLowerCase() === lead.firmanavn.toLowerCase())?.id;
    if (!selskapId) {
      selskapId = crypto.randomUUID();
      const nyttSelskap: Selskap = {
        id: selskapId, firmanavn: lead.firmanavn, bransje: enrichment?.bransje || "", kundeansvarlig: lead.ansvarlig,
        kundestatus: "Ikke kunde", live_status: false, onboarding_status: "Ikke startet",
        mrr: 0, arr: 0, oppstartskostnad: 0, go_live_dato: "", kansellert_dato: "",
        kanselleringsaarsak: "", kanselleringsnotat: "", kundetilstand: "Bra",
        sist_aktivitet: today, neste_steg: "", notater: "",
        kilde: "Partner", partner_id: "", lukkedato: "", domene: "", orgnr: enrichment?.orgnr || "",
        firmaadresse: enrichment?.firmaadresse || "", postadresse: enrichment?.postadresse || "",
        brreg: lead.brreg?.data?.orgnr ? lead.brreg : null,
      };
      updateSelskaper(prev => [...prev, nyttSelskap]);
    } else if (enrichment) {
      updateSelskaper(prev => prev.map(s => s.id === selskapId ? {
        ...s,
        ...(enrichment.orgnr && !s.orgnr ? { orgnr: enrichment.orgnr } : {}),
        ...(enrichment.bransje && !s.bransje ? { bransje: enrichment.bransje } : {}),
        ...(enrichment.firmaadresse && !s.firmaadresse ? { firmaadresse: enrichment.firmaadresse } : {}),
        ...(enrichment.postadresse && !s.postadresse ? { postadresse: enrichment.postadresse } : {}),
        ...(lead.brreg?.data?.orgnr && !s.brreg?.data?.orgnr ? { brreg: lead.brreg } : {}),
      } : s));
    }

    const partnerId = crypto.randomUUID();
    const nyPartner: Partner = {
      id: partnerId, partnernavn: lead.firmanavn, partnertype: "Salgspartner",
      kontaktperson: lead.kontaktperson, e_post: lead.e_post, telefon: lead.telefon,
      partnerstatus: "Under onboarding", pipeline_status: "Ny partnermulighet",
      ansvarlig: lead.ansvarlig, provisjonsprosent: 0, provisjonstype: "",
      selskap_id: selskapId || "", opprettet_dato: today, sist_aktivitet: today, notater: lead.notater,
    };
    updatePartnere(prev => [...prev, nyPartner]);

    updateLeads(prev => prev.map(l =>
      l.id === leadId ? { ...l, status: "Konvertert til partner" as LeadStatus, konvertert_til: "partner" as const, konvertert_dato: today, sist_aktivitet: today } : l
    ));
  }, [leads, selskaper, updateLeads, updatePartnere, updateSelskaper]);

  const vinnSalgsmulighet = useCallback((smId: string, partnerId?: string | null) => {
    const sm = salgsmuligheter.find(s => s.id === smId);
    if (!sm) return;
    const today = new Date().toISOString().split("T")[0];

    updateSalgsmuligheter(prev => prev.map(s =>
      s.id === smId ? { ...s, status: "Vunnet" as const, vunnet_dato: today, sist_aktivitet: today, partner_id: partnerId ?? s.partner_id } : s
    ));

    const pId = crypto.randomUUID();
    const nyttProsjekt: Prosjekt = {
      id: pId, prosjektnavn: sm.navn, selskap_id: sm.selskap_id, salgsmulighet_id: smId,
      ansvarlig: sm.ansvarlig, status: "Ny", startdato: today, forventet_go_live: "",
      go_live_dato: "", oppstartskostnad: sm.oppstartskostnad, oppstart_fakturert: false,
      oppstart_faktura_dato: "", oppstart_betalt: false, integrasjon: "Ingen", notater: "",
      onboarding_type: "Selvbetjening", onboarding_steg: [], timepris: 1500, notater_ansvarlig: "",
    };
    updateProsjekter(prev => [...prev, nyttProsjekt]);

    updateSelskaper(prev => prev.map(s =>
      s.id === sm.selskap_id ? {
        ...s, kundestatus: "Pilot" as const, live_status: false,
        onboarding_status: "Ikke startet" as const,
        mrr: sm.forventet_mrr, arr: sm.forventet_mrr * 12,
        oppstartskostnad: sm.oppstartskostnad, sist_aktivitet: today,
        lukkedato: today,
        partner_id: partnerId !== undefined ? (partnerId || "") : s.partner_id,
      } : s
    ));

    varsleEtterLagring(salgsmuligheterSyncQueueRef, { hendelse: "deal_vunnet", salgsmulighet_id: smId });
  }, [salgsmuligheter, updateSalgsmuligheter, updateProsjekter, updateSelskaper, varsleEtterLagring]);

  const tapSalgsmulighet = useCallback((smId: string, tapsaarsak: Salgsmulighet["tapsaarsak"]) => {
    const today = new Date().toISOString().split("T")[0];
    updateSalgsmuligheter(prev => prev.map(s =>
      s.id === smId ? { ...s, status: "Tapt" as const, tapt_dato: today, tapsaarsak, sist_aktivitet: today } : s
    ));
  }, [updateSalgsmuligheter]);

  const settProsjektLive = useCallback(async (pId: string) => {
    const prosjekt = prosjekter.find(p => p.id === pId);
    if (!prosjekt) return;
    const today = new Date().toISOString().split("T")[0];

    updateProsjekter(prev => prev.map(p =>
      p.id === pId ? { ...p, status: "Live" as const, go_live_dato: today } : p
    ));

    updateSelskaper(prev => prev.map(s =>
      s.id === prosjekt.selskap_id ? {
        ...s, kundestatus: "Live" as const, live_status: true,
        onboarding_status: "Ferdig" as const,
        go_live_dato: s.go_live_dato || today, sist_aktivitet: today,
      } : s
    ));

    // Auto-delete KB files from storage when project goes live
    try {
      const { data: files } = await supabase.storage.from("projekt-kb").list(pId);
      if (files && files.length > 0) {
        const paths = files.map(f => `${pId}/${f.name}`);
        await supabase.storage.from("projekt-kb").remove(paths);
      }
    } catch (err) {
      console.warn("Could not clean KB files:", err);
    }

    // Logg aktivitet og varsle kundeansvarlig
    const selskap = selskaper.find(s => s.id === prosjekt.selskap_id);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData?.session?.user?.id ?? null;
      const { data: profilRader } = await supabase.from("profiles").select("user_id, display_name");
      const utforer = profilRader?.find(p => p.user_id === userId)?.display_name || "en kollega";

      await loggAktivitet({
        logg: "notat",
        target: { selskap_id: prosjekt.selskap_id, prosjekt_id: pId },
        tittel: "Kunde satt live",
        notat: `Kunde satt live av ${utforer}`,
      });

      const ansvarligId = profilRader?.find(p => p.display_name === selskap?.kundeansvarlig)?.user_id;
      if (ansvarligId) {
        await supabase.from("varsler").insert({
          user_id: ansvarligId,
          type: "kunde_live",
          tittel: "Kunde er live",
          beskrivelse: `${selskap?.firmanavn ?? "Kunden"} er nå live!`,
          fra_user_id: userId,
          lenke: `/selskaper/${prosjekt.selskap_id}`,
        });
      }
    } catch (err) {
      console.warn("Kunne ikke logge go-live:", err);
    }

    varsleEtterLagring(selskaperSyncQueueRef, {
      hendelse: "kunde_live",
      selskap_id: prosjekt.selskap_id,
      prosjekt_id: pId,
    });
  }, [prosjekter, selskaper, updateProsjekter, updateSelskaper, varsleEtterLagring]);

  const kansellerSelskap = useCallback((selskapId: string, aarsak: Selskap["kanselleringsaarsak"], notat: string) => {
    const today = new Date().toISOString().split("T")[0];
    updateSelskaper(prev => prev.map(s =>
      s.id === selskapId ? {
        ...s, kundestatus: "Kansellert" as const, live_status: false,
        kansellert_dato: today, kanselleringsaarsak: aarsak, kanselleringsnotat: notat,
        sist_aktivitet: today,
      } : s
    ));
  }, [updateSelskaper]);

  const slettSelskap = useCallback((selskapId: string): boolean => {
    const knyttedeSm = salgsmuligheter.filter(sm => sm.selskap_id === selskapId);
    const knyttedeProsjekter = prosjekter.filter(p => p.selskap_id === selskapId);

    if (knyttedeSm.length > 0 || knyttedeProsjekter.length > 0) {
      const deler = [
        knyttedeSm.length > 0 ? `${knyttedeSm.length} salgsmulighet${knyttedeSm.length === 1 ? "" : "er"}` : null,
        knyttedeProsjekter.length > 0 ? `${knyttedeProsjekter.length} prosjekt${knyttedeProsjekter.length === 1 ? "" : "er"}` : null,
      ].filter(Boolean).join(" og ");
      toast.error("Kan ikke slette selskapet", {
        description: `Selskapet har ${deler} knyttet til seg. Flytt eller slett disse først.`,
      });
      return false;
    }

    // Contacts follow the company (archived to deleted_items via dbDelete)
    const knyttedeKontakter = kontakter.filter(k => k.selskap_id === selskapId);
    if (knyttedeKontakter.length > 0) {
      updateKontakter(prev => prev.filter(k => k.selskap_id !== selskapId));
      // Remove the company only after the contacts are gone in the database,
      // so no rows are left pointing at a deleted company.
      kontakterSyncQueueRef.current = kontakterSyncQueueRef.current.then(() => {
        updateSelskaper(prev => prev.filter(s => s.id !== selskapId));
      });
    } else {
      updateSelskaper(prev => prev.filter(s => s.id !== selskapId));
    }
    return true;
  }, [salgsmuligheter, prosjekter, kontakter, updateKontakter, updateSelskaper]);

  const angreTilSalgsmulighet = useCallback((selskapId: string) => {
    const today = new Date().toISOString().split("T")[0];
    // Find linked salgsmuligheter that were won for this selskap
    const vunnetSm = salgsmuligheter.filter(sm => sm.selskap_id === selskapId && sm.status === "Vunnet");
    // Reopen them back to "Kontrakt sendt"
    if (vunnetSm.length > 0) {
      updateSalgsmuligheter(prev => prev.map(sm =>
        sm.selskap_id === selskapId && sm.status === "Vunnet"
          ? { ...sm, status: "Kontrakt sendt" as SalgsmulighetStatus, vunnet_dato: "", sist_aktivitet: today }
          : sm
      ));
    }
    // Remove auto-created projects linked to these salgsmuligheter
    const smIds = new Set(vunnetSm.map(sm => sm.id));
    updateProsjekter(prev => prev.filter(p => !smIds.has(p.salgsmulighet_id)));
    // Reset selskap back to "Ikke kunde"
    updateSelskaper(prev => prev.map(s =>
      s.id === selskapId ? {
        ...s, kundestatus: "Ikke kunde" as const, live_status: false,
        onboarding_status: "Ikke startet" as const,
        mrr: 0, arr: 0, oppstartskostnad: 0, lukkedato: "",
        sist_aktivitet: today,
      } : s
    ));
  }, [salgsmuligheter, updateSalgsmuligheter, updateProsjekter, updateSelskaper]);

  const konverterSelskapTilPartner = useCallback((selskapId: string) => {
    const selskap = selskaper.find(s => s.id === selskapId);
    if (!selskap) return;
    const today = new Date().toISOString().split("T")[0];

    const primaerKontakt = kontakter.find(k => k.selskap_id === selskapId);

    const partnerId = crypto.randomUUID();
    const nyPartner: Partner = {
      id: partnerId, partnernavn: selskap.firmanavn, partnertype: "Salgspartner",
      kontaktperson: primaerKontakt?.navn || "", e_post: primaerKontakt?.e_post || "",
      telefon: primaerKontakt?.telefon || "",
      partnerstatus: "Under onboarding", pipeline_status: "Ny partnermulighet",
      ansvarlig: selskap.kundeansvarlig, provisjonsprosent: 0, provisjonstype: "",
      selskap_id: selskapId, opprettet_dato: today, sist_aktivitet: today, notater: selskap.notater,
    };
    updatePartnere(prev => [...prev, nyPartner]);
  }, [selskaper, kontakter, updatePartnere]);

  return {
    leads, salgsmuligheter, prosjekter, selskaper, kontakter, oppgaver, partnere,
    updateLeads, updateSalgsmuligheter, updateProsjekter, updateSelskaper, updateKontakter, updateOppgaver, updatePartnere,
    konverterLead, konverterTilPartner, vinnSalgsmulighet, tapSalgsmulighet, settProsjektLive, kansellerSelskap,
    varsleProsjektTildelt, varsleOppgaveTildelt,
    slettSelskap, konverterSelskapTilPartner, angreTilSalgsmulighet,
    generateId, loaded, refresh,
  };
}

export function CrmProvider({ children }: { children: ReactNode }) {
  const store = useCrmStoreInternal();
  return createElement(CrmContext.Provider, { value: store }, children);
}

export function useCrmStore() {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error("useCrmStore must be used within CrmProvider");
  return ctx;
}
