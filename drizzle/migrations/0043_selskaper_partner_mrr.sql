ALTER TABLE public.selskaper
  ADD COLUMN IF NOT EXISTS partner_mrr numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS partner_arr numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS partner_mrr_kilde text;
COMMENT ON COLUMN public.selskaper.partner_mrr IS 'Snakks partnerinntekt per måned (fakturert via partner). Adskilt fra mrr, som er direkte-MRR.';
COMMENT ON COLUMN public.selskaper.partner_arr IS 'Snakks partnerinntekt per år. Synkroniseres som partner_mrr * 12 ved redigering.';
COMMENT ON COLUMN public.selskaper.partner_mrr_kilde IS 'Kilde for partner_mrr og hva som gjenstår å avklare.';