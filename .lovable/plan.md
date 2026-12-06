# Attio-outbox for nye demoforespørsler (avskrudd ved levering)

## Funn i dag (lest i koden og databasen)

- **Nettskjema → `lead-intake`**: offentlig, ingen innlogging eller signatur. Tar imot vilkårlig JSON, gjør `INSERT` i `leads` med `kilde` fra skjemaet eller AI-gjetting. **Det finnes ingen betrodd event-ID eller type** – hvem som helst som kjenner adressen kan opprette et lead. Kilden kan derfor ikke stoles på uten endring.
- **Meta Instant Form → `meta-lead-webhook` → `meta_lead_events` → `meta-lead-worker`**: webhooken sjekker Metas signatur (`x-hub-signature-256`) og legger i kø med unik `leadgen_id`. Workeren henter leadet fra Meta (Graph), sjekker side mot godkjent liste og lagrer `form_id`/`form_name` og `lead_id`, og setter status `done`. **Betrodd ID = `leadgen_id`, betrodd type = `form_id` hentet fra Meta**, ikke fra webhook-teksten.
- `meta-leads-admin` kan legge gamle leads i kø (`raw_change.source = 'admin_backfill'`) – dette er en «gammel import» og skal utelukkes.
- **Velkomstutsending**: skjedde i `lead-velkomst` (og varsel via `crm-varsel`). Begge er **slått av** (`serveUtenAutoEpost`), triggeren `trg_lead_velkomst` finnes ikke lenger (bekreftet: triggere på `leads` er bare brevo, changelog, auto-link, meta-capi, updated_at). Merk: `trg_brevo_sync` sender fortsatt alle leads til Brevo – ikke rørt her.
- Attio er ikke koblet til prosjektet i dag (må kobles ved aktivering).

## Mål

Én holdbar outbox som sender kun **verifiserte, nye** nettsidedemoer og **valgte** Meta-demoskjema til Attio, etter at leadet er lagret lokalt. Leveres **av**. Ingen e-post, ingen endring av Meta CAPI, eksisterende kilder eller annen produksjon (telefoni, Unifon, DealBuilder).

```text
Nettskjema --signert (HMAC)--> lead-intake --lagrer lead--> RPC attio_legg_i_ko('website_demo', event_id)
Meta --signatur--> webhook --> worker --lagrer lead + status done--> RPC attio_legg_i_ko('meta_demo', leadgen_id)
                                                     |
                                       attio_outbox (unik kilde+event_id)
                                                     |
                     attio-worker (cron, kun når aktivert) --> Attio (kun eksakt e-postmatch)
```

## Steg

