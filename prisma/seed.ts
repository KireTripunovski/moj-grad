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
    "cities and",
    services.length,
    "services",
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
