import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error(error);
    return Response.json(
      { status: "error", database: "not connected" },
      { status: 500 },
    );
  }
}
