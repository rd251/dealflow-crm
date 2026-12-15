CREATE TABLE public.partner_mrr_revisjoner (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL REFERENCES public.partnere(id) ON DELETE RESTRICT,
  maaned date NOT NULL CHECK (date_trunc('month', maaned)::date = maaned),
  partner_mrr numeric(14,2) NOT NULL CHECK (partner_mrr >= 0),
  partner_arr numeric(14,2) NOT NULL CHECK (partner_arr >= 0),
  fakturanr text,
  grunnlag text NOT NULL DEFAULT '',
  opprettet_av uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (partner_id, maaned)
);

COMMENT ON TABLE public.partner_mrr_revisjoner IS 'Månedlig Partner-MRR/-ARR på partnernivå (run-rate). Nyeste måned per partner overstyrer summen av selskaper.partner_mrr for partnerens Live-kunder; den legges aldri oppå.';

GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_mrr_revisjoner TO authenticated;
GRANT ALL ON public.partner_mrr_revisjoner TO service_role;

ALTER TABLE public.partner_mrr_revisjoner ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Interne kan se partnerrevisjoner" ON public.partner_mrr_revisjoner
  FOR SELECT TO authenticated USING ((select public.er_intern((select auth.uid()))));
CREATE POLICY "Redigerende kan legge til partnerrevisjoner" ON public.partner_mrr_revisjoner
  FOR INSERT TO authenticated WITH CHECK ((select public.kan_redigere_crm((select auth.uid()))));
CREATE POLICY "Redigerende kan endre partnerrevisjoner" ON public.partner_mrr_revisjoner
  FOR UPDATE TO authenticated USING ((select public.kan_redigere_crm((select auth.uid())))) WITH CHECK ((select public.kan_redigere_crm((select auth.uid()))));
CREATE POLICY "Redigerende kan slette partnerrevisjoner" ON public.partner_mrr_revisjoner
  FOR DELETE TO authenticated USING ((select public.kan_redigere_crm((select auth.uid()))));

CREATE TRIGGER partner_mrr_revisjoner_updated_at BEFORE UPDATE ON public.partner_mrr_revisjoner
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.partner_mrr_revisjoner (partner_id, maaned, partner_mrr, partner_arr, fakturanr, grunnlag)
SELECT p.id, DATE '2026-12-01', 23530.38, 282364.56, '10431',
  'Tripletex faktura #10431 datert 01.12.2026: ringeminutter 23 530,38 kr eks. mva. Fakturert desember, forbruksperiode uavklart. Run-rate fra siste månedsfaktura – ikke garantert kontraktsfestet inntekt.'
FROM public.partnere p WHERE p.id = '4c11db1a-1362-4161-b46c-399d7f23db73';