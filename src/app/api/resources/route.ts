import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");

  const where: Record<string, unknown> = {};
  if (category) where.category = category;

  const resources = await prisma.resource.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(resources);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();
  const { title, description, fileUrl, fileName, fileSize, fileType, category } = body;

  if (!title || !description || !fileUrl || !category) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const resource = await prisma.resource.create({
    data: {
      title,
      description,
      fileUrl,
      fileName: fileName || "file",
      fileSize: fileSize || 0,
      fileType: fileType || "application/octet-stream",
      category,
    },
  });

  return NextResponse.json(resource, { status: 201 });
}
