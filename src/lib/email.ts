import { site } from "@/lib/content";
import { formatBookingDate, formatSlot } from "@/lib/slots";

export type BookingDetails = {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  budget: string;
  message: string;
  date: string;
  slot: string;
};

type EmailContent = {
  subject: string;
  html: string;
  text: string;
};

type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

type SendResult = { ok: boolean; error?: string };

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function emailShell(title: string, inner: string): string {
  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:24px;background-color:#fbf2de;font-family:Manrope,'Segoe UI',sans-serif;color:#5b4632;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background-color:#fffcf6;border:1px solid #eadcc3;border-radius:16px;overflow:hidden;">
    <tr>
      <td style="background-color:#5b4632;padding:24px 32px;">
        <p style="margin:0;font-size:12px;line-height:16px;letter-spacing:0.08em;text-transform:uppercase;color:#f4d9a0;font-weight:600;">VB Software Solutions</p>
        <p style="margin:8px 0 0;font-size:20px;line-height:28px;font-weight:600;color:#fffcf6;">${title}</p>
      </td>
    </tr>
    <tr>
      <td style="padding:32px;font-size:16px;line-height:24px;color:#5b4632;">
        ${inner}
      </td>
    </tr>
    <tr>
      <td style="padding:24px 32px;border-top:1px solid #eadcc3;font-size:12px;line-height:18px;color:#7a6551;">
        VB Software Solutions, Ravulapalem and Visakhapatnam, Andhra Pradesh<br />
        Phone: <a href="tel:+918328182328" style="color:#5b4632;">+91 83281 82328</a><br />
        Email: <a href="mailto:${site.email}" style="color:#5b4632;">${site.email}</a>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function detailRow(label: string, value: string, html = false): string {
  if (!value) return "";
  const safeValue = html ? escapeHtml(value).replace(/\n/g, "<br />") : escapeHtml(value);
  return `<tr>
    <td style="padding:8px 0;vertical-align:top;font-size:12px;line-height:16px;text-transform:uppercase;letter-spacing:0.06em;color:#7a6551;width:140px;">${label}</td>
    <td style="padding:8px 0;vertical-align:top;font-size:16px;line-height:24px;color:#3e2e20;font-weight:500;">${safeValue}</td>
  </tr>`;
}

function dateLine(booking: BookingDetails): string {
  return `${formatBookingDate(booking.date)} at ${formatSlot(booking.slot)} IST`;
}

function plainLines(lines: (string | false | undefined)[]): string {
  return lines.filter(Boolean).join("\n");
}

export function buildAdminAlertEmail(booking: BookingDetails): EmailContent {
  const when = dateLine(booking);

  const html = emailShell(
    "New consultation request",
    `<p style="margin:0 0 16px;">A new appointment request came in from the website.</p>
     <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eadcc3;border-bottom:1px solid #eadcc3;">
       ${detailRow("Name", booking.name)}
       ${detailRow("Email", booking.email)}
       ${detailRow("Phone", booking.phone)}
       ${detailRow("Company", booking.company)}
       ${detailRow("Service", booking.service)}
       ${detailRow("Budget", booking.budget)}
       ${detailRow("Slot", when)}
       ${detailRow("Details", booking.message || "No extra details", true)}
     </table>
     <p style="margin:24px 0 0;font-size:14px;line-height:20px;color:#7a6551;">Reply to this email to contact the visitor directly. The request is saved in the admin dashboard with status New.</p>`,
  );

  const text = plainLines([
    "New consultation request from the website.",
    "",
    `Name: ${booking.name}`,
    `Email: ${booking.email}`,
    `Phone: ${booking.phone}`,
    booking.company && `Company: ${booking.company}`,
    `Service: ${booking.service}`,
    booking.budget && `Budget: ${booking.budget}`,
    `Slot: ${when}`,
    booking.message && `Details: ${booking.message}`,
    "",
    `Reply to this email to contact the visitor directly.`,
  ]);

  return {
    subject: `New consultation request: ${booking.name} on ${formatBookingDate(booking.date)} at ${formatSlot(booking.slot)} IST`,
    html,
    text,
  };
}

export function buildVisitorConfirmationEmail(booking: BookingDetails): EmailContent {
  const when = dateLine(booking);
  const firstName = booking.name.split(" ")[0] || booking.name;

  const html = emailShell(
    "Your consultation request is in",
    `<p style="margin:0 0 16px;">Hi ${escapeHtml(firstName)},</p>
     <p style="margin:0 0 16px;">Thank you for booking a free consultation with VB Software Solutions. Your request is saved for:</p>
     <p style="margin:0 0 16px;padding:16px 24px;background-color:#f4d9a0;border-radius:12px;font-size:18px;line-height:28px;font-weight:600;color:#3e2e20;">${escapeHtml(when)}</p>
     <p style="margin:0 0 16px;">Our team will review your details before the call. If we need to change the slot, we will contact you on ${escapeHtml(booking.phone)} or this email.</p>
     <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eadcc3;border-bottom:1px solid #eadcc3;">
       ${detailRow("Service", booking.service)}
       ${detailRow("Budget", booking.budget || "Not set")}
     </table>
     <p style="margin:24px 0 0;font-size:14px;line-height:20px;color:#7a6551;">Need to change something? Reply to this email, call <a href="tel:+918328182328" style="color:#5b4632;">+91 83281 82328</a>, or write to <a href="mailto:${site.email}" style="color:#5b4632;">${site.email}</a>.</p>
     <p style="margin:16px 0 0;font-size:14px;line-height:20px;color:#7a6551;">VB Software Solutions<br />Innovate. Develop. Deliver.</p>`,
  );

  const text = plainLines([
    `Hi ${firstName},`,
    "",
    "Thank you for booking a free consultation with VB Software Solutions. Your request is saved for:",
    when,
    "",
    `Service: ${booking.service}`,
    booking.budget && `Budget: ${booking.budget}`,
    "",
    `Our team will review your details before the call. If we need to change the slot, we will contact you on ${booking.phone} or this email.`,
    "",
    "Need to change something? Reply to this email, call +91 83281 82328, or write to " + site.email + ".",
    "",
    "VB Software Solutions",
    "Innovate. Develop. Deliver.",
  ]);

  return {
    subject: `Your consultation request: ${formatBookingDate(booking.date)} at ${formatSlot(booking.slot)} IST`,
    html,
    text,
  };
}

export async function sendEmail(message: EmailMessage): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  const baseUrl = (process.env.RESEND_API_URL || "https://api.resend.com").replace(/\/$/, "");

  if (!apiKey || !from) {
    return { ok: false, error: "Email is not configured." };
  }

  try {
    const response = await fetch(`${baseUrl}/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("Email send failed:", response.status, detail);
      return { ok: false, error: `Email service returned ${response.status}.` };
    }

    return { ok: true };
  } catch (error) {
    console.error("Email request failed:", error);
    return { ok: false, error: "Email service is unreachable." };
  }
}
