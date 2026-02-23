import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const [tutorials, resources, openTickets, users] = await Promise.all([
    prisma.tutorial.count(),
    prisma.resource.count(),
    prisma.ticket.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.user.count(),
  ]);

  return NextResponse.json({ tutorials, resources, openTickets, users });
}
