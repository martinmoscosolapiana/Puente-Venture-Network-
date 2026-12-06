# SEED_TODO

What still needs a real, sourced value before the job-seeker pages go public. Nothing here is shown as a fact on the site: unknown fields stay hidden or read "Sin dato". Fill them in `/admin` (or in `lib/puente/seed.ts` if you prefer code), always from a source you can link.

## Before launch (blocking)

- [ ] **Set `DATABASE_URL`** in Vercel (Neon Postgres). Without it the app falls back to a local PGlite file, which does not persist on Vercel, so admin edits and form submissions would be lost.
- [ ] **Set `ADMIN_PASSWORD`** in Vercel. Without it `/admin` returns 404 in production. (`RADAR_PASSWORD` works the same way for `/radar`.)
- [ ] **Verify the first startups in `/admin/startups`** (set "Verificado por Puente"). Until at least one startup is verified, `/empleos`, `/mapa`, `/primer-empleo` and `/historias` show their empty states.
- [ ] **Verify jobs in `/admin/jobs`**: salary (only if published), contract type, social security, English, education, "Verificar hoy". Only jobs with a verified date are public.
- [ ] **Source for "El 55% de las startups en Colombia contrata por habilidades, no por la universidad"** on `/primer-empleo` (copy came from the brief). Add the source next to it, or remove the line if it can't be confirmed. File: `app/primer-empleo/page.tsx`.
- [ ] **`WHATSAPP_CHANNEL_URL`** in `lib/config.ts`. Empty for now, so the call to action shows "Muy pronto".
- [ ] **Legal review of `/privacidad`.** It now covers embajadores, questions, Fellows, first-party counting and the `puente_ref` cookie (policy version bumped to `2026-12`).

## Seed data for the 10 launch startups (`lib/puente/seed.ts`)

| Startup | Missing | Conflicts to resolve |
|---|---|---|
| Bold | team size | A later US$40M round is reported without a date; confirm which round is the latest. |
| Habi | team size | — |
| Addi | last round date, founding year, team size | — |
| Siigo | funding stage (PE-backed, not a venture stage), round amount and date, founding year, team size | Decide how to present a private-equity-backed company. |
| Simetrik | round amount and date, team size | Series B reported as US$55M or US$30M (sources disagree). |
| Rappi | team size | — |
| Truora | team size | — |
| Yuno | founding year, team size | — |
| Cobre | team size | A later US$35M raise is cited by one source only; check whether it was a Series B. |
| Finkargo | round amount and date, founding year, team size | A US$95M total appears in one aggregator only and likely includes debt. |

Team size is empty for all 10: add a range (e.g. "51-200") only from a source such as the company's LinkedIn page, with the date you checked.

## Content

- [ ] **Spanish descriptions.** The one-line "about" text for each startup comes from the English research data. Edit it to Spanish in `/admin/startups/[id]` when you verify each startup.
- [ ] **Stories.** None yet. Add real ones in `/admin/historias`, only with the person's written permission.
- [ ] **Investors and accelerators** are filled only where a source named them (Addi, Siigo, and the YC companies). Add others from their press releases.

## Local test data

The local database (`.data/puente-db`, git-ignored) still holds a few rejected test rows labelled "PRUEBA", some test analytics events, and admin edits on Bold and one Bold job with their verification dates cleared. Delete the `.data/` folder to start clean; it never reaches production.
