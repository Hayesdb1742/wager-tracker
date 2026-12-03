// Season Wrapped: one member's season, boiled down to the handful of numbers worth a slide.
//
// `buildWrapped` is pure -- picks in, story out -- so the numbers can be checked against SQL
// without a page in the way. `getWrapped` is the one place that touches the database.
//
// Counting rules, agreed with the league:
//   - Team tallies count each pick once. A lock is still one opinion on a team; the locks get
//     their own slide instead of being weighted into the team lists.
//   - Totals back no team, so they sit out the team lists but are fair game for best/worst.
//   - Only graded picks on FINAL games count. Pushes and voided games have no story to tell.

import type { createAdminClient } from "@/lib/supabase/admin";
import {
  formatMatchup,
  formatWager,
  lockLevel,
  lockRecord,
  pickRecord,
  selectedTeam,
  wagerResult,
  winPct,
  type LeagueRecord,
  type LockLevel,
  type WagerGrade,
} from "@/lib/wagers";

type AdminClient = ReturnType<typeof createAdminClient>;

// ---------------------------------------------------------------- types

export type WrappedGame = {
  home_team: string;
  away_team: string;
  status: string;
  sport: string;
  home_score: number | null;
  away_score: number | null;
  kickoff_time: string | null;
};

export type WrappedPick = {
  id: string;
  game_id: string;
  bet_type: string;
  selection: string;
  line: number;
  is_lotw: boolean | null;
  is_loty: boolean | null;
  points: number | null;
  week_number: number;
  game: WrappedGame;
};

/** Every member's picks, thinned to what the twin/nemesis comparison needs. */
export type LeaguePick = {
  member_id: string;
  game_id: string;
  selection: string;
  points: number | null;
  game_status: string;
};

export type TeamTally = {
  team: string;
  sport: string;
  picks: number;
  wins: number;
  losses: number;
  pushes: number;
  win_pct: number;
};

export type NotableBet = {
  pick_id: string;
  wager: string;
  matchup: string;
  score: string;
  week_number: number;
  sport: string;
  margin: number;
  result: WagerGrade;
  lock: LockLevel;
};

export type Rival = {
  member_id: string;
  display_name: string;
  /** Picks that agreed (twin) or clashed (nemesis) with yours. */
  count: number;
  /** Games you both put a pick on. */
  shared_games: number;
  /** On the clashes only: how often each side came out ahead. */
  my_wins: number;
  their_wins: number;
};

export type WrappedData = {
  member: { id: string; display_name: string };
  season: { id: number; name: string; year: number };
  record: LeagueRecord;
  win_pct: number;
  units: number;
  graded_picks: number;
  lock_record: LeagueRecord;
  locks: NotableBet[];
  most_bet: TeamTally[];
  winningest: TeamTally[];
  losingest: TeamTally[];
  best_bets: NotableBet[];
  worst_bets: NotableBet[];
  twin: Rival | null;
  nemesis: Rival | null;
};

// ---------------------------------------------------------------- cover margin

/**
 * How far a pick cleared (or missed) its number, in points. Positive covered, negative
 * didn't, zero pushed. Mirrors grade_pick in 20260908195803_wager_types.sql:
 *
 *   ML / SPREAD   (picked side's score + line) - other side's score   (ML's line is 0)
 *   OVER          (home + away) - line
 *   UNDER         line - (home + away)
 *
 * Null when the game has no final score.
 */
export function coverMargin(
  pick: { bet_type: string; selection: string; line: number },
  game: { home_score: number | null; away_score: number | null }
): number | null {
  const { home_score: home, away_score: away } = game;
  if (home === null || away === null) return null;

  const line = Number(pick.line);
  switch (pick.selection) {
    case "HOME":
      return home + line - away;
    case "AWAY":
      return away + line - home;
    case "OVER":
      return home + away - line;
    case "UNDER":
      return line - (home + away);
    default:
      return null;
  }
}

/** "+10.5", "-3" -- a margin as a signed number. */
export function formatMargin(margin: number): string {
  return margin > 0 ? `+${margin}` : String(margin);
}

// ---------------------------------------------------------------- build

const TOP_TEAMS = 5;
const TOP_BETS = 3;
const WORST_BETS = 2;

function sideOf(selection: string): "SIDE" | "TOTAL" {
  return selection === "OVER" || selection === "UNDER" ? "TOTAL" : "SIDE";
}

function isCounted(points: number | null, status: string): boolean {
  return points !== null && status === "FINAL";
}

function notable(pick: WrappedPick, margin: number): NotableBet {
  const { game } = pick;
  return {
    pick_id: pick.id,
    wager: formatWager(pick, game),
    matchup: formatMatchup(game),
    score: `${game.away_team} ${game.away_score} – ${game.home_team} ${game.home_score}`,
    week_number: pick.week_number,
    sport: game.sport,
    margin,
    result: wagerResult(pick.points, game.status),
    lock: lockLevel(pick),
  };
}

