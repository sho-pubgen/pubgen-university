import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");

  const where: Record<string, unknown> = { published: true };

  if (category) where.category = category;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { content: { contains: search, mode: "insensitive" } },
    ];
  }

  const tutorials = await prisma.tutorial.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(tutorials);
}

export async function POST(req: NextRequest) {
  const session = await auth();

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();
  const { title, content, category, videoUrl, published } = body;

  if (!title || !content || !category) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const tutorial = await prisma.tutorial.create({
    data: {
      title,
      slug,
      content,
      category,
      videoUrl: videoUrl || null,
      published: published ?? false,
    },
  });

  return NextResponse.json(tutorial, { status: 201 });
}
