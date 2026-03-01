import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { displayName, bio, location, theme, accentColor, tags } = body;

    const profile = await prisma.profile.update({
      where: { userId: session.user.id },
      data: {
        displayName,
        bio,
        location,
        theme,
        accentColor,
        tags: {
          deleteMany: {},
          create: (tags ?? []).map((t: { label: string; emoji?: string }) => ({
            label: t.label,
            emoji: t.emoji,
          })),
        },
      },
      include: { tags: true },
    });

    return NextResponse.json(profile);
  } catch (e) {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: { links: { orderBy: { order: "asc" } }, tags: true },
  });

  return NextResponse.json(profile);
}
