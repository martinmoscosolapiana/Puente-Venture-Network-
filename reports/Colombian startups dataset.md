# Mapping 201 Colombian startups, gaps included

The merged file at `/private/tmp/claude-501/s/238515187680/scratchpad/colombia-startups.json` holds **203 rows, which is 201 distinct companies**. Two pairs survived deduplication: "Treble" and "Treble.ai" share `treble.ai`, and "Magneto Global (Magneto365)" and "Magneto365" share `magneto365.com`. It covers 18 sectors and 11 named cities. It is the most complete source-backed list these notes can support, but it is a list of notable and funded companies, not a census. Colombia alone logged **131 startup deals worth US$857M in 2025** ([El Colombiano](https://www.elcolombiano.com/negocios/startups-colombia-mas-inversiones-2025-kpmg-AK36785423)). Its proptech sector by itself has about 200 companies ([Scenius LATAM](https://sceniuslatam.substack.com/p/colombias-proptech-takeover)). Names, short descriptions and sectors are complete for every row. The investor and recruiter fields are mostly empty: **founding year is unknown for 151 rows, stage for 122, total funding for 126, HQ city for 90 and careers URL for 152**. Only 22 rows carry a job-board identifier. Funding is concentrated in a few names. Habi (US$312M+ in equity), Tul (US$185M), La Haus (US$158M+), Bold (about US$130M or more), Erco Energía (a US$129M Series C) and Simetrik (about US$115M) lead the operating companies. Rappi sits above all of them, but its total was not re-verified. The exit record is short but telling: **five shutdowns** (Frubana, Merqueo, Muni, Valiu, Juzto) and **five rows marked acquired** (Instaleap to Instacart, Playvox to NICE, Avista to Grupo Cibest, Veevart to HEXA, and Liftit's Brazil unit to Carryt). Treat the dataset as a strong seed list. Most funding figures need a second source, and every job board should be re-checked before anything is shown to users.

## Fintech dominates, and Bogotá dominates the rows whose city is known

Fintech is a quarter of the dataset, and that matches where the money goes. Bogotá startups raised **US$704M across 65 rounds in 2025, and fintech took 72% of that capital** ([Invest in Bogotá](https://bogota.gov.co/sites/default/files/inline-files/_%20ESP%20LEVANTAMIENTO_CAPITAL_2025.pdf)). The sectors below are the ones assigned in the merged file. Some labels are arguable: Treinta is tagged Fintech in one source note and B2B SaaS in another, and Treble shows up as both Retail tech and AI & Data.

| Sector | Rows | Representative companies |
|---|---|---|
| Fintech | 49 | Addi, Bold, Simetrik, Yuno, Cobre, Finkargo, Lulo Bank, Monet, Welli, Treinta |
| B2B SaaS | 22 | Siigo, Alegra, Truora, Playvox, Pirani, Wolkvox, OlimpIA |
| AI & Data | 16 | Celes, Dapta, Treble.ai, Primero, Vozy, Ubidots, Factored |
| Retail tech | 15 | Tul, Chiper, Laika, Dropi, Instaleap, Morado, Merqueo |
| Climate | 12 | Erco Energía, Bia Energy, Unergy, Solé, Muta, BatX |
| Insurtech | 11 | Monokera, Manta Seguros, Busqo, Sytrex (all thinly documented) |
| Healthtech | 10 | 1DOC3, Movet, Salva Health, Biofile, Source Meridian |
| HR tech | 10 | Ontop, Torre, Magneto365 (duplicated), Hunty, Glim |
| Edtech | 9 | Platzi, UBITS, Kuepa, Campuslands |
| Logistics | 9 | Rappi, Liftit, Carryt, Melonn, Kiki Latam, Mensajeros Urbanos |
| Proptech | 8 | Habi, La Haus, Duppla, Palomma, Aptuno |
| Legal tech | 7 | Juzto (closed), Monolegal, plus names from a Tracxn list |
| Foodtech | 6 | Foodology, Frubana (closed), Apparta |
| Travel | 6 | Ayenda, Wonder Travel, Triviantes |
| Agtech, Mobility, Media, Other | 13 | Demetria, Picap, Fluvip, Pulzo, Somos Internet, Lean Tech |

The city picture is lopsided, partly because of real concentration and partly because of missing data. Of the 113 rows with any city, **Bogotá has 53, plus 4 marked "Bogotá (unverified)" and Ontop, which was founded in Bogotá but is now headquartered in Miami** ([Wikipedia](https://en.wikipedia.org/wiki/Ontop)). Medellín has 20, plus Altero in nearby Guarne. Cali has 12 and Barranquilla 9. Bucaramanga has 4, Manizales 3, Pereira 2, and Cartagena, Popayán and Tunja one each. The regional research supports this ranking. KPMG counted **235 startups in Cali in 2024**, but they raised only about US$9.9M of venture capital ([El Tiempo](https://www.eltiempo.com/colombia/cali/por-que-cali-es-la-ciudad-con-mas-crecimiento-en-empresas-emergentes-del-pais-3454002)). Barranquilla's leaders raised from tier-1 international funds: Celes closed a **US$5M Series A led by SP Ventures** ([Forbes Colombia](https://forbes.co/emprendedores/esta-startup-barranquillera-levanto-us5-millones-para-conquistar-su-expansion-regional)), and Morado raised about US$5M from Tiger Global, a16z and QED ([El Heraldo](https://www.elheraldo.co/economia/2022/04/20/startup-barranquillera-morado-levanta-usd-5-millones-en-ronda-de-inversiones/)). Researchers found no funded tech startups in Santa Marta, Ibagué, Pasto, Cúcuta, Armenia, Villavicencio or Montería.

The 90 unknown cities are not spread evenly. **All 11 insurtechs and 19 of the 49 fintechs lack a city**, because they came from list articles such as LatamFintech Hub's 2026 insurtech roundup ([LatamFintech](https://www.latamfintech.co/listings/20-insurtechs-colombianas-que-estan-redefiniendo-el-sector-asegurador-en-2026)) that give no locations. Any view that groups by city will therefore under-count the long tail and over-represent Bogotá's documented scale-ups.

## Twelve companies account for most of the disclosed capital

The table ranks companies by the total recorded in the dataset. The figures mix equity and debt as reported, and several are the latest round only, not a lifetime total, so read the order as approximate.

| Company | Sector, city | Funding recorded | Status | Key source |
|---|---|---|---|---|
| Rappi | Logistics, Bogotá | Believed ~US$2.3B+ (unverified); US$100M in 2025 | Operating | [El Colombiano](https://www.elcolombiano.com/negocios/startups-colombia-mas-inversiones-2025-kpmg-AK36785423) |
| Habi | Proptech, Bogotá | US$312M+ equity, including a US$200M Series C (unicorn) | Operating | [Bloomberg Línea](https://www.bloomberglinea.com/2022/05/11/colombian-proptech-habi-becomes-countrys-second-unicorn-and-latams-43rd/) |
| Frubana | Foodtech, Bogotá | ~US$271M | Shut down 2025 | [Terra](https://www.terra.com.co/nacionales/2025/8/15/adios-frubana-la-startup-colombiana-confirmo-su-cierre-definitivo-26394.html) |
| Tul | Retail tech, Bogotá | US$185M (US$4M seed + US$181M Series B) | Operating, restructured | [Forbes Colombia](https://forbes.co/2022/01/11/emprendedores/con-la-meta-de-modernizar-50-000-ferreterias-tul-atrae-us181-millones-para-su-plataforma-b2b/) |
| La Haus | Proptech, Medellín | US$158M+ | Operating | [Scenius LATAM](https://sceniuslatam.substack.com/p/colombias-proptech-takeover) |
| Bold | Fintech, Bogotá | ~US$130M+ (Series B US$55M, Series C US$50M, plus a US$40M round) | Operating | [Forbes Colombia](https://forbes.co/2024/02/14/emprendedores/bold-recauda-us50-millones-en-nueva-ronda-de-inversion) |
| Erco Energía | Climate, Medellín | US$129M Series C (2026 round only) | Operating | [El Colombiano](https://www.elcolombiano.com/negocios/erco-energia-inversion-129-millones-dolares-energia-solar-colombia-CA39932707) |
| Simetrik | Fintech, Bogotá | ~US$115M (summed from rounds) | Operating | [TechCrunch](https://techcrunch.com/2022/03/24/colombian-payment-infra-startup-simetrik-lands-20m-at-a-100m-valuation/) |
| Foodology | Foodtech, Bogotá | US$86.5M–97.2M including debt | Operating | [PitchBook](https://pitchbook.com/profiles/company/453438-46) |
| Finkargo | Fintech, Bogotá | US$95M (no source article; likely includes debt) | Operating | [Seedtable](https://seedtable.com/best-fintech-startups-in-bogota) |
| Addi | Fintech, Bogotá | US$86M Series D (latest round only) | Operating, profitable in 2025 | [Portafolio](https://www.portafolio.co/negocios/empresas/addi-cierra-ronda-de-inversion-de-us-86-millones-con-synergos-y-btg-pactual-497230) |
| Yuno | Fintech, Bogotá | US$80M (seed, A, and a US$45M Series B in Aug 2026) | Operating | [Fintech Global](https://fintech.global/2026/08/12/yuno-raises-45m-series-b-to-scale-payments-os/) |

Below these sits a mid-tier of US$20M–80M companies. **Platzi** has US$60M–78.5M by different counts ([Tracxn](https://tracxn.com/d/companies/platzi/__efHQFgdCtDESjT5pUXWltcBMbSNXaZPbLlk3tVcvQJs/funding-and-investors)). **Chiper** has about US$65M, including a US$53M Series B ([Bloomberg Línea](https://www.bloomberglinea.com/2021/11/18/chiper-recauda-us53m-y-crea-e-commerce-para-tiendas-de-esquina/)), and **Laika** about US$65M, including a US$48M SoftBank-led Series B ([La República](https://www.larepublica.co/empresas/emprendimiento-laika-levanto-us-48-millones-en-una-ronda-de-inversion-de-serie-b-3285037)). **Duppla** raised US$60M in mixed debt and equity ([LatamList](https://latamlist.com/duppla-raises-60m-to-expand-alternative-home-financing-in-colombia/)). **Liftit** raised about US$58.5M ([PitchBook](https://pitchbook.com/profiles/company/223480-18)), and **Treinta** closed a US$46M Series A ([Bloomberg Línea](https://www.bloomberglinea.com/2022/04/05/la-fintech-treinta-levanta-serie-a-por-u46-millones-de-las-mas-grandes-de-colombia/)). Then come Cobre, UBITS, Playvox, Welli, Kala, Minka, Monet and Melonn. Chiper, Laika and Melonn are flagged "unknown" for status because researchers found no 2025–26 news on them. That is the same quiet period that came before the closures of Frubana, Merqueo and Muni.

The 2025–26 money tells a different story from 2021. The large recent rounds went to **distributed solar** (Erco US$129M, Bia Energy US$18.5M), **credit and payments** (Addi, Yuno, Monet, Kala's US$55M debt facility) and **AI-native software**. Examples of the last group are Dapta's US$6M ([Portafolio](https://www.portafolio.co/emprendimiento/dapta-levanta-us-6-millones-para-expandir-su-negocio-de-agentes-de-inteligencia-artificial-504433)) and Primero's US$12M seed led by Kaszek and General Catalyst ([La República](https://www.larepublica.co/finanzas/la-startup-primero-anuncio-una-ronda-de-inversion-semilla-de-us-12-millones-para-uso-de-ia-4471171)). Quick commerce and B2B grocery, the darlings of 2021, are now mostly the shutdown list.

## Five closures and five exits, most of them since 2023

| Company | Outcome | Date | Detail | Source |
|---|---|---|---|---|
| Frubana | Shut down | Aug 2025 | Left Colombia and Mexico in Feb 2024, then closed Brazil after raising ~US$271M | [Terra](https://www.terra.com.co/nacionales/2025/8/15/adios-frubana-la-startup-colombiana-confirmo-su-cierre-definitivo-26394.html) |
| Merqueo | Shut down | Jul 2025 | Online supermarket ended Colombian operations | [Ecosistema Startup](https://ecosistemastartup.com/merqueo-cierra-operaciones-en-colombia-lecciones-para-startups-latinoamericanas/) |
| Muni | Shut down | Nov 2022 | Failed to close a Series B after ~US$20M raised | [Forbes Colombia](https://forbes.co/2022/11/24/emprendedores/se-apaga-muni-una-startup-colombiana-que-le-apostaba-al-supermercado-comunitario/) |
| Juzto | Shut down | Dec 2023 | Legal-services startup announced closure on 27 Dec 2023 | [descubre.vc](https://www.descubre.vc/juzto) |
| Valiu | Shut down | Dec 2021 | YC remittance app, ~US$5.25M–6.5M raised | [Contxto](https://www.contxto.com/en/news/valiu-key-to-venezuelan-remittances-announces-its-closure/) |
| Instaleap | Acquired by Instacart | Apr 2026 | Wholly owned subsidiary; terms undisclosed | [Instacart IR](https://investors.instacart.com/news-releases/news-release-details/instacart-acquires-instaleap-accelerate-global-expansion-its) |
| Avista | Acquired by Grupo Cibest | Aug 2026 | 100% purchase; brand continues | [El Colombiano](https://www.elcolombiano.com/negocios/bancolombia-grupo-cibest-compro-avista-MN39618994) |
| Playvox | Acquired by NICE | 2024 | Manizales-founded; now "Playvox by NICE" | [CX Today](https://www.cxtoday.com/workforce-engagement-management/playvox-confirms-nice-takeover-with-a-name-change/) |
| Veevart | Majority stake to HEXA | Mar 2025 | Cali museum SaaS | [TechCrunch](https://techcrunch.com/2025/03/10/startup-studio-hexa-acquires-majority-stake-in-veevart-a-vertical-saas-for-museums) |
| Liftit | Brazil unit sold to Carryt | Dec 2023 | ~US$800K; Colombian status unclear | [Forbes Colombia](https://forbes.co/emprendedores/carryt-compra-liftit-en-brasil-por-us800-000) |

Some status flags need care. **Liftit's "acquired" label overstates the event**: only the Brazil business was sold, and the notes found nothing on the Colombian operation afterwards. Several partial deals are correctly left as "operating" or "unknown". Banco Serfinanza bought **30% of Tpaga** ([Portafolio](https://www.portafolio.co/negocios/empresas/banco-serfinanza-adquiere-el-30-de-tpaga-y-redefine-el-panorama-de-los-servicios-financieros-digitales-en-el-pais-489365)). Grupo Cibest's bid for **Comercial Card** was still under competition-authority (SIC) review ([Portafolio](https://www.portafolio.co/negocios/empresas/grupo-cibest-busca-comprar-comercial-card-fintech-con-una-red-de-28-844-comercios-en-colombia-504435)). Tul merged with Brazil's Sooper in 2024 and survived ([El Colombiano](https://www.elcolombiano.com/negocios/empresas/la-historia-de-tul-el-marketplace-de-los-ferreteros-que-sobrevivio-a-la-crisis-y-espera-vender-us-10-millones-mensuales-PN23843639)). Three more changes are known but not encoded in the file:

- **FitHub** is listed as **"Inactive" on Y Combinator** ([YC](https://www.ycombinator.com/companies/fithub)) but marked "unknown" in the dataset.
- Round Funded lists the Colombian YC companies **Protego, Castia, Valienta and Vecindario as inactive and Preki as acquired** ([Round Funded](https://www.roundfunded.com/en/yc-startups/country/colombia)). None of them are rows.
- PlacetoPay (Evertec), Tyba (Credicorp) and ePayco (Davivienda) are all believed acquired, but this comes only from researcher memory, so their status stays "unknown".

There is also a warning about method. **A live homepage does not prove a company is operating.** frubana.com still returned HTTP 200 after the documented closure. Of the 153 rows marked "operating", many mean only "site is live and no closure news was found".

## Twenty-two job-board rows, of which only about a dozen are dependable

Out of about 1,500 candidate identifiers tested against Lever, Greenhouse, Ashby, Breezy, Recruitee, SmartRecruiters, BambooHR, Pinpoint, Personio, Workable and Teamtailor, researchers confirmed live boards for **18 Colombian companies** ([job-board method and APIs](https://api.ashbyhq.com/posting-api/job-board/addi)). The merged file has 22 rows with an `ats` value. That count adds Alegra and Mono on Breezy, two empty Workable accounts, and Unergy's Get on Board profile. Role counts are a snapshot from 6 Dec 2026.

| Company | Provider : identifier | Roles at check | Reliability |
|---|---|---|---|
| Bold | Recruitee : `boldteam` (white-labelled at jobs.bold.co) | 68 (58 Colombia) | Strong; **dataset careersUrl wrongly points to LinkedIn** ([API](https://boldteam.recruitee.com/api/offers/)) |
| Rappi | Workday : tenant `rappi`, site `Rappi_jobs` | 44 (mostly Brazil) | Strong, non-standard ATS ([board](https://rappi.wd12.myworkdayjobs.com/es/Rappi_jobs)) |
| Addi | Ashby : `addi` | 27, all Colombia | Strong ([API](https://api.ashbyhq.com/posting-api/job-board/addi)) |
| Bia Energy | Lever : `biaenergy` | 22, all Bogotá | Strong ([API](https://api.lever.co/v0/postings/biaenergy?mode=json)) |
| Lean Tech | Jobvite : `leantechio` | ~20, Medellín-heavy | Board real; Colombian origin unverified ([board](https://jobs.jobvite.com/leantechio/jobs)) |
| Platzi | Workable : `platzi` | 16 (8 Colombia) | Strong ([API](https://apply.workable.com/api/v1/widget/accounts/platzi)) |
| Factored | Greenhouse : `factored` | 13, mostly "Latin America" | Board real; HQ unverified ([API](https://boards-api.greenhouse.io/v1/boards/factored/jobs)) |
| Simetrik | Ashby : `simetrik` | 11, mostly outside Colombia | Strong ([API](https://api.ashbyhq.com/posting-api/job-board/simetrik)) |
| Truora | PeopleForce : `truora` | ~10 | Strong; old Lever board now 404 ([board](https://truora.peopleforce.io/careers)) |
| Source Meridian | Greenhouse : `sourcemeridian` | 9, all Medellín | Board real; origin unverified ([API](https://boards-api.greenhouse.io/v1/boards/sourcemeridian/jobs)) |
| Vozy | BambooHR : `vozy` | 8, no locations | Board real; HQ disputed (Miami per Caplight) ([API](https://vozy.bamboohr.com/careers/list)) |
| Cobre | Greenhouse : `cobre` | 4 (2 Bogotá) | Strong ([API](https://boards-api.greenhouse.io/v1/boards/cobre/jobs)) |
| Instaleap | Teamtailor : `instaleap` (NA region) | ~4 | Now an Instacart subsidiary, so the board may migrate ([board](https://instaleap.na.teamtailor.com/jobs)) |
| ePayco | Manatal : `epayco` (careers-page.com) | ~3 | Board real; dataset careersUrl points to LinkedIn `davipay` ([board](https://www.careers-page.com/epayco)) |
| Alegra | Breezy : `alegra` | Mexico and Bogotá roles | Page title confirmed ([board](https://alegra.breezy.hr)) |
| Mono | Breezy : `mono` | Not counted | Page title confirmed ([board](https://mono.breezy.hr)) |
| Yuno | Lever : `yuno` | 1 by API | Count may undercount ([API](https://api.lever.co/v0/postings/yuno?mode=json)) |
| Tül | PeopleForce : `tul` | ~1 | Live but thin ([board](https://tul.peopleforce.io/careers)) |
| Somos Internet | Magneto365 : `somos-internet` | Unknown (HTTP 504) | Link confirmed, roles not ([Magneto](https://www.magneto365.com/co/empresas/somos-internet)) |
| La Haus | Workable : `lahaus` | 0 | Account exists, empty ([API](https://apply.workable.com/api/v1/widget/accounts/lahaus)) |
| Bunny Studio | Workable : `bunnystudio` | 0 | Account exists, empty |
| Unergy | Get on Board : `unergy` | Not counted | A job-portal profile rather than an ATS; Get on Board's API returned 0 jobs for all 300 Colombia-flagged companies ([Getonboard](https://www.getonbrd.com/jobs/city/bogota)) |

The more useful finding is negative. The big US applicant-tracking systems (Ashby, Greenhouse, Lever, Recruitee) are used almost only by venture-backed scale-ups that hire across countries, such as Addi, Simetrik, Bold, Cobre and Bia. **Most Colombian startups use Latin American tools** (Magneto365, PeopleForce, Manatal, Computrabajo/Pandapé), Notion pages (Tributi), their own portals (Siigo's talentosiigo, Habi's habicareers.tuhabi.mx, Ontop's in-page list) or only LinkedIn. The dataset reflects this. **20 of the 51 known careersUrl values are LinkedIn company-jobs links**, which cannot be read through a public API. Researchers found no board at all for prominent names including Habi, Treinta, Frubana, Chiper, Merqueo, Laika, Melonn, UBITS, Lulo Bank, Littio and Picap ([NuMundo list used for the long tail](https://numundoventures.com/2026-colombia-early-stage-100/)).

## Six data-quality traps to fix before relying on the file

**Boards that belong to other companies.** Name collisions were common and were filtered out by checking each board's company name and job locations. Some examples:

- Ashby `tyba` is a US firm, `leantech` is a Riyadh/Dubai company, `sophos` is the UK security vendor and `dapper` is Dutch.
- Greenhouse `bold` is a San Francisco employer, `laika` is the US compliance company and `iris` is a North American agency.
- Lever `plenti` is Australian. Breezy `bold` is a Michigan furniture maker. Recruitee `getontop` posts German-language jobs.
- BambooHR `treble` is Icelandic.

Any automated refresh must repeat the location check, because a slug that resolves proves only that *some* company owns it. Dead boards are a related trap. Mensajeros Urbanos still links to a Greenhouse board that returns 404 ([API](https://boards-api.greenhouse.io/v1/boards/mensajerosurbanos/jobs)). Kiwibot's Teamtailor board is gone. Ayenda's SmartRecruiters account holds one posting from 2019. SmartRecruiters returns HTTP 200 with an empty list for *any* slug, so an empty response there proves nothing.

**Workable rate limiting.** Workable's API returned HTTP 429 after repeated misses in every research stream, so most companies were never tested on it. Workable was the only provider where a board turned up through manual testing (Platzi, La Haus, Bunny Studio). Researchers suspect that Bold, Lulo Bank, Treinta and Welli use Workable or an ATS with a slug that is hard to guess. Gupy, Rippling and Personio were probed lightly or not at all.

**Sites that need a browser.** Many homepages render in JavaScript or sit behind bot protection, so static scraping could not find their careers links. JS-rendered: habi.co, treinta.co, lulobank.com, melonn.com, morado.co, tumipay.co, retri.co, celes.ai, dailybot.com. Bot-protected (HTTP 403 or Cloudflare): veevart.com, tranquifinanzas.com, maternar.co, dapta.ai, monokera.com, welli.com.co. Platzi's careers pages were rate-limited too. A headless-browser pass over these roughly 15 domains is the cheapest way to raise job-board coverage.

**Conflicting funding figures.** At least 15 companies have funding totals that disagree across sources, and several of those disagreements are large:

- Littio: US$3.7M ([Seedtable](https://seedtable.com/companies/littio/funding-rounds/seed-2022-03)) against US$500K ([Tracxn](https://tracxn.com/d/companies/littio/__XI20PwaLggWIu6suxaJNOIuHb0Zk_O86MACwZ5R6R9k)).
- Aptuno: a US$680K pre-seed against US$8.68M on CB Insights.
- Torre: US$9.5M ([PitchBook](https://pitchbook.com/profiles/company/99087-40)) against US$20M–21M, possibly mixed up with a Singapore namesake.
- Liftit: US$58.5M against US$38M–39M.
- Platzi: US$60M–78.5M. Truora: US$18.6M–21.9M ([PitchBook](https://pitchbook.com/profiles/company/267341-41)). Vozy: US$4M–6.16M.
- Simetrik: Series B reported as US$55M plus a US$30M extension, or as a single US$30M round.
- Cobre: tagged "Series A" in the file, although fundediq records a **US$35M Series B in Sep 2024** ([fundediq](https://fundediq.co/funded-startups-colombia/)).
- KPMG's 2025 ranking credits **FinMaq with US$29M** and **Somos with US$18M** ([El Colombiano](https://www.elcolombiano.com/negocios/startups-colombia-mas-inversiones-2025-kpmg-AK36785423)). The file lists FinMaq at only a US$6.5M Series A and Somos as unknown.

Other totals hide their makeup. Welli, Kala, Duppla, Erco, Unergy, Solé, Koa and Finkargo mix equity with debt or project finance. Finkargo's US$95M has no source article behind it. Rappi's US$2.3B+ is unverified, and Addi's US$86M and Erco's US$129M are single rounds shown in the total-funding column. Founding years conflict too: Celes is dated 2018, 2019, 2022 or 2023 depending on the source, 1DOC3 2013 or 2018, Frubana 2018 or 2019, and Lulo Bank 2019 or 2020.

**Cities that default and HQs that move.** With 90 rows of unknown city, any downstream code that fills a blank with "Bogotá" will invent data. Four rows are already "Bogotá (unverified)", from researcher memory: Laika, Mensajeros Urbanos, Mi Águila and Picap. Some cities are known but missing. **Unergy is in Medellín** ([Descubre](https://www.descubre.vc/e/unergy)) but blank in the file, and Dapper and Kiki Latam came through in their own city notes. Several "Colombian" companies are distributed or have moved: Ontop to Miami, Kiwibot to the US (it redirects to robot.com), UBITS to a dual Bogotá–Mexico HQ ([TechCrunch](https://techcrunch.com/2022/01/13/ubits-snags-25m-to-create-the-netflix-for-corporate-training-in-latam/)), and DailyBot, which YC lists as "Remote". Factored, Lean Tech and Source Meridian were included because their hiring is centred in Colombia, not because their founding there was confirmed. Researchers checked and correctly excluded Lumu (US-headquartered), Kontext (German, mis-tagged as Colombian by fundediq) and diio (Chilean).

**Unknown fields and thin rows.** Several rows are names with little behind them. Seven legal-tech rows come mostly from a single Tracxn list, and most insurtechs from a single LatamFintech list. Íkono, BunnTrack, Integra Web Ingeniería and Zhana Solutions are flagged low-confidence. Domains are unknown for 47 rows. Be careful with homonyms: the Colombian Mono is not the Nigerian Mono that Flutterwave bought, which Signalbase mislabels as Colombian ([Signalbase](https://www.trysignalbase.com/news/acquisitions/mono-acquired-by-flutterwave-acquisition)). Treble.ai is not the Icelandic Treble Technologies.

## Conclusion

The dataset is most reliable where the press is most active: Bogotá fintech and the 2021-vintage scale-ups. It is least reliable for the regional long tail, insurtech, legal tech and anything bootstrapped. A good shortlist of operating, well-funded companies is easy to build from the file. A census of Colombian tech employers is not. Given about 200 proptechs, 201 agrifoodtechs and 162 HR-services companies in the country ([Portafolio](https://www.portafolio.co/emprendimiento/colombia-acelera-su-ecosistema-agrifoodtech-y-lidera-el-crecimiento-en-medio-del-ajuste-global-de-inversiones-485250); [Tracxn](https://tracxn.com/d/explore/hr-services-startups-in-colombia/__QJqMNlHkRmyCetC8VNoXhwmndjq_NPpIfciKQWSODpg)), the true universe is probably five to ten times larger. Unfetched sources such as StartupBlink's city rankings and the KPMG Colombia Tech Report are the obvious next ones to pull. Anyone building a live job feed on this file should know that **public US ATS boards cover only about 10% of the companies**.

The fixes that would change the file are concrete:

- Merge the two duplicate pairs.
- Point Bold's careersUrl to jobs.bold.co and ePayco's to its Manatal board.
- Set FitHub to inactive and Unergy to Medellín.
- Downgrade Liftit from "acquired" to "Brazil unit sold".
- Split equity from debt and "latest round" from "total raised".
- Re-run Workable at a throttled pace, and run a headless browser over the roughly 15 JavaScript-rendered or blocked careers sites.

A board-discovery pass that targets PeopleForce, Magneto365, Manatal and Breezy would likely surface more Colombian employers than further probing of Greenhouse or Lever. Those are the platforms Colombian startups actually use.