1. **Nettskjema-attestering (additivt, bakoverkompatibelt)**: `lead-intake` godtar valgfritt `X-Snakk-Signature` (HMAC-SHA256 over tidsstempel + rå body, ±5 min, konstant-tids sammenligning) med `event_id` (UUID fra nettsiden) og `event_type=snakk.inbound_demo.v1`. Usignerte kall lagres som før, men legges **aldri** i Attio-køen. Ny hemmelighet `WEBSITE_FORM_SIGNING_SECRET`.
2. **Ny tabell `attio_outbox`** (additiv migrasjon): `source` ('website_demo'|'meta_demo'), `event_id`, `request_id` (uuid), `lead_id`, `status` (pending/processing/sent/blocked/failed/skipped), `attempts`, `next_attempt_at`, `locked_until`, `claim_token`, `last_error_kode` (kun kode, aldri persondata), `attio_person_id`, tider. `UNIQUE (source, event_id)`. RLS på, ingen skrivepolicy for brukere; interne kan lese status uten persondata.
3. **Tilstand og sperrer `attio_state`**: `aktiv=false`, `pauset`, `akseptert_fra` (tidsstempel satt ved aktivering), godkjente Meta-`form_id`-er (liste, tom = ingen), og sperreliste (hash av e-post) for kontakter som ikke skal sendes.
4. **Enqueue kun via én SECURITY DEFINER-RPC `attio_legg_i_ko`**, kalt eksplisitt etter vellykket lagring – **ingen trigger på generelle INSERTs**. Avviser: ukjent kilde, manglende/ugyldig event-ID, lead som ikke finnes, Meta-event som ikke er `done`, `admin_backfill`, `form_id` ikke godkjent, mottatt før `akseptert_fra` (historisk). `ON CONFLICT DO NOTHING` = replay trygg. Kun service role får `EXECUTE`.
5. **`attio-worker`** (egen funksjon, egen cron hvert 5. min via eksisterende `cron-auth`): returnerer straks hvis `aktiv=false` eller `pauset`. Claimer én rad med lease (mønster fra `meta_capi_claim`), sjekker sperreliste på nytt, slår opp Attio-person på **eksakt** e-post (`email_addresses`). Én treff → legg til notat/listeoppføring med `request_id` som idempotensnøkkel. Ingen treff eller flere treff → `skipped` (ingen oppretting, ingen eier- eller selskapsgjetting). Retries: maks 5 med eksponentiell backoff (1, 5, 15, 60, 240 min), 4xx unntatt 429 → `failed` straks. Logger bare rad-ID, status og HTTP-kode.
6. **Minste tillatelse**: Attio-tilgang med kun `record_permission:read`, `note:read-write` (evt. `list_entry:read-write` hvis liste ønskes) – ikke skrive personer/selskaper. Nøkkelen finnes bare i `attio-worker`. `lead-intake` og Meta-worker får ingen Attio-tilgang.
7. **Små endringer i eksisterende kilder**: én RPC-linje etter vellykket lagring i `lead-intake` (kun signerte) og i `meta-lead-worker` (kun når leadet faktisk ble opprettet). Ingen endring i Meta-mottak, CAPI eller e-post. Feil i RPC svelges og påvirker aldri lagringen.

## Tester (syntetiske, ingen ekte leaddata)

Deno-tester for delte regler + SQL-test mot RPC med falske verdier:
- Nytt signert nettskjema → én pending-rad.
- Replay av samme event-ID → fortsatt én rad.
- Historisk (før `akseptert_fra`) og `admin_backfill` → avvist.
- Ukjent kilde, usignert eller feil signatur, utløpt tidsstempel → avvist.
- Meta-skjema som ikke er godkjent → avvist.
- Attio svarer 500/429 → retry med backoff, stopper etter 5; 400 → failed.
- Sperret kontakt → blocked, ingen kall til Attio.
- Ingen/flere personer i Attio → skipped, ingen oppretting.
- Logg-test: ingen e-post, navn eller telefon i logglinjer.

## Aktivering (i rekkefølge)

1. Koble Attio (minste tillatelse), legg inn signeringshemmelighet, del den med nettsiden.
2. Nettsiden begynner å signere; sjekk at nye rader blir pending mens `aktiv=false`.
3. Velg godkjente Meta-skjema i `attio_state`.
4. Kjør worker én gang manuelt mot én syntetisk Attio-testperson.
5. Sett `aktiv=true` og `akseptert_fra=now()`; overvåk første døgn.

## Rollback

- Øyeblikkelig: `pauset=true` (worker gjør ingenting, køen bevares).
- Full: fjern cron-jobben, sett `aktiv=false`; RPC-kallene blir no-op. Tabellene blir stående (additivt). Usignerte nettskjema og Meta-flyt virker som før hele tiden.

## Tekniske detaljer

- Filer: ny migrasjon, `supabase/functions/attio-worker/`, `_shared/attio-outbox.ts` (regler, speilet i test), `_shared/form-signatur.ts`; små endringer i `lead-intake` og `meta-lead-worker`.
- Ny AGENTS.md-regel om at Attio kun fylles via outbox-RPC etter lokal lagring.
