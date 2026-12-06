import { sqlSafe } from "@/lib/db";
import { getCatalog } from "@/lib/puente/catalog";
import { CATEGORIES, LABELS } from "@/lib/puente/model";
import { deleteStory, saveStory } from "../actions";
import { Area, Field, Saved, Select, btn, btnGhost } from "../ui";

type Story = { id: number; startup_id: string; first_name: string; role: string; category: string | null; background: string | null; quote: string | null; video_url: string | null; published_at: string | null };

function StoryForm({ s, startups }: { s?: Story; startups: { value: string; label: string }[] }) {
  return (
    <form action={saveStory} className="grid gap-3 sm:grid-cols-2">
      {s && <input type="hidden" name="id" value={s.id} />}
      <Select label="Startup" name="startup_id" value={s?.startup_id} options={startups} empty="— Elige —" />
      <Field label="Nombre (solo el primer nombre)" name="first_name" value={s?.first_name} />
      <Field label="Rol" name="role" value={s?.role} placeholder="Agente de soporte" />
      <Select label="Categoría del rol" name="category" value={s?.category} options={CATEGORIES.map((c) => ({ value: c, label: LABELS.category[c].es }))} />
      <Field label="Antes trabajaba en…" name="background" value={s?.background} placeholder="un call center" />
      <Field label="Video (YouTube, TikTok o Instagram)" name="video_url" value={s?.video_url} type="url" />
      <div className="sm:col-span-2">
        <Area label="Cita (en sus palabras, con su permiso)" name="quote" value={s?.quote} />
      </div>
      <Field label="Publicada (fecha; vacía = borrador)" name="published_at" value={s?.published_at?.slice(0, 10)} type="date" />
      <div className="flex items-end">
        <button className={btn}>{s ? "Guardar" : "Agregar historia"}</button>
      </div>
    </form>
  );
}

export default async function AdminStories({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const [{ startups }, stories] = await Promise.all([getCatalog("internal"), sqlSafe<Story>("select id, startup_id, first_name, role, category, background, quote, video_url, published_at::text from stories order by created_at desc")]);
  const opts = startups.slice().sort((a, b) => a.title.localeCompare(b.title)).map((s) => ({ value: s.id, label: s.title }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-ink">Historias</h1>
      <p className="text-sm text-muted">Solo historias reales, con permiso escrito de la persona. Las que no tienen fecha de publicación no se muestran.</p>
      <Saved show={saved === "1"} />
      <section className="rounded-xl border border-line bg-paper p-4">
        <h2 className="mb-3 font-semibold text-ink">Nueva historia</h2>
        <StoryForm startups={opts} />
      </section>
      {stories.map((s) => (
        <details key={s.id} className="rounded-xl border border-line bg-paper p-4">
          <summary className="cursor-pointer text-sm text-ink">
            <strong>{s.first_name}</strong>, {s.role} en {startups.find((x) => x.id === s.startup_id)?.title ?? s.startup_id} {s.published_at ? `· publicada ${s.published_at.slice(0, 10)}` : "· borrador"}
          </summary>
          <div className="mt-4 space-y-3">
            <StoryForm s={s} startups={opts} />
            <form action={deleteStory}>
              <input type="hidden" name="id" value={s.id} />
              <button className={btnGhost}>Eliminar</button>
            </form>
          </div>
        </details>
      ))}
    </div>
  );
}
