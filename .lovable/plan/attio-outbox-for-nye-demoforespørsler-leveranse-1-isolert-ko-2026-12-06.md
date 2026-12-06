# Attio-outbox for nye demoforespørsler – leveranse 1: isolert kode og tester

## Funn i dag (lest i koden og databasen)

- **Nettskjema → `lead-intake`**: offentlig, uten signatur. Gjør `INSERT` i `leads` med `kilde` fra skjemaet eller AI-gjetting. **Ingen betrodd event-ID eller type** finnes i dag.
- **Meta Instant Form → `meta-lead-webhook` → `meta_lead_events` → `meta-lead-worker`**: Metas signatur sjekkes, unik `leadgen_id`. Workeren henter leadet fra Meta, sjekker godkjent side, lagrer `form_id` og setter `done`. **Betrodd ID = `leadgen_id`, betrodd type = `form_id` hentet fra Meta.**
- `meta-leads-admin` legger gamle leads i kø med `raw_change.source = 'admin_backfill'` (gammel import – skal utelukkes).
- **Velkomstutsending**: `lead-velkomst` og `crm-varsel` er **slått av**; triggeren `trg_lead_velkomst` finnes ikke lenger (bekreftet).
- Attio er ikke koblet til prosjektet.

## Avgrensning for leveranse 1

Urørt: alle produksjonsruter, Edge Functions, triggere, cron, databaseskjema, `supabase/migrations`, AGENTS.md, Meta CAPI, telefoni, Unifon, DealBuilder. Ingen secrets, nøkler, nettverk, provider eller kundedata. Ingen publisering.

## Leveranse 1 – innhold

Ren TypeScript i en egen mappe som ingen produksjonskode importerer, f.eks. `attio-outbox/` i prosjektroten (utenfor `supabase/functions`, så den kan ikke rulles ut):

1. **`protokoll.ts`** – typer og validering: `event_type = snakk.inbound_demo.v1`, `source ∈ {website_demo, meta_demo}`, `event_id`, `request_id`. Ukjent kilde/type → avvist.
2. **`signatur.ts`** – HMAC-SHA256 over tidsstempel + rå body, ±5 min vindu, konstant-tids sammenligning, feiler lukket ved manglende header/hemmelighet. Hemmelighet sendes inn som parameter (testverdi i testene).
3. **`dataminimering.ts`** – bygger utgående melding med bare nødvendige felt (e-post for eksakt oppslag, request_id, kilde, tidspunkt); `trygLogg()` fjerner e-post, navn, telefon og fritekst – logger bare ID-er, status og koder.
4. **`outbox-regler.ts`** – rene funksjoner:
   - nøkkel = `kilde + event_id` (replay gir samme nøkkel → ingen ny rad),
   - avvis: usignert nettskjema, `admin_backfill`/import, Meta-event ikke `done`, `form_id` ikke godkjent, mottatt før `akseptert_fra` (historisk), lokal lagring ikke bekreftet, sperret kontakt (hash av e-post),
   - retry: maks 5 forsøk, backoff 1/5/15/60/240 min, 429/5xx → prøv igjen, øvrige 4xx → `failed`.
5. **`attio-adapter.ts`** – grensesnitt + **frakoblet mock-adapter** (ingen fetch). Utfall:
   - eksakt én person → opprett intern oppgave, deretter **verifiser** ved å lese oppgaven tilbake; bare da `sendt`. 2xx uten bekreftet oppgave → `uverifisert` (prøves/kontrolleres igjen, aldri bokført som opprettet),
   - ingen eller flere treff → `avvik` med årsakskode (havner i avvikslisten, forsvinner ikke); aldri gjetning av eier eller selskap.
6. **`forslag.sql`** (ikke-kjørbar artefakt, kommentert ut, i `attio-outbox/forslag/`): tabell `attio_outbox` med `UNIQUE(source, event_id)`, `attio_avvik`, `attio_state` (aktiv=false, pauset, akseptert_fra, godkjente form_id-er, sperreliste), enqueue-RPC kun for service role, claim med lease. Ingen GRANT til anon.

## Syntetiske tester (vitest, lokalt, uten nettverk)

- Nytt signert nettskjema → én kø-nøkkel, godkjent.
- Replay samme event-ID → samme nøkkel, ingen ny rad.
- Historisk (før aktivering) og `admin_backfill` → avvist.
- Ukjent kilde/type, usignert, feil signatur, utløpt tidsstempel → avvist.
- Meta-skjema ikke godkjent → avvist.
- Mock: 500/429 → retry til maks 5; 400 → failed.
- Mock: 2xx men oppgaven kan ikke leses tilbake → `uverifisert`, ikke `sendt`.
- Mock: ingen/flere personer → `avvik` med årsak.
- Sperret kontakt → blokkert, adapteren kalles ikke.
- Loggtest: ingen e-post, navn eller telefon i loggutdata.

Kjøres med prosjektets testkommando; ingen deploy.

## Aktivering senere (dokumentert i `attio-outbox/README.md`, ikke gjort nå)

1. Koble Attio via den native, avgrensede flyten for interne oppgaver (kun lese personer + opprette/lese oppgaver), ikke bredt API for notater. Ingen nye nøkler før du godkjenner.
2. Kjør `forslag.sql` som egen migrasjon etter ny godkjenning; `aktiv=false`.
3. Signering på nettsiden + små kall etter vellykket lagring i `lead-intake` og `meta-lead-worker`.
4. Worker + cron, test mot én syntetisk Attio-person, deretter `aktiv=true`, `akseptert_fra=now()`.
5. Avvikslisten vises for intern oppfølging; ukjente kontakter blir liggende der til de behandles.

**Rollback**: `pauset=true` (kø bevares) → fjern cron og sett `aktiv=false`. Eksisterende flyt påvirkes aldri.
