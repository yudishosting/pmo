import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { linkId } = await req.json();

    const country = req.headers.get("x-vercel-ip-country") ?? "Unknown";
    const ua = req.headers.get("user-agent") ?? "";
    const device = /Mobile|Android|iPhone/i.test(ua) ? "mobile" : "desktop";

    await prisma.linkClick.create({
      data: { linkId, country, device },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
