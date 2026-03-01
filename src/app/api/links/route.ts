import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Create link
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { title, url, icon } = await req.json();

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    select: { id: true, _count: { select: { links: true } } },
  });

  if (!profile) return NextResponse.json({ error: "No profile" }, { status: 404 });

  const link = await prisma.link.create({
    data: {
      profileId: profile.id,
      title,
      url,
      icon,
      order: profile._count.links,
    },
  });

  return NextResponse.json(link);
}

// Reorder / batch update
export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { links } = await req.json() as { links: { id: string; order: number; active: boolean }[] };

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!profile) return NextResponse.json({ error: "No profile" }, { status: 404 });

  await Promise.all(
    links.map((l) =>
      prisma.link.updateMany({
        where: { id: l.id, profileId: profile.id },
        data: { order: l.order, active: l.active },
      })
    )
  );

  return NextResponse.json({ ok: true });
}
