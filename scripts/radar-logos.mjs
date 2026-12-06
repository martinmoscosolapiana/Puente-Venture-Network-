#!/usr/bin/env node
/**
 * Puente Radar: download each company's logo from its own website.
 *   node scripts/radar-logos.mjs [--force]
 *
 * Tries, in order: icons the homepage declares (apple-touch-icon, PNG/SVG icons, largest first),
 * /apple-touch-icon.png, the homepage's og:image, then Google's favicon service for the domain.
 * Saves 128×128 PNGs to public/radar-logos/<id>.png and writes lib/radar/logos.json.
 */
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(root, "public/radar-logos");
const force = process.argv.includes("--force");
await mkdir(outDir, { recursive: true });

const companies = JSON.parse(await readFile(path.join(root, "lib/radar/companies.json"), "utf8"));
const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const UA = { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36" };
const known = (v) => v && !/^(unknown|n\/a|null|none|-)$/i.test(String(v).trim());

async function get(url, ms = 12000) {
  const res = await fetch(url, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(ms) });
  if (!res.ok) throw new Error(String(res.status));
  return res;
}

/** Candidate icon URLs from the homepage's <link> and <meta> tags, best first. */
function candidates(html, base) {
  const out = [];
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    const rel = tag.match(/rel=["']([^"']+)["']/i)?.[1]?.toLowerCase() ?? "";
    const href = tag.match(/href=["']([^"']+)["']/i)?.[1];
    if (!href || !/icon/.test(rel)) continue;
    const size = Number(tag.match(/sizes=["'](\d+)x\d+["']/i)?.[1] ?? (rel.includes("apple") ? 180 : /\.svg/i.test(href) ? 256 : 32));
    out.push({ url: new URL(href, base).href, score: size + (rel.includes("apple") ? 50 : 0) - (/\.ico(\?|$)/i.test(href) ? 1000 : 0) });
  }
  out.sort((a, b) => b.score - a.score);
  const og = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)?.[1];
  return { icons: out.map((x) => x.url), og: og ? new URL(og, base).href : null };
}

async function toPng(buf, cover) {
  const img = sharp(buf, { density: 300 });
  const meta = await img.metadata();
  if (!meta.width || meta.width < 48) throw new Error("too small");
  return img
    .resize(128, 128, { fit: cover ? "cover" : "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png()
    .toBuffer();
}

async function fetchLogo(domain) {
  const base = `https://${domain.replace(/^https?:\/\//, "").replace(/\/.*$/, "")}/`;
  let html = "";
  try {
    html = await (await get(base)).text();
  } catch {
    /* homepage unreachable: fall through to the favicon service */
  }
  const { icons, og } = candidates(html, base);
  for (const url of [...icons, new URL("/apple-touch-icon.png", base).href]) {
    try {
      return { png: await toPng(Buffer.from(await (await get(url)).arrayBuffer()), false), from: url };
    } catch {
      /* try the next one */
    }
  }
  try {
    const g = `https://www.google.com/s2/favicons?domain=${new URL(base).hostname}&sz=128`;
    return { png: await toPng(Buffer.from(await (await get(g)).arrayBuffer()), false), from: "google-favicon" };
  } catch {
    /* fall through */
  }
  if (og) {
    try {
      return { png: await toPng(Buffer.from(await (await get(og)).arrayBuffer()), true), from: og };
    } catch {
      /* none worked */
    }
  }
  return null;
}

const manifest = {};
let ok = 0;
const queue = companies.filter((c) => c.status !== "shut down" && known(c.domain));
async function worker() {
  while (queue.length) {
    const c = queue.shift();
    const id = c.id ?? slug(c.name);
    const file = path.join(outDir, `${id}.png`);
    if (!force) {
      try {
        await access(file);
        manifest[id] = `/radar-logos/${id}.png`;
        ok++;
        continue;
      } catch {
        /* not downloaded yet */
      }
    }
    const got = await fetchLogo(c.domain).catch(() => null);
    if (got) {
      await writeFile(file, got.png);
      manifest[id] = `/radar-logos/${id}.png`;
      ok++;
      console.log(`✓ ${c.name.padEnd(28)} ${got.from}`);
    } else console.log(`✗ ${c.name.padEnd(28)} no logo found (${c.domain})`);
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
await writeFile(path.join(root, "lib/radar/logos.json"), JSON.stringify(manifest, null, 1) + "\n");
console.log(`\n${ok} logos → public/radar-logos, lib/radar/logos.json`);
