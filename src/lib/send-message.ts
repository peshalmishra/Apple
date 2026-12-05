"use client";

export type SendResult = {
  ok: boolean;
  via: "server" | "formsubmit" | "mailto";
  error?: string;
  mailtoHref?: string;
};

export function buildMailtoHref(email: string, subject: string, body: string) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export async function deliverMessageToSender({
  message,
  kind,
  recipientLabel,
  senderLabel,
  senderEmail,
}: {
  message: string;
  kind: "reply" | "wish";
  recipientLabel: string;
  senderLabel: string;
  senderEmail: string;
}): Promise<SendResult> {
  const subject =
    kind === "wish"
      ? `A birthday wish from ${recipientLabel} 🌠`
      : `A birthday message from ${recipientLabel} 💌`;
  const mailtoHref = buildMailtoHref(senderEmail, subject, message);

  // 1. Try our Next.js server endpoint first (uses RESEND_API_KEY or WEB3FORMS_ACCESS_KEY if configured)
  try {
    const apiRes = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, kind, recipientLabel, senderLabel }),
    });
    if (apiRes.ok) {
      const data = (await apiRes.json()) as { delivered?: boolean; fallback?: string };
      if (data.delivered) {
        return { ok: true, via: "server" };
      }
    }
  } catch {
    // Fall through to browser FormSubmit
  }

  // 2. Try FormSubmit directly from browser to peshalmishra13@gmail.com
  try {
    const fsRes = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(senderEmail)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: subject,
        _template: "box",
        _captcha: "false",
        from: recipientLabel,
        type: kind === "wish" ? "Birthday Wish" : "Birthday Reply",
        message,
      }),
    });
    const fsData = (await fsRes.json().catch(() => ({}))) as { success?: boolean | string; message?: string };
    if (fsRes.ok && (fsData.success === true || fsData.success === "true")) {
      return { ok: true, via: "formsubmit" };
    }
    return {
      ok: false,
      via: "mailto",
      error: fsData.message || "Could not send automatically.",
      mailtoHref,
    };
  } catch {
    return {
      ok: false,
      via: "mailto",
      error: "Could not reach email service.",
      mailtoHref,
    };
  }
}
