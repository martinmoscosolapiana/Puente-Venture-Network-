import { Topography } from "./Topography";

export function PageHero({ title, lede }: { title: string; lede?: string }) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <Topography />
      <div className="relative mx-auto max-w-6xl px-4 py-12 md:py-16">
        <h1 className="text-4xl font-semibold sm:text-5xl">{title}</h1>
        {lede && <p className="mt-3 max-w-2xl text-lg text-muted">{lede}</p>}
      </div>
    </section>
  );
}
