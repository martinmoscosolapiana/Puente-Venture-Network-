# Puente · Venture Network

*El talento colombiano en el mundo, de vuelta construyendo Colombia.*

Puente connects Colombian founders with investors, mentors and successful Colombians abroad (the diaspora) who want to put their capital, experience and network back into Colombia. Built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion and MapLibre GL. English and Spanish throughout (the **EN / ES** switch in the header).

> Puente is a network, not an investment fund. It does not invest directly or recommend, endorse or advise on any investment.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm run lint
```

No environment variables are needed.

## Pages

| Route | What it is |
|---|---|
| `/` | Hero → What Puente is → How it works → Who it's for → Why trust Puente → FAQ → closing CTA |
| `/apply` | Application form. `?type=startup\|founder\|incubator` → Founder, `investor` → Investor, `mentor` → Mentor, `diaspora` → Colombian abroad |
| `/map` | Network map with illustrative example roles only (no names) |
| `/about`, `/events`, `/impact` | Short supporting pages |
| `/privacidad` | Data policy under Ley 1581 de 2012 |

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

## Content rule

No names of real or fictional funds, companies, brands or people anywhere on the site. Example content uses generic roles only and is labelled as an example.

## Sources

- Colombia outline: Natural Earth, public domain.
- Basemap: OpenFreeMap (Positron), OpenMapTiles, © OpenStreetMap contributors.
