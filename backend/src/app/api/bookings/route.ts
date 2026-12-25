import { NextResponse } from "next/server";
import { services, site } from "@/lib/content";
import {
  buildAdminAlertEmail,
  buildVisitorConfirmationEmail,
  sendEmail,
  type BookingDetails,
} from "@/lib/email";
import { isBookableDate, isValidSlot } from "@/lib/slots";

const SERVICE_OPTIONS = new Set<string>([...services.map((service) => service.title), "Not sure yet"]);
const BUDGET_OPTIONS = new Set<string>([
  "",
  "Not sure yet",
  "Under ₹10,000",
  "₹10,000 to ₹25,000",
  "₹25,000 to ₹50,000",
  "₹50,000 and above",
]);

const FALLBACK = "Call +91 83281 82328 or email vbsoftwaresolutions.founder@gmail.com to book your slot.";

function clean(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function allowedOrigins(request: Request): string[] {
  const origins = new Set<string>();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl) {
    try {
      origins.add(new URL(siteUrl).origin);
    } catch {
      // Ignore a malformed site URL. The request origin still works.
    }
  }
  try {
    origins.add(new URL(request.url).origin);
  } catch {
    // Ignore a malformed request URL.
  }
  if (process.env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
    origins.add("http://127.0.0.1:3000");
  }
  return [...origins];
}

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get("origin");
  if (!origin || !allowedOrigins(request).includes(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(request: Request, body: unknown, status: number) {
  return NextResponse.json(body, { status, headers: corsHeaders(request) });
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(request) });
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json(request, { error: "We could not read your request. Please try again." }, 400);
  }

  if (!payload || typeof payload !== "object") {
    return json(request, { error: "We could not read your request. Please try again." }, 400);
  }

  const body = payload as Record<string, unknown>;
  const name = clean(body.name, 120);
  const email = clean(body.email, 200).toLowerCase();
  const phone = clean(body.phone, 30);
  const company = clean(body.company, 160);
  const service = clean(body.service, 120);
  const budget = clean(body.budget, 60);
  const message = clean(body.message, 4000);
  const date = clean(body.date, 10);
  const slot = clean(body.slot, 5);

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneDigits = phone.replace(/\D/g, "");

  if (name.length < 2) {
    return json(request, { error: "Enter your name." }, 400);
  }
  if (!emailPattern.test(email)) {
    return json(request, { error: "Enter a valid email address." }, 400);
  }
  if (phoneDigits.length < 10 || phoneDigits.length > 13) {
    return json(request, { error: "Enter a valid phone number with 10 digits." }, 400);
  }
  if (!SERVICE_OPTIONS.has(service)) {
    return json(request, { error: "Select the service you need." }, 400);
  }
  if (!BUDGET_OPTIONS.has(budget)) {
    return json(request, { error: "Select a budget range from the list." }, 400);
  }
  if (!isBookableDate(date)) {
    return json(
      request,
      { error: "Pick a working day from today onward. We are closed on Sunday." },
      400,
    );
  }
  if (!isValidSlot(slot)) {
    return json(request, { error: "Pick a time slot from the list." }, 400);
  }

  const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !serviceKey) {
    return json(request, { error: `Online booking is not connected yet. ${FALLBACK}` }, 503);
  }

  try {
    const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/bookings`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        name,
        email,
        phone,
        company: company || null,
        service,
        budget: budget || null,
        message: message || null,
        preferred_date: date,
        preferred_slot: slot,
      }),
      cache: "no-store",
    });

    if (response.status === 409) {
      return json(request, { error: "That slot was just booked. Please pick another time." }, 409);
    }

    if (!response.ok) {
      console.error("Booking insert failed:", response.status, await response.text().catch(() => ""));
      return json(
        request,
        { error: `We could not save your request right now. Please try again. ${FALLBACK}` },
        502,
      );
    }

    // The lead is saved. Emails are best effort: a mail failure never undoes the booking.
    const booking: BookingDetails = {
      name,
      email,
      phone,
      company,
      service,
      budget,
      message,
      date,
      slot,
    };
    const adminEmail = process.env.ADMIN_EMAIL || site.email;
    const adminAlert = buildAdminAlertEmail(booking);
    const visitorConfirmation = buildVisitorConfirmationEmail(booking);

    const [adminResult, visitorResult] = await Promise.all([
      sendEmail({
        to: adminEmail,
        subject: adminAlert.subject,
        html: adminAlert.html,
        text: adminAlert.text,
        replyTo: email,
      }),
      sendEmail({
        to: email,
        subject: visitorConfirmation.subject,
        html: visitorConfirmation.html,
        text: visitorConfirmation.text,
        replyTo: adminEmail,
      }),
    ]);

    if (!adminResult.ok || !visitorResult.ok) {
      console.error("Booking emails:", {
        adminNotified: adminResult.ok,
        confirmationSent: visitorResult.ok,
      });
    }

    return json(
      request,
      {
        ok: true,
        adminNotified: adminResult.ok,
        confirmationSent: visitorResult.ok,
        emailsSent: adminResult.ok && visitorResult.ok,
      },
      201,
    );
  } catch (error) {
    console.error("Booking request failed:", error);
    return json(
      request,
      { error: `We could not save your request right now. Please try again. ${FALLBACK}` },
      502,
    );
  }
}
