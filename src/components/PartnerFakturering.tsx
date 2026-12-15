import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/use-auth";
import { PARTNER_MRR_FELT } from "@/lib/partner-mrr";
import { usePartnerFakturaer, usePartnerFakturaMutasjoner, type PartnerFakturaInput } from "@/hooks/use-partner-fakturaer";
import {
  FAKTURA_STATUSER, INNTEKTSTYPER, INNTEKTSTYPE_LABEL, KATEGORIER, belopMedFortegn, datoNo, nettoPerKategori, nokOre,
  sisteFakturaNetto, sisteMinuttfaktura, type PartnerFaktura,
} from "@/lib/partner-fakturering";

interface Props {
  partnerId: string;
  partnernavn: string;
  /** Gjeldende Partner-MRR for partneren (partnernivå eller kundesum). */
  partnerMrr: number;
}

type Skjema = Omit<PartnerFakturaInput, "belop_eks_mva" | "minutter"> & { id?: string; belop: string; minutter: string };

const tomtSkjema = (partnerId: string): Skjema => ({
  partner_id: partnerId, fakturanr: "", fakturadato: new Date().toISOString().slice(0, 10), fakturamottaker: "", periode: "",
  inntektstype: "Ringeminutter", belop: "", minutter: "", korrigerer_fakturanr: "", korrigerer_type: null, status: "Bekreftet", kilde: "",
});

const tall = (s: string) => Number(String(s).replace(/\s/g, "").replace(",", "."));

function Kpi({ label, value, sub, tone }: { label: string; value: string; sub: string; tone?: "partner" }) {
  return (
    <div className={`rounded-xl border p-4 ${tone === "partner" ? "bg-partner/5" : "bg-card"}`}>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="font-display text-2xl font-bold tabular-nums mt-1.5">{value}</p>
      <p className="text-xs text-muted-foreground mt-1">{sub}</p>
    </div>
  );
}

