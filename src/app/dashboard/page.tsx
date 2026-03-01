import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  let profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: { links: { orderBy: { order: "asc" } }, tags: true },
  });

  // Analytics - last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const analytics = profile ? await prisma.pageView.findMany({
    where: { profileId: profile.id, date: { gte: sevenDaysAgo } },
    orderBy: { date: "asc" },
  }) : [];

  const totalViews = analytics.reduce((sum, v) => sum + v.count, 0);

  return (
    <DashboardClient
      session={session}
      profile={profile}
      links={profile?.links ?? []}
      tags={profile?.tags ?? []}
      analytics={analytics}
      totalViews={totalViews}
    />
  );
}
