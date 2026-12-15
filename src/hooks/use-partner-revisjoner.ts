import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { PartnerRevisjon } from "@/lib/partner-mrr";

const KEY = "partner_mrr_revisjoner";

/** Månedsrevisjoner av Partner-MRR på partnernivå, for alle partnere (få rader). */
export function usePartnerRevisjoner() {
  return useQuery({
    queryKey: [KEY],
    queryFn: async (): Promise<PartnerRevisjon[]> => {
      const { data, error } = await supabase.from("partner_mrr_revisjoner")
        .select("id, partner_id, maaned, partner_mrr, partner_arr, fakturanr, grunnlag")
        .order("maaned", { ascending: false }).order("id");
      if (error) throw error;
      return (data || []).map(r => ({ ...r, partner_mrr: Number(r.partner_mrr) || 0, partner_arr: Number(r.partner_arr) || 0 }));
    },
  });
}

export function usePartnerRevisjonMutasjoner() {
  const qc = useQueryClient();
  const oppdater = () => qc.invalidateQueries({ queryKey: [KEY] });
  const lagre = useMutation({
    mutationFn: async ({ id, ...rad }: Omit<PartnerRevisjon, "id"> & { id?: string }) => {
      const { error } = id
        ? await supabase.from("partner_mrr_revisjoner").update(rad).eq("id", id)
        : await supabase.from("partner_mrr_revisjoner").insert(rad);
      if (error) throw error;
    },
    onSuccess: oppdater,
  });
  const slett = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("partner_mrr_revisjoner").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: oppdater,
  });
  return { lagre, slett };
}
