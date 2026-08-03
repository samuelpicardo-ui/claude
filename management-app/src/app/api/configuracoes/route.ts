import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { empresaConfigSchema } from "@/lib/schemas/empresa-config";

export async function GET() {
  const config = await prisma.empresaConfig.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });
  return NextResponse.json(config);
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const parsed = empresaConfigSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const config = await prisma.empresaConfig.upsert({
    where: { id: "default" },
    update: parsed.data,
    create: { id: "default", ...parsed.data },
  });

  return NextResponse.json(config);
}
