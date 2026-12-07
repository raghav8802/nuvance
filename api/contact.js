/**
 * Vercel Serverless Function: POST /api/contact
 *
 * Emails website enquiries using Resend (https://resend.com).
 * Environment variables (set in Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY  (required)  API key from Resend
 *   CONTACT_TO      (optional)  where enquiries go, default team@nuvance.in
 *   CONTACT_FROM    (optional)  verified sender, e.g. "Nuvance Website <website@nuvance.in>"
 *                               default uses Resend's test sender (onboarding@resend.dev)
 *
 * If RESEND_API_KEY is missing the function answers 503 and the page falls back
 * to opening the visitor's email app, so the form never dead-ends.
 */

const LIMITS = { name: 120, company: 160, email: 200, phone: 40, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (v) =>
  String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);

export function validate(body) {
  if (!body || typeof body !== "object") return { error: "Invalid request." };
  const data = {
    name: clean(body.name, LIMITS.name),
    company: clean(body.company, LIMITS.company),
    email: clean(body.email, LIMITS.email),
    phone: clean(body.phone, LIMITS.phone),
    message: clean(body.message, LIMITS.message),
    interests: Array.isArray(body.interests) ? body.interests.slice(0, 12).map((i) => clean(i, 60)).filter(Boolean) : [],
  };
  if (!data.name) return { error: "Please add your name." };
  if (!EMAIL_RE.test(data.email)) return { error: "Please add a valid email address." };
  return { data };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { return res.status(400).json({ error: "Invalid request." }); }
  }

  // Honeypot: real visitors never fill the hidden "website" field. Pretend success for bots.
  if (body && body.website) return res.status(200).json({ ok: true });

  const { data, error } = validate(body);
  if (error) return res.status(400).json({ error });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "Email delivery is not configured." });

  const to = process.env.CONTACT_TO || "team@nuvance.in";
  const from = process.env.CONTACT_FROM || "Nuvance Website <onboarding@resend.dev>";
  const interests = data.interests.join(", ") || "General enquiry";

  const rows = [
    ["Name", data.name], ["Company", data.company], ["Email", data.email],
    ["Phone", data.phone], ["Interested in", interests],
  ];
  const html = `
    <h2 style="font-family:Arial,sans-serif;color:#13224a">New website enquiry</h2>
    <table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">
      ${rows.map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#5a6380">${k}</td><td style="padding:6px 0"><b>${escapeHtml(v || "-")}</b></td></tr>`).join("")}
    </table>
    <p style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap;border-top:1px solid #dfe3ee;padding-top:12px">${escapeHtml(data.message || "(no message)")}</p>`;
  const text = rows.map(([k, v]) => `${k}: ${v || "-"}`).join("\n") + `\n\n${data.message || "(no message)"}`;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: [to], reply_to: data.email,
        subject: `Website enquiry: ${interests} (${data.name})`.slice(0, 200),
        html, text,
      }),
    });
    if (!r.ok) {
      console.error("Resend error", r.status, await r.text().catch(() => ""));
      return res.status(502).json({ error: "Could not send right now." });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("Contact send failed", e);
    return res.status(502).json({ error: "Could not send right now." });
  }
}
