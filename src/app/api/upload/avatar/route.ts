import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { uploadAvatar } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Max 5MB" }, { status: 400 });

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      select: { username: true },
    });

    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const url = await uploadAvatar(buffer, profile.username);

    await prisma.profile.update({
      where: { userId: session.user.id },
      data: { avatar: url },
    });

    return NextResponse.json({ url });
  } catch (e) {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
