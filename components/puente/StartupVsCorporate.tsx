"use client";

import { useState } from "react";
import { inputCls, useTx } from "./bits";

type Contract = "laboral" | "servicios";
type Offer = { name: string; salary: string; contract: Contract; bonus: string; equity: boolean; remote: boolean; health: boolean };

const blank = (name: string): Offer => ({ name, salary: "", contract: "laboral", bonus: "", equity: false, remote: false, health: false });
const num = (s: string) => Number(s.replace(/[^\d]/g, "")) || 0;
const cop = (n: number) => `$${Math.round(n).toLocaleString("es-CO")}`;

/**
 * Rough yearly money for one offer, using the basic rules of Colombian labour law:
 * an employment contract adds prima (1 month), cesantías (1 month) and 12% interest on cesantías;
 * a contractor (prestación de servicios) pays their own health (12.5%) and pension (16%) on 40% of income.
 */
function yearly(o: Offer) {
  const m = num(o.salary);
  const bonus = num(o.bonus);
  if (o.contract === "laboral") {
    const prestaciones = m * 2 + m * 0.12;
    return { base: m * 12, extras: prestaciones, own: 0, bonus, total: m * 12 + prestaciones + bonus };
  }
  const own = m * 12 * 0.4 * (0.125 + 0.16);
  return { base: m * 12, extras: 0, own, bonus, total: m * 12 - own + bonus };
}

