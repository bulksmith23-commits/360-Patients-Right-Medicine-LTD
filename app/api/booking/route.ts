import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const name = String(data.name || "").trim();
    const email = String(data.email || "").trim();
    const service = String(data.service || "").trim();
    const date = String(data.date || "").trim();
    const time = String(data.time || "").trim();
    const method = String(data.method || "").trim();
    const message = String(data.message || "").trim();
    if (!name || !email || !service || !date || !time || !method || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Please complete all required fields with a valid email address." }, { status: 400 });
    }
    if (!process.env.RESEND_API_KEY || !process.env.BOOKING_FROM_EMAIL) {
      return NextResponse.json({ error: "Online booking email is not configured yet. Please email patientsrightmedicineltd@gmail.com to arrange your consultation." }, { status: 503 });
    }
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.BOOKING_FROM_EMAIL,
        to: ["patientsrightmedicineltd@gmail.com"],
        reply_to: email,
        subject: `Consultation request: ${service}`,
        text: `New appointment request\n\nName: ${name}\nEmail: ${email}\nService: ${service}\nPreferred date: ${date}\nPreferred time: ${time}\nMethod: ${method}\nEnquiry: ${message || "Not provided"}\n\nThis is a request only. Confirm availability and fees with the client before accepting the appointment.`
      })
    });
    if (!response.ok) return NextResponse.json({ error: "We could not send your request. Please email patientsrightmedicineltd@gmail.com." }, { status: 502 });
    return NextResponse.json({ ok: true, message: "Your request has been sent. The team will contact you to confirm availability and discuss the consultation fee." });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again or email patientsrightmedicineltd@gmail.com." }, { status: 500 });
  }
}
