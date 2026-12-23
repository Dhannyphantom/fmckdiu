# FMC Keffi Drug Information Unit: website + admin console

Next.js 16 (App Router) · React 19 · Tailwind 4 · Motion · GSAP (ScrollTrigger, SplitText, DrawSVG) · Lenis · MongoDB (optional)

## Run it
```bash
npm install
cp .env.example .env.local     # set AUTH_SECRET (required in production)
npm run dev                    # http://localhost:3000
```
With no `MONGODB_URI`, data lives in `.data/db.json` (local/demo only) and is seeded with **clearly labelled SAMPLE content**.
Set `MONGODB_URI` (+ `MONGODB_DB_NAME`) to use MongoDB; the same seed is inserted on first run into an empty database.

### Demo accounts (password = `SEED_PASSWORD`, default `ChangeMe!2026`)
| Email | Role |
|---|---|
| superadmin@diu.example | Super administrator |
| admin@diu.example | DIU administrator |
| coordinator@diu.example | Enquiry coordinator |
| pharmacist@diu.example | Research pharmacist |
| reviewer@diu.example | Reviewer / approving pharmacist |
| editor@diu.example | Editor |
| moderator@diu.example | Moderator |
| pharmacist.user@diu.example, public@diu.example | Registered users |

**Delete or re-password these before any real deployment.**

## What is implemented (mapped to the blueprint)
- **Public site**: Home, About, Drug library (+ monographs), Publications, Safety bulletins, Infographics, Resources, FAQs, Team, Contact, Community (+ guidelines), Privacy / Terms / Disclaimer (drafts), global search (Ctrl/Cmd+K) with generic/brand synonyms, dark mode, sitemap/robots.
- **Enquiry system**: 7-step form with conditional patient context, urgency warning + emergency acknowledgement, idempotent submission, configurable reference (`FMC-DIU-{YYYY}-{SEQ5}`), requester dashboard, guest tracking (reference + email), clarification messages, feedback rating.
- **Workflow**: all 12 statuses with enforced transitions, triage, flagging, assignment, research workspace, structured response template, independent review (the preparer can never approve), approval locks the version, delivery, close/reopen with reason, internal notes + audit timeline. Requesters never see internal notes.
- **Admin console**: dashboard + analytics (trend, breakdowns, median/avg turnaround, ageing, workload, feedback; CSV export with small-cell suppression), enquiries, content CMS (Markdown editor + preview, draft → review → approved → scheduled/published → archived/withdrawn, version snapshots, bulletin fields), knowledge library (drugs, FAQs), community moderation (hide/restore/remove/lock/warn/suspend with logged reasons), users, manual professional verification, permission matrix, email templates, subscribers, delivery logs, settings, audit logs.
- **Security**: HttpOnly signed session cookie, bcrypt, permission checks on every API route, rate limits, zod validation, input sanitising, react-markdown (no raw HTML), security headers, no clinical detail in notifications.
- **Motion**: page-transition curtain, smooth scroll, scroll progress, GSAP split-text headings, velocity-linked marquee, fluid gradient mesh, SVG draw-in, parallax, layout animations (nav pill, tabs, filters), animated modals/toasts/accordions/charts. All respect `prefers-reduced-motion`.

## Known gaps / decisions for you
- **MFA is not implemented** (blueprint recommends it for privileged accounts). Add TOTP before launch.
- **File uploads / media library are not implemented**: attachments are described in notes; publications take URLs. Plug in Cloudinary/S3 with signed URLs and malware scanning.
- Rate limiting is **in-memory** (single instance). Use Redis for multi-instance deployments.
- Email uses Resend if `RESEND_API_KEY` is set; otherwise messages are only written to the delivery log. There is no job queue: scheduled posts go live lazily when the site is next requested.
- Newsletter builder/PDF generation, per-topic subscriptions, CPD and AI features (Phase 3) are not built. Subscribers and consent are stored.
- Sample drug monographs and publications are **placeholders pending pharmacist review**, not clinical guidance. Privacy/Terms are drafts needing legal review (NDPA 2023).
- Public "DIU impact" statistics come from real records only (sample data excluded).
- Images are generated SVG/gradient art (no stock photos). Swap in real photography as desired.