export function OfferComparator() {
  const { tx } = useTx();
  const [offers, setOffers] = useState<[Offer, Offer]>([blank(""), blank("")]);
  const set = (i: 0 | 1, patch: Partial<Offer>) => setOffers((o) => (i === 0 ? [{ ...o[0], ...patch }, o[1]] : [o[0], { ...o[1], ...patch }]));
  const results = offers.map(yearly);
  const ready = offers.every((o) => num(o.salary) > 0);

  return (
    <section aria-labelledby="cmp-h" className="rounded-2xl border border-line bg-paper p-4 sm:p-6">
      <h2 id="cmp-h" className="font-display text-2xl font-semibold">{tx("Compara dos ofertas", "Compare two offers")}</h2>
      <p className="mt-1 text-sm text-muted">{tx("Pon los datos de cada oferta. Calculamos el dinero aproximado al año; tú decides qué pesa más.", "Enter each offer. We estimate the money per year; you decide what matters most.")}</p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {offers.map((o, idx) => {
          const i = idx as 0 | 1;
          return (
            <fieldset key={i} className="space-y-3 rounded-xl border border-line p-4">
              <legend className="px-1 text-sm font-semibold">{tx(`Oferta ${i + 1}`, `Offer ${i + 1}`)}</legend>
              <label className="block text-sm">
                <span className="mb-1 block font-medium">{tx("Nombre", "Name")}</span>
                <input value={o.name} onChange={(e) => set(i, { name: e.target.value })} placeholder={i === 0 ? "Startup" : tx("Empresa tradicional", "Traditional company")} className={inputCls} />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium">{tx("Salario mensual (COP)", "Monthly salary (COP)")}</span>
                <input inputMode="numeric" value={o.salary} onChange={(e) => set(i, { salary: e.target.value })} placeholder="3.000.000" className={inputCls} />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium">{tx("Tipo de contrato", "Contract type")}</span>
                <select value={o.contract} onChange={(e) => set(i, { contract: e.target.value as Contract })} className={inputCls}>
                  <option value="laboral">{tx("Contrato laboral (indefinido o fijo)", "Employment contract (permanent or fixed-term)")}</option>
                  <option value="servicios">{tx("Prestación de servicios", "Contractor (prestación de servicios)")}</option>
                </select>
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium">{tx("Bono anual en dinero (opcional)", "Yearly cash bonus (optional)")}</span>
                <input inputMode="numeric" value={o.bonus} onChange={(e) => set(i, { bonus: e.target.value })} placeholder="0" className={inputCls} />
              </label>
              <div className="space-y-2 text-sm">
                {(
                  [
                    ["equity", tx("Incluye opciones de acciones", "Includes stock options")],
                    ["remote", tx("Remoto o híbrido", "Remote or hybrid")],
                    ["health", tx("Medicina prepagada u otros beneficios", "Private health plan or other benefits")],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k} className="flex items-center gap-2">
                    <input type="checkbox" checked={o[k]} onChange={(e) => set(i, { [k]: e.target.checked })} className="h-5 w-5 accent-[var(--verde)]" />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className="mt-5 overflow-x-auto" aria-live="polite">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <caption className="sr-only">{tx("Comparación de las dos ofertas", "Comparison of the two offers")}</caption>
          <thead>
            <tr className="border-b border-line text-muted">
              <th className="py-2 pr-3 font-medium">{tx("Al año (aprox.)", "Per year (approx.)")}</th>
              {offers.map((o, i) => (
                <th key={i} className="py-2 pr-3 font-semibold text-ink">
                  {o.name || tx(`Oferta ${i + 1}`, `Offer ${i + 1}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            <Row label={tx("Salario × 12", "Salary × 12")} values={results.map((r) => cop(r.base))} />
            <Row label={tx("Prima, cesantías e intereses", "Prima, cesantías and interest")} values={results.map((r, i) => (offers[i].contract === "laboral" ? `+ ${cop(r.extras)}` : tx("No aplica", "Doesn't apply")))} />
            <Row label={tx("Salud y pensión que pagas tú", "Health and pension you pay")} values={results.map((r, i) => (offers[i].contract === "servicios" ? `− ${cop(r.own)}` : tx("Las paga la empresa (en parte)", "Paid by the employer (mostly)")))} />
            <Row label={tx("Bono", "Bonus")} values={results.map((r) => (r.bonus ? `+ ${cop(r.bonus)}` : "—"))} />
            <Row label={tx("Total aproximado", "Approximate total")} values={results.map((r) => (ready ? cop(r.total) : "—"))} strong />
            <Row label={tx("Vacaciones pagadas", "Paid holidays")} values={offers.map((o) => (o.contract === "laboral" ? tx("15 días hábiles al año", "15 working days a year") : tx("No por ley", "Not by law")))} />
            <Row label={tx("Opciones de acciones", "Stock options")} values={offers.map((o) => (o.equity ? tx("Sí (no las cuentes como dinero)", "Yes (don't count them as cash)") : "—"))} />
            <Row label={tx("Remoto o híbrido", "Remote or hybrid")} values={offers.map((o) => (o.remote ? tx("Sí", "Yes") : tx("No", "No")))} />
            <Row label={tx("Otros beneficios", "Other benefits")} values={offers.map((o) => (o.health ? tx("Sí", "Yes") : "—"))} />
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted">
        {tx(
          "Cálculo aproximado y simplificado, no es asesoría laboral ni tributaria. No incluye retención en la fuente, ARL, auxilio de transporte ni impuestos. Pregunta siempre a la empresa por el contrato por escrito. No hay una oferta correcta para todos: depende de lo que necesites hoy.",
          "A rough, simplified estimate, not legal or tax advice. It leaves out withholding tax, ARL, transport allowance and income tax. Always ask the company for the contract in writing. There is no right offer for everyone: it depends on what you need today.",
        )}
      </p>
    </section>
  );
}

function Row({ label, values, strong = false }: { label: string; values: string[]; strong?: boolean }) {
  return (
    <tr>
      <th scope="row" className={`py-2 pr-3 font-normal ${strong ? "font-semibold text-ink" : "text-muted"}`}>
        {label}
      </th>
      {values.map((v, i) => (
        <td key={i} className={`py-2 pr-3 ${strong ? "text-base font-semibold text-ink" : "text-ink"}`}>
          {v}
        </td>
      ))}
    </tr>
  );
}

export function StartupExplainer() {
  const { tx } = useTx();
  const sections: { id: string; title: string; body: string[] }[] = [
    {
      id: "que-es",
      title: tx("¿Qué es una startup?", "What is a startup?"),
      body: [
        tx(
          "Una empresa joven que quiere crecer muy rápido, casi siempre con tecnología. Ejemplos en Colombia: apps de pagos, de envíos o de vivienda. Muchas empezaron hace menos de diez años.",
          "A young company that wants to grow very fast, almost always with technology. Examples in Colombia: payment, delivery or housing apps. Many started less than ten years ago.",
        ),
        tx(
          "Para crecer, reciben dinero de inversionistas a cambio de una parte de la empresa. Eso les permite contratar antes de ganar plata.",
          "To grow, they take money from investors in exchange for part of the company. That lets them hire before they make a profit.",
        ),
      ],
    },
    {
      id: "rondas",
      title: tx("Seed, Serie A, Serie B: ¿qué significa?", "Seed, Series A, Series B: what do they mean?"),
      body: [
        tx(
          "Son las rondas de inversión. Seed (semilla) es la primera, cuando la empresa todavía está probando su idea. Serie A llega cuando ya tiene clientes y quiere crecer. Serie B o más, cuando ya es una empresa grande que se expande.",
          "They're investment rounds. Seed is the first, while the company is still testing its idea. Series A comes once it has customers and wants to grow. Series B or later, when it's a large company expanding.",
        ),
        tx(
          "Una ronda reciente quiere decir que hubo inversionistas que revisaron la empresa y pusieron dinero en esa fecha. No garantiza el futuro. Por eso en Puente siempre mostramos la fecha.",
          "A recent round means investors reviewed the company and put money in on that date. It doesn't guarantee the future. That's why Puente always shows the date.",
        ),
      ],
    },
    {
      id: "estabilidad",
      title: tx("¿Es estable trabajar en una startup?", "Is a startup job stable?"),
      body: [
        tx(
          "Hay más riesgo que en una empresa grande: una startup puede reducir su equipo o cerrar si no consigue más inversión o clientes. También pasa en empresas tradicionales, pero en las startups es más frecuente.",
          "There's more risk than at a large company: a startup can cut its team or close if it doesn't raise more money or win customers. It happens at traditional companies too, but more often at startups.",
        ),
        tx(
          "Lo que puedes hacer: mira la fecha de su última ronda, pregunta en la entrevista cuánto tiempo tienen de caja (runway) y si han hecho despidos. A cambio, sueles aprender más rápido y asumir responsabilidades antes.",
          "What you can do: check the date of their last round, ask in the interview how long their cash lasts (runway) and whether they've had layoffs. In return, you usually learn faster and take on responsibility sooner.",
        ),
      ],
    },
    {
      id: "prestaciones",
      title: tx("Prestaciones: contrato laboral vs. prestación de servicios", "Benefits: employment contract vs. contractor"),
      body: [
        tx(
          "Con contrato laboral (término indefinido o fijo), la empresa paga parte de tu salud y pensión, y recibes prima, cesantías, intereses sobre cesantías y vacaciones pagadas. En Puente lo marcamos como “Empleo formal”.",
          "With an employment contract (permanent or fixed-term), the employer pays part of your health and pension, and you get prima, cesantías, interest on cesantías and paid holidays. Puente marks these as “Formal job”.",
        ),
        tx(
          "Con prestación de servicios eres contratista: tú pagas tu salud y pensión, y no hay prima ni cesantías. Un salario que parece más alto puede terminar siendo menor. Usa el comparador de abajo.",
          "As a contractor (prestación de servicios), you pay your own health and pension, with no prima or cesantías. A salary that looks higher can end up lower. Use the comparator below.",
        ),
      ],
    },
    {
      id: "acciones",
      title: tx("Opciones de acciones: lo que nadie te dice", "Stock options: what nobody tells you"),
      body: [
        tx(
          "Algunas startups ofrecen opciones de acciones: el derecho a comprar una pequeña parte de la empresa a un precio fijo. Suelen ganarse poco a poco durante varios años (vesting).",
          "Some startups offer stock options: the right to buy a small part of the company at a fixed price. They're usually earned gradually over several years (vesting).",
        ),
        tx(
          "Siendo honestos: la mayoría de las veces no se convierten en dinero. Solo valen algo si la empresa se vende o sale a bolsa, y si sigues ahí o las ejerciste. Míralas como un posible extra, nunca como parte de tu salario.",
          "To be honest: most of the time they never turn into money. They're only worth something if the company is sold or goes public, and if you're still there or exercised them. Treat them as a possible extra, never as part of your salary.",
        ),
      ],
    },
  ];

  return (
    <div className="space-y-4">
      <nav aria-label={tx("En esta página", "On this page")} className="flex flex-wrap gap-2">
        {sections.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="rounded-full border border-line bg-paper px-3 py-1.5 text-sm hover:border-ink">
            {s.title}
          </a>
        ))}
        <a href="#comparador" className="rounded-full border border-verde bg-green-soft px-3 py-1.5 text-sm font-medium text-verde">
          {tx("Comparador de ofertas", "Offer comparator")}
        </a>
      </nav>
      {sections.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-24 rounded-2xl border border-line bg-paper p-4 sm:p-6">
          <h2 id={`${s.id}-h`} className="font-display text-xl font-semibold">
            {s.title}
          </h2>
          {s.body.map((p) => (
            <p key={p} className="mt-2 leading-relaxed text-ink/90">
              {p}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}
