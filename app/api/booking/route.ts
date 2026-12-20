import { NextResponse } from "next/server";

export const runtime = "nodejs";

const allowedServices = new Set([
  "Pharmaceutical consultation",
  "Medication counselling and education",
  "Drug information services",
  "Pharmaceutical care services",
  "Pharmacy business advisory",
  "Medication safety awareness",
  "Pharmacovigilance education and support",
  "Healthcare and pharmaceutical training",
  "Clinical pharmacy consultancy",
  "Pharmaceutical regulatory guidance",
  "Medication therapy management education",
  "Medication adherence support",
  "Prescription and medication-list review",
  "Drug interaction education",
  "Medication reconciliation support",
  "OTC medicine guidance",
  "Rational medicine use education",
  "Pharmacy quality and SOP consultancy",
]);

const requestCounts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 5;
const MAX_BODY_BYTES = 12_000;

function jsonError(error: string, status: number, headers?: HeadersInit) {
  return NextResponse.json(
    { error },
    { status, headers: { "Cache-Control": "no-store", ...headers } },
  );
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function allowRequest(ip: string) {
  const now = Date.now();
  const current = requestCounts.get(ip);
  if (!current || current.resetAt <= now) {
    requestCounts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    if (requestCounts.size > 5_000) {
      requestCounts.forEach((value, key) => {
        if (value.resetAt <= now) requestCounts.delete(key);
      });
    }
    return { allowed: true, retryAfter: 0 };
  }
  if (current.count >= MAX_REQUESTS) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  }
  current.count += 1;
  return { allowed: true, retryAfter: 0 };
}

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    if (origin) {
      try {
        if (new URL(origin).host !== new URL(request.url).host) {
          return jsonError("Request origin could not be verified.", 403);
        }
      } catch {
        return jsonError("Request origin could not be verified.", 403);
      }
    }

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return jsonError("Please submit the request using the website form.", 415);
    }

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MAX_BODY_BYTES) {
      return jsonError("Your request is too large. Please shorten the enquiry and try again.", 413);
    }

    const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const limit = allowRequest(ip);
    if (!limit.allowed) {
      return jsonError("Too many requests. Please wait before trying again.", 429, {
        "Retry-After": String(limit.retryAfter),
      });
    }

    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return jsonError("Your request is too large. Please shorten the enquiry and try again.", 413);
    }

    let data: unknown;
    try {
      data = JSON.parse(rawBody);
    } catch {
      return jsonError("Please submit a valid appointment request.", 400);
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return jsonError("Please submit a valid appointment request.", 400);
    }
    const fields = data as Record<string, unknown>;
    if (typeof fields.company === "string" && fields.company.trim()) {
      return NextResponse.json({ ok: true, message: "Your request has been received." }, { headers: { "Cache-Control": "no-store" } });
    }

    const name = typeof fields.name === "string" ? fields.name.trim() : "";
    const email = typeof fields.email === "string" ? fields.email.trim().toLowerCase() : "";
    const service = typeof fields.service === "string" ? fields.service.trim() : "";
    const date = typeof fields.date === "string" ? fields.date.trim() : "";
    const time = typeof fields.time === "string" ? fields.time.trim() : "";
    const method = typeof fields.method === "string" ? fields.method.trim() : "";
    const message = typeof fields.message === "string" ? fields.message.trim() : "";
    const preferredContact = typeof fields.preferredContact === "string" ? fields.preferredContact.trim() : "";
    const telegramUsername = typeof fields.telegramUsername === "string" ? fields.telegramUsername.trim() : "";

    if (
      !name || name.length > 100 ||
      !email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !allowedServices.has(service) ||
      !isValidDate(date) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
      !["Online video", "Email consultation"].includes(method) ||
      !["Email", "Telegram"].includes(preferredContact) ||
      (preferredContact === "Telegram" && !/^@[A-Za-z0-9_]{5,32}$/.test(telegramUsername)) ||
      telegramUsername.length > 33 ||
      message.length > 1_500
    ) {
      return jsonError("Please check the required fields and try again. Enquiries must be 1,500 characters or fewer.", 400);
    }

    if (!process.env.RESEND_API_KEY || !process.env.BOOKING_FROM_EMAIL) {
      return jsonError(
        "Online appointment requests are temporarily unavailable. Please email patientsrightmedicineltd@gmail.com to arrange your consultation.",
        503,
      );
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.BOOKING_FROM_EMAIL,
        to: ["patientsrightmedicineltd@gmail.com"],
        reply_to: email,
        subject: `Consultation request: ${service}`,
        text: [
          "New appointment request",
          "",
          `Name: ${name}`,
          `Email: ${email}`,
          `Service: ${service}`,
          `Preferred date: ${date}`,
          `Preferred time: ${time}`,
          `Method: ${method}`,
          `Preferred reply channel: ${preferredContact}`,
          `Telegram username: ${telegramUsername || "Not provided"}`,
          `Enquiry: ${message || "Not provided"}`,
          "",
          "This is a request only. Confirm availability and fees with the client before accepting the appointment.",
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      return jsonError("We could not send your request. Please email patientsrightmedicineltd@gmail.com.", 502);
    }

    return NextResponse.json(
      { ok: true, message: "Your request has been sent. The team will contact you using your preferred contact method to discuss the next steps." },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return jsonError("Something went wrong. Please try again or email patientsrightmedicineltd@gmail.com.", 500);
  }
}
