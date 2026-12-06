# Puente Network

*El talento colombiano en el mundo, de vuelta construyendo Colombia.*

Puente connects Colombian founders with investors, mentors and successful Colombians abroad (the diaspora) who want to put their capital, experience and network back into Colombia. Built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion and MapLibre GL. English and Spanish throughout (the **EN / ES** switch in the header).

> Puente is a network, not an investment fund. It does not invest directly or recommend, endorse or advise on any investment.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm run lint
```

Environment variables (all optional locally):

| Variable | What it does |
|---|---|
| `DATABASE_URL` | Neon Postgres connection string. Without it, a local PGlite database is created in `.data/puente-db` (git-ignored). **Required in production.** |
| `ADMIN_PASSWORD` | Basic-auth password for `/admin`. Open in dev; `/admin` returns 404 in production when unset. |
| `RADAR_PASSWORD` | Same, for the private `/radar`. |
| `NEXT_PUBLIC_SITE_URL` | Base URL for share links and OG tags. Defaults to `https://www.puentenetwork.com`. |

## Pages

| Route | What it is |
|---|---|
| `/` | Hero → What Puente is → How it works → Who it's for → Why trust Puente → FAQ → closing CTA |
| `/apply` | Application form. `?type=startup\|founder\|incubator` → Founder, `investor` → Investor, `mentor` → Mentor, `diaspora` → Colombian abroad |
| `/map` | Network map with illustrative example roles only (no names) |
| `/about`, `/events`, `/impact` | Short supporting pages |
| `/privacidad` | Data policy under Ley 1581 de 2012 |
| `/radar` | Private startup radar (password, see below) |

## Application form

`components/apply/PuenteApplyForm.tsx` posts JSON to FormSubmit's AJAX endpoint (`FORM_ENDPOINT` in `lib/config.ts`), which emails each application to hola@puentenetwork.com. No API key. A hidden `_honey` field catches bots.

**First use:** the first submission makes FormSubmit send an activation email to hola@puentenetwork.com. Click the link in it; applications are delivered only after that.

## Where to edit things

| What | Where |
|---|---|
| All copy (EN/ES) | `locales/en.json`, `locales/es.json` |
| Palette and fonts | `app/globals.css` (CSS variables), `app/layout.tsx` (next/font) |
| Logo | `components/Logo.tsx`, favicon in `public/icon.svg` |
| Contact email, form endpoint | `lib/config.ts` |
| Map example pins | `content/network-examples.ts` (generic roles only, never names) |
| Data policy | `content/privacy.ts` |
| WhatsApp channel link, site URL | `lib/config.ts` |
| Seed facts for launch startups | `lib/puente/seed.ts` |

## Content rule

On the founder network pages: no names of real or fictional funds, companies, brands or people. Example content uses generic roles only and is labelled as an example.

On the startup jobs pages (below) real startups are named, but only after Puente has verified them by hand, and every fact carries a date and a source. Never label a startup "safe/segura" and never invent a fact: leave it empty.

## Startup jobs for Colombia (Spanish first)

Public pages that make startup jobs a trusted option for people in Colombia. They open in Spanish unless the visitor already chose a language.

### Routes

| Route | What it is |
|---|---|
| `/mapa` | **Radar**, the only tab in the header. One full-screen map with a side panel: Startups / Empleos / Historias tabs, search, and small filters behind one button (sector, stage, investor, salary, hiring, first job (non-tech), no experience, no English, formal job). Picking a startup or job opens its card in the panel (`?startup=` / `?empleo=` links). Phones show the list first; the map loads when tapped |
| `/empleos`, `/primer-empleo`, `/historias` | Redirect into `/mapa` (jobs tab, first-job filter, stories tab) |
| `/empleos/[id]` | Job page: facts, "Verificado por Puente · fecha", anti-scam note, WhatsApp share, "Aplicar" → `/api/apply/[id]` → the startup's own posting |
| `/startups/[id]` | Startup profile: trust badges (stage, last round + date, investors, accelerators, team size, hiring now, verified date, status note), jobs, stories, embajadores count, moderated Q&A |
| `/startups` | Redirects to `/mapa` |
| `/startup-o-corporativo` | Honest guide and a two-offer comparator (no verdict) |
| `/embajadores` | Opt-in for people who work at a startup (approved by hand, then get a `?ref=CODE` link) |
| `/fellows` | Puente Fellows · Piloto 2027, two forms (fellow / startup) |
| `/admin` | Protected admin (see below) |
| `/api/events`, `/api/apply/[id]`, `/api/forms/[kind]` | First-party analytics, tracked apply redirect, form submissions |

