import { PARTNER_ARR_FELT, PARTNER_MRR_FELT, maanedTekst, medPartnerMrr, nokRunRate, partnerArr, partnerMrr, partnerTotal } from "@/lib/partner-mrr";
import PartnerMrrRevisjon from "@/components/PartnerMrrRevisjon";
import { usePartnerRevisjoner } from "@/hooks/use-partner-revisjoner";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useParams, useNavigate } from "react-router-dom";
import { useCrmStore } from "@/hooks/use-crm-store";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSidebarCollapsed } from "@/hooks/use-sidebar-collapsed";
import { beregnTotalKontraktsverdi } from "@/data/crm-data";
import { nok } from "@/lib/utils";
import StatCard from "@/components/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Handshake, ArrowLeft, DollarSign, TrendingUp, Users, FileText,
  Mail, Phone, Plus, X, Building2, FileSignature,
} from "lucide-react";
import { Partnerstatus, Partnertype, Provisjonstype, Kontakt, PartnerPipelineStatus, Selskap, Salgsmulighet, Kilde } from "@/data/crm-data";
import ActivityLog from "@/components/ActivityLog";
import SelskapInnsikt, { BrregSok, LaastInput, erBrregLaast } from "@/components/SelskapInnsikt";
import SendPartnerContractModal from "@/components/SendPartnerContractModal";
import PartnerDocuments from "@/components/PartnerDocuments";
import PartnerPricing from "@/components/PartnerPricing";
import { useAuth } from "@/hooks/use-auth";
import PartnerFakturering from "@/components/PartnerFakturering";
import { usePartnerFakturaer } from "@/hooks/use-partner-fakturaer";
import { nokOre, sisteMinuttfaktura } from "@/lib/partner-fakturering";

const partnertypeOptions: Partnertype[] = ["Provisjonspartner", "Integrasjonspartner", "Salgspartner", "Strategisk partner"];
const partnerstatusOptions: Partnerstatus[] = ["Aktiv", "Under onboarding", "Inaktiv"];
const provisjonstypeOptions: Provisjonstype[] = ["Engangsprovisjon", "Løpende provisjon", "Hybrid"];
const pipelineOptions: PartnerPipelineStatus[] = ["Ny partnermulighet", "Introduksjon", "Demo / gjennomgang", "Forhandling", "Aktiv partner"];

const statusColors: Record<Partnerstatus, string> = {
  "Aktiv": "bg-success/10 text-success",
  "Under onboarding": "bg-warning/10 text-warning",
  "Inaktiv": "bg-muted text-muted-foreground",
};

