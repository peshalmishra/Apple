import { NextResponse } from "next/server";

export const runtime = "nodejs";

const TARGET_EMAIL = process.env.RECIPIENT_INBOX_EMAIL || "peshalmishra13@gmail.com";

type MessagePayload = {
  message?: unknown;
  kind?: unknown;
  senderLabel?: unknown;
  recipientLabel?: unknown;
};

export async function POST(request: Request) {
  let body: MessagePayload;
  try {
    body = (await request.json()) as MessagePayload;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 1000) {
    return NextResponse.json({ error: "Please write a message up to 1000 characters." }, { status: 400 });
  }

  const kind = body.kind === "wish" ? "wish" : "reply";
  const fromName = typeof body.recipientLabel === "string" && body.recipientLabel.trim() ? body.recipientLabel.trim() : "Riri";
  const toName = typeof body.senderLabel === "string" && body.senderLabel.trim() ? body.senderLabel.trim() : "Plpl";

  const subject =
    kind === "wish"
      ? `A birthday wish from ${fromName} 🌠`
      : `A birthday message from ${fromName} 💌`;

  const textBody = [
    `${fromName} sent a ${kind === "wish" ? "birthday wish" : "message"} to ${toName}:`,
    "",
    message,
    "",
    `Sent at ${new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })} IST`,
  ].join("\n");

  // 1. Resend API (recommended for instant server-side delivery)
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const fromAddress = process.env.RESEND_FROM_EMAIL || "Birthday Wishes <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [TARGET_EMAIL],
          subject,
          text: textBody,
        }),
      });
      if (res.ok) {
        return NextResponse.json({ delivered: true, provider: "resend" });
      }
      const detail = await res.text().catch(() => "");
      console.error("Resend delivery failed:", res.status, detail);
    } catch (error) {
      console.error("Resend request error:", error);
    }
  }

  // 2. Web3Forms API (optional zero-domain server-side email forwarding)
  const web3FormsKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (web3FormsKey) {
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: web3FormsKey,
          subject,
          from_name: fromName,
          message: textBody,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean };
      if (res.ok && json.success) {
        return NextResponse.json({ delivered: true, provider: "web3forms" });
      }
    } catch (error) {
      console.error("Web3Forms request error:", error);
    }
  }

  // Fallback instruction so client tries browser FormSubmit / mailto gracefully
  return NextResponse.json({ delivered: false, fallback: "formsubmit", targetEmail: TARGET_EMAIL });
}