function teamTallies(picks: readonly WrappedPick[]): TeamTally[] {
  const tallies = new Map<string, TeamTally>();

  for (const pick of picks) {
    const team = selectedTeam(pick, pick.game);
    if (!team) continue;

    const key = `${pick.game.sport}:${team}`;
    let t = tallies.get(key);
    if (!t) {
      t = { team, sport: pick.game.sport, picks: 0, wins: 0, losses: 0, pushes: 0, win_pct: 0 };
      tallies.set(key, t);
    }

    t.picks += 1;
    const points = pick.points ?? 0;
    if (points > 0) t.wins += 1;
    else if (points < 0) t.losses += 1;
    else t.pushes += 1;
  }

  return Array.from(tallies.values(), (t) => {
    const decided = t.wins + t.losses;
    return { ...t, win_pct: decided > 0 ? Math.round((t.wins / decided) * 100) : 0 };
  });
}

/**
 * Who agreed with you most, and who took the other side most.
 *
 * Two picks on the same game meet when they sit on the same side group: HOME/AWAY picks
 * compare with each other whatever the bet type (your Michigan -3 and their Michigan ML both
 * backed Michigan), OVER/UNDER with each other. A side pick and a total never meet -- they
 * aren't for or against one another.
 */
export function buildRivals(
  memberId: string,
  leaguePicks: readonly LeaguePick[],
  names: ReadonlyMap<string, string>
): { twin: Rival | null; nemesis: Rival | null } {
  const counted = leaguePicks.filter((p) => isCounted(p.points, p.game_status));

  const byGame = new Map<string, LeaguePick[]>();
  for (const p of counted) {
    if (!byGame.has(p.game_id)) byGame.set(p.game_id, []);
    byGame.get(p.game_id)!.push(p);
  }

  type Tally = { with: number; against: number; shared: Set<string>; myWins: number; theirWins: number };
  const tallies = new Map<string, Tally>();
  const tallyFor = (id: string) => {
    let t = tallies.get(id);
    if (!t) {
      t = { with: 0, against: 0, shared: new Set(), myWins: 0, theirWins: 0 };
      tallies.set(id, t);
    }
    return t;
  };

  for (const mine of counted) {
    if (mine.member_id !== memberId) continue;

    for (const theirs of byGame.get(mine.game_id) ?? []) {
      if (theirs.member_id === memberId || !names.has(theirs.member_id)) continue;

      const t = tallyFor(theirs.member_id);
      t.shared.add(mine.game_id);
      if (sideOf(mine.selection) !== sideOf(theirs.selection)) continue;

      if (mine.selection === theirs.selection) {
        t.with += 1;
      } else {
        t.against += 1;
        if ((mine.points ?? 0) > 0) t.myWins += 1;
        if ((theirs.points ?? 0) > 0) t.theirWins += 1;
      }
    }
  }

  const rival = (id: string, t: Tally, count: number): Rival => ({
    member_id: id,
    display_name: names.get(id) ?? "Unknown",
    count,
    shared_games: t.shared.size,
    my_wins: t.myWins,
    their_wins: t.theirWins,
  });

  // Most agreements wins; a tie goes to whoever agreed with you on the larger share of the
  // games you both played, so a member who skipped half the season can still be your twin.
  const pick = (count: (t: Tally) => number): Rival | null => {
    let best: Rival | null = null;
    for (const [id, t] of tallies) {
      const n = count(t);
      if (n === 0) continue;
      const candidate = rival(id, t, n);
      if (
        !best ||
        n > best.count ||
        (n === best.count && n / candidate.shared_games > best.count / best.shared_games)
      ) {
        best = candidate;
      }
    }
    return best;
  };

  return { twin: pick((t) => t.with), nemesis: pick((t) => t.against) };
}

