import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city");
  const type = searchParams.get("type");

  const locations = await prisma.location.findMany({
    where: {
      ...(city && { city: { slug: city } }),
      ...(type && { type: type.toUpperCase() as "CLUB" | "ART" | "FOOD" }),
    },
    include: { city: { select: { name: true, slug: true } } },
    orderBy: { name: "asc" },
  });

  return Response.json(locations);
}
