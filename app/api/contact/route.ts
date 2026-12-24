import { NextRequest, NextResponse } from "next/server";
import { ContactSchema } from "@/lib/contact-schema";
import { getResend, FROM_ADDRESS, TO_ADDRESS } from "@/lib/email/clients";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contactEmailHtml, contactEmailText } from "@/lib/email/contact-template";

// ── Handler ───────────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);

  if (checkRateLimit(`contact:${ip}`, 3, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(rawBody);

  if (!parsed.success) {
    // Return the first validation error message
    const firstError = parsed.error.issues[0]?.message ?? "Invalid input.";
    return NextResponse.json({ error: firstError }, { status: 422 });
  }

  const { name, email, subject, message, website, _trap } = parsed.data;

  // Honeypot check — silently succeed so bots don't know they were caught
  if (website || _trap) {
    return NextResponse.json({ ok: true });
  }

  const receivedAt = new Date().toLocaleString("en-US", {
    timeZone: "Asia/Karachi",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const { error } = await getResend().emails.send({
    from: FROM_ADDRESS,
    to: TO_ADDRESS,
    replyTo: email,
    subject: `[Portfolio] ${subject}`,
    html: contactEmailHtml({ name, email, subject, message, ip, receivedAt }),
    text: contactEmailText({ name, email, subject, message, ip, receivedAt }),
  });

  if (error) {
    console.error("[contact] Resend error:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again later." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
