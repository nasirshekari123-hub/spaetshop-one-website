export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Methode nicht erlaubt." });
  }

  const { name, email, message, website } = req.body || {};
  // Honeypot field for basic bot filtering.
  if (website) return res.status(200).json({ ok: true });
  if (
    typeof name !== "string" || name.trim().length < 1 || name.length > 100 ||
    typeof email !== "string" || email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof message !== "string" || message.trim().length < 1 || message.length > 5000
  ) {
    return res.status(400).json({ error: "Bitte überprüfe deine Eingaben." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "Der Nachrichtenversand ist noch nicht eingerichtet. Bitte schreibe direkt an saale.snack24l7@gmail.com." });
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: "Spätshop One <onboarding@resend.dev>",
        to: ["saale.snack24l7@gmail.com"],
        reply_to: email.trim(),
        subject: `Neue Website-Nachricht von ${name.trim()}`,
        text: `Name: ${name.trim()}\nE-Mail: ${email.trim()}\n\nNachricht:\n${message.trim()}`
      })
    });
    if (!response.ok) {
      return res.status(502).json({ error: "Der E-Mail-Versand ist fehlgeschlagen. Bitte versuche es später erneut." });
    }
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: "Der E-Mail-Versand ist vorübergehend nicht erreichbar." });
  }
}
