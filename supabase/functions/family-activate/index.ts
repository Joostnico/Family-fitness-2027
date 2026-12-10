// This function only creates accounts. All password writes go through Auth.
// The database consumes the private slot in the same transaction as creation.
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info",
  "Cache-Control": "no-store",
};
const baseURL = Deno.env.get("SUPABASE_URL")!;
const namedKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
const key: string = namedKeys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
if (!baseURL || !key) throw new Error("Missing Supabase runtime configuration");
const upstreamHeaders: Record<string,string> = { apikey: key, "Content-Type":"application/json" };
if (!key.startsWith("sb_secret_")) upstreamHeaders.Authorization = "Bearer " + key;
const encoder = new TextEncoder();
function result(data: object, status=200) { return Response.json(data, { headers, status }); }
const invalid = () => result({ error: "invalid_or_used" }, 409);

async function post(path: string, args: object) {
  return await fetch(baseURL + path, { method: "POST", headers: upstreamHeaders,
    body: JSON.stringify(args), signal: AbortSignal.timeout(10000) });
}
async function rpc(name: string, args: object) {
  const res = await post("/rest/v1/rpc/" + name,args);
  if (!res.ok) throw new Error("Database unavailable");
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}
async function sha256(value: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
  return Array.from(bytes, v => v.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response(null, { headers, status:204 });
  if (req.method !== "POST") return result({ error:"method" },405);
  if (Number(req.headers.get("content-length")) > 2048) return result({ error:"input" },400);
  let input;
  try { input = await req.json(); } catch { return result({ error:"input" },400); }
  const {code,password,name} = input || {};
  if (typeof code !== "string" || !/^[a-zA-Z0-9_-]{43}$/.test(code) ||
      typeof password !== "string" || password.length < 12 || encoder.encode(password).length > 72 ||
      typeof name !== "string" || !name.trim() || Array.from(name.trim()).length > 50) return result({ error:"input" },400);
  try {
    const digest = await sha256(code), proof = await sha256("family-fitness-enrolment-v1\u0000" + code + "\u0000" + password);
    const slot = await rpc("ff_activation_begin",{digest,proof,label:name.trim()});
    if (!slot) return invalid();
    if (!slot.ticket) return result({login:slot.login});
    const created = await post("/auth/v1/admin/users", {
      id: slot.ticket, email: slot.login, email_confirm: true, password,
    });
    await created.body?.cancel();
    // A competing identical request may already have succeeded. Confirm the
    // transaction even when the Auth API returns email_exists.
    const login = await rpc("ff_activation_receipt",{digest,proof});
    if (login) return result({login});
    if (created.status === 422) return invalid();
    return result({error:"retry"},503);
  } catch {
    return result({error:"retry"},503);
  }
});