export function buildWrapped(input: {
  member: { id: string; display_name: string };
  season: { id: number; name: string; year: number };
  picks: readonly WrappedPick[];
  leaguePicks: readonly LeaguePick[];
  names: ReadonlyMap<string, string>;
}): WrappedData {
  const graded = input.picks.filter((p) => isCounted(p.points, p.game.status));
  const record = pickRecord(graded);

  const tallies = teamTallies(graded);
  const most_bet = [...tallies]
    .sort((a, b) => b.picks - a.picks || b.wins - a.wins || a.team.localeCompare(b.team))
    .slice(0, TOP_TEAMS);
  const winningest = tallies
    .filter((t) => t.wins > 0)
    .sort((a, b) => b.wins - a.wins || b.win_pct - a.win_pct || a.team.localeCompare(b.team))
    .slice(0, TOP_TEAMS);
  const losingest = tallies
    .filter((t) => t.losses > 0)
    .sort((a, b) => b.losses - a.losses || a.win_pct - b.win_pct || a.team.localeCompare(b.team))
    .slice(0, TOP_TEAMS);

  // Pushes cleared the number by exactly zero -- neither best nor worst.
  const margins = graded
    .filter((p) => (p.points ?? 0) !== 0)
    .map((p) => ({ pick: p, margin: coverMargin(p, p.game) }))
    .filter((m): m is { pick: WrappedPick; margin: number } => m.margin !== null);

  const best_bets = [...margins]
    .filter((m) => m.margin > 0)
    .sort((a, b) => b.margin - a.margin)
    .slice(0, TOP_BETS)
    .map((m) => notable(m.pick, m.margin));
  const worst_bets = margins
    .filter((m) => m.margin < 0)
    .sort((a, b) => a.margin - b.margin)
    .slice(0, WORST_BETS)
    .map((m) => notable(m.pick, m.margin));

  const locks = graded
    .filter((p) => lockLevel(p) !== "NONE")
    .sort((a, b) => a.week_number - b.week_number)
    .map((p) => notable(p, coverMargin(p, p.game) ?? 0));

  const { twin, nemesis } = buildRivals(input.member.id, input.leaguePicks, input.names);

  return {
    member: input.member,
    season: input.season,
    record,
    win_pct: winPct(record, 1),
    units: graded.reduce((sum, p) => sum + (p.points ?? 0), 0),
    graded_picks: graded.length,
    lock_record: lockRecord(graded),
    locks,
    most_bet,
    winningest,
    losingest,
    best_bets,
    worst_bets,
    twin,
    nemesis,
  };
}

// ---------------------------------------------------------------- fetch

// PostgREST caps a response at 1,000 rows, and one season of league picks is past that.
const PAGE = 1000;

async function fetchAll<T>(
  query: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await query(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) return rows;
  }
}

/** The season whose Wrapped the nav and page show: the active one. */
export async function getWrappedSeason(admin: AdminClient) {
  const { data } = await admin
    .from("seasons")
    .select("id, name, year, wrapped_enabled")
    .eq("is_active", true)
    .maybeSingle();
  return data;
}

/** Whether the member has already opened this season's Wrapped (so it stops opening itself). */
export async function hasSeenWrapped(admin: AdminClient, memberId: string, seasonId: number) {
  const { data } = await admin
    .from("wrapped_views")
    .select("member_id")
    .eq("member_id", memberId)
    .eq("season_id", seasonId)
    .maybeSingle();
  return data !== null;
}

/** Record the first viewing. Re-opening it later leaves the original time alone. */
export async function markWrappedSeen(admin: AdminClient, memberId: string, seasonId: number) {
  await admin
    .from("wrapped_views")
    .upsert({ member_id: memberId, season_id: seasonId }, { ignoreDuplicates: true });
}

export async function getWrapped(
  admin: AdminClient,
  memberId: string,
  season: { id: number; name: string; year: number }
): Promise<WrappedData | null> {
  const { data: profiles } = await admin.from("profiles").select("id, display_name, is_active");
  const member = profiles?.find((p) => p.id === memberId);
  if (!member) return null;

  // Twins and nemeses come from the members still in the league.
  const names = new Map(
    (profiles ?? []).filter((p) => p.is_active).map((p) => [p.id, p.display_name] as const)
  );

  const [mine, league] = await Promise.all([
    fetchAll((from, to) =>
      admin
        .from("picks")
        .select(
          "id, game_id, bet_type, selection, line, is_lotw, is_loty, points, weeks!inner(season_id, week_number), games!inner(home_team, away_team, status, sport, home_score, away_score, kickoff_time)"
        )
        .eq("member_id", memberId)
        .eq("weeks.season_id", season.id)
        .not("points", "is", null)
        .order("id")
        .range(from, to)
    ),
    fetchAll((from, to) =>
      admin
        .from("picks")
        .select("member_id, game_id, selection, points, weeks!inner(season_id), games!inner(status)")
        .eq("weeks.season_id", season.id)
        .not("points", "is", null)
        .order("id")
        .range(from, to)
    ),
  ]);

  const picks: WrappedPick[] = mine.map((p) => ({
    id: p.id,
    game_id: p.game_id,
    bet_type: p.bet_type,
    selection: p.selection,
    line: Number(p.line),
    is_lotw: p.is_lotw,
    is_loty: p.is_loty,
    points: p.points,
    week_number: p.weeks.week_number,
    game: p.games,
  }));

  const leaguePicks: LeaguePick[] = league.map((p) => ({
    member_id: p.member_id,
    game_id: p.game_id,
    selection: p.selection,
    points: p.points,
    game_status: p.games.status,
  }));

  return buildWrapped({
    member: { id: member.id, display_name: member.display_name },
    season,
    picks,
    leaguePicks,
    names,
  });
}
