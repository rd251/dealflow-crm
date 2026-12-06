// HMAC-SHA256 over "<tidsstempel>.<rå body>". Feiler lukket.
export const VINDU_SEKUNDER = 300;
const enc = new TextEncoder();

async function hmacHex(hemmelighet: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(hemmelighet), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}

function liktKonstantTid(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function signer(hemmelighet: string, tidsstempel: number, body: string): Promise<string> {
  return `t=${tidsstempel},v1=${await hmacHex(hemmelighet, `${tidsstempel}.${body}`)}`;
}

export type Signaturresultat = { ok: true } | { ok: false; kode: "mangler_hemmelighet" | "mangler_header" | "ugyldig_header" | "utlopt" | "feil_signatur" };

export async function verifiserSignatur(
  hemmelighet: string | undefined | null, header: string | undefined | null, body: string, naaSek: number,
): Promise<Signaturresultat> {
  if (!hemmelighet) return { ok: false, kode: "mangler_hemmelighet" };
  if (!header) return { ok: false, kode: "mangler_header" };
  const m = /^t=(\d{9,12}),v1=([0-9a-f]{64})$/.exec(header.trim());
  if (!m) return { ok: false, kode: "ugyldig_header" };
  const t = Number(m[1]);
  if (Math.abs(naaSek - t) > VINDU_SEKUNDER) return { ok: false, kode: "utlopt" };
  const forventet = await hmacHex(hemmelighet, `${t}.${body}`);
  return liktKonstantTid(forventet, m[2]) ? { ok: true } : { ok: false, kode: "feil_signatur" };
}

export async function epostHash(epost: string): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(epost.trim().toLowerCase())));
  return Array.from(d, (b) => b.toString(16).padStart(2, "0")).join("");
}
