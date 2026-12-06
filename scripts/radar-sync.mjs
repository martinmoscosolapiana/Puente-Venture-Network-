#!/usr/bin/env node
/**
 * Puente Radar: pull real open roles from each company's public job board.
 *
 *   node scripts/radar-sync.mjs
 *
 * Reads  lib/radar/companies.json  (companies with an `ats: { provider, slug }`)
 * Writes lib/radar/jobs.json       ({ syncedAt, jobs: [...] })
 *
 * Only public, unauthenticated job-board feeds are used. Roles outside Colombia are kept only
 * when they are remote and open to Latin America or anywhere.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const companies = JSON.parse(await readFile(path.join(root, "lib/radar/companies.json"), "utf8"));

const UA = { "User-Agent": "puente-radar-sync/1.0", Accept: "application/json" };
const HTML = { "User-Agent": "puente-radar-sync/1.0", Accept: "text/html,application/xhtml+xml,application/rss+xml" };
async function getJson(url) {
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

/* Each adapter returns [{ id, title, location, remote, type, department, url, postedAt }]. */
const ADAPTERS = {
  async lever(slug) {
    const xs = await getJson(`https://api.lever.co/v0/postings/${slug}?mode=json`);
    return xs.map((j) => ({
      id: j.id,
      title: j.text,
      location: [j.categories?.location, ...(j.categories?.allLocations ?? [])].filter(Boolean).join(" · "),
      remote: j.workplaceType === "remote",
      hybrid: j.workplaceType === "hybrid",
      type: j.categories?.commitment ?? "",
      department: j.categories?.department ?? j.categories?.team ?? "",
      url: j.hostedUrl,
      postedAt: j.createdAt ? new Date(j.createdAt).toISOString() : null,
    }));
  },
  async greenhouse(token) {
    const { jobs } = await getJson(`https://boards-api.greenhouse.io/v1/boards/${token}/jobs`);
    return jobs.map((j) => ({
      id: String(j.id),
      title: j.title,
      location: j.location?.name ?? "",
      remote: /remote|remoto/i.test(j.location?.name ?? ""),
      type: "",
      department: "",
      url: j.absolute_url,
      postedAt: j.first_published ?? j.updated_at ?? null,
    }));
  },
  async ashby(name) {
    const { jobs } = await getJson(`https://api.ashbyhq.com/posting-api/job-board/${name}`);
    return jobs
      .filter((j) => j.isListed !== false)
      .map((j) => ({
        id: j.id,
        title: j.title,
        location: [j.location, ...(j.secondaryLocations ?? []).map((l) => l.location)].filter(Boolean).join(" · "),
        remote: !!j.isRemote || j.workplaceType === "Remote",
        hybrid: j.workplaceType === "Hybrid",
        type: j.employmentType ?? "",
        department: j.department ?? j.team ?? "",
        url: j.jobUrl,
        postedAt: j.publishedAt ?? null,
      }));
  },
  async workable(name) {
    const { jobs } = await getJson(`https://apply.workable.com/api/v1/widget/accounts/${name}`);
    return jobs.map((j) => ({
      id: j.shortcode,
      title: j.title,
      location: [j.city, j.state, j.country].filter(Boolean).join(", "),
      remote: !!j.telecommuting,
      type: j.employment_type ?? "",
      department: j.department ?? "",
      url: j.url ?? j.application_url,
      postedAt: j.published_on ?? j.created_at ?? null,
    }));
  },
  async recruitee(slug) {
    const { offers } = await getJson(`https://${slug}.recruitee.com/api/offers/`);
    return offers.map((j) => ({
      id: String(j.id),
      title: j.title,
      location: [j.location, j.country].filter(Boolean).join(", "),
      remote: !!j.remote,
      type: j.employment_type_code ?? "",
      department: j.department ?? "",
      url: j.careers_url,
      postedAt: j.published_at ?? j.created_at ?? null,
    }));
  },
  async breezy(slug) {
    const xs = await getJson(`https://${slug}.breezy.hr/json`);
    return xs.map((j) => ({
      id: j.id ?? j.friendly_id,
      title: j.name,
      location: [j.location?.name, j.location?.country?.name].filter(Boolean).join(", "),
      remote: !!j.location?.is_remote,
      type: j.type?.name ?? "",
      department: j.department ?? "",
      url: j.url,
      postedAt: j.published_date ?? null,
    }));
  },
  async teamtailor(slug) {
    const hosts = slug.includes(".") ? [slug] : [`${slug}.teamtailor.com`, `${slug}.na.teamtailor.com`];
    let xml = null;
    for (const h of hosts) {
      const res = await fetch(`https://${h}/jobs.rss`, { headers: HTML, signal: AbortSignal.timeout(20000) });
      if (res.ok) {
        xml = await res.text();
        break;
      }
    }
    if (!xml) throw new Error(`no Teamtailor feed for ${slug}`);
    const tag = (s, t) => s.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`))?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, "").trim() ?? "";
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
      const remote = tag(it, "remoteStatus");
      return {
        id: tag(it, "guid"),
        title: tag(it, "title").replace(/&amp;/g, "&"),
        location: [...it.matchAll(/<tt:location>([\s\S]*?)<\/tt:location>/g)].map(([, l]) => [tag(l, "tt:city"), tag(l, "tt:country")].filter(Boolean).join(", ")).join(" · "),
        remote: remote === "fully",
        hybrid: remote === "hybrid",
        type: "",
        department: tag(it, "tt:department"),
        url: tag(it, "link"),
        postedAt: tag(it, "pubDate") ? new Date(tag(it, "pubDate")).toISOString() : null,
      };
    });
  },
  async peopleforce(slug) {
    const res = await fetch(`https://${slug}.peopleforce.io/careers`, { headers: HTML, signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`${res.status} peopleforce ${slug}`);
    const html = await res.text();
    const seen = new Set();
    return [...html.matchAll(/<a[^>]*href="(\/careers\/v\/(\d+)-[^"]*)"[^>]*>([^<]+)<\/a>/g)]
      .filter(([, , id]) => !seen.has(id) && seen.add(id))
      .map(([, href, id, text]) => {
        const title = text.replace(/&amp;/g, "&").trim();
        const country = title.match(/\b(m[eé]xico|brasil|brazil|per[uú]|chile|argentina|ecuador|usa|spain|españa)\b/i)?.[1];
        return { id, title, location: country ?? "", remote: false, type: "", department: "", url: `https://${slug}.peopleforce.io${href}`, postedAt: null };
      });
  },
  async "get on board"(slug) {
    const { data } = await getJson(`https://www.getonbrd.com/api/v0/companies/${slug}/jobs?per_page=100`);
    return data.map((j) => ({
      id: j.id,
      title: j.attributes.title,
      location: (j.attributes.countries ?? []).join(", "),
      remote: !!j.attributes.remote,
      hybrid: j.attributes.remote_modality === "hybrid",
      type: "",
      department: j.attributes.category_name ?? "",
      url: j.links?.public_url ?? `https://www.getonbrd.com/jobs/${j.id}`,
      postedAt: j.attributes.published_at ? new Date(j.attributes.published_at * 1000).toISOString() : null,
    }));
  },
  async bamboohr(slug) {
    const { result } = await getJson(`https://${slug}.bamboohr.com/careers/list`);
    return (result ?? []).map((j) => ({
      id: String(j.id),
      title: j.jobOpeningName,
      location: [j.location?.city, j.location?.state, j.location?.country].filter(Boolean).join(", "),
      remote: !!j.isRemote || j.locationType === "1",
      type: j.employmentStatusLabel ?? "",
      department: j.departmentLabel ?? "",
      url: `https://${slug}.bamboohr.com/careers/${j.id}`,
      postedAt: null,
    }));
  },
  async smartrecruiters(id) {
    const { content } = await getJson(`https://api.smartrecruiters.com/v1/companies/${id}/postings?limit=100`);
    return content.map((j) => ({
      id: j.id,
      title: j.name,
      location: [j.location?.city, j.location?.country].filter(Boolean).join(", "),
      remote: !!j.location?.remote,
      type: j.typeOfEmployment?.label ?? "",
      department: j.department?.label ?? "",
      url: `https://jobs.smartrecruiters.com/${id}/${j.id}`,
      postedAt: j.releasedDate ?? null,
    }));
  },
};

