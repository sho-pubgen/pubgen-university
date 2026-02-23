import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const all = searchParams.get("all");

  const where: Record<string, unknown> = {};

  if (session.user.role !== "ADMIN" || all !== "true") {
    where.userId = session.user.id;
  }

  if (status) where.status = status;

  const tickets = await prisma.ticket.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true } },
      _count: { select: { messages: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(tickets);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { subject, description, priority } = await req.json();

  if (!subject || !description) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const ticket = await prisma.ticket.create({
    data: {
      subject,
      description,
      priority: priority || "MEDIUM",
      userId: session.user.id,
    },
  });

  return NextResponse.json(ticket, { status: 201 });
}
