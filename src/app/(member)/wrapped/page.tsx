import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { getWrapped, getWrappedSeason, markWrappedSeen } from "@/lib/wrapped";
import { WrappedStory } from "./WrappedStory";

export default async function WrappedPage({
  searchParams,
}: {
  searchParams: Promise<{ member?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const isAdmin = user.app_metadata?.role === "ADMIN";
  const admin = createAdminClient();
  const season = await getWrappedSeason(admin);

  // Hidden until the reveal -- except to admins, who need to see it before everyone else does.
  if (!season || (!season.wrapped_enabled && !isAdmin)) notFound();

  // Admins can open anyone's story to check it; members only ever see their own.
  const { member } = await searchParams;
  const memberId = isAdmin && member ? member : user.id;

  const data = await getWrapped(admin, memberId, season);
  if (!data) notFound();

  // Once a member has opened their own story after the reveal, it stops opening itself.
  // Admin previews before the reveal, or of someone else's story, don't count.
  if (season.wrapped_enabled && memberId === user.id) {
    await markWrappedSeen(admin, user.id, season.id);
  }

  const cardUrl = memberId === user.id ? "/wrapped/card" : `/wrapped/card?member=${memberId}`;

  return <WrappedStory data={data} cardUrl={cardUrl} preview={!season.wrapped_enabled} />;
}
