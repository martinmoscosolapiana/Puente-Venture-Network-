# Puente Venture Network (demo)

*Un puente entre el talento y el capital. / A bridge between talent and capital.*

A vetted community that connects Colombian startups with investors, mentors, incubators and accelerators. One app with three experiences: the public website, the App view (Investor ⇄ Startup) and Demo mode. Built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion and MapLibre GL. English first, with Spanish throughout (the **EN / ES** switch in the header).

> Puente verifica que los miembros sean reales y estén activos. No recomienda, avala ni asesora sobre ninguna inversión.
> Puente verifies that members are real and active. It does not recommend, endorse or advise on any investment.

## Run it locally

```bash
npm install
cp .env.example .env.local   # then set a password (see below)
npm run dev                  # http://localhost:3000
```

`.env.local` (never committed):

| Variable | What it does |
|---|---|
| `PUENTE_ADMIN_PASSWORD` | Password for `/admin`. Without it, the admin screens are switched off. |
| `PUENTE_SESSION_SECRET` | At least 16 random characters, used to sign session cookies. Required in production; local dev falls back to a built-in development secret. |

Everything else needs no setup. The demo account ("Probar la cuenta demo") works without any variables.

### Where private data goes

Applications, vetting scores, call notes, contact details and uploaded documents are written to `private/` (gitignored):

```
private/applications.json   every application and its vetting record
private/members.json        member records (created when an admin changes one)
private/uploads/<app-id>/   legal registration uploads (PDF, PNG, JPG, ≤ 5 MB)
```

Until those files exist, the site reads the fictional samples in `data/samples/`. To start again from the samples, delete `private/`.

