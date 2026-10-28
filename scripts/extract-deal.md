# Prompt: turn a news article into one `deals.json` entry

Paste the prompt below into Claude, followed by the full text of **one** article (not a summary). Then check every field against the article yourself before changing `status` to `"verified"`.

---

You are extracting one funding round from the news article below into a JSON object. Follow these rules exactly:

1. Use only facts stated in the article. Do not use outside knowledge, and do not guess.
2. If a field is not stated in the article, set it to `null` (or `[]` for lists). Never estimate an amount, a date, or an investor.
3. `amountUSD` is a plain number in US dollars, only if the article states a dollar amount. If the article gives another currency only, set `amountUSD` to `null` and put the original amount in `notes`. If the announcement mixes equity and debt, use the equity part when the article separates them, and explain in `notes`.
4. `date` is the date the round was announced, as `YYYY-MM-DD`, `YYYY-MM` or `YYYY`, as precisely as the article allows.
5. `leadInvestors` lists only investors the article explicitly calls lead or co-lead. `investors` lists every investor named in the round, leads first.
6. `city` is the startup's headquarters city in Colombia if the article states it. Leave `district`, `lat` and `lng` as `null`; I will add them.
7. `notes` records anything uncertain or conflicting (for example "Article says 'over' US$50M").
8. `status` is always `"to_verify"`.
9. Reply with the JSON object only.

Shape:

```json
{
  "id": "startup-year-round, lower case with hyphens, e.g. habi-2022-c",
  "startup": "",
  "sector": "",
  "city": "",
  "district": null,
  "lat": null,
  "lng": null,
  "locationPrecision": null,
  "roundType": "",
  "amountUSD": null,
  "date": "",
  "instrument": "equity | venture_debt | other | null",
  "leadInvestors": [],
  "investors": [],
  "sourceUrl": "the article URL",
  "notes": null,
  "status": "to_verify"
}
```

Article URL: [paste]

Article text:

[paste]

---

## Before you mark it verified

- [ ] The amount, date, round type and every investor name appear in the source, word for word.
- [ ] `sourceUrl` opens and is the page you checked.
- [ ] `lat` and `lng` are filled in (city centre if the address isn't known, with `locationPrecision: "city"`).
- [ ] For the Gap view, `district` is a district `id` or `name` from `data/districts.geojson` (for example `bog-chapinero` or `El Poblado`), or `null` if unknown.

Only entries with `"status": "verified"`, a `sourceUrl`, and coordinates appear on the site (see `lib/data.ts`).
