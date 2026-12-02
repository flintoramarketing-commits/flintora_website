/*
 * FLINTORA edge Worker.
 * Only /api/* reaches this code (see run_worker_first in wrangler.jsonc); every other request is
 * served straight from the prerendered static files.
 *
 * POST /api/contact  ->  emails the enquiry through Resend (https://resend.com).
 *
 * Settings (Cloudflare dashboard > Workers > flintora > Settings > Variables and Secrets):
 *   RESEND_API_KEY   secret, required. Without it the endpoint answers 503 and the form falls
 *                    back to opening the visitor's email app.
 *   CONTACT_TO       where enquiries go. Default: flintoramarketing@gmail.com
 *   RESEND_FROM      sender, e.g. "FLINTORA Website <hello@yourdomain.com>" (domain verified in
 *                    Resend). Default: Resend's test sender, which can only deliver to the email
 *                    address that owns the Resend account.
 *   SEND_CONFIRMATION  "true" to also send the visitor a short "we got your message" email.
 *                    Needs a verified RESEND_FROM domain.
 */

interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  RESEND_API_KEY?: string;
  CONTACT_TO?: string;
  RESEND_FROM?: string;
  SEND_CONFIRMATION?: string;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function resend(env: Env, payload: Record<string, unknown>) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    console.error('Resend error', res.status, detail.slice(0, 300));
  }
  return res.ok;
}

async function contact(req: Request, env: Env) {
  // Same-site requests only (browsers always send Origin on POST).
  const origin = req.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(req.url).host) return json({ ok: false, error: 'forbidden' }, 403);
  if (!env.RESEND_API_KEY) return json({ ok: false, error: 'not_configured' }, 503);

  const len = Number(req.headers.get('Content-Length') ?? 0);
  if (len > 20_000) return json({ ok: false, error: 'too_large' }, 413);

  let data: Record<string, unknown>;
  try {
    data = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: 'bad_json' }, 400);
  }

  // Spam traps: a hidden field people never fill, and forms submitted impossibly fast.
  if (str(data.botcheck, 200)) return json({ ok: true });
  const elapsed = Number(data.elapsed ?? 0);
  if (elapsed > 0 && elapsed < 2500) return json({ ok: true });

  const name = str(data.name, 120);
  const email = str(data.email, 200);
  const phone = str(data.phone, 40);
  const service = str(data.service, 120) || 'Not sure yet';
  const message = str(data.message, 4000);
  if (name.length < 2 || !EMAIL_RE.test(email) || message.length < 10) {
    return json({ ok: false, error: 'invalid' }, 422);
  }

  const to = env.CONTACT_TO || 'flintoramarketing@gmail.com';
  const from = env.RESEND_FROM || 'FLINTORA Website <onboarding@resend.dev>';

  const rows: [string, string][] = [
    ['Name', name],
    ['Email', email],
    ['Phone', phone || '-'],
    ['Service', service],
  ];
  const html = `<!doctype html><html><body style="margin:0;background:#f4f1ec;font-family:Arial,Helvetica,sans-serif;color:#141414">
<div style="max-width:560px;margin:0 auto;padding:28px 20px">
  <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#a34b00">New enquiry · FLINTORA website</p>
  <h1 style="margin:0 0 20px;font-size:22px">${esc(name)} wants to talk</h1>
  <table style="width:100%;border-collapse:collapse;background:#fff;border-radius:10px;overflow:hidden">
    ${rows.map(([k, v]) => `<tr><td style="padding:10px 14px;border-bottom:1px solid #eee;color:#666;width:90px">${k}</td><td style="padding:10px 14px;border-bottom:1px solid #eee">${esc(v)}</td></tr>`).join('')}
  </table>
  <div style="margin-top:16px;padding:16px;background:#fff;border-radius:10px;border-left:4px solid #FF800D;white-space:pre-wrap;line-height:1.55">${esc(message)}</div>
  <p style="margin-top:18px;font-size:13px;color:#666">Reply to this email to answer ${esc(name)} directly.</p>
</div></body></html>`;
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${message}`;

  const sent = await resend(env, {
    from,
    to: [to],
    reply_to: email,
    subject: `New enquiry from ${name}${service !== 'Not sure yet' ? ` · ${service}` : ''}`,
    html,
    text,
  });
  if (!sent) return json({ ok: false, error: 'send_failed' }, 502);

  if (env.SEND_CONFIRMATION === 'true' && env.RESEND_FROM) {
    // Best effort: a failed confirmation must not fail the enquiry.
    await resend(env, {
      from,
      to: [email],
      reply_to: to,
      subject: 'Thanks for getting in touch with FLINTORA',
      text: `Hi ${name},\n\nThanks for your message. It's reached us and a real person will read it properly and get back to you soon.\n\nIf it's urgent, call us on +91 96774 80202.\n\nThe FLINTORA team\nWhere Ideas Spark.`,
    }).catch(() => false);
  }

  return json({ ok: true });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/api/contact') {
      if (req.method === 'POST') return contact(req, env);
      return json({ ok: false, error: 'method_not_allowed' }, 405);
    }
    if (url.pathname.startsWith('/api/')) return json({ ok: false, error: 'not_found' }, 404);
    return env.ASSETS.fetch(req);
  },
};
