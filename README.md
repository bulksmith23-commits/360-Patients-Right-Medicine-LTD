# 360° Patients’ Right Medicine LTD

Professional online pharmacy consultancy website built with Next.js, TypeScript and Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy on Vercel

Install the Vercel GitHub integration and grant it access to this repository, then import `bulksmith23-commits/360-Patients-Right-Medicine-LTD` into the intended Vercel team. Use the Next.js framework preset and the repository root. The project builds with `npm run build`. Once the Git connection is active, pushes to `main` deploy to production and other branches can create previews. Until the GitHub integration is connected, deployments must be triggered manually from the repository snapshot.

## Required booking-email setup

The appointment form uses a server-side route and Resend. To enable it:

1. Create or sign in to a Resend account.
2. Verify a domain you control for sending email.
3. In Vercel Project Settings → Environment Variables, add:
   - `RESEND_API_KEY` — encrypted/sensitive value from Resend.
   - `BOOKING_FROM_EMAIL` — a sender address on the verified domain.
4. Apply both to Production and Preview, then redeploy.

Do not paste API keys into GitHub, source files or chat. Until these values are configured, the form displays a clear message directing visitors to the published contact email. A booking request is not a confirmed appointment.

## Site URL

Set `NEXT_PUBLIC_SITE_URL` in Vercel to the final canonical HTTPS website URL once the production domain is chosen. The sitemap, robots file and metadata use this value, with Vercel's production URL as a fallback.

## Operational and professional launch notes

- The current repository does not contain the standalone original logo asset. The website uses a text wordmark so the supplied logo is not altered. Add the approved original PNG or SVG before replacing the wordmark.
- The appointment form collects preferred dates and times; it does not reserve calendar slots, check consultant availability or prevent double-booking.
- Consultation fees and payment arrangements are discussed directly with the pharmacist. No online payment gateway is configured.
- Additional consultant profiles should be published only after approved biographies and qualifications are supplied.
- The privacy policy describes Vercel hosting and Resend email delivery. Review the policy, terms, professional scope and applicable data-protection and pharmacy requirements with an appropriate adviser before launch.
- Never commit API keys, credentials or patient information.


## Pharmaceutical AI assistant

The existing site includes an AI assistant at `/ai-assistant`. It calls the Vercel AI Gateway from a server-only route using `AI_GATEWAY_API_KEY`; the credential must never be exposed to browser code or committed to Git. The current model is `openai/gpt-5-mini`.

### Local Windows setup

1. Install Node.js 22 LTS and Git, then open this repository folder in PowerShell or VS Code.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add the AI Gateway key and administrator password/session secret to `.env.local`. Do not share these values or commit the file.
5. Run `npm run dev` and open `http://localhost:3000/ai-assistant`.
6. Run `npm test` and `npm run build` before deployment.

### AI and safety scope

- AI responses are educational and do not diagnose, prescribe or make patient-specific treatment decisions.
- Emergency phrases are intercepted by a server-side safety rule and receive an immediate urgent-care message.
- The initial knowledge base is a small, source-linked starter collection in `lib/ai/knowledge.ts`. It is keyword retrieval, not a vector database, and is not a substitute for pharmacist-reviewed clinical reference material.
- Voice uses browser speech recognition and speech synthesis when supported by the visitor's browser. Browser support and microphone permissions vary.
- The current rate limiter is in-memory and per server instance; it is not a distributed abuse-control system.
- The initial admin login uses a single server-side password and signed, HTTP-only session cookie. It is not a multi-user identity system and the current admin page does not provide document uploads.
- Supabase was intentionally not added. Persistent document management, vector search, audit history and multi-user admin authentication require a database/storage service and further implementation.

### Environment variables

See `.env.example`. Keep `AI_GATEWAY_API_KEY`, `PRM_ADMIN_PASSWORD`, and `PRM_SESSION_SECRET` server-only. Set production values in Vercel Project Settings → Environment Variables.
