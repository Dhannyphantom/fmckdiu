import { db } from "./db";
import { getSettings } from "./settings";

type N = { userId?: string | null; email?: string; type: string; title: string; body: string; link?: string };

/**
 * In-app notification + email. Email subjects/bodies deliberately carry NO clinical detail;
 * they only point the person back to the secure site.
 */
export async function notify(n: N) {
  if (n.userId) await db.insert("notifications", { userId: n.userId, type: n.type, title: n.title, body: n.body, link: n.link, readAt: null });
  if (n.email) {
    const s = await getSettings();
    const text = `${n.body}\n\n${n.link ? `Open: ${process.env.NEXT_PUBLIC_SITE_URL ?? ""}${n.link}\n\n` : ""}— ${s.senderName}\n${s.disclaimer}`;
    let status = "logged";
    let error: string | undefined;
    if (process.env.BREVO_API_KEY) {
      try {
        const from = process.env.EMAIL_FROM ?? "";
        const email = /<(.+)>/.exec(from)?.[1] ?? from.trim();
        const r = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ sender: { email, name: s.senderName }, to: [{ email: n.email }], subject: n.title, textContent: text }),
        });
        status = r.ok ? "sent" : "failed";
        if (!r.ok) error = `HTTP ${r.status}`;
      } catch (e) { status = "failed"; error = String(e); }
    } else if (process.env.NODE_ENV !== "production") {
      console.log(`[email:dev] to=${n.email} subject="${n.title}"\n${text}\n`);
    }
    await db.insert("deliveryLogs", { to: n.email, type: n.type, subject: n.title, status, error, sentAt: new Date().toISOString() });
  }
}
