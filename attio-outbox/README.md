# Attio-outbox (leveranse 1 – isolert)

Ren kode og syntetiske tester. **Ikke koblet til appen, ikke en Edge Function, ingen databaseendring, ingen nøkler, ingen nettverk.**

- `protokoll.ts` – `snakk.inbound_demo.v1`, `website_demo` | `meta_demo`, `event_id`, `request_id`.
- `signatur.ts` – HMAC-SHA256 (`t=<sek>,v1=<hex>`), ±5 min, konstant-tid, feiler lukket.
- `dataminimering.ts` – kun e-post + sporings-ID ut; `trygLogg` slipper aldri persondata.
- `outbox-regler.ts` – køregler (historisk, import, usignert, ikke lagret, skjema ikke godkjent), replay-nøkkel, sperreliste, retry maks 5.
- `attio-adapter.ts` – avgrenset grensesnitt (finn person, opprett/les oppgave) og frakoblet `MockAttio`.
- `forslag/attio_outbox.sql.txt` – ikke-kjørbart SQL-forslag.

Test: `bunx vitest run --config attio-outbox/vitest.config.ts`

## Kilder (dagens CRM)
- Nettskjema: `lead-intake` har i dag ingen signatur/event-ID → må signeres før noe køes.
- Meta: betrodd ID = `leadgen_id`, type = `form_id` hentet fra Meta av `meta-lead-worker`. `admin_backfill` = import, utelukkes.
- Velkomstutsending (`lead-velkomst`, `crm-varsel`) er slått av.

## Aktivering senere (krever ny godkjenning per steg)
1. Koble Attio via native, avgrenset flyt: lese personer + opprette/lese interne oppgaver. Ikke notater, ikke skrive personer/selskaper.
2. Kjør SQL-forslaget som migrasjon med `aktiv=false`.
3. Nettsiden signerer; ett RPC-kall etter vellykket lagring i `lead-intake` (kun signerte) og `meta-lead-worker` (kun nye leads).
4. Worker + cron; test mot én syntetisk Attio-person; så `aktiv=true`, `akseptert_fra=now()`.

## Avvik
Ingen person, flere personer, eller 2xx uten at oppgaven kan leses tilbake → status `avvik`/`uverifisert` i `attio_avvik`. Raden blir liggende til noen behandler den. Kun `sendt` når oppgaven er lest tilbake med samme `request_id`.

## Rollback
`pauset=true` (kø bevares) → fjern cron, `aktiv=false`. Dagens lead-flyt påvirkes aldri.
