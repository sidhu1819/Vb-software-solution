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

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "We could not read your request. Please try again." },
      { status: 400 },
    );
  }

  if (!payload || typeof payload !== "object") {
    return NextResponse.json(
      { error: "We could not read your request. Please try again." },
      { status: 400 },
    );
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
    return NextResponse.json({ error: "Enter your name." }, { status: 400 });
  }
  if (!emailPattern.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (phoneDigits.length < 10 || phoneDigits.length > 13) {
    return NextResponse.json({ error: "Enter a valid phone number with 10 digits." }, { status: 400 });
  }
  if (!SERVICE_OPTIONS.has(service)) {
    return NextResponse.json({ error: "Select the service you need." }, { status: 400 });
  }
  if (!BUDGET_OPTIONS.has(budget)) {
    return NextResponse.json({ error: "Select a budget range from the list." }, { status: 400 });
  }
  if (!isBookableDate(date)) {
    return NextResponse.json(
      { error: "Pick a working day from today onward. We are closed on Sunday." },
      { status: 400 },
    );
  }
  if (!isValidSlot(slot)) {
    return NextResponse.json({ error: "Pick a time slot from the list." }, { status: 400 });
  }

  const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json(
      { error: `Online booking is not connected yet. ${FALLBACK}` },
      { status: 503 },
    );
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
      return NextResponse.json(
        { error: "That slot was just booked. Please pick another time." },
        { status: 409 },
      );
    }

    if (!response.ok) {
      console.error("Booking insert failed:", response.status, await response.text().catch(() => ""));
      return NextResponse.json(
        { error: `We could not save your request right now. Please try again. ${FALLBACK}` },
        { status: 502 },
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

    return NextResponse.json(
      {
        ok: true,
        adminNotified: adminResult.ok,
        confirmationSent: visitorResult.ok,
        emailsSent: adminResult.ok && visitorResult.ok,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Booking request failed:", error);
    return NextResponse.json(
      { error: `We could not save your request right now. Please try again. ${FALLBACK}` },
      { status: 502 },
    );
  }
}
