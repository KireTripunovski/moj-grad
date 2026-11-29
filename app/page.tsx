import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import CityPicker from "@/components/CityPicker";
import MapLoader from "@/components/MapLoader";
type SearchParams = Promise<{ city?: string }>;

export default function Home({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="min-h-screen bg-neutral-950 p-6 text-neutral-100">
      <div className="mx-auto max-w-5xl space-y-8">
        <Suspense fallback={<p className="text-neutral-400">Loading...</p>}>
          <Dashboard searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function Dashboard({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const { city: citySlug } = await searchParams;

  const cities = await prisma.city.findMany({ orderBy: { name: "asc" } });
  const city = cities.find((c) => c.slug === citySlug) ?? cities[0];

  if (!city) {
    return <p>No cities yet.</p>;
  }

  const [alerts, services, locations] = await Promise.all([
    prisma.alert.findMany({
      where: { cityId: city.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.service.findMany({
      where: { cityId: city.id },
      orderBy: { name: "asc" },
    }),
    prisma.location.findMany({
      where: { cityId: city.id },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <>
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">MOJ GRAD</h1>
        <CityPicker
          cities={cities.map((c) => ({ slug: c.slug, name: c.name }))}
          current={city.slug}
        />
      </header>
      <section>
        <MapLoader
          center={[city.latitude, city.longitude]}
          locations={locations.map((l) => ({
            id: l.id,
            name: l.name,
            type: l.type,
            latitude: l.latitude,
            longitude: l.longitude,
          }))}
        />
      </section>
      <section>
        <h2 className="mb-3 text-lg font-semibold">Alerts in {city.name}</h2>
        {alerts.length === 0 ? (
          <p className="text-neutral-400">No active alerts.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {alerts.map((a) => (
              <article
                key={a.id}
                className="rounded-xl border border-neutral-800 bg-neutral-900 p-4"
              >
                <span className="text-xs uppercase text-amber-400">
                  {a.severity} · {a.category}
                </span>
                <h3 className="mt-1 font-semibold">{a.title}</h3>
                <p className="text-sm text-neutral-400">{a.description}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Services</h2>
        <div className="grid gap-3 md:grid-cols-4">
          {services.map((s) => (
            <article
              key={s.id}
              className="rounded-xl border border-neutral-800 bg-neutral-900 p-4"
            >
              <p className="text-xs uppercase text-neutral-500">{s.category}</p>
              <h3 className="font-semibold">{s.name}</h3>
              {s.phone && <p className="text-lg text-emerald-400">{s.phone}</p>}
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Places</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {locations.map((l) => (
            <article
              key={l.id}
              className="rounded-xl border border-neutral-800 bg-neutral-900 p-4"
            >
              <p className="text-xs uppercase text-sky-400">{l.type}</p>
              <h3 className="font-semibold">{l.name}</h3>
              <p className="text-sm text-neutral-400">{l.description}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
