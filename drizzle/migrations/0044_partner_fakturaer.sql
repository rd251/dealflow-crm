CREATE TABLE public.partner_fakturaer (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL REFERENCES public.partnere(id) ON DELETE RESTRICT,
  fakturanr text NOT NULL,
  fakturadato date NOT NULL,
  fakturamottaker text,
  periode text,
  inntektstype text NOT NULL CHECK (inntektstype IN ('Ringeminutter','Konsulentarbeid','Etablering','Kreditering','Annet')),
  belop_eks_mva numeric(14,2) NOT NULL,
  minutter numeric(14,2),
  korrigerer_fakturanr text,
  korrigerer_type text CHECK (korrigerer_type IS NULL OR korrigerer_type IN ('Ringeminutter','Konsulentarbeid','Etablering','Annet')),
  status text NOT NULL DEFAULT 'Bekreftet' CHECK (status IN ('Bekreftet','Må avklares')),
  kilde text NOT NULL DEFAULT '',
  opprettet_av uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.partner_fakturaer IS 'Fakturert partneromsetning per faktura og inntektstype. Adskilt fra kontraktsfestet partner_mrr/partner_arr på selskaper; skal aldri annualiseres automatisk.';

CREATE INDEX partner_fakturaer_partner_dato_idx ON public.partner_fakturaer (partner_id, fakturadato DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_fakturaer TO authenticated;
GRANT ALL ON public.partner_fakturaer TO service_role;

ALTER TABLE public.partner_fakturaer ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Interne kan se partnerfakturaer" ON public.partner_fakturaer
  FOR SELECT TO authenticated USING ((select public.er_intern((select auth.uid()))));
CREATE POLICY "Redigerende kan legge til partnerfakturaer" ON public.partner_fakturaer
  FOR INSERT TO authenticated WITH CHECK ((select public.kan_redigere_crm((select auth.uid()))));
CREATE POLICY "Redigerende kan endre partnerfakturaer" ON public.partner_fakturaer
  FOR UPDATE TO authenticated USING ((select public.kan_redigere_crm((select auth.uid())))) WITH CHECK ((select public.kan_redigere_crm((select auth.uid()))));
CREATE POLICY "Redigerende kan slette partnerfakturaer" ON public.partner_fakturaer
  FOR DELETE TO authenticated USING ((select public.kan_redigere_crm((select auth.uid()))));

CREATE TRIGGER partner_fakturaer_updated_at BEFORE UPDATE ON public.partner_fakturaer
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.partner_fakturaer
  (partner_id, fakturanr, fakturadato, fakturamottaker, periode, inntektstype, belop_eks_mva, minutter, korrigerer_fakturanr, korrigerer_type, status, kilde)
SELECT p.id, v.fakturanr, v.fakturadato::date, v.mottaker, v.periode, v.inntektstype, v.belop::numeric, v.minutter::numeric, v.korr_nr, v.korr_type, v.status, v.kilde
FROM public.partnere p
CROSS JOIN (VALUES
  ('10431','2026-12-01','Unifon AS',NULL,'Ringeminutter','23530.38','9412.15',NULL,NULL,'Bekreftet','Tripletex faktura 10431: white-label/ringeminutter, 9 412,15 min. Variabel bruk – ikke kontraktsfestet fast MRR eller ARR. Forbruksperiode ikke oppgitt.'),
  ('10410','2026-11-02','Unifon AS','August–oktober 2026','Ringeminutter','14547.50',NULL,NULL,NULL,'Bekreftet','Tripletex faktura 10410: ringeminutter brukt august–oktober (1 390 + 2 277,50 + 10 880). Fakturert 02.11.'),
  ('10410','2026-11-02','Unifon AS',NULL,'Konsulentarbeid','9312.50',NULL,NULL,NULL,'Bekreftet','Tripletex faktura 10410: øvrig konsulent-/agentarbeid.'),
  ('10435','2026-12-01','Unifon AS',NULL,'Konsulentarbeid','6451.70',NULL,NULL,NULL,'Bekreftet','Tripletex faktura 10435: konsulentarbeid. Kreditert i sin helhet av kreditnota 10441.'),
  ('10441','2026-12-15','Unifon AS',NULL,'Kreditering','-6451.70',NULL,'10435','Konsulentarbeid','Bekreftet','Tripletex kreditnota 10441: krediterer faktura 10435 helt. Netto for oppdraget = 0 kr.'),
  ('10354','2026-06-05','Unifon AS',NULL,'Etablering','150000.00',NULL,NULL,NULL,'Må avklares','Tripletex faktura 10354: white-label-etablering, «delbetaling 1 av 2». Samme tekst som 10375 – mulig duplikat. Ikke MRR.'),
  ('10375','2026-09-08','Unifon AS',NULL,'Etablering','150000.00',NULL,NULL,NULL,'Må avklares','Tripletex faktura 10375: white-label-etablering, «delbetaling 1 av 2». Samme tekst som 10354 – mulig duplikat. Ikke MRR.'),
  ('10387','2026-09-29','Unifon Salg AS',NULL,'Annet','33600.00',NULL,NULL,NULL,'Bekreftet','Tripletex faktura 10387: «Motty AS - Mobilabb». Egen fakturamottaker (Unifon Salg AS) og eget arbeid – ikke Unifon AS sin månedlige MRR.')
) AS v(fakturanr, fakturadato, mottaker, periode, inntektstype, belop, minutter, korr_nr, korr_type, status, kilde)
WHERE p.id = '4c11db1a-1362-4161-b46c-399d7f23db73';