export default function PartnerProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { collapsed } = useSidebarCollapsed();
  const {
    partnere, updatePartnere, selskaper, updateSelskaper, salgsmuligheter, updateSalgsmuligheter,
    kontakter, updateKontakter, generateId,
  } = useCrmStore();

  const { user } = useAuth();
  const { data: partnerFakturaer = [] } = usePartnerFakturaer(id);
  const { data: revisjoner = [] } = usePartnerRevisjoner();
  const [showAddContact, setShowAddContact] = useState(false);
  const [contactForm, setContactForm] = useState({ navn: "", rolle: "", e_post: "", telefon: "" });
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [customerForm, setCustomerForm] = useState({ firmanavn: "", bransje: "" });
  const [showAddDeal, setShowAddDeal] = useState(false);
  const [dealForm, setDealForm] = useState({ navn: "", selskap_id: "", forventet_mrr: 0, oppstartskostnad: 0 });
  const [showPartnerContract, setShowPartnerContract] = useState(false);
  const [standaloneOrgnr, setStandaloneOrgnr] = useState("");
  const [standaloneAdresse, setStandaloneAdresse] = useState("");
  const [partnerPakker, setPartnerPakker] = useState<Array<{ id: string; navn: string; utsalgspris_sluttkunde: number; inkluderte_minutter: number }>>([]);
  const [prisTrinn, setPrisTrinn] = useState<Array<{ min_kunder: number; max_kunder: number | null; kostpris_per_minutt: number }>>([]);

  useEffect(() => {
    if (!id) return;
    supabase.from("partner_pakker").select("id, navn, utsalgspris_sluttkunde, inkluderte_minutter").eq("partner_id", id).eq("aktiv", true).order("sortering").then(({ data }) => {
      if (data) setPartnerPakker(data as any);
    });
    supabase.from("partner_prismodell").select("min_kunder, max_kunder, kostpris_per_minutt").eq("partner_id", id).order("sortering").then(({ data }) => {
      if (data) setPrisTrinn(data as any);
    });
  }, [id]);


  const partner = partnere.find(p => p.id === id);
  if (!partner) {
    return (
      <div className={`${isMobile ? "ml-0" : collapsed ? "ml-14" : "ml-60"} min-h-screen bg-background flex items-center justify-center`}>
        <div className="text-center">
          <p className="text-muted-foreground">Partner ikke funnet</p>
          <Button variant="ghost" className="mt-2" onClick={() => navigate("/partnere")}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Tilbake
          </Button>
        </div>
      </div>
    );
  }

  // Partner customers
  const partnerKunder = selskaper.filter(s => s.partner_id === id);
  const liveKunder = partnerKunder.filter(s => s.kundestatus === "Live");
  const partnerAvtaler = salgsmuligheter.filter(s => s.partner_id === id);
  const aktiveAvtaler = partnerAvtaler.filter(a => a.status !== "Tapt");
  const partnerKontakter = kontakter.filter(k => partner.selskap_id && k.selskap_id === partner.selskap_id);
  // Try linked selskap first, then auto-match by firmanavn
  const linkedSelskap = partner.selskap_id
    ? selskaper.find(s => s.id === partner.selskap_id)
    : selskaper.find(s => s.firmanavn.toLowerCase().trim() === partner.partnernavn.toLowerCase().trim()) || null;
  // Primary contact from linked selskap's kontakter (first one with email)
  const primaryKontakt = partnerKontakter.find(k => k.e_post) || partnerKontakter[0] || null;
  // Resolved contact info: prefer kontakt from selskap, fallback to partner fields
  const resolvedKontaktperson = primaryKontakt?.navn || partner.kontaktperson || "";
  const resolvedEpost = primaryKontakt?.e_post || partner.e_post || "";
  const resolvedTelefon = primaryKontakt?.telefon || partner.telefon || "";

  // KPIs
  const antallKunder = partnerKunder.length;
  // Partner-MRR: månedsrevisjon på partnernivå overstyrer summen fra Live-kundene, ellers kundesummen.
  const total = partnerTotal(id!, selskaper, revisjoner);
  const aktivMrr = total.mrr;
  const arr = total.arr;
  const grunnlagKort = total.revisjon
    ? `Partnernivå · ${total.revisjon.fakturanr ? `faktura #${total.revisjon.fakturanr} · ` : ""}${maanedTekst(total.revisjon.maaned)}`
    : `Sum av ${total.kunder.length} Live-kunder`;
  // Siste minuttfaktura er råkilden en månedsrevisjon kan bygge på.
  const sisteMinutt = sisteMinuttfaktura(partnerFakturaer);
  const totalKontraktsverdi = partnerAvtaler.reduce((sum, s) => sum + beregnTotalKontraktsverdi(s), 0);

  // Fakturerbart MRR: kostpris per minutt (basert på antall live kunder) × inkluderte minutter i tildelt pakke
  const aktivtTrinn = prisTrinn.find(t => antallKunder >= t.min_kunder && (t.max_kunder === null || antallKunder <= t.max_kunder));
  const kostprisPerMinutt = Number(aktivtTrinn?.kostpris_per_minutt || 0);
  const pakkeMap = new Map(partnerPakker.map(p => [p.id, p]));
  const fakturerbartMrr = liveKunder.reduce((sum, s) => {
    const pakke = s.partner_pakke_id ? pakkeMap.get(s.partner_pakke_id) : null;
    if (!pakke) return sum;
    return sum + (pakke.inkluderte_minutter * kostprisPerMinutt);
  }, 0);
  const fakturerbartArr = fakturerbartMrr * 12;

  const today = new Date().toISOString().split("T")[0];


  const updateField = (field: string, value: any) => {
    updatePartnere(prev => prev.map(p =>
      p.id === id ? { ...p, [field]: value, sist_aktivitet: today } : p
    ));
  };

  

  const addCustomer = () => {
    const selskapId = crypto.randomUUID();
    const nyttSelskap: Selskap = {
      id: selskapId, firmanavn: customerForm.firmanavn, bransje: customerForm.bransje,
      kundeansvarlig: partner.ansvarlig, kundestatus: "Ikke kunde", live_status: false,
      onboarding_status: "Ikke startet", mrr: 0, arr: 0, oppstartskostnad: 0,
      go_live_dato: "", kansellert_dato: "", kanselleringsaarsak: "", kanselleringsnotat: "",
      kundetilstand: "Bra", sist_aktivitet: today, neste_steg: "", notater: "",
      kilde: "Partner", partner_id: id!, lukkedato: "", domene: "", orgnr: "", firmaadresse: "", postadresse: "",
    };
    updateSelskaper(prev => [...prev, nyttSelskap]);
    setCustomerForm({ firmanavn: "", bransje: "" });
    setShowAddCustomer(false);
  };

  const addDeal = () => {
    const smId = crypto.randomUUID();
    const nySm: Salgsmulighet = {
      id: smId, navn: dealForm.navn, selskap_id: dealForm.selskap_id,
      kontakt_id: "", ansvarlig: partner.ansvarlig, status: "Møte booket",
      forventet_mrr: dealForm.forventet_mrr, sla: 0, oppstartskostnad: dealForm.oppstartskostnad,
      kontraktslengde_mnd: 12, sannsynlighet: 50, forventet_lukkedato: "",
      vunnet_dato: "", tapt_dato: "", tapsaarsak: "", neste_steg: "", notater: "",
      opprettet_dato: today, sist_aktivitet: today,
      kilde: "Partner", partner_id: id!, partner_provisjon: 0, partner_kostnad: 0, netto_inntekt: 0,
      rolle_i_firma: "", use_case: "", kontaktperson: "", e_post: "", telefon: "",
      kontrakt_status: "Ikke sendt", kontrakt_signert_dato: "", dealbuilder_dokument_id: "", valgt_pakke: "", valgte_pakker: [],
    };
    updateSalgsmuligheter(prev => [...prev, nySm]);
    setDealForm({ navn: "", selskap_id: "", forventet_mrr: 0, oppstartskostnad: 0 });
    setShowAddDeal(false);
  };

  return (
    <div className={`${isMobile ? "ml-0" : collapsed ? "ml-14" : "ml-60"} min-h-screen bg-background transition-all duration-200`}>
      {/* Header */}
      <header className={`sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b-2 border-secondary ${isMobile ? "px-4 py-4 pl-14" : "px-8 py-6"}`}>
        <div className="flex items-center gap-3 mb-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/partnere")}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Partnere
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="p-2 sm:p-3 rounded-xl bg-primary/10 text-primary shrink-0">
              <Handshake className={isMobile ? "w-5 h-5" : "w-6 h-6"} />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-4xl font-bold break-words">{partner.partnernavn}</h1>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <Badge className={statusColors[partner.partnerstatus]}>{partner.partnerstatus}</Badge>
                <Badge variant="secondary">{partner.partnertype}</Badge>
              </div>
            </div>
          </div>
          <Button variant="contrast" size="lg" onClick={() => setShowPartnerContract(true)}>
            <FileSignature className="w-4 h-4 mr-2" />
            Send samarbeidsavtale
          </Button>
        </div>
      </header>

      <main className={`${isMobile ? "p-4" : "p-8"} space-y-6 sm:space-y-8`}>
        {/* KPI cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          <StatCard label="Kunder fra partner" value={antallKunder} icon={<Users className="w-5 h-5" />} />
          <StatCard label={PARTNER_MRR_FELT} value={nokRunRate(aktivMrr)} trend={grunnlagKort} icon={<DollarSign className="w-5 h-5" />} />
          <StatCard label={PARTNER_ARR_FELT} value={nokRunRate(arr)} trend="12 × månedsbeløpet" icon={<TrendingUp className="w-5 h-5" />} />
          {sisteMinutt && (
            <StatCard label="Variabel minuttomsetning (siste faktura)" value={nokOre(sisteMinutt.netto)} trend={`Faktura ${sisteMinutt.fakturanr} · råkilde`} icon={<FileText className="w-5 h-5" />} />
          )}
          <StatCard label="Fakturerbart MRR" value={nok(fakturerbartMrr)} icon={<DollarSign className="w-5 h-5" />} />
          <StatCard label="Fakturerbart ARR" value={nok(fakturerbartArr)} icon={<TrendingUp className="w-5 h-5" />} />
          <StatCard label="Total kontrakt" value={nok(totalKontraktsverdi)} icon={<FileText className="w-5 h-5" />} />
          <StatCard label="Aktive avtaler" value={aktiveAvtaler.length} icon={<Handshake className="w-5 h-5" />} />
        </div>


        {/* Tabs */}
        <Tabs defaultValue="aktiviteter">
          <TabsList className="flex-wrap h-auto gap-1">
             <TabsTrigger value="aktiviteter" className="text-xs sm:text-sm">Aktiviteter</TabsTrigger>
             <TabsTrigger value="prising" className="text-xs sm:text-sm">Prising & fakturering</TabsTrigger>
             <TabsTrigger value="fakturering" className="text-xs sm:text-sm">Partner-MRR og fakturering</TabsTrigger>
             <TabsTrigger value="dokumenter" className="text-xs sm:text-sm">Dokumenter</TabsTrigger>
             <TabsTrigger value="kunder" className="text-xs sm:text-sm">Kunder ({partnerKunder.length})</TabsTrigger>
             <TabsTrigger value="kontakter" className="text-xs sm:text-sm">Kontakter ({partnerKontakter.length})</TabsTrigger>
             <TabsTrigger value="info" className="text-xs sm:text-sm">Info</TabsTrigger>
          </TabsList>

          {/* Aktiviteter tab */}
          <TabsContent value="aktiviteter">
            <ActivityLog partner_id={id} kontaktListe={kontakter.map(k => ({ id: k.id, navn: k.navn }))} />
          </TabsContent>

          {/* Prising tab */}
          <TabsContent value="prising">
            <PartnerPricing partnerId={id!} aktiveKunderCount={liveKunder.length} />
          </TabsContent>

          {/* Partnerfakturering: fakturert omsetning per inntektstype, adskilt fra fast Partner-MRR */}
          <TabsContent value="fakturering" className="space-y-8">
            <PartnerMrrRevisjon partnerId={id!} partnernavn={partner.partnernavn} total={total} revisjoner={revisjoner} />
            <PartnerFakturering partnerId={id!} partnernavn={partner.partnernavn} partnerMrr={aktivMrr} />
          </TabsContent>

          {/* Dokumenter tab */}
          <TabsContent value="dokumenter">
            <div className="bg-card border rounded-xl p-4 sm:p-5">
              <PartnerDocuments partnerId={id!} />
            </div>
          </TabsContent>


          <TabsContent value="kunder">
            <div className="flex items-center gap-2 mb-4">
              <Button size="sm" variant="outline" onClick={() => setShowAddCustomer(true)}>
                <Plus className="w-4 h-4 mr-1" /> Ny kunde
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShowAddDeal(true)}>
                <Plus className="w-4 h-4 mr-1" /> Ny salgsmulighet
              </Button>
            </div>

            {partnerKunder.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-8">Ingen kunder tilknyttet denne partneren</p>
            ) : isMobile ? (
              <div className="space-y-3">
                {partnerKunder.map(k => (
                  <div key={k.id} className="bg-card border rounded-xl p-4 space-y-1 cursor-pointer" onClick={() => navigate(`/selskaper/${k.id}`)}>
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-sm truncate">{k.firmanavn}</p>
                      <Badge variant="outline" className="text-[10px] shrink-0">{k.kundestatus}</Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="font-mono">{nok(partnerMrr(k))} partner-MRR{k.kundestatus !== "Live" ? " · telles ikke" : ""}</span>
                      {k.lukkedato && <span>Lukket: {k.lukkedato}</span>}
                      {k.go_live_dato && <span>Go-live: {k.go_live_dato}</span>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-card border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left px-4 py-3 font-medium">Kunde</th>
                      <th className="text-left px-4 py-3 font-medium">Status</th>
                      <th className="text-left px-4 py-3 font-medium">Pakke</th>
                      <th className="text-right px-4 py-3 font-medium">Partner-MRR</th>
                      <th className="text-right px-4 py-3 font-medium">Partner-ARR</th>
                      <th className="text-right px-4 py-3 font-medium">Sluttkunde-MRR</th>
                      <th className="text-right px-4 py-3 font-medium">Oppstart</th>
                      <th className="text-right px-4 py-3 font-medium">Kontraktsverdi</th>
                      <th className="text-left px-4 py-3 font-medium">Lukkedato</th>
                      <th className="text-left px-4 py-3 font-medium">Go-live</th>
                      <th className="text-left px-4 py-3 font-medium">Ansvarlig</th>
                    </tr>
                  </thead>
                  <tbody>
                    {partnerKunder.map(k => {
                      const sm = salgsmuligheter.find(s => s.selskap_id === k.id && s.partner_id === id);
                      const kontraktsverdi = sm ? beregnTotalKontraktsverdi(sm) : 0;
                      const valgtPakke = partnerPakker.find(p => p.id === k.partner_pakke_id);
                      return (
                        <tr key={k.id} className="border-b last:border-0 hover:bg-muted/30 cursor-pointer" onClick={() => navigate(`/selskaper/${k.id}`)}>
                          <td className="px-4 py-3 font-medium">{k.firmanavn}</td>
                          <td className="px-4 py-3"><Badge variant="outline" className="text-xs">{k.kundestatus}</Badge></td>
                          <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                            <select
                              className="border rounded px-2 py-1 text-xs bg-background max-w-[160px]"
                              value={k.partner_pakke_id || ""}
                              onChange={e => {
                                const pakkeId = e.target.value || null;
                                const pakke = partnerPakker.find(p => p.id === pakkeId);
                                updateSelskaper(prev => prev.map(s => s.id === k.id ? {
                                  ...s,
                                  partner_pakke_id: pakkeId,
                                  mrr: pakke ? Number(pakke.utsalgspris_sluttkunde) : s.mrr,
                                  arr: pakke ? Number(pakke.utsalgspris_sluttkunde) * 12 : s.arr,
                                } : s));
                              }}
                            >
                              <option value="">— Velg pakke —</option>
                              {partnerPakker.map(p => (
                                <option key={p.id} value={p.id}>{p.navn} ({p.inkluderte_minutter} min)</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                            <Input type="number" min={0} aria-label={`Partner-MRR for ${k.firmanavn}`} value={partnerMrr(k) || ""} placeholder="0"
                              onChange={e => updateSelskaper(prev => prev.map(s => s.id === k.id ? medPartnerMrr(s, Number(e.target.value)) : s))}
                              className="ml-auto h-8 w-24 text-right text-sm tabular-nums" />
                            {k.kundestatus !== "Live" && <span className="mt-1 block text-[10px] text-muted-foreground">Telles ikke</span>}
                          </td>
                          <td className="px-4 py-3 text-right font-mono">{partnerArr(k).toLocaleString("no-NO")}</td>
                          <td className="px-4 py-3 text-right font-mono text-muted-foreground">{k.mrr.toLocaleString("no-NO")}</td>
                          <td className="px-4 py-3 text-right font-mono">{k.oppstartskostnad.toLocaleString("no-NO")}</td>
                          <td className="px-4 py-3 text-right font-mono">{kontraktsverdi.toLocaleString("no-NO")}</td>
                          <td className="px-4 py-3 text-muted-foreground text-xs font-mono">{k.lukkedato || "–"}</td>
                          <td className="px-4 py-3 text-muted-foreground text-xs font-mono">{k.go_live_dato || "–"}</td>
                          <td className="px-4 py-3 text-muted-foreground">{k.kundeansvarlig || "–"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>

          {/* Kontakter tab */}
          <TabsContent value="kontakter">
            <div className="bg-card border rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">Kontaktpersoner</h3>
                <Button variant="ghost" size="sm" onClick={() => setShowAddContact(!showAddContact)}>
                  {showAddContact ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </Button>
              </div>
              {showAddContact && (
                <div className="p-3 border border-dashed rounded-lg space-y-2">
                  <Input placeholder="Navn" value={contactForm.navn} onChange={e => setContactForm(f => ({ ...f, navn: e.target.value }))} className="h-8 text-sm" />
                  <Input placeholder="Rolle" value={contactForm.rolle} onChange={e => setContactForm(f => ({ ...f, rolle: e.target.value }))} className="h-8 text-sm" />
                  <Input placeholder="E-post" value={contactForm.e_post} onChange={e => setContactForm(f => ({ ...f, e_post: e.target.value }))} className="h-8 text-sm" />
                  <Input placeholder="Telefon" value={contactForm.telefon} onChange={e => setContactForm(f => ({ ...f, telefon: e.target.value }))} className="h-8 text-sm" />
                  <Button size="sm" className="w-full" disabled={!contactForm.navn} onClick={() => {
                    const newId = generateId("K", kontakter);
                    const nyKontakt: Kontakt = {
                      id: newId, selskap_id: partner.selskap_id, navn: contactForm.navn,
                      rolle: contactForm.rolle, e_post: contactForm.e_post,
                      telefon: contactForm.telefon, linkedin: "", notater: "",
                    };
                    updateKontakter(prev => [...prev, nyKontakt]);
                    setContactForm({ navn: "", rolle: "", e_post: "", telefon: "" });
                    setShowAddContact(false);
                  }}>Legg til kontakt</Button>
                </div>
              )}
              {partnerKontakter.length === 0 && !showAddContact ? (
                <p className="text-xs text-muted-foreground">Ingen kontakter registrert</p>
              ) : (
                <div className="space-y-3">
                  {partnerKontakter.map(k => (
                    <div key={k.id} className="p-3 bg-muted/50 rounded-lg space-y-1">
                      <p className="font-medium text-sm">{k.navn}</p>
                      {k.rolle && <p className="text-xs text-muted-foreground">{k.rolle}</p>}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                        {k.e_post && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{k.e_post}</span>}
                        {k.telefon && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{k.telefon}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Info tab */}
          <TabsContent value="info">
            <div className="bg-card border rounded-xl p-4 sm:p-5 space-y-4 max-w-lg">
              <h3 className="font-semibold text-base">Partnerinfo</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-muted-foreground block text-xs mb-1">Partnernavn</span>
                  <Input value={partner.partnernavn} onChange={e => updateField("partnernavn", e.target.value)} className="h-8 text-sm" />
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs mb-1">Partnertype</span>
                  <select className="w-full border rounded-lg px-3 py-1.5 text-sm bg-background" value={partner.partnertype} onChange={e => updateField("partnertype", e.target.value)}>
                    {partnertypeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs mb-1">Status</span>
                  <select className={`w-full border rounded-lg px-3 py-1.5 text-sm bg-background ${statusColors[partner.partnerstatus]}`} value={partner.partnerstatus} onChange={e => updateField("partnerstatus", e.target.value)}>
                    {partnerstatusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs mb-1">Pipeline-status</span>
                  <select className="w-full border rounded-lg px-3 py-1.5 text-sm bg-background" value={partner.pipeline_status} onChange={e => updateField("pipeline_status", e.target.value)}>
                    {pipelineOptions.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">Provisjonstype</span>
                    <select className="w-full border rounded-lg px-3 py-1.5 text-sm bg-background" value={partner.provisjonstype} onChange={e => updateField("provisjonstype", e.target.value)}>
                      <option value="">Velg...</option>
                      {provisjonstypeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">Provisjon %</span>
                    <Input type="number" value={partner.provisjonsprosent || ""} onChange={e => updateField("provisjonsprosent", Number(e.target.value))} className="h-8 text-sm" />
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs mb-1">Kontaktperson</span>
                  <Input value={resolvedKontaktperson} onChange={e => {
                    const val = e.target.value;
                    updateField("kontaktperson", val);
                    if (primaryKontakt) {
                      updateKontakter(prev => prev.map(k => k.id === primaryKontakt.id ? { ...k, navn: val } : k));
                    }
                  }} className="h-8 text-sm" />
                  {primaryKontakt && <span className="text-[10px] text-muted-foreground">Synkronisert fra kontakt på selskapet</span>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">E-post</span>
                    <Input value={resolvedEpost} onChange={e => {
                      const val = e.target.value;
                      updateField("e_post", val);
                      if (primaryKontakt) {
                        updateKontakter(prev => prev.map(k => k.id === primaryKontakt.id ? { ...k, e_post: val } : k));
                      }
                    }} className="h-8 text-sm" />
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs mb-1">Telefon</span>
                    <Input value={resolvedTelefon} onChange={e => {
                      const val = e.target.value;
                      updateField("telefon", val);
                      if (primaryKontakt) {
                        updateKontakter(prev => prev.map(k => k.id === primaryKontakt.id ? { ...k, telefon: val } : k));
                      }
                    }} className="h-8 text-sm" />
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs mb-1">Ansvarlig</span>
                  <Input value={partner.ansvarlig} onChange={e => updateField("ansvarlig", e.target.value)} className="h-8 text-sm" />
                </div>

                {/* Koblet selskap — or standalone org.nr if no linked selskap */}
                {(() => {
                  const selskap = linkedSelskap;
                  if (!selskap) return (
                    <div className="border rounded-lg p-3 space-y-2 bg-muted/20">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        <Building2 className="w-3.5 h-3.5" />
                        Selskapsinfo
                      </div>
                      <p className="text-xs text-muted-foreground">Ingen selskap funnet med navn «{partner.partnernavn}» i CRM.</p>
                      <BrregSok onVelg={(orgnr) => setStandaloneOrgnr(orgnr)} />
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-muted-foreground block text-xs mb-1">Org.nr</span>
                          <Input value={standaloneOrgnr} onChange={e => setStandaloneOrgnr(e.target.value)} className="h-7 text-xs" placeholder="Fyll inn org.nr" />
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-xs mb-1">Adresse</span>
                          <Input value={standaloneAdresse} onChange={e => setStandaloneAdresse(e.target.value)} className="h-7 text-xs" placeholder="Firmaadresse" />
                        </div>
                      </div>
                    </div>
                  );
                  const updateSelskapField = (field: string, value: any) => {
                    updateSelskaper(prev => prev.map(s => s.id === selskap.id ? { ...s, [field]: value } : s));
                  };
                  return (
                    <div className="border rounded-lg p-3 space-y-2 bg-muted/20">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        <Building2 className="w-3.5 h-3.5" />
                        Selskapsinfo
                      </div>
                      <div className="text-sm font-medium cursor-pointer hover:text-primary hover:underline" onClick={() => navigate(`/selskaper/${selskap.id}`)}>
                        {selskap.firmanavn}
                      </div>
                      {!partner.selskap_id && (
                        <p className="text-[10px] text-muted-foreground">Auto-koblet via firmanavn</p>
                      )}
                      <SelskapInnsikt selskapId={selskap.id} />
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-muted-foreground block text-xs mb-1">Org.nr</span>
                          <LaastInput laast={erBrregLaast(selskap)} value={selskap.orgnr || ""} onChange={e => updateSelskapField("orgnr", e.target.value)} className="h-7 text-xs" />
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-xs mb-1">Bransje</span>
                          <LaastInput laast={erBrregLaast(selskap)} value={selskap.bransje || ""} onChange={e => updateSelskapField("bransje", e.target.value)} className="h-7 text-xs" />
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-xs mb-1">Firmaadresse</span>
                        <LaastInput laast={erBrregLaast(selskap)} value={selskap.firmaadresse || ""} onChange={e => updateSelskapField("firmaadresse", e.target.value)} className="h-7 text-xs" />
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-xs mb-1">Postadresse</span>
                        <LaastInput laast={erBrregLaast(selskap)} value={selskap.postadresse || ""} onChange={e => updateSelskapField("postadresse", e.target.value)} className="h-7 text-xs" />
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <span className="text-muted-foreground block text-xs mb-1">Notater</span>
                  <Textarea value={partner.notater} onChange={e => updateField("notater", e.target.value)} rows={3} />
                </div>

                <ActivityLog partner_id={id!} kontaktListe={kontakter.map(k => ({ id: k.id, navn: k.navn }))} onActivityLogged={() => {
                  updatePartnere(prev => prev.map(p => p.id === id ? { ...p, sist_aktivitet: new Date().toISOString().split("T")[0] } : p));
                }} />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Add Customer Dialog */}
      <Dialog open={showAddCustomer} onOpenChange={setShowAddCustomer}>
        <DialogContent className="max-w-[95vw] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Ny kunde for {partner.partnernavn}</DialogTitle>
            <DialogDescription>Opprett en ny kunde tilknyttet denne partneren.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Firmanavn" value={customerForm.firmanavn} onChange={e => setCustomerForm(f => ({ ...f, firmanavn: e.target.value }))} />
            <Input placeholder="Bransje" value={customerForm.bransje} onChange={e => setCustomerForm(f => ({ ...f, bransje: e.target.value }))} />
            <Button onClick={addCustomer} className="w-full" disabled={!customerForm.firmanavn}>Opprett kunde</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Deal Dialog */}
      <Dialog open={showAddDeal} onOpenChange={setShowAddDeal}>
        <DialogContent className="max-w-[95vw] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Ny salgsmulighet for {partner.partnernavn}</DialogTitle>
            <DialogDescription>Opprett en salgsmulighet tilknyttet denne partneren.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Navn på salgsmulighet" value={dealForm.navn} onChange={e => setDealForm(f => ({ ...f, navn: e.target.value }))} />
            <div>
              <span className="text-muted-foreground block text-xs mb-1">Kunde (valgfritt)</span>
              <select className="w-full border rounded-lg px-3 py-2 text-sm bg-background" value={dealForm.selskap_id} onChange={e => setDealForm(f => ({ ...f, selskap_id: e.target.value }))}>
                <option value="">Velg kunde...</option>
                {partnerKunder.map(k => <option key={k.id} value={k.id}>{k.firmanavn}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-muted-foreground block text-xs mb-1">Forventet MRR</span>
                <Input type="number" value={dealForm.forventet_mrr || ""} onChange={e => setDealForm(f => ({ ...f, forventet_mrr: Number(e.target.value) }))} />
              </div>
              <div>
                <span className="text-muted-foreground block text-xs mb-1">Oppstartskostnad</span>
                <Input type="number" value={dealForm.oppstartskostnad || ""} onChange={e => setDealForm(f => ({ ...f, oppstartskostnad: Number(e.target.value) }))} />
              </div>
            </div>
            <Button onClick={addDeal} className="w-full" disabled={!dealForm.navn}>Opprett salgsmulighet</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Partner Contract Modal */}
      <SendPartnerContractModal
        open={showPartnerContract}
        onOpenChange={setShowPartnerContract}
        contractData={{
          partner_id: partner.id,
          firmanavn: linkedSelskap?.firmanavn || partner.partnernavn,
          orgnr: linkedSelskap?.orgnr || standaloneOrgnr || "",
          adresse: linkedSelskap?.firmaadresse || standaloneAdresse || "",
          kontaktperson: resolvedKontaktperson,
          telefon: resolvedTelefon,
          e_post: resolvedEpost,
        }}
        senderEmail={user?.email || ""}
        onContractSent={() => {
          updatePartnere(prev => prev.map(p =>
            p.id === id ? { ...p, sist_aktivitet: new Date().toISOString().split("T")[0] } : p
          ));
        }}
      />
    </div>
  );
}
