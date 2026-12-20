# 360° Patients’ Right Medicine LTD

Professional online pharmacy consultancy website built with Next.js, TypeScript and Tailwind CSS.

## Run locally

    npm install
    npm run dev

Open http://localhost:3000.

## Deploy on Vercel
1. Import this GitHub repository into Vercel.
2. Select the Next.js framework preset.
3. Deploy using the default build command.
4. Vercel will provide the initial deployment URL.

## Important launch notes
- The uploaded image is a photograph of the logo displayed on a wall, rather than a standalone logo asset. The site currently uses a text wordmark so the logo is not cropped, redrawn, recoloured or otherwise changed. Please supply the standalone original PNG or SVG to place the exact logo in the header.
- Appointment and enquiry forms currently open the visitor’s email application. They do not save submissions or automatically reserve calendar slots. A backend, consultant availability calendar and secure email delivery must be configured before accepting live bookings.
- Consultation fees and payment methods are discussed directly with the pharmacist. No online payment gateway is configured.
- Additional consultant profiles should be published only after approved biographies and qualifications are supplied.
- Review privacy, terms, professional scope and applicable local requirements before launch.
- Never commit API keys, credentials or patient information.

## Booking email setup

The appointment form now posts to a server-side route. To enable email delivery, create a Resend account, verify a sending domain, and add `RESEND_API_KEY` plus `BOOKING_FROM_EMAIL` in Vercel Project Settings → Environment Variables (and in `.env.local` for local testing). See `.env.example`. Until these are configured, the form will show a clear setup message and visitors can email the consultancy directly.

## Appointment availability

The current form collects a preferred date and time and sends an appointment request; it does not yet reserve a live calendar slot or prevent double-booking. Before representing it as live availability, connect a calendar/database and confirm consultant working days, hours, time zone, slot length and buffer rules. No schedule has been assumed on behalf of the pharmacist.

## Logo asset

The uploaded logo image is not yet committed as a repository asset. The current site uses a text wordmark. Add the original supplied image unchanged at `public/brand-logo.webp`, then replace the text wordmark with an image element using that exact file. The photo is kept unmodified; do not crop, recolour, stretch or retouch it.
