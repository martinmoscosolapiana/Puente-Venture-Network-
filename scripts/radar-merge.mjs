#!/usr/bin/env node
/**
 * Merge the research notes' JSON blocks into lib/radar/companies.json.
 *   node scripts/radar-merge.mjs [notesDir]
 * Duplicates (same name) are merged field by field, keeping known values over "unknown".
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dir = process.argv[2] ?? path.join(root, "research_notes/Colombian startups dataset");

const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const isKnown = (v) => v !== null && v !== undefined && v !== "" && !(typeof v === "string" && /^(unknown|n\/a|null|none|-)$/i.test(v.trim()));
const STATUS_RANK = { "shut down": 3, acquired: 2, operating: 1, unknown: 0 };

const byId = new Map();
for (const f of (await readdir(dir)).filter((f) => f.endsWith(".md"))) {
  const text = await readFile(path.join(dir, f), "utf8");
  for (const m of text.matchAll(/```json\s*\n([\s\S]*?)```/g)) {
    let arr;
    try {
      arr = JSON.parse(m[1]);
    } catch (e) {
      console.error(`Could not parse a JSON block in ${f}: ${e.message}`);
      continue;
    }
    if (!Array.isArray(arr)) continue;
    for (const c of arr) {
      if (!c?.name) continue;
      const id = slug(c.name);
      const prev = byId.get(id);
      if (!prev) {
        byId.set(id, { id, ...c, sources: [...new Set(c.sources ?? [])] });
        continue;
      }
      for (const k of ["domain", "about", "sector", "city", "founded", "stage", "raised", "careersUrl"]) {
        if (!isKnown(prev[k]) && isKnown(c[k])) prev[k] = c[k];
      }
      if ((STATUS_RANK[c.status] ?? 0) > (STATUS_RANK[prev.status] ?? 0)) prev.status = c.status;
      if (!prev.ats && c.ats?.slug) prev.ats = c.ats;
      prev.sources = [...new Set([...(prev.sources ?? []), ...(c.sources ?? [])])];
    }
  }
}

// Same website = same company (e.g. "Treble" and "Treble.ai").
const host = (d) => (isKnown(d) ? String(d).toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "") : null);
const byHost = new Map();
for (const [id, c] of [...byId]) {
  const h = host(c.domain);
  if (!h) continue;
  const keep = byHost.get(h);
  if (!keep) {
    byHost.set(h, c);
    continue;
  }
  for (const k of ["about", "sector", "city", "founded", "stage", "raised", "careersUrl"]) if (!isKnown(keep[k]) && isKnown(c[k])) keep[k] = c[k];
  if (!keep.ats && c.ats?.slug) keep.ats = c.ats;
  keep.sources = [...new Set([...(keep.sources ?? []), ...(c.sources ?? [])])];
  byId.delete(id);
}

// Normalise job boards: lowercase provider, and "other" + "peopleforce:truora" → peopleforce / truora.
for (const c of byId.values()) {
  if (!c.ats?.slug || !c.ats.provider) continue;
  let provider = c.ats.provider.toLowerCase().trim();
  let slug = String(c.ats.slug).trim();
  if (provider === "other" && slug.includes(":")) [provider, slug] = [slug.slice(0, slug.indexOf(":")), slug.slice(slug.indexOf(":") + 1)];
  c.ats = { provider, slug };
}

const out = [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
await writeFile(path.join(root, "lib/radar/companies.json"), JSON.stringify(out, null, 1) + "\n");
const withAts = out.filter((c) => c.ats?.slug);
console.log(`${out.length} companies (${out.filter((c) => c.status === "shut down").length} shut down, ${withAts.length} with a job board) → lib/radar/companies.json`);
console.log("Boards:", withAts.map((c) => `${c.name}=${c.ats.provider}:${c.ats.slug}`).join(", "));
