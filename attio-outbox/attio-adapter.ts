import type { UtgaendeMelding } from "./dataminimering.ts";

/** Avgrenset grensesnitt: finn person på eksakt e-post, opprett og les intern oppgave. Ingen notater, ingen oppretting av person/selskap. */
export interface AttioAdapter {
  finnPersoner(epost: string): Promise<{ http: number; ider: string[] }>;
  opprettOppgave(personId: string, requestId: string): Promise<{ http: number; oppgaveId: string | null }>;
  lesOppgave(oppgaveId: string): Promise<{ http: number; finnes: boolean; requestId: string | null }>;
}

export type Leveringsutfall =
  | { status: "sendt"; person_id: string; oppgave_id: string }
  | { status: "uverifisert"; kode: string; oppgave_id: string | null }
  | { status: "avvik"; kode: "ingen_person" | "flere_personer" }
  | { status: "feil"; http: number | null };

const ok = (h: number) => h >= 200 && h < 300;

export async function lever(m: UtgaendeMelding, a: AttioAdapter): Promise<Leveringsutfall> {
  try {
    const p = await a.finnPersoner(m.epost);
    if (!ok(p.http)) return { status: "feil", http: p.http };
    if (p.ider.length === 0) return { status: "avvik", kode: "ingen_person" };
    if (p.ider.length > 1) return { status: "avvik", kode: "flere_personer" };
    const personId = p.ider[0];
    const o = await a.opprettOppgave(personId, m.request_id);
    if (!ok(o.http)) return { status: "feil", http: o.http };
    if (!o.oppgaveId) return { status: "uverifisert", kode: "mangler_oppgave_id", oppgave_id: null };
    const l = await a.lesOppgave(o.oppgaveId);
    if (!ok(l.http) || !l.finnes || l.requestId !== m.request_id)
      return { status: "uverifisert", kode: "ikke_bekreftet", oppgave_id: o.oppgaveId };
    return { status: "sendt", person_id: personId, oppgave_id: o.oppgaveId };
  } catch {
    return { status: "feil", http: null };
  }
}

/** Frakoblet mock – gjør aldri nettverkskall. */
export class MockAttio implements AttioAdapter {
  kall: string[] = [];
  oppgaver = new Map<string, string>();
  constructor(private o: {
    personer?: Record<string, string[]>; sokHttp?: number; opprettHttp?: number;
    opprettUtenId?: boolean; lesFeiler?: boolean;
  } = {}) {}
  async finnPersoner(epost: string) { this.kall.push("finn"); return { http: this.o.sokHttp ?? 200, ider: this.o.personer?.[epost] ?? [] }; }
  async opprettOppgave(_p: string, requestId: string) {
    this.kall.push("opprett");
    const http = this.o.opprettHttp ?? 201;
    if (http >= 300 || this.o.opprettUtenId) return { http, oppgaveId: null };
    const id = `task_${this.oppgaver.size + 1}`;
    if (!this.o.lesFeiler) this.oppgaver.set(id, requestId);
    return { http, oppgaveId: id };
  }
  async lesOppgave(id: string) {
    this.kall.push("les");
    const r = this.oppgaver.get(id);
    return { http: r ? 200 : 404, finnes: !!r, requestId: r ?? null };
  }
}
