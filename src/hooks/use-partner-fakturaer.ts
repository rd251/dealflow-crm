import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { PartnerFaktura } from "@/lib/partner-fakturering";

const KEY = "partner_fakturaer";
const KOLONNER = "id, partner_id, fakturanr, fakturadato, fakturamottaker, periode, inntektstype, belop_eks_mva, minutter, korrigerer_fakturanr, korrigerer_type, status, kilde";

const tilRad = (r: any): PartnerFaktura => ({ ...r, belop_eks_mva: Number(r.belop_eks_mva) || 0, minutter: r.minutter == null ? null : Number(r.minutter) });

/** Partnerfakturaer for én partner, eller alle partnere når partnerId utelates. */
export function usePartnerFakturaer(partnerId?: string) {
  return useQuery({
    queryKey: [KEY, partnerId ?? "alle"],
    queryFn: async () => {
      let q = supabase.from("partner_fakturaer").select(KOLONNER).order("fakturadato", { ascending: false }).order("fakturanr", { ascending: false }).order("id");
      if (partnerId) q = q.eq("partner_id", partnerId);
      const { data, error } = await q;
      if (error) throw error;
      return (data || []).map(tilRad);
    },
  });
}

export type PartnerFakturaInput = Omit<PartnerFaktura, "id">;

export function usePartnerFakturaMutasjoner() {
  const qc = useQueryClient();
  const oppdater = () => qc.invalidateQueries({ queryKey: [KEY] });
  const lagre = useMutation({
    mutationFn: async ({ id, ...rad }: PartnerFakturaInput & { id?: string }) => {
      const { error } = id
        ? await supabase.from("partner_fakturaer").update(rad).eq("id", id)
        : await supabase.from("partner_fakturaer").insert(rad);
      if (error) throw error;
    },
    onSuccess: oppdater,
  });
  const slett = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("partner_fakturaer").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: oppdater,
  });
  return { lagre, slett };
}