### How the data works

- **Base layer:** the research files in `lib/radar` (`companies.json`, `jobs.json` from public job boards via `node scripts/radar-sync.mjs`), plus sourced seed facts for 10 launch startups in `lib/puente/seed.ts`.
- **Hand-verified layer:** edits saved in `/admin` go to the database (`startup_edits`, `job_edits`) and override the base layer (`lib/puente/catalog.ts`).
- **Public rule (anti-scam):** a startup appears only with a "Verificado por Puente" date; a job appears only if its startup is verified **and** the job has a `verified_at` date. `/radar` and `/admin` see everything.

### New fields

Startups: `funding_stage` (pre-seed, seed, serie_a, serie_b+), `last_round_amount_usd`, `last_round_date`, `investors[]`, `accelerators[]`, `team_size_range`, `founded_year`, `verified_by_puente_date`, `status_note`, `status_note_date`; computed `hiring_now`, `open_jobs`.

Jobs: `salary_min_cop`, `salary_max_cop`, `contract_type` (indefinido, fijo, prestacion_servicios, practicas), `social_security_paid`, `work_mode` (presencial, hibrido, remoto), `english_required` (none, basic, intermediate, advanced), `category`, `education_level` (bachillerato, tecnico, profesional), `no_experience`, `verified_at`, `hidden`. "Empleo formal" = indefinido or fijo **and** social security paid.

Tables (`lib/db.ts`, created automatically): `startup_edits`, `job_edits`, `stories`, `ambassadors`, `questions`, `referral_clicks`, `events`, `fellows_applications`.

### How to add a startup

1. If it's in the research data, open `/admin/startups`, search it, fill what you can source, and set "Verificado por Puente" to today.
2. If it isn't, use "Agregar startup a mano" at the bottom of `/admin/startups`, then verify it the same way.

### How to add or verify a job

- Synced jobs: `node scripts/radar-sync.mjs` refreshes `lib/radar/jobs.json` from public job boards (commit the result). Then open `/admin/jobs`, filter "Sin verificar", check each posting on the startup's site, fill salary/contract/social security/English/education, tick "Verificar hoy" and save.
- Manual jobs: "Agregar empleo a mano" at the bottom of `/admin/jobs`, using the link to the startup's official posting.
- To take a job down, tick "Ocultar este empleo del sitio público".

### How to add a story

`/admin/historias` → "Nueva historia": startup, first name, role, category, previous job, quote, optional YouTube/TikTok/Instagram link, and a publication date (empty = draft). Only real stories with the person's written permission.

### Moderation and analytics

- `/admin/embajadores`: approve or reject sign-ups; approved ones show their referral link and how many visits and "Aplicar" clicks it brought.
- `/admin/preguntas`: approve (optionally with an answer) or reject questions. Published without the asker's name or email.
- `/admin/fellows`: both Fellows forms, with status.
- `/admin/eventos`: counts of `job_view`, `apply_click`, `whatsapp_share`, `map_filter_used`, `ref_click`, `fellows_form_submit`, plus top jobs and referral codes. No third-party analytics.

Every form has a Ley 1581 consent checkbox linking to `/privacidad` and stores the policy version accepted. No CVs are collected.

### Still to fill in

See [SEED_TODO.md](SEED_TODO.md): missing seed facts and conflicts, the WhatsApp channel link, the source for the 55% statistic, and production setup.

## Sources

- Colombia outline: Natural Earth, public domain.
- Basemap: OpenFreeMap (Positron), OpenMapTiles, © OpenStreetMap contributors.
- Startup and job data: company websites, public job boards and the press, with links on each profile.
