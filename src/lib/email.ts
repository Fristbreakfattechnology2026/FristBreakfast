import "server-only";

/** Public logo for email headers (emails can't load images from localhost, so always use the live site). */
const LOGO_URL = "https://www.firstbreakfast.in/images/logo-mark.png";

const esc =(s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Branded, minimal HTML email body. All values are escaped. */
export function emailLayout(title: string, rows: [string, string][], intro?: string, cta?: { label: string; url: string }, code?: string) {
  const body = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:8px 0;color:#5b6b6e;font-size:13px;width:160px;vertical-align:top">${esc(k)}</td><td style="padding:8px 0;color:#0b2a30;font-size:14px;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join("");
  return `<!doctype html><html><body style="margin:0;background:#f4fdfb;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #d9ecea">
<tr><td style="background:#0a4d5c;padding:16px 24px"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="vertical-align:middle"><img src="${LOGO_URL}" width="40" height="40" alt="First Breakfast" style="display:block;border:0;border-radius:10px"></td>
<td style="vertical-align:middle;padding-left:12px;color:#fff;font-size:18px;font-weight:bold;line-height:1.2">First Breakfast<br><span style="font-size:10px;font-weight:bold;letter-spacing:2px;color:#9fe3d6">START FULL. LEARN MORE.</span></td>
</tr></table></td></tr>
<tr><td style="padding:24px"><h1 style="margin:0 0 8px;font-size:20px;color:#0b2a30">${esc(title)}</h1>
${intro ? `<p style="margin:0 0 16px;color:#5b6b6e;font-size:14px">${esc(intro)}</p>` : ""}
${code ? `<p style="margin:8px 0 20px;padding:18px 0;background:#f4fdfb;border:1px solid #d9ecea;border-radius:12px;text-align:center;font-family:Consolas,Menlo,monospace;font-size:32px;font-weight:bold;letter-spacing:8px;color:#0b2a30">${esc(code)}</p>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${body}</table>
${cta ? `<p style="margin:24px 0 8px"><a href="${esc(cta.url)}" style="display:inline-block;background:#0a4d5c;color:#fff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px">${esc(cta.label)}</a></p><p style="margin:0;color:#8a9a9c;font-size:12px">If the button doesn't work, copy this link into your browser:<br><a href="${esc(cta.url)}" style="color:#0a4d5c;word-break:break-all">${esc(cta.url)}</a></p>` : ""}</td></tr>
</table></td></tr></table></body></html>`;
}

/** Plain-text copy of an email (links written out), sent alongside the HTML. */
function htmlToText(html: string) {
  return html
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, label: string) => {
      const text = label.replace(/<[^>]+>/g, "").trim();
      const url = href.replace(/&amp;/g, "&");
      return text === url || text.replace(/&amp;/g, "&") === url ? url : `${text}: ${url}`;
    })
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|tr|h1|div)>/gi, "\n")
    .replace(/<\/td>/gi, "  ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Sends a transactional email through Brevo. Never throws: returns false on failure. */
export async function sendEmail(opts: { to: string[]; subject: string; html: string; replyTo?: { email: string; name?: string } }) {
  const key = process.env.BREVO_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from || opts.to.length === 0) return false;
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { email: from, name: process.env.EMAIL_FROM_NAME || "First Breakfast" },
        to: opts.to.map((email) => ({ email })),
        subject: opts.subject,
        htmlContent: opts.html,
        textContent: htmlToText(opts.html),
        ...(opts.replyTo ? { replyTo: opts.replyTo } : {}),
      }),
    });
    if (!res.ok) console.error("Brevo send failed", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (e) {
    console.error("Brevo send error", e);
    return false;
  }
}

export const notifyList = () => (process.env.ENQUIRY_NOTIFY_TO ?? "").split(",").map((s) => s.trim()).filter(Boolean);
