import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getWrappedSeason, hasSeenWrapped } from "@/lib/wrapped";
import { WrappedAutoOpen } from "./wrapped/WrappedAutoOpen";

export default async function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const admin = createAdminClient();
  const [{ data: profile }, wrappedSeason] = await Promise.all([
    admin.from("profiles").select("is_active, display_name, role").eq("id", user.id).single(),
    getWrappedSeason(admin),
  ]);

  if (profile && !profile.is_active) {
    redirect("/deactivated");
  }

  const isAdmin = profile?.role === "ADMIN";

  // After the reveal, each member's first visit drops them straight into their Wrapped.
  const autoOpenWrapped =
    !!wrappedSeason?.wrapped_enabled && !(await hasSeenWrapped(admin, user.id, wrappedSeason.id));

  return (
    <div className="min-h-screen bg-slate-950">
      <nav className="bg-slate-900 border-b border-slate-700 shadow-lg shadow-black/40">
        <div className="max-w-4xl mx-auto px-4 flex items-center justify-between">
          <div className="flex gap-1">
            <Link href="/picks" className="px-3 py-3 text-sm font-medium text-slate-200 hover:text-white hover:bg-slate-800">
              Picks
            </Link>
            <Link href="/leaderboard" className="px-3 py-3 text-sm font-medium text-slate-200 hover:text-white hover:bg-slate-800">
              Leaderboard
            </Link>
            <Link href="/analytics" className="px-3 py-3 text-sm font-medium text-slate-200 hover:text-white hover:bg-slate-800">
              Analytics
            </Link>
            <Link href={`/stats/${user.id}`} className="px-3 py-3 text-sm font-medium text-slate-200 hover:text-white hover:bg-slate-800">
              My Stats
            </Link>
            {wrappedSeason?.wrapped_enabled && (
              <Link
                href="/wrapped"
                className="my-1.5 ml-1 px-3 py-1.5 self-center rounded-full text-sm font-bold text-white bg-gradient-to-r from-fuchsia-500 via-violet-500 to-emerald-400 shadow-lg shadow-fuchsia-500/30 hover:brightness-110"
              >
                Wrapped ✨
              </Link>
            )}
            {isAdmin && (
              <Link href="/weeks" className="px-3 py-3 text-sm font-medium text-sky-300 hover:text-sky-200 hover:bg-sky-500/20">
                Admin
              </Link>
            )}
          </div>
          <Link href="/account" className="px-3 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800">
            {profile?.display_name}
          </Link>
        </div>
      </nav>
      {autoOpenWrapped && <WrappedAutoOpen />}
      <main className="max-w-4xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