**Hosting note.** Vercel's filesystem is read-only, so a deployed copy shows the samples, accepts applications without storing them (the confirmation says so), and can't save admin reviews. Before real people apply, Puente needs a database and a real login service. Neither is added yet, by design (they're new external services and need your approval).

## Three experiences in one app

| Experience | Routes | Notes |
|---|---|---|
| **Website** (public) | `/`, `/apply`, `/privacidad`, `/map`, `/events`, `/impact`, `/about` | Sales-led landing page. Straight after the hero: the founding-cohort line ("Applications open for the founding cohort: 50 startups, verified by call."), a **Mostrar la red / Show the network** switch, and the same interactive map as the app, built from **sample data** and labelled as such. It shows startup pins by sector, investors, diaspora angels and mentors, and *verified* public deals (real companies, sourced; none until checked). Clicking a member shows name, sector, city and stage, with contact details and "Request intro" blurred behind a lock ("Join Puente to see contact details and request introductions", with Apply and Try the demo account). The map engine loads only when the section scrolls into view. The a16z demo profile never appears on the website. |
| **App view** | `/app` (Home: news feed, first in the navigation for both roles), `/app/investor` (Discover: map and feed), `/app/investor/startups/[id]`, `/app/investor/inbox`, `/app/investor/pipeline`, `/app/startup` (profile preview and edit), `/app/startup/investors`, `/app/startup/investors/[id]`, `/app/startup/inbox`, `/app/startup/status` | Role switcher (Investor ⇄ Startup) in the app header. The address decides the role. Without demo mode, `/app` shows a "members only" page. |
| **Demo mode** | `/demo` | Turns demo mode on, resets it and opens the tour at `/tour`. |
| Admin | `/admin`, `/admin/review/[id]` | Needs `PUENTE_ADMIN_PASSWORD` (below). |
| **Tour** | `/tour` | The guided walkthrough (below). It never plays on its own. |

## Demo mode

- **Start it:** click the yellow **▶ Probar la demo / Try the demo** button in the website header, open `/demo`, or pick "Take the 2-minute tour" in the website map's prompt. Inside the app, the yellow **▶ Ver el tour / Take the tour** button restarts it, and a small "New here? Take the tour" card appears until it's dismissed (remembered in the browser).
- **The banner** says "Demo – all companies and people shown are fictional sample data" and has three buttons: **Reiniciar demo / Reset demo** (restores every inbox, intro, pipeline and profile edit), **Tour** and **Salir / Exit**.
- **No backend.** Demo state lives in memory in the browser (`lib/demo-store.tsx`). Nothing is saved.
- **The tour** is at `/tour`; see [The tour](#the-tour) below.
- **The a16z profile** (`data/samples/demo-a16z.json`) is tagged "Demo profile – not a member". It uses only public facts: the name, Menlo Park, CA, and an early-to-growth description. It has no logo (a text badge instead), no cheque size, no portfolio, no partners and no "Verified" badge. It appears only in demo mode. Delete the file and its two references in `lib/sample-data.ts` to remove it.

## Sample data, and how to swap it for real data

All in `data/samples/`, all fictional:

| File | Contents |
|---|---|
| `startups.sample.json` | 12 startups in Bogotá, Medellín, Barranquilla, Cali and Bucaramanga, each with a `brand` (colours and a logo shape), a standout `highlight`, 3 `metrics` and a `timeline` |
| `investors.sample.json` | 7 investors and mentors: a local VC, a regional VC, a corporate VC, an angel network, 2 diaspora angels (London, Miami) and a mentor only |
| `incubators.sample.json` | 4 programmes, including the accelerator that is listed with the investors (Cantera Labs) |
| `messages.sample.json` | 14 messages in 10 conversations, including the a16z inbox |
| `demo-a16z.json` | The a16z demo profile |
| `applications.sample.json` | The sample admin review queue |

Logos are generated, not stored: `components/brand/Brand.tsx` draws each startup's mark (initials plus a shape) and its cover from `brand`. Change the colours or shape in the JSON to change the look.

**Swapping in real data:**
- Real members don't go in these files. They come from approved applications and are stored in `private/members.json`. The server reads them through `lib/server/projections.ts`, which is the only place that decides what is public and what is members-only.
- Demo mode will keep using the sample files, which is what you want for a live demo.
- When there's a real login, the App view should read from `/api/directory` instead of `lib/sample-data.ts`. That's the one place to change (`lib/directory.tsx`).

## Before showing it live: 1-minute checklist

1. Run `npm run build && npm run start` and use **http://localhost:3000**. It's smoother than `npm run dev`. Or use the deployed link.
2. Open `/tour` once and wait for **Empezar tour / Start tour** to light up. That means the map and fonts have loaded.
3. Pick the language (**EN / ES**) and the light or dark theme. Both are remembered.
4. Drive it with **Next** or **→** at your own pace. Each step plays once and then waits for you; nothing moves on by itself.
5. Phone: check one run at 390 px (Chrome DevTools device toolbar), or on your phone on the same Wi-Fi at `http://<your-computer's-IP>:3000`.
6. Know your exits: **Esc** or **×** leaves the tour; the last step has **Ir a la app / Open the app** and **Aplicar / Apply**.
7. Say that every company and person shown is fictional sample data, that the programme deadlines are fictional samples until real ones are added, and that the a16z profile is a demo profile, not a member.

## The app's Home page

`/app` is the first page after login, for both roles.

- **News feed** (`lib/feed.ts`, `components/platform/HomeFeed.tsx`), with filter chips for All, Rounds, Deadlines, New members and Events. Each card has an icon, a title, one line of detail, a date and a link. Upcoming deadlines and events come first (soonest first), then news (newest first). The feed contains:
  - sample member rounds (`data/samples/feed.sample.json`), tagged "Sample";
  - **verified** public deals from `data/deals.json` only, each linking to its source;
  - programme deadlines from `data/programmes.json` (see below);
  - the four most recently verified sample startups, with city, sector and verified date;
  - the two planned events, marked "Planned".
- **Right column:** "Upcoming deadlines" with a countdown in days and hours, "Your top 3 matches" linking to Matches, and "Your intro requests" with their status.
- **Bell** in the app header, showing the top 5 feed items with an unread count. Opening it marks them as read for the session.

### Programme deadlines: `data/programmes.json`

It starts empty (`[]`). Add only real programmes whose deadline you have checked at the source:

```json
[
  { "name": "Programme name", "type": "accelerator", "deadline": "2026-12-01", "url": "https://source-of-the-call", "status": "verified" }
]
```

- `type` is one of `incubator`, `accelerator`, `venture_studio`, `grant` or `competition`.
- Only `"status": "verified"` entries are shown. Use `"to_verify"` for anything you haven't checked yet.
- Past deadlines drop off on their own.
- While there are no verified entries, the feed shows three clearly fictional programmes from `data/samples/programmes.sample.json` (Cantera Labs, Incubadora Guadual and Semillero Caribe), tagged "Sample". As soon as one real verified entry exists, all three samples disappear. Never add a deadline for a real programme without a source.

## Member types and field visibility

Three types: **Startup**, **Investor & mentor** (VC fund, corporate VC, angel, angel network, family office or mentor only, with `invests`, `mentors` and `diaspora` yes/no), and **Incubator / accelerator**. Types are in `types/index.ts`.

| | Startup | Investor & mentor | Incubator / accelerator |
|---|---|---|---|
| **Public** | name, city, department, sector, business model, stage, focus markets, "Verified [month, year]"; plus any of website, description, traction, team size, year founded, raising, accelerator programmes **that the startup opted to show** | name, organisation, kind, invests/mentors/diaspora, location, thesis, stages, sectors, focus markets, mentoring areas, languages, verified badge | name, website, city, type, focus, format, terms, cohort size, deadline, dates, cohorts completed, alumni link, outcome statistic, verified badge |
| **Members only** | contact, founders, revenue band, users, % of team in Colombia, funding raised and from whom, round size and use of funds, women-led, what they want | contact, cheque range, lead/follow, currently investing, number of investments and examples, hours, availability, help beyond money | contact |
| **Admin only** | everything in the application: legal registration and upload, character answers, must-pass checks, scores with reasons, red flags, call checklist, notes, decision | same | same |

How it's enforced:

- `lib/server/projections.ts` is the only way member data leaves the server. The root layout sends the **public** projection with every page. `/api/directory` sends the **members-only** view, and only to a signed member session cookie.
- Admin data stays in `private/applications.json`. Only `/admin` pages and `/api/admin/*` read it, after checking the signed admin cookie.
- Consent records (policy version and date) are never sent to the browser.
- The CSV export (`/api/admin/export?type=startup|investor|incubator`) includes public and members-only profile fields of approved, open members. It excludes contact details, consent records and all vetting data.
- The tour's map uses the public projection; its app screens use the sample files, which carry no contact details.

**The demo login is not real authentication.** Anyone can start the demo session; it exists to show the logged-in experience with sample data.

## How vetting works

The rules live in `lib/vetting.ts` as data, so the Apply page, the admin screen and the server all use the same definitions.

### Startups

1. **Must-pass**, all must be "yes": legally registered (Certificado de Existencia y Representación Legal or NIT; proof of Colombian operations for a foreign holding); operating with paying customers or active users; a Colombian link (HQ, team or a founder, diaspora founders included); the applicant is a founder or authorised; a company email domain (checked automatically on submission); consent; licensed if regulated (fintechs taking deposits or lending, checked against the Superintendencia Financiera register and warnings list).
2. **Promise score**, 0–5 on seven criteria: traction, team, problem and market, validation, momentum, local impact, founder character. Anchors: 0 none or very weak, 1 minimal, 3 solid, 5 exceptional. Each score is stored with a one-line reason. **Admit at 21/35 or more, with traction, team and founder character each at least 2.**
3. **Red flags**, any one means reject or pause, with the reason recorded: guaranteed returns; retail crypto or investment schemes, pyramid models; can't show the product or refuses a call; facts don't match; anonymous founders; negative news.
4. **Verification call** (15 minutes, video): identity, product shown, customers, team location, what they want from Puente, public vs login-only details. The admin records the date verified, verified by, tags and private notes.

Character answers: reward specific, honest answers with numbers and dates and evidence of changing course; penalise vague, generic or blame-shifting ones. The guide is shown next to the answers in the review screen.

### Investors & mentors

Must-pass: identity verified (LinkedIn and call); if investing, at least one past investment or a registered fund; cheque size and stages stated; consent. Red flags: raising from the public without authorisation; promising funding in exchange for fees; inconsistent track record. Internal score, 0–5 each: track record, relevance to Colombia/LatAm, value-add to founders, character. **Admit at 10/20 or more.**

### Incubators & accelerators

Must-pass: a legal entity with a website; at least one completed cohort with a public alumni list; terms stated (equity, funding, cost to founders); consent. Red flag: large fees with no track record. No score.

### Decisions and re-verification

- The review screen recalculates the total and the admission rule as you score. **Admit** is disabled until the rule is met, and the server refuses an "admit" that doesn't meet it.
- Every member is re-verified every 12 months. When an approved member's verification is older than that, the queue shows them as **Re-verify due**, and their public "Verified" badge disappears. Approving a re-verification moves the date forward.
- **Company closed** in the review screen removes a member from every listing, while keeping their private record.
- Scores are never shown publicly. Public profiles say only "Verified [month, year]", and the site never uses the words "recommended" or "endorsed".
- Approving a **new** applicant records the decision, but doesn't yet create their public profile. That step is manual until there is a database: add the member to `private/members.json`.

## Data policy

`/privacidad` (text in `content/privacy.ts`) sets out, under Ley 1581 de 2012 and Decreto 1377 de 2013 (Decreto 1074 de 2015): the data controller, the data processed, the purposes, what is public, members-only and admin-only, the rights of the data subject, response times (10 working days for enquiries, 15 for complaints), authorisation, retention, and international transfer.

- Every form requires two consents: the data policy, and what will be public. Startups also choose which optional fields appear on their public profile.
- The consent is stored with the policy version (`POLICY_VERSION` in `lib/config.ts`) and a timestamp.
- **The data controller is a sample placeholder** (`DATA_CONTROLLER` in `lib/config.ts`), and the policy is marked as a draft. Both need a Colombian lawyer's review before real data is collected.

## Search filters

`lib/filters.ts` defines filters as data. All filters must match; within one filter, any option can match. Filters are stored in the URL, so a search can be shared, and each user's last search is remembered in their browser. Startup search shows only members verified in the last 12 months by default.

**Cheque sizes:** investors state cheques in USD or COP. Filters compare average cheques (the midpoint of the range) in USD, using the fixed rate `USD_COP_RATE` in `lib/config.ts` (currently 4,000 COP per US$). Edit it there.

## Sample data checks

Everything in `data/samples/` is fictional and clearly marked (`"sample": true`, `example.com` contacts, "Sample profile" tags). Applicants tied to red flags are named "(sample)". Company, fund and programme names were checked by web search on 2026-10-28 and 2026-10-29 and did not match an existing Colombian company, fund or programme. Two first choices were dropped because they were too close to real Colombian companies. The fictional "past investments" inside investor records were not searched one by one.

## Public deals

`data/deals.json` holds public funding rounds only. The site shows a deal only when it is `"status": "verified"` and has a source URL and coordinates (`verifiedDeals` in `lib/data.ts`). All 27 entries are currently `to_verify`, so none are shown. Use `scripts/extract-deal.md` to turn an article into an entry, then check it by hand.

## District boundaries

| | |
|---|---|
| File | `data/districts.geojson` (19 Bogotá localidades, 16 Medellín comunas; simplified to about 30 KB) |
| Source | OpenStreetMap via the Overpass API (`https://overpass-api.de/api/interpreter`): `boundary=administrative`, `admin_level=8` relations named "Localidad …" (Bogotá) and "Comuna …" (Medellín). Each feature keeps its `osmId`. |
| Licence | Open Database License (ODbL) 1.0. © OpenStreetMap contributors. |
| Downloaded | 2026-10-28 |
| Rebuild | `./scripts/fetch-districts.sh` |

The city portals (Datos Abiertos Bogotá, GeoMedellín) were unreachable from the build machine on 2026-10-28. To use the official files, replace `data/districts.geojson`, keeping the properties `id`, `name` and `city`.

## Other sources

- Headline statistic: KPMG Colombia Tech Report 2026, as reported by Ecosistema Startup: <https://ecosistemastartup.com/medellin-crea-30-de-startups-de-colombia-pero-solo-recibe-62-del-capital/>
- Colombia outline: Natural Earth, public domain.
- Basemap: OpenFreeMap (Positron, Dark), OpenMapTiles, © OpenStreetMap contributors.

## The tour

`/tour` is one page. Every screen is a state of that page, not a route, so nothing reloads between steps.

- **It never plays on its own.** It opens on a start screen. **Empezar tour / Start tour** lights up once the map and fonts have loaded; everything else is already mounted behind it, so step 1 starts ready.
- **Each step plays one short cursor sequence and then stops.** Move on with **Next**, **→** or **space**; go back with **Back** or **←**. **Restart** starts again, and **Esc** or **×** exits. Back shows the end state of the previous step. Next in the middle of a sequence completes the current step at once and starts the next one.
- **The cursor** waits until its target exists and has stopped moving (several frames at the same position), and scrolls only if the target is off screen, only as far as needed. It moves on a straight spring (stiffness 300, damping 30, about half a second). When the target is far away, it reappears beside it rather than sweeping across the screen. It only clicks elements on screen, and it steps away when the screen changes. Only transform and opacity animate. With `prefers-reduced-motion`, the cursor jumps and screens swap with short fades.
- **The 10 steps:**
  1. The problem statistic on the home page.
  2. The public map over Medellín, with the gap view switched on.
  3. A member opened while logged out: contact details are locked and the join prompt shows.
  4. "Try the demo account", which opens the app's Home page as Totumo Agro (sample).
  5. The Deadlines filter, and the countdown.
  6. Matches: Sabanero Ventures first, opened to show its reasons.
  7. An intro request with a short note. The status moves to Accepted (simulated).
  8. The switch to the investor view (Ladera Ventures).
  9. A diaspora angel and mentor (Mariana Pacheco, London → Barranquilla).
  10. End card, with Apply and Open the app.
- **Editing it:** the steps are data in `lib/walkthrough.ts`; the screens and controls are in `components/tour/Walkthrough.tsx`, and the cursor is in `components/tour/WalkCursor.tsx`. The captions are under `walkthrough.captions` in `locales/*.json`, one per step, and each describes what is on screen at the end of that step.
- `/demo`, **Probar la demo**, **Ver el tour** and the banner's **Tour** button all open it.
