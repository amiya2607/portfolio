import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";
import { site } from "@/lib/site";

// Sent via a direct call to Resend's REST API (fetch) rather than their
// npm SDK. The SDK bundles @react-email/render for rendering React/HTML
// email templates, which pulls in a chain of packages (html-to-text,
// htmlparser2, domutils, js-beautify, glob, minimatch) with several open
// CVEs as of this writing -- none patched upstream yet. This route only
// ever sends a plain-text email, so none of that machinery is needed:
// calling the REST endpoint directly gets the same result with zero
// extra dependencies and zero exposure to that vulnerable chain.
async function sendResendEmail(apiKey: string, payload: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Resend API ${res.status}: ${detail.slice(0, 500)}`);
  }
}

// Official, free, instant: Discord's own Incoming Webhooks feature. A plain
// POST to a webhook URL you create yourself in a Discord server you own --
// no bot, no OAuth, no third-party service sitting in between.
async function sendDiscordNotification(
  webhookUrl: string,
  payload: { name: string; email: string; message: string }
) {
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      embeds: [
        {
          title: "New portfolio contact message",
          color: 0x22c55e,
          fields: [
            { name: "Name", value: payload.name, inline: true },
            { name: "Email", value: payload.email, inline: true },
            { name: "Message", value: payload.message.slice(0, 1024) },
          ],
          timestamp: new Date().toISOString(),
        },
      ],
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Discord webhook ${res.status}: ${detail.slice(0, 500)}`);
  }
}

export const runtime = "nodejs";

type ContactPayload = {
  name?: string;
  email?: string;
  message?: string;
  // Honeypot field: real visitors never fill this in (it's hidden via CSS).
  // A bot that fills every field will trip it.
  company?: string;
};

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(req: NextRequest) {
  let body: ContactPayload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = (body.name || "").trim().slice(0, 200);
  const email = (body.email || "").trim().slice(0, 200);
  const message = (body.message || "").trim().slice(0, 5000);
  const honeypot = (body.company || "").trim();

  if (honeypot) {
    // Silently accept so the bot doesn't learn anything -- just don't act on it.
    return NextResponse.json({ ok: true });
  }

  if (!name || !email || !message || !isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please fill in your name, a valid email, and a message." },
      { status: 400 }
    );
  }

  let stored = false;
  const supabase = getAdminSupabase();
  if (supabase) {
    const { error } = await supabase.from("messages").insert({ name, email, message });
    if (error) {
      console.error("contact: failed to store message in Supabase", error.message);
    } else {
      stored = true;
    }
  } else {
    console.warn("contact: SUPABASE_SERVICE_ROLE_KEY / NEXT_PUBLIC_SUPABASE_URL not set -- skipping storage.");
  }

  let emailed = false;
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const to = process.env.CONTACT_TO_EMAIL || site.email;
      const from = process.env.CONTACT_FROM_EMAIL || "onboarding@resend.dev";
      await sendResendEmail(resendKey, {
        from: `${site.name} Portfolio <${from}>`,
        to,
        reply_to: email,
        subject: `New portfolio message from ${name}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      });
      emailed = true;
    } catch (err) {
      console.error("contact: Resend send failed", err);
    }
  } else {
    console.warn("contact: RESEND_API_KEY not set -- skipping email notification.");
  }

  let notified = false;
  const discordWebhook = process.env.DISCORD_WEBHOOK_URL;
  if (discordWebhook) {
    try {
      await sendDiscordNotification(discordWebhook, { name, email, message });
      notified = true;
    } catch (err) {
      console.error("contact: Discord webhook failed", err);
    }
  } else {
    console.warn("contact: DISCORD_WEBHOOK_URL not set -- skipping Discord notification.");
  }

  if (!stored && !emailed && !notified) {
    return NextResponse.json(
      { error: "The message couldn't be delivered right now. Please try emailing directly instead." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, stored, emailed, notified });
}
