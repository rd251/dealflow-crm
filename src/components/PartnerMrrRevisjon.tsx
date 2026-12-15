import { useState } from "react";
import { toast } from "sonner";
import { Info, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/use-auth";
import { usePartnerFakturaer } from "@/hooks/use-partner-fakturaer";
import { usePartnerRevisjonMutasjoner } from "@/hooks/use-partner-revisjoner";
import { datoNo, sisteMinuttfaktura } from "@/lib/partner-fakturering";
import {
  PARTNER_ARR_FELT, PARTNER_MRR_FELT, PRESEDENS_TEKST, arrFraMrr, maanedTekst, nokRunRate, revisjonerFor,
  type PartnerRevisjon, type PartnerTotal,
} from "@/lib/partner-mrr";

interface Props {
  partnerId: string;
  partnernavn: string;
  total: PartnerTotal<unknown, PartnerRevisjon>;
  revisjoner: PartnerRevisjon[];
}

interface Skjema { id?: string; maaned: string; mrr: string; arr: string; fakturanr: string; grunnlag: string }

const tall = (s: string) => Number(String(s).replace(/\s/g, "").replace(",", "."));
const tilFelt = (v: number) => String(v).replace(".", ",");

/** Partner-MRR på partnernivå: gjeldende run-rate, presedens mot kundesummen og månedshistorikk til avstemming. */
export default function PartnerMrrRevisjon({ partnerId, partnernavn, total, revisjoner }: Props) {
  const { canEdit } = useAuth();
  const { data: fakturaer = [] } = usePartnerFakturaer(partnerId);
  const { lagre, slett } = usePartnerRevisjonMutasjoner();
  const [skjema, setSkjema] = useState<Skjema | null>(null);
  const [slettRad, setSlettRad] = useState<PartnerRevisjon | null>(null);

  const historikk = revisjonerFor(revisjoner, partnerId);
  const minutt = sisteMinuttfaktura(fakturaer);
  const felt = <K extends keyof Skjema>(k: K, v: Skjema[K]) => setSkjema(s => (s ? { ...s, [k]: v } : s));

  const aapne = (r?: PartnerRevisjon) => setSkjema(r
    ? { id: r.id, maaned: r.maaned.slice(0, 7), mrr: tilFelt(r.partner_mrr), arr: tilFelt(r.partner_arr), fakturanr: r.fakturanr || "", grunnlag: r.grunnlag }
    : { maaned: new Date().toISOString().slice(0, 7), mrr: "", arr: "", fakturanr: "", grunnlag: "" });

  const brukSisteFaktura = () => minutt && setSkjema(s => s && {
    ...s, maaned: minutt.fakturadato.slice(0, 7), mrr: tilFelt(minutt.netto), arr: tilFelt(arrFraMrr(minutt.netto)), fakturanr: minutt.fakturanr,
    grunnlag: `Faktura #${minutt.fakturanr} datert ${datoNo(minutt.fakturadato)}: ringeminutter eks. mva. Fakturert ${maanedTekst(minutt.fakturadato).split(" ")[0]}, forbruksperiode ${minutt.periode || "uavklart"}.`,
  });

  const lagreSkjema = () => {
    if (!skjema) return;
    const mrr = tall(skjema.mrr); const arr = skjema.arr.trim() ? tall(skjema.arr) : arrFraMrr(mrr);
    if (!/^\d{4}-\d{2}$/.test(skjema.maaned)) return toast.error("Velg måned");
    if (!skjema.mrr.trim() || !Number.isFinite(mrr) || mrr < 0) return toast.error("Partner-MRR må være et tall");
    if (!Number.isFinite(arr) || arr < 0) return toast.error("Partner-ARR må være et tall");
    if (!skjema.grunnlag.trim()) return toast.error("Legg inn grunnlag, f.eks. fakturanummer og periode");
    const maaned = `${skjema.maaned}-01`;
    // Én revisjon per måned: en ny registrering for en måned som finnes, oppdaterer den.
    const id = skjema.id ?? historikk.find(r => r.maaned === maaned)?.id;
    lagre.mutate({ id, partner_id: partnerId, maaned, partner_mrr: mrr, partner_arr: arr, fakturanr: skjema.fakturanr.trim() || null, grunnlag: skjema.grunnlag.trim() }, {
      onSuccess: () => { toast.success("Månedsrevisjonen er lagret"); setSkjema(null); },
      onError: () => toast.error("Kunne ikke lagre månedsrevisjonen"),
    });
  };

  return (
    <section className="rounded-xl border bg-partner/5 overflow-hidden" aria-label="Partner-MRR på partnernivå">
      <div className="flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
        <div>
          <h2 className="font-display text-lg font-semibold">Partner-MRR for {partnernavn}</h2>
          <p className="text-sm text-muted-foreground max-w-2xl">Run-rate fra siste dokumenterte måned med ringeminutter. Justeres hver måned. Ikke garantert kontraktsfestet inntekt.</p>
        </div>
        {canEdit && <Button size="sm" onClick={() => aapne()}><Plus className="w-4 h-4 mr-1" /> Ny månedsrevisjon</Button>}
      </div>

      <div className="grid gap-px bg-border sm:grid-cols-3 border-y">
        <div className="bg-card p-4 sm:p-5">
          <p className="text-xs font-medium text-muted-foreground">{PARTNER_MRR_FELT}</p>
          <p className="font-display text-2xl font-bold tabular-nums mt-1.5">{nokRunRate(total.mrr)}</p>
        </div>
        <div className="bg-card p-4 sm:p-5">
          <p className="text-xs font-medium text-muted-foreground">{PARTNER_ARR_FELT}</p>
          <p className="font-display text-2xl font-bold tabular-nums mt-1.5">{nokRunRate(total.arr)}</p>
          <p className="text-xs text-muted-foreground mt-1">12 × månedsbeløpet</p>
        </div>
        <div className="bg-card p-4 sm:p-5">
          <p className="text-xs font-medium text-muted-foreground">Grunnlag</p>
          {total.revisjon ? (
            <>
              <p className="mt-1.5 text-sm font-semibold">
                <Badge variant="secondary" className="mr-2 text-xs">Partnernivå</Badge>
                {total.revisjon.fakturanr ? `Faktura #${total.revisjon.fakturanr} · ` : ""}sist oppdatert {maanedTekst(total.revisjon.maaned)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{total.revisjon.grunnlag}</p>
            </>
          ) : (
            <>
              <p className="mt-1.5 text-sm font-semibold"><Badge variant="secondary" className="mr-2 text-xs">Kundenivå</Badge>Sum av {total.kunder.length} Live-kunder</p>
              <p className="text-xs text-muted-foreground mt-1">Redigeres per kunde under fanen Kunder.</p>
            </>
          )}
        </div>
      </div>

      <p className="flex items-start gap-2 px-4 sm:px-5 py-3 text-xs text-muted-foreground">
        <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        <span>
          {PRESEDENS_TEKST}
          {total.nivaa === "partner" && total.kunder.length > 0 && ` Kundesummen (${nokRunRate(total.kundesumMrr)}) telles derfor ikke for ${partnernavn}.`}
          {" "}Konsulentarbeid, etablering og krediteringer blir aldri MRR.
        </span>
      </p>

      <div className="border-t bg-card">
        <div className="px-4 sm:px-5 py-3 border-b bg-muted/50">
          <h3 className="text-sm font-semibold">Månedshistorikk</h3>
          <p className="text-xs text-muted-foreground">Nyeste måned gjelder. Eldre måneder beholdes til avstemming.</p>
        </div>
        {historikk.length === 0 ? (
          <p className="px-4 sm:px-5 py-5 text-sm text-muted-foreground">Ingen revisjon på partnernivå. Partner-MRR hentes fra sluttkundene.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="text-left px-4 py-2 font-medium">Måned</th>
                  <th className="text-right px-4 py-2 font-medium">Partner-MRR</th>
                  <th className="text-right px-4 py-2 font-medium">Partner-ARR</th>
                  <th className="text-left px-4 py-2 font-medium">Faktura</th>
                  <th className="text-left px-4 py-2 font-medium">Grunnlag</th>
                  {canEdit && <th className="px-2 py-2" />}
                </tr>
              </thead>
              <tbody>
                {historikk.map((r, i) => (
                  <tr key={r.id} className="border-b last:border-0 align-top" data-testid={`revisjon-${r.maaned.slice(0, 7)}`}>
                    <td className="px-4 py-2.5 whitespace-nowrap font-medium first-letter:uppercase">
                      {maanedTekst(r.maaned)}{i === 0 && <Badge variant="secondary" className="ml-2 text-[10px]">Gjelder</Badge>}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums whitespace-nowrap">{nokRunRate(r.partner_mrr)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums whitespace-nowrap">{nokRunRate(r.partner_arr)}</td>
                    <td className="px-4 py-2.5 font-mono">{r.fakturanr ? `#${r.fakturanr}` : "–"}</td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground min-w-[16rem] max-w-md">{r.grunnlag}</td>
                    {canEdit && (
                      <td className="px-2 py-2 whitespace-nowrap">
                        <Button variant="ghost" size="icon" className="h-7 w-7" aria-label={`Rediger ${maanedTekst(r.maaned)}`} onClick={() => aapne(r)}><Pencil className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" aria-label={`Slett ${maanedTekst(r.maaned)}`} onClick={() => setSlettRad(r)}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={!!skjema} onOpenChange={o => !o && setSkjema(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{skjema?.id ? "Rediger månedsrevisjon" : "Ny månedsrevisjon"}</DialogTitle>
            <DialogDescription>Overstyrer summen fra sluttkundene for {partnernavn}. Bruk bare ringeminutter som grunnlag.</DialogDescription>
          </DialogHeader>
          {skjema && (
            <div className="grid grid-cols-2 gap-3 text-sm">
              {minutt && !skjema.id && (
                <Button type="button" variant="outline" size="sm" className="col-span-2 justify-start" onClick={brukSisteFaktura}>
                  Fyll inn fra siste minuttfaktura (#{minutt.fakturanr}, {nokRunRate(minutt.netto)})
                </Button>
              )}
              <label className="block"><span className="text-xs text-muted-foreground block mb-1">Måned</span>
                <Input type="month" value={skjema.maaned} onChange={e => felt("maaned", e.target.value)} /></label>
              <label className="block"><span className="text-xs text-muted-foreground block mb-1">Fakturanr.</span>
                <Input value={skjema.fakturanr} onChange={e => felt("fakturanr", e.target.value)} /></label>
              <label className="block"><span className="text-xs text-muted-foreground block mb-1">{PARTNER_MRR_FELT}</span>
                <Input inputMode="decimal" value={skjema.mrr} placeholder="0,00"
                  onChange={e => setSkjema(s => s && { ...s, mrr: e.target.value, arr: Number.isFinite(tall(e.target.value)) && e.target.value.trim() ? tilFelt(arrFraMrr(tall(e.target.value))) : "" })} /></label>
              <label className="block"><span className="text-xs text-muted-foreground block mb-1">{PARTNER_ARR_FELT}</span>
                <Input inputMode="decimal" value={skjema.arr} placeholder="12 × MRR" onChange={e => felt("arr", e.target.value)} /></label>
              <label className="block col-span-2"><span className="text-xs text-muted-foreground block mb-1">Grunnlag (faktura, fakturamåned og forbruksperiode)</span>
                <Textarea rows={3} value={skjema.grunnlag} placeholder="F.eks. Faktura #10431, fakturert desember, forbruksperiode uavklart" onChange={e => felt("grunnlag", e.target.value)} /></label>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSkjema(null)}>Avbryt</Button>
            <Button onClick={lagreSkjema} disabled={lagre.isPending}>Lagre</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!slettRad} onOpenChange={o => !o && setSlettRad(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Slette månedsrevisjonen?</AlertDialogTitle>
            <AlertDialogDescription>
              {slettRad && `${maanedTekst(slettRad.maaned)} · ${nokRunRate(slettRad.partner_mrr)} fjernes. `}
              {historikk.length === 1 ? "Uten revisjon hentes Partner-MRR igjen fra sluttkundene." : "Nyeste gjenværende måned gjelder deretter."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction onClick={() => slettRad && slett.mutate(slettRad.id, {
              onSuccess: () => { toast.success("Månedsrevisjonen er slettet"); setSlettRad(null); },
              onError: () => toast.error("Kunne ikke slette månedsrevisjonen"),
            })}>Slett</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
