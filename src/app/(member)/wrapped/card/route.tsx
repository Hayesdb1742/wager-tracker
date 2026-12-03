import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getWrapped, getWrappedSeason } from "@/lib/wrapped";
import { renderWrappedCard } from "@/lib/wrapped-card";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isAdmin = user.app_metadata?.role === "ADMIN";
  const admin = createAdminClient();
  const season = await getWrappedSeason(admin);
  if (!season || (!season.wrapped_enabled && !isAdmin)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const requested = request.nextUrl.searchParams.get("member");
  const memberId = isAdmin && requested ? requested : user.id;
  const data = await getWrapped(admin, memberId, season);
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return renderWrappedCard(data);
}
