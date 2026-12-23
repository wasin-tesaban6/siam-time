import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Chronology } from "@/components/location/Chronology";
import { ViewerStage } from "@/components/location/ViewerStage";
import { LocationViewer } from "@/components/viewer/LocationViewer";
import { getProvince, pickEras, pickSources } from "@/data";
import { getCatalog } from "@/data/catalog";
import { getMessages, localize } from "@/i18n";

export const revalidate = 600;

export async function generateStaticParams() {
  return (await getCatalog()).locations.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/locations/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const location = (await getCatalog()).locations.find((l) => l.slug === slug);
  return location ? { title: localize(location.name), description: localize(location.summary) } : {};
}

export default async function LocationPage({ params }: PageProps<"/locations/[slug]">) {
  const [{ slug }, { eras, sources, locations }] = await Promise.all([params, getCatalog()]);
  const location = locations.find((l) => l.slug === slug);
  if (!location) notFound();
  const t = getMessages().location;
  const hasModels = location.models.length > 0;

  const facts = [
    { label: t.province, value: localize(getProvince(location.provinceCode).name) },
    { label: t.era, value: pickEras(eras, location.eraIds).map((e) => localize(e.name)).join(", ") },
    { label: t.period, value: location.period },
    {
      label: t.coordinates,
      value: `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`,
      note: location.coordinateNote,
    },
  ];

  return (
    <>
      {hasModels ? (
        <LocationViewer name={localize(location.name)} models={location.models} sources={pickSources(sources, location.sourceIds)} />
      ) : (
        <ViewerStage location={location} priority />
      )}

      <div className="shell py-10 md:py-16">
        <Link href="/explore" className="inline-flex min-h-11 items-center text-gold-deep underline underline-offset-8">
          {t.back}
        </Link>
        <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_20rem] lg:gap-20">
          <div>
            <h1 className="text-4xl md:text-5xl">{localize(location.name)}</h1>
            <p className="mt-4 max-w-prose text-xl leading-relaxed text-stone-deep">{localize(location.summary)}</p>

            <h2 className="mt-12 text-2xl">{t.history}</h2>
            {location.history.map((p) => (
              <p key={p.th} className="mt-3 max-w-prose">
                {localize(p)}
              </p>
            ))}

            <h2 className="mt-10 text-2xl">{t.significance}</h2>
            <p className="mt-3 max-w-prose">{localize(location.significance)}</p>

            <h2 className="mt-10 text-2xl">{t.condition}</h2>
            <p className="mt-3 max-w-prose">{localize(location.currentCondition)}</p>
          </div>

          <dl className="h-fit border-b border-stone/50 lg:mt-4">
            {facts.map((f) => (
              <div key={f.label} className="border-t border-stone/50 py-3">
                <dt className="text-sm text-stone-deep">{f.label}</dt>
                <dd>
                  {f.value}
                  {f.note && <span className="block text-sm text-stone-deep">{f.note}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <section className="bg-navy py-16 text-cream md:py-24">
        <div className="shell">
          <h2 className="mb-8 text-3xl">{t.chronology}</h2>
          <Chronology events={location.events} sources={sources} />
        </div>
      </section>

      {hasModels && (
        <section aria-label={t.photo}>
          <ViewerStage location={location} />
        </section>
      )}

      <section className="py-16 md:py-24">
        <div className="shell grid gap-12 md:grid-cols-2 md:gap-20">
          <div>
            <h2 className="text-3xl">{t.viewer}</h2>
            {hasModels ? (
              <p className="mt-4 max-w-prose">{t.viewerReady}</p>
            ) : (
              <>
                <p className="mt-4 font-medium">{t.viewerPending}</p>
                <p className="max-w-prose">{t.viewerPendingBody}</p>
              </>
            )}
            <h3 className="mt-8 text-xl">{t.basis}</h3>
            <p className="mt-2 max-w-prose">{localize(location.reconstructionBasis)}</p>
          </div>
          <div>
            <h2 className="text-3xl">{t.sources}</h2>
            <ol className="mt-4 border-b border-stone/50">
              {pickSources(sources, location.sourceIds).map((s) => (
                <li key={s.id} className="border-t border-stone/50 py-4">
                  <a href={s.url} target="_blank" rel="noreferrer" className="underline decoration-gold underline-offset-4 hover:text-gold-deep">
                    {s.title}
                  </a>
                  <span className="block text-sm text-stone-deep">{s.publisher}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <SiteFooter locations={[location]} />
    </>
  );
}