const COLOMBIA = /colombia|bogot|medell|\bcali\b|barranquilla|bucaramanga|pereira|cartagena|manizales|santa marta|\bco\b/i;
const OPEN_REGION = /^remote$|latam|latin america|am[eé]rica latina|south america|americas|anywhere|worldwide|global/i;

function keep(j) {
  if (!j.location || COLOMBIA.test(j.location)) return true;
  return (j.remote || /remote|remoto/i.test(j.location)) && OPEN_REGION.test(j.location);
}

const FN_RULES = [
  ["founding", /founding|founder'?s associate|chief of staff/i],
  ["engineering", /engineer|developer|desarrollador|ingenier|devops|sre|\bqa\b|data scien|machine learning|\bml\b|\bai\b|architect|arquitect|software|backend|frontend|full ?stack|mobile|android|ios|tech lead|cto|security|infra|platform|analista de datos|data analyst|data engineer/i],
  ["design", /design|diseñ|ux|ui\b|research(er)?\b/i],
  ["product", /product|producto|\bpm\b|owner/i],
  ["sales", /sales|ventas|account exec|\bsdr\b|\bbdr\b|business develop|comercial|partnership|key account|kam\b/i],
  ["marketing", /marketing|growth|content|brand|seo|community|social media|comunicaci|pr\b|crm/i],
  ["customer", /customer|cliente|support|soporte|success|service|atenci|onboarding/i],
  ["finance", /financ|account(ant|ing)|contad|tesor|treasury|risk|riesgo|fp&a|controller|audit|tax|impuesto|credit|crédito|collections|cobranza/i],
  ["operations", /.*/],
];
const fnOf = (title, dept) => FN_RULES.find(([, re]) => re.test(title) || (dept && re.test(dept)))[0];

let previous = [];
try {
  previous = JSON.parse(await readFile(path.join(root, "lib/radar/jobs.json"), "utf8")).jobs ?? [];
} catch {
  /* first run */
}
const results = [];
const report = [];
for (const c of companies) {
  const provider = c.ats?.provider?.toLowerCase();
  if (!c.ats || !ADAPTERS[provider]) continue;
  try {
    const raw = await ADAPTERS[provider](c.ats.slug).catch(async (e) => {
      if (/\b4\d\d\b/.test(e.message) && !/429/.test(e.message)) throw e;
      await new Promise((r) => setTimeout(r, 3000));
      return ADAPTERS[provider](c.ats.slug);
    });
    const kept = raw.filter(keep);
    for (const j of kept) {
      const title = j.title.trim();
      results.push({
        id: `${c.id}-${String(j.id).slice(0, 40)}`,
        companyId: c.id,
        title,
        fn: fnOf(title, j.department),
        type: /intern|práctica|practicante|pasant/i.test(`${title} ${j.type}`) ? "Internship" : "Full-time",
        mode: j.remote ? "Remote" : j.hybrid || /hybrid|híbrido/i.test(j.location) ? "Hybrid" : "Onsite",
        location: j.location || "Colombia",
        url: j.url,
        postedAt: j.postedAt,
      });
    }
    report.push(`${c.name.padEnd(28)} ${c.ats.provider.padEnd(16)} ${String(kept.length).padStart(4)} / ${raw.length}`);
  } catch (e) {
    // Keep what we had last time, so one flaky request doesn't empty a company.
    const kept = previous.filter((j) => j.companyId === c.id);
    results.push(...kept);
    report.push(`${c.name.padEnd(28)} ${c.ats.provider.padEnd(16)} FAILED ${e.message} (kept ${kept.length} from last sync)`);
  }
}

results.sort((a, b) => (b.postedAt ?? "").localeCompare(a.postedAt ?? ""));
await writeFile(path.join(root, "lib/radar/jobs.json"), JSON.stringify({ syncedAt: new Date().toISOString(), jobs: results }, null, 1) + "\n");
console.log(report.join("\n"));
console.log(`\n${results.length} roles from ${new Set(results.map((r) => r.companyId)).size} companies → lib/radar/jobs.json`);
