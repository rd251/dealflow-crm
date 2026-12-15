import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Selskap } from "@/data/crm-data";
import { PARTNER_MRR_LABEL, PARTNER_MRR_UNDERTEKST, medPartnerMrr, partnerArr, partnerMrr } from "@/lib/partner-mrr";

interface Props {
  selskap: Selskap;
  partnernavn?: string;
  readOnly?: boolean;
  onChange: (endring: Partial<Selskap>) => void;
}

/** Redigerbare partnerverdier for en partnerkunde. Vises aldri for direkte kunder. */
export default function PartnerInntektFelt({ selskap, partnernavn, readOnly, onChange }: Props) {
  if (!selskap.partner_id) return null;
  const teller = selskap.kundestatus === "Live";
  return (
    <section className="rounded-lg border bg-partner/5 p-4 space-y-3" aria-label={PARTNER_MRR_LABEL}>
      <div>
        <h3 className="text-sm font-semibold">{PARTNER_MRR_LABEL}</h3>
        <p className="text-xs text-muted-foreground">
          {PARTNER_MRR_UNDERTEKST}{partnernavn ? ` · ${partnernavn}` : ""}. Adskilt fra direkte-MRR.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-xs">
          <span className="text-muted-foreground block mb-1">Partner-MRR</span>
          <Input type="number" min={0} value={partnerMrr(selskap) || ""} placeholder="0" readOnly={readOnly}
            onChange={e => onChange(medPartnerMrr({}, Number(e.target.value)))} className="h-8 text-sm tabular-nums" />
        </label>
        <label className="block text-xs">
          <span className="text-muted-foreground block mb-1">Partner-ARR</span>
          <Input type="number" min={0} value={partnerArr(selskap) || ""} placeholder="0" readOnly={readOnly}
            onChange={e => onChange({ partner_arr: Math.max(0, Number(e.target.value) || 0) })} className="h-8 text-sm tabular-nums" />
        </label>
      </div>
      <label className="block text-xs">
        <span className="text-muted-foreground block mb-1">Kilde og avklaring</span>
        <Textarea value={selskap.partner_mrr_kilde || ""} readOnly={readOnly} rows={2}
          placeholder="F.eks. fakturanummer og hva som gjenstår å avklare"
          onChange={e => onChange({ partner_mrr_kilde: e.target.value })} className="text-xs" />
      </label>
      <p className="text-xs text-muted-foreground">
        {teller ? "Telles i partnerinntekten fordi kunden er Live." : `Telles ikke i partnerinntekten – status er «${selskap.kundestatus}», ikke Live.`}
      </p>
    </section>
  );
}
