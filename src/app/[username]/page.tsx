import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import { BioPageClient } from "@/components/bio/BioPageClient";

interface Props {
  params: { username: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = await prisma.profile.findUnique({
    where: { username: params.username },
    select: { displayName: true, bio: true, avatar: true },
  });

  if (!profile) return { title: "Not Found" };

  return {
    title: profile.displayName,
    description: profile.bio ?? `Kunjungi halaman ${profile.displayName}`,
    openGraph: {
      title: profile.displayName,
      description: profile.bio ?? "",
      images: profile.avatar ? [profile.avatar] : [],
    },
  };
}

export default async function BioPage({ params }: Props) {
  const profile = await prisma.profile.findUnique({
    where: { username: params.username, isPublic: true },
    include: {
      links: { where: { active: true }, orderBy: { order: "asc" } },
      tags: true,
      _count: {
        select: { pageViews: true, links: true },
      },
    },
  });

  if (!profile) notFound();

  // Total views
  const totalViews = await prisma.pageView.aggregate({
    where: { profileId: profile.id },
    _sum: { count: true },
  });

  return (
    <BioPageClient
      profile={profile}
      links={profile.links}
      tags={profile.tags}
      totalViews={totalViews._sum.count ?? 0}
    />
  );
}
