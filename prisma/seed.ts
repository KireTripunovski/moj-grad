import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const cities = [
    { slug: "skopje", name: "Skopje", latitude: 41.9981, longitude: 21.4254 },
    { slug: "ohrid", name: "Ohrid", latitude: 41.1231, longitude: 20.8016 },
    { slug: "bitola", name: "Bitola", latitude: 41.0297, longitude: 21.3292 },
  ];

  for (const c of cities) {
    await prisma.city.upsert({
      where: { slug: c.slug },
      update: {},
      create: { ...c, country: "North Macedonia" },
    });
  }

  const skopje = await prisma.city.findUniqueOrThrow({
    where: { slug: "skopje" },
  });

  // Placeholder data only, replaced with real data in roadmap step 4
  const locations = [
    {
      slug: "sample-club",
      name: "Sample Club",
      type: "CLUB" as const,
      genres: ["techno"],
      description: "Placeholder club for testing the map and cards.",
      latitude: 41.9961,
      longitude: 21.4316,
    },
    {
      slug: "sample-gallery",
      name: "Sample Gallery",
      type: "ART" as const,
      genres: ["gallery"],
      description: "Placeholder gallery near the Old Bazaar.",
      latitude: 41.9966,
      longitude: 21.4361,
    },
    {
      slug: "sample-restaurant",
      name: "Sample Restaurant",
      type: "FOOD" as const,
      genres: ["traditional"],
      description: "Placeholder restaurant in the city center.",
      latitude: 41.993,
      longitude: 21.42,
    },
  ];

  for (const loc of locations) {
    await prisma.location.upsert({
      where: { cityId_slug: { cityId: skopje.id, slug: loc.slug } },
      update: {},
      create: { ...loc, cityId: skopje.id },
    });
  }

  await prisma.alert.deleteMany({ where: { cityId: skopje.id } });
  await prisma.alert.createMany({
    data: [
      {
        title: "Sample weather warning",
        description: "Placeholder alert for testing the dashboard.",
        severity: "WARNING",
        category: "WEATHER",
        cityId: skopje.id,
      },
      {
        title: "Sample road works",
        description: "Placeholder traffic notice in the city center.",
        severity: "INFO",
        category: "TRAFFIC",
        cityId: skopje.id,
      },
    ],
  });

  const services = [
    {
      slug: "emergency",
      name: "Emergency (unified)",
      category: "EMERGENCY" as const,
      phone: "112",
    },
    {
      slug: "police",
      name: "Police",
      category: "EMERGENCY" as const,
      phone: "192",
    },
    {
      slug: "fire",
      name: "Fire department",
      category: "EMERGENCY" as const,
      phone: "193",
    },
    {
      slug: "ambulance",
      name: "Ambulance",
      category: "HEALTH" as const,
      phone: "194",
    },
  ];

  for (const s of services) {
    await prisma.service.upsert({
      where: { cityId_slug: { cityId: skopje.id, slug: s.slug } },
      update: {},
      create: { ...s, cityId: skopje.id },
    });
  }

  console.log(
    "Seeded",
    cities.length,
    "cities,",
    locations.length,
    "locations,",
    services.length,
    "services and 2 alerts",
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
