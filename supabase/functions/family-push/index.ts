import webpush from "npm:web-push@3.6.7";

type Material = { publicKey: string; privateKey: string };
type Job = { id: number; endpoint: string; p256dh: string; auth: string; lang: string; event_id: string };

const app = "https://joostnico.github.io/Family-fitness-2027/";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};
const baseURL = Deno.env.get("SUPABASE_URL")!;
const namedKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
const key: string = namedKeys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
if (!baseURL || !key) throw new Error("Missing Supabase runtime configuration");

async function rpc(name: string, args: Record<string, unknown> = {}) {
  const headers: Record<string, string> = { apikey: key, "Content-Type": "application/json" };
  if (!key.startsWith("sb_secret_")) headers.Authorization = "Bearer " + key;
  const response = await fetch(baseURL + "/rest/v1/rpc/" + name, {
    method: "POST", headers, body: JSON.stringify(args), signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Database operation failed");
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

function providerAllowed(endpoint: string) {
  const url = new URL(endpoint);
  if (url.protocol !== "https:" || url.port || url.username || url.password) return false;
  const providers = ["push.apple.com", "push.services.mozilla.com", "notify.windows.com"];
  return url.hostname === "fcm.googleapis.com"
    || providers.some(host => url.hostname === host || url.hostname.endsWith("." + host));
}

async function deliver(job: Job, material: Material) {
  if (!providerAllowed(job.endpoint)) {
    await rpc("ff_ack", { job: job.id, expired: true });
    return;
  }
  const body = job.lang === "en" ? "A family member finished their daily challenge." : "Een familielid heeft het dagdoel afgerond.";
  const request = webpush.generateRequestDetails(
    { endpoint: job.endpoint, keys: { p256dh: job.p256dh, auth: job.auth } },
    JSON.stringify({ title: "Family Fitness", body, tag: job.event_id }),
    { TTL: 86400, vapidDetails: { subject: app, ...material } },
  );
  const response = await fetch(job.endpoint, {
    method: "POST", headers: request.headers, body: new Uint8Array(request.body),
    redirect: "error", signal: AbortSignal.timeout(6500),
  });
  await response.body?.cancel();
  const expired = response.status === 404 || response.status === 410;
  if (response.ok || expired) await rpc("ff_ack", { job: job.id, expired });
  else throw new Error("Push provider did not accept delivery");
}

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  try {
    if (req.method === "GET") {
      const publicKey = await rpc("ff_push_key");
      if (!publicKey) return new Response(null, { status: 503, headers: cors });
      return Response.json({ publicKey }, { headers: cors });
    }
    if (req.method !== "POST") return new Response(null, { status: 405 });
    const ticket = req.headers.get("x-ff-ticket");
    if (!ticket || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(ticket)) return new Response(null, { status: 401 });
    const material: Material | null = await rpc("ff_redeem_dispatch", { ticket });
    if (!material) return new Response(null, { status: 401 });
    const jobs: Job[] = await rpc("ff_claim");
    let failed = 0;
    for (let i=0; i<jobs.length; i+=10) {
      const results = await Promise.allSettled(jobs.slice(i,i+10).map(job => deliver(job, material)));
      failed += results.filter(result => result.status === "rejected").length;
    }
    if (failed) console.warn("Push deliveries pending retry:", failed);
    return Response.json({ processed: jobs.length - failed, retry: failed });
  } catch {
    console.error("Family Fitness push service temporarily unavailable");
    return new Response(null, { status: 503, headers: cors });
  }
});
