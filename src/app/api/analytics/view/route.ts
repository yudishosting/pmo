import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { username } = await req.json();

    const profile = await prisma.profile.findUnique({
      where: { username },
      select: { id: true },
    });

    if (!profile) return NextResponse.json({ ok: false });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const country = req.headers.get("x-vercel-ip-country") ?? "Unknown";
    const ua = req.headers.get("user-agent") ?? "";
    const device = /Mobile|Android|iPhone/i.test(ua) ? "mobile" : "desktop";

    await prisma.pageView.upsert({
      where: { profileId_date: { profileId: profile.id, date: today } },
      update: { count: { increment: 1 } },
      create: { profileId: profile.id, date: today, count: 1, country, device },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