/** Fakturert partneromsetning fordelt på inntektstype – råkilden. Bare ringeminutter kan danne grunnlag for en månedsrevisjon av Partner-MRR. */
export default function PartnerFakturering({ partnerId, partnernavn, partnerMrr }: Props) {
  const { canEdit } = useAuth();
  const { data: rader = [], isLoading, isError } = usePartnerFakturaer(partnerId);
  const { lagre, slett } = usePartnerFakturaMutasjoner();
  const [skjema, setSkjema] = useState<Skjema | null>(null);
  const [slettRad, setSlettRad] = useState<PartnerFaktura | null>(null);

  const minutt = sisteMinuttfaktura(rader);
  const konsulent = sisteFakturaNetto(rader, "Konsulentarbeid");
  const fordeling = nettoPerKategori(rader);
  const felt = <K extends keyof Skjema>(k: K, v: Skjema[K]) => setSkjema(s => (s ? { ...s, [k]: v } : s));

  const aapne = (r?: PartnerFaktura) => setSkjema(r ? {
    id: r.id, partner_id: r.partner_id, fakturanr: r.fakturanr, fakturadato: r.fakturadato, fakturamottaker: r.fakturamottaker || "", periode: r.periode || "",
    inntektstype: r.inntektstype, belop: String(r.belop_eks_mva).replace(".", ","), minutter: r.minutter == null ? "" : String(r.minutter).replace(".", ","),
    korrigerer_fakturanr: r.korrigerer_fakturanr || "", korrigerer_type: r.korrigerer_type, status: r.status, kilde: r.kilde,
  } : tomtSkjema(partnerId));

  const lagreSkjema = () => {
    if (!skjema) return;
    const belop = tall(skjema.belop);
    if (!skjema.fakturanr.trim()) return toast.error("Fakturanummer mangler");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(skjema.fakturadato)) return toast.error("Fakturadato mangler");
    if (!skjema.belop.trim() || !Number.isFinite(belop)) return toast.error("Beløp eks. mva. må være et tall");
    if (!skjema.kilde.trim()) return toast.error("Legg inn kilde eller kommentar");
    const erKreditering = skjema.inntektstype === "Kreditering";
    const minutter = skjema.minutter.trim() ? tall(skjema.minutter) : null;
    if (minutter != null && !Number.isFinite(minutter)) return toast.error("Minutter må være et tall");
    lagre.mutate({
      id: skjema.id, partner_id: partnerId, fakturanr: skjema.fakturanr.trim(), fakturadato: skjema.fakturadato,
      fakturamottaker: skjema.fakturamottaker?.trim() || null, periode: skjema.periode?.trim() || null, inntektstype: skjema.inntektstype,
      // Krediteringer lagres alltid som fratrekk.
      belop_eks_mva: erKreditering ? -Math.abs(belop) : belop,
      minutter: skjema.inntektstype === "Ringeminutter" ? minutter : null,
      korrigerer_fakturanr: erKreditering ? skjema.korrigerer_fakturanr?.trim() || null : null,
      korrigerer_type: erKreditering ? skjema.korrigerer_type : null,
      status: skjema.status, kilde: skjema.kilde.trim(),
    }, {
      onSuccess: () => { toast.success("Registreringen er lagret"); setSkjema(null); },
      onError: () => toast.error("Kunne ikke lagre registreringen"),
    });
  };

  if (isError) return <p className="text-sm text-destructive py-6">Kunne ikke hente partnerfaktureringen.</p>;

  return (
    <section className="space-y-5" aria-label="Partnerfakturering">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">Partnerfakturering</h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Fakturert omsetning mot {partnernavn}, fordelt på inntektstype. Bare ringeminutter kan danne grunnlag for Partner-MRR, og da via en månedsrevisjon. Konsulentarbeid, etablering og krediteringer vises her til innsikt og blir aldri MRR.
          </p>
        </div>
        {canEdit && (
          <Button size="sm" onClick={() => aapne()}><Plus className="w-4 h-4 mr-1" /> Ny registrering</Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Kpi
          label="Variabel minuttomsetning (siste faktura)"
          value={minutt ? nokOre(minutt.netto) : "–"}
          sub={minutt
            ? `Faktura ${minutt.fakturanr} · ${datoNo(minutt.fakturadato)}${minutt.minutter ? ` · ${minutt.minutter.toLocaleString("no-NO")} min` : ""} · forbruksperiode: ${minutt.periode || "uavklart"}.`
            : "Ingen minuttfaktura registrert"}
        />
        <Kpi
          label={konsulent ? `Konsulentarbeid – ${konsulent.fakturanr} netto${konsulent.kreditnotaer.length ? " etter kreditnota" : ""}` : "Konsulentarbeid – siste faktura netto"}
          value={konsulent ? nokOre(konsulent.netto) : "–"}
          sub={konsulent
            ? konsulent.kreditnotaer.length
              ? `Fakturert ${nokOre(konsulent.brutto)} ${datoNo(konsulent.fakturadato)}, kreditert ${nokOre(konsulent.kreditert)} (kreditnota ${konsulent.kreditnotaer.join(", ")})`
              : `Faktura ${konsulent.fakturanr} · ${datoNo(konsulent.fakturadato)} · ingen kreditnota`
            : "Ingen konsulentfaktura registrert"}
        />
        <Kpi
          tone="partner"
          label={PARTNER_MRR_FELT}
          value={nokOre(partnerMrr)}
          sub="Gjeldende Partner-MRR. Konsulentarbeid og etablering er ikke med."
        />
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-4 py-3 border-b bg-muted/50">
          <h3 className="text-sm font-semibold">Inntektsfordeling – netto per kategori</h3>
          <p className="text-xs text-muted-foreground">Krediteringer er trukket fra kategorien de gjelder. Poster merket «Må avklares» er holdt utenfor netto.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-xs text-muted-foreground">
                <th className="text-left px-4 py-2 font-medium">Kategori</th>
                <th className="text-right px-4 py-2 font-medium">Fakturert</th>
                <th className="text-right px-4 py-2 font-medium">Kreditert</th>
                <th className="text-right px-4 py-2 font-medium">Netto bekreftet</th>
                <th className="text-right px-4 py-2 font-medium">Må avklares</th>
              </tr>
            </thead>
            <tbody>
              {fordeling.kategorier.map(k => (
                <tr key={k.kategori} className="border-b last:border-0" data-testid={`kategori-${k.kategori}`}>
                  <td className="px-4 py-2.5 font-medium">{INNTEKTSTYPE_LABEL[k.kategori]}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{nokOre(k.brutto)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">{nokOre(k.kreditert)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums font-semibold">{nokOre(k.netto)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {k.antallMaaAvklares > 0
                      ? <span className="text-warning">{nokOre(k.maaAvklares)} · {k.antallMaaAvklares} {k.antallMaaAvklares === 1 ? "post" : "poster"}</span>
                      : <span className="text-muted-foreground">–</span>}
                  </td>
                </tr>
              ))}
              {fordeling.ufordeltKreditering !== 0 && (
                <tr className="border-b">
                  <td className="px-4 py-2.5 font-medium">Kreditering uten kategori</td>
                  <td /><td className="px-4 py-2.5 text-right tabular-nums">{nokOre(fordeling.ufordeltKreditering)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums font-semibold">{nokOre(fordeling.ufordeltKreditering)}</td><td />
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t bg-muted/30">
                <td className="px-4 py-2.5 font-semibold" colSpan={3}>Sum fakturert omsetning (ikke MRR)</td>
                <td className="px-4 py-2.5 text-right tabular-nums font-semibold">{nokOre(fordeling.nettoBekreftet)}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{fordeling.maaAvklares ? nokOre(fordeling.maaAvklares) : "–"}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-4 py-3 border-b bg-muted/50">
          <h3 className="text-sm font-semibold">Registreringer</h3>
          <p className="text-xs text-muted-foreground">Fakturadato og forbruksperiode vises hver for seg. Beløp er eks. mva.</p>
        </div>
        {isLoading ? (
          <p className="text-sm text-muted-foreground px-4 py-6">Henter registreringer …</p>
        ) : rader.length === 0 ? (
          <p className="text-sm text-muted-foreground px-4 py-6">Ingen fakturaer er registrert for denne partneren ennå.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="text-left px-4 py-2 font-medium">Faktura</th>
                  <th className="text-left px-4 py-2 font-medium">Fakturadato</th>
                  <th className="text-left px-4 py-2 font-medium">Periode</th>
                  <th className="text-left px-4 py-2 font-medium">Inntektstype</th>
                  <th className="text-right px-4 py-2 font-medium">Beløp eks. mva.</th>
                  <th className="text-left px-4 py-2 font-medium">Kilde / kommentar</th>
                  {canEdit && <th className="px-2 py-2" />}
                </tr>
              </thead>
              <tbody>
                {rader.map(r => {
                  const belop = belopMedFortegn(r);
                  return (
                    <tr key={r.id} className={`border-b last:border-0 align-top ${r.status === "Må avklares" ? "bg-warning/5" : ""}`} data-testid={`faktura-${r.fakturanr}`}>
                      <td className="px-4 py-2.5">
                        <p className="font-mono font-medium">{r.fakturanr}</p>
                        {r.fakturamottaker && <p className="text-xs text-muted-foreground">{r.fakturamottaker}</p>}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums whitespace-nowrap">{datoNo(r.fakturadato)}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{r.periode || "Ikke oppgitt"}</td>
                      <td className="px-4 py-2.5">
                        <Badge variant="secondary" className="text-xs whitespace-nowrap">{INNTEKTSTYPE_LABEL[r.inntektstype]}</Badge>
                        {r.inntektstype === "Kreditering" && (r.korrigerer_fakturanr || r.korrigerer_type) && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Gjelder {r.korrigerer_fakturanr ? `faktura ${r.korrigerer_fakturanr}` : ""}{r.korrigerer_type ? ` · ${INNTEKTSTYPE_LABEL[r.korrigerer_type]}` : ""}
                          </p>
                        )}
                        {r.status === "Må avklares" && (
                          <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-warning"><AlertTriangle className="w-3 h-3" /> Må avklares</p>
                        )}
                      </td>
                      <td className={`px-4 py-2.5 text-right tabular-nums whitespace-nowrap font-medium ${belop < 0 ? "text-destructive" : ""}`}>
                        {nokOre(belop)}
                        {r.minutter != null && <p className="text-xs font-normal text-muted-foreground">{r.minutter.toLocaleString("no-NO")} min</p>}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground min-w-[16rem] max-w-md">{r.kilde}</td>
                      {canEdit && (
                        <td className="px-2 py-2 whitespace-nowrap">
                          <Button variant="ghost" size="icon" className="h-7 w-7" aria-label={`Rediger ${r.fakturanr}`} onClick={() => aapne(r)}><Pencil className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" aria-label={`Slett ${r.fakturanr}`} onClick={() => setSlettRad(r)}><Trash2 className="w-3.5 h-3.5" /></Button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={!!skjema} onOpenChange={o => !o && setSkjema(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{skjema?.id ? "Rediger registrering" : "Ny registrering"}</DialogTitle>
            <DialogDescription>Registreringen endrer ikke fakturaen i regnskapet – bare hvordan den vises i CRM.</DialogDescription>
          </DialogHeader>
          {skjema && (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <label className="block"><span className="text-xs text-muted-foreground block mb-1">Fakturanr.</span>
                <Input value={skjema.fakturanr} onChange={e => felt("fakturanr", e.target.value)} /></label>
              <label className="block"><span className="text-xs text-muted-foreground block mb-1">Fakturadato</span>
                <Input type="date" value={skjema.fakturadato} onChange={e => felt("fakturadato", e.target.value)} /></label>
              <label className="block"><span className="text-xs text-muted-foreground block mb-1">Fakturamottaker</span>
                <Input value={skjema.fakturamottaker || ""} placeholder="F.eks. Unifon AS" onChange={e => felt("fakturamottaker", e.target.value)} /></label>
              <label className="block"><span className="text-xs text-muted-foreground block mb-1">Forbruksperiode</span>
                <Input value={skjema.periode || ""} placeholder="F.eks. November 2026" onChange={e => felt("periode", e.target.value)} /></label>
              <label className="block"><span className="text-xs text-muted-foreground block mb-1">Inntektstype</span>
                <select className="w-full h-10 border rounded-md px-3 bg-background" value={skjema.inntektstype} onChange={e => felt("inntektstype", e.target.value as Skjema["inntektstype"])}>
                  {INNTEKTSTYPER.map(t => <option key={t} value={t}>{INNTEKTSTYPE_LABEL[t]}</option>)}
                </select></label>
              <label className="block"><span className="text-xs text-muted-foreground block mb-1">Beløp eks. mva.</span>
                <Input inputMode="decimal" value={skjema.belop} placeholder="0,00" onChange={e => felt("belop", e.target.value)} /></label>
              {skjema.inntektstype === "Ringeminutter" && (
                <label className="block col-span-2"><span className="text-xs text-muted-foreground block mb-1">Antall minutter (valgfritt)</span>
                  <Input inputMode="decimal" value={skjema.minutter} onChange={e => felt("minutter", e.target.value)} /></label>
              )}
              {skjema.inntektstype === "Kreditering" && (
                <>
                  <label className="block"><span className="text-xs text-muted-foreground block mb-1">Gjelder fakturanr.</span>
                    <Input value={skjema.korrigerer_fakturanr || ""} onChange={e => felt("korrigerer_fakturanr", e.target.value)} /></label>
                  <label className="block"><span className="text-xs text-muted-foreground block mb-1">Trekkes fra kategori</span>
                    <select className="w-full h-10 border rounded-md px-3 bg-background" value={skjema.korrigerer_type || ""} onChange={e => felt("korrigerer_type", (e.target.value || null) as Skjema["korrigerer_type"])}>
                      <option value="">Samme som fakturaen</option>
                      {KATEGORIER.map(t => <option key={t} value={t}>{INNTEKTSTYPE_LABEL[t]}</option>)}
                    </select></label>
                  <p className="col-span-2 text-xs text-muted-foreground">Krediteringer lagres alltid som fratrekk, også om beløpet skrives uten minus.</p>
                </>
              )}
              <label className="block col-span-2"><span className="text-xs text-muted-foreground block mb-1">Status</span>
                <select className="w-full h-10 border rounded-md px-3 bg-background" value={skjema.status} onChange={e => felt("status", e.target.value as Skjema["status"])}>
                  {FAKTURA_STATUSER.map(s => <option key={s} value={s}>{s}</option>)}
                </select></label>
              <label className="block col-span-2"><span className="text-xs text-muted-foreground block mb-1">Kilde / kommentar</span>
                <Textarea rows={3} value={skjema.kilde} placeholder="F.eks. Tripletex faktura 10431 og hva som gjenstår å avklare" onChange={e => felt("kilde", e.target.value)} /></label>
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
            <AlertDialogTitle>Slette registreringen?</AlertDialogTitle>
            <AlertDialogDescription>
              {slettRad && `Faktura ${slettRad.fakturanr} · ${INNTEKTSTYPE_LABEL[slettRad.inntektstype]} · ${nokOre(belopMedFortegn(slettRad))} fjernes fra CRM. Fakturaen i regnskapet påvirkes ikke.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction onClick={() => slettRad && slett.mutate(slettRad.id, {
              onSuccess: () => { toast.success("Registreringen er slettet"); setSlettRad(null); },
              onError: () => toast.error("Kunne ikke slette registreringen"),
            })}>Slett</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
