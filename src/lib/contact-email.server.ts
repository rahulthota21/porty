import { adminClient } from "./supabase/admin.server";

type ContactMessage = { name: string; email: string; company: string | null; message: string };

const DEFAULT_TO = "rahulthota21@gmail.com";
// Resend's shared sender only delivers to the Resend account owner's own address.
// Set CONTACT_FROM_EMAIL once a domain is verified in Resend.
const DEFAULT_FROM = "Portfolio <onboarding@resend.dev>";

// Emails one saved contact message through Resend. Throws on any failure; the caller
// decides what a failure means (the contact form ignores it).
export async function emailContactMessage(id: string, input: ContactMessage): Promise<void> {
  const key = process.env["RESEND_API_KEY"];
  if (!key) throw new Error("RESEND_API_KEY is not set");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      // The same message is never emailed twice, even if the request is retried.
      "Idempotency-Key": `contact-message-${id}`,
    },
    body: JSON.stringify({
      from: process.env["CONTACT_FROM_EMAIL"] || DEFAULT_FROM,
      to: [process.env["CONTACT_TO_EMAIL"] || DEFAULT_TO],
      reply_to: input.email,
      subject: `New portfolio message from ${input.name}`,
      text: `Name: ${input.name}\nEmail: ${input.email}\nCompany: ${input.company ?? "-"}\n\n${input.message}`,
    }),
    // A slow email service must not hold the form open.
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    throw new Error(`Resend request failed [${response.status}]: ${await response.text()}`);
  }

  const { error } = await adminClient()
    .from("messages")
    .update({ notified_at: new Date().toISOString() })
    .eq("id", id);
  if (error) console.error("Could not record notified_at", error.message);
}
