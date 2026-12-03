"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { formatRecord, LOCK_SHORT } from "@/lib/wagers";
import { formatMargin, type NotableBet, type Rival, type TeamTally, type WrappedData } from "@/lib/wrapped";

const SLIDE_MS = 6500;

type Slide = { key: string; bg: string; body: React.ReactNode };

// ---------------------------------------------------------------- pieces

/** A number that counts up from zero when its slide appears. */
function CountUp({ to, decimals = 0, prefix = "" }: { to: number; decimals?: number; prefix?: string }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / 1200, 1);
      setValue(to * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to]);

  return (
    <span className="tabular-nums">
      {prefix}
      {value.toFixed(decimals)}
    </span>
  );
}

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="wrapped-rise text-sm font-bold uppercase tracking-[0.25em] text-white/70">{children}</p>
  );
}

function Headline({ children, delay = 1 }: { children: React.ReactNode; delay?: number }) {
  return (
    <h2
      className="wrapped-rise mt-3 text-4xl sm:text-5xl font-black leading-[1.05] text-white text-balance"
      style={{ animationDelay: `${delay * 150}ms` }}
    >
      {children}
    </h2>
  );
}

function TeamList({
  teams,
  stat,
  start = 1,
  max = Math.max(...teams.map((t) => stat(t)[0]), 1),
}: {
  teams: TeamTally[];
  stat: (t: TeamTally) => [number, string];
  /** Rank of the first row -- 2 when the #1 team already has the slide's headline. */
  start?: number;
  /** What a full bar means; pass the #1 team's number when it isn't in the list. */
  max?: number;
}) {
  return (
    <ol className="mt-6 space-y-2 sm:mt-8 sm:space-y-3">
      {teams.map((t, i) => {
        const [n, label] = stat(t);
        return (
          <li
            key={`${t.sport}:${t.team}`}
            className="wrapped-rise flex items-center gap-3"
            style={{ animationDelay: `${400 + i * 160}ms` }}
          >
            <span className="w-6 text-2xl font-black text-white/50 tabular-nums">{start + i}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-lg font-bold text-white">{t.team}</span>
                <span className="shrink-0 text-sm font-semibold text-white/80 tabular-nums">
                  {n} {label}
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-black/25">
                <div
                  className="wrapped-grow h-full rounded-full bg-white/90"
                  style={{ width: `${(n / max) * 100}%`, animationDelay: `${600 + i * 160}ms` }}
                />
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                {t.sport} · {t.wins}–{t.losses}
                {t.pushes > 0 ? `–${t.pushes}` : ""}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function BetCard({ bet, rank, delay }: { bet: NotableBet; rank?: number; delay: number }) {
  return (
    <div
      className="wrapped-rise rounded-2xl bg-black/25 p-4 backdrop-blur-sm"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">
            {rank ? `#${rank} · ` : ""}Week {bet.week_number} · {bet.sport}
            {bet.lock !== "NONE" ? ` · ${LOCK_SHORT[bet.lock]}` : ""}
          </p>
          <p className="mt-1 text-xl font-black text-white">{bet.wager}</p>
          <p className="mt-0.5 text-sm text-white/75">{bet.score}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-3xl font-black text-white tabular-nums">{formatMargin(bet.margin)}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">
            {bet.margin >= 0 ? "covered by" : "missed by"}
          </p>
        </div>
      </div>
    </div>
  );
}

function RivalBody({ rival, kind }: { rival: Rival; kind: "twin" | "nemesis" }) {
  const pct = rival.shared_games > 0 ? Math.round((rival.count / rival.shared_games) * 100) : 0;
  return (
    <>
      <Kicker>{kind === "twin" ? "Great minds…" : "Every hero needs one"}</Kicker>
      <Headline>
        {kind === "twin" ? "Your betting twin is" : "Your nemesis is"}
      </Headline>
      <p
        className="wrapped-pop mt-6 text-6xl sm:text-7xl font-black text-white break-words"
        style={{ animationDelay: "500ms" }}
      >
        {rival.display_name}
      </p>
      <p className="wrapped-rise mt-6 text-xl font-semibold text-white/90" style={{ animationDelay: "900ms" }}>
        {kind === "twin" ? (
          <>
            You backed the same side <span className="font-black">{rival.count}</span> times.
          </>
        ) : (
          <>
            They took the other side of your pick <span className="font-black">{rival.count}</span> times.
          </>
        )}
      </p>
      <p className="wrapped-rise mt-2 text-sm text-white/70" style={{ animationDelay: "1050ms" }}>
        That&apos;s {pct}% of the {rival.shared_games} games you both played.
      </p>
      {kind === "nemesis" && (
        <div
          className="wrapped-rise mt-8 grid grid-cols-2 gap-3 text-center"
          style={{ animationDelay: "1300ms" }}
        >
          <div className="rounded-2xl bg-black/25 p-4">
            <p className="text-4xl font-black text-white tabular-nums">{rival.my_wins}</p>
            <p className="text-xs font-bold uppercase tracking-wider text-white/60">You won</p>
          </div>
          <div className="rounded-2xl bg-black/25 p-4">
            <p className="text-4xl font-black text-white tabular-nums">{rival.their_wins}</p>
            <p className="text-xs font-bold uppercase tracking-wider text-white/60">They won</p>
          </div>
          <p className="col-span-2 text-sm font-semibold text-white/80">
            {rival.my_wins > rival.their_wins
              ? "You've got their number."
              : rival.my_wins < rival.their_wins
                ? "They've got your number."
                : "Dead even. Settle it next year."}
          </p>
        </div>
      )}
    </>
  );
}

// ---------------------------------------------------------------- slides

function buildSlides(data: WrappedData, share: React.ReactNode): Slide[] {
  const name = data.member.display_name;
  const slides: Slide[] = [];

  slides.push({
    key: "intro",
    bg: "from-violet-700 via-fuchsia-600 to-orange-500",
    body: (
      <>
        <Kicker>{data.season.name}</Kicker>
        <p className="wrapped-pop mt-6 text-7xl sm:text-8xl font-black leading-none text-white">
          {name},
        </p>
        <Headline delay={3}>your season, wrapped.</Headline>
        <p className="wrapped-rise mt-8 text-lg text-white/80" style={{ animationDelay: "800ms" }}>
          {`${data.graded_picks} picks. Let's talk about them.`}
        </p>
      </>
    ),
  });

  if (data.graded_picks === 0) {
    slides[0].body = (
      <>
        <Kicker>{data.season.name}</Kicker>
        <Headline>Not enough picks yet, {name}.</Headline>
        <p className="wrapped-rise mt-6 text-lg text-white/80" style={{ animationDelay: "400ms" }}>
          Get some bets graded and come back.
        </p>
      </>
    );
    return slides;
  }

  slides.push({
    key: "record",
    bg: "from-emerald-600 via-teal-600 to-sky-700",
    body: (
      <>
        <Kicker>The bottom line</Kicker>
        <Headline>You went</Headline>
        <p className="wrapped-pop mt-4 text-7xl sm:text-8xl font-black text-white tabular-nums" style={{ animationDelay: "400ms" }}>
          {formatRecord(data.record)}
        </p>
        <div className="wrapped-rise mt-10 rounded-2xl bg-black/25 p-4" style={{ animationDelay: "800ms" }}>
          <p className="text-4xl font-black text-white">
            <CountUp to={data.win_pct} decimals={1} />%
          </p>
          <p className="text-xs font-bold uppercase tracking-wider text-white/60">Win rate</p>
        </div>
      </>
    ),
  });

  const top = data.most_bet[0];
  if (top) {
    slides.push({
      key: "most-bet",
      bg: "from-sky-600 via-indigo-600 to-violet-700",
      body: (
        <>
          <Kicker>Your top team</Kicker>
          <Headline>You couldn&apos;t stop betting on</Headline>
          <p className="wrapped-pop mt-4 text-5xl sm:text-6xl font-black text-white" style={{ animationDelay: "350ms" }}>
            {top.team}
          </p>
          <p className="wrapped-rise mt-2 text-lg text-white/80" style={{ animationDelay: "500ms" }}>
            {top.picks} picks · {top.wins}–{top.losses}
            {top.pushes > 0 ? `–${top.pushes}` : ""}
          </p>
          {data.most_bet.length > 1 && (
            <TeamList
              teams={data.most_bet.slice(1)}
              start={2}
              max={top.picks}
              stat={(t) => [t.picks, t.picks === 1 ? "pick" : "picks"]}
            />
          )}
        </>
      ),
    });
  }

  if (data.winningest.length > 0) {
    slides.push({
      key: "winningest",
      bg: "from-lime-500 via-emerald-600 to-teal-700",
      body: (
        <>
          <Kicker>Your ride-or-dies</Kicker>
          <Headline>The teams that paid you</Headline>
          <TeamList teams={data.winningest} stat={(t) => [t.wins, t.wins === 1 ? "win" : "wins"]} />
        </>
      ),
    });
  }

  if (data.losingest.length > 0) {
    slides.push({
      key: "losingest",
      bg: "from-rose-600 via-red-700 to-zinc-900",
      body: (
        <>
          <Kicker>Teams that owe you money</Kicker>
          <Headline>The ones that burned you</Headline>
          <TeamList teams={data.losingest} stat={(t) => [t.losses, t.losses === 1 ? "loss" : "losses"]} />
        </>
      ),
    });
  }

  if (data.best_bets.length > 0) {
    slides.push({
      key: "best",
      bg: "from-amber-400 via-orange-500 to-pink-600",
      body: (
        <>
          <Kicker>Your best bets</Kicker>
          <Headline>Never in doubt</Headline>
          <div className="mt-8 space-y-3">
            {data.best_bets.map((bet, i) => (
              <BetCard key={bet.pick_id} bet={bet} rank={i + 1} delay={450 + i * 200} />
            ))}
          </div>
        </>
      ),
    });
  }

  if (data.worst_bets.length > 0) {
    const missed = data.worst_bets.reduce((sum, bet) => sum + Math.abs(bet.margin), 0);
    slides.push({
      key: "worst",
      bg: "from-slate-700 via-slate-800 to-zinc-950",
      body: (
        <>
          <Kicker>{data.worst_bets.length > 1 ? "Your worst bets" : "Your worst bet"}</Kicker>
          <Headline>We need to talk about…</Headline>
          <div className="mt-8 space-y-3">
            {data.worst_bets.map((bet, i) => (
              <BetCard
                key={bet.pick_id}
                bet={bet}
                rank={data.worst_bets.length > 1 ? i + 1 : undefined}
                delay={600 + i * 250}
              />
            ))}
          </div>
          <p className="wrapped-rise mt-6 text-lg text-white/80" style={{ animationDelay: "1200ms" }}>
            {`Missed by ${missed} points combined. We won't bring them up again.`}
          </p>
        </>
      ),
    });
  }

  if (data.locks.length > 0) {
    slides.push({
      key: "locks",
      bg: "from-yellow-400 via-amber-500 to-amber-700",
      body: (
        <>
          <Kicker>Locked in</Kicker>
          <Headline>Your locks went {formatRecord(data.lock_record)}</Headline>
          <ul className="mt-6 space-y-1.5">
            {data.locks.map((bet, i) => (
              <li
                key={bet.pick_id}
                className="wrapped-rise flex items-center justify-between gap-3 rounded-lg bg-black/25 px-3 py-1.5 text-sm"
                style={{ animationDelay: `${400 + i * 70}ms` }}
              >
                <span className="min-w-0 truncate font-bold text-white">
                  <span className="text-white/60 font-semibold">Wk {bet.week_number} · </span>
                  {bet.wager}
                  {bet.lock === "LOTY" && <span className="ml-2 text-xs font-black text-white">★ LOTY</span>}
                </span>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-black ${
                    bet.result === "WIN"
                      ? "bg-emerald-300 text-emerald-950"
                      : bet.result === "LOSS"
                        ? "bg-red-300 text-red-950"
                        : "bg-white/70 text-slate-900"
                  }`}
                >
                  {bet.result === "WIN" ? "W" : bet.result === "LOSS" ? "L" : "P"}
                </span>
              </li>
            ))}
          </ul>
        </>
      ),
    });
  }

  if (data.twin) {
    slides.push({
      key: "twin",
      bg: "from-cyan-500 via-sky-600 to-blue-800",
      body: <RivalBody rival={data.twin} kind="twin" />,
    });
  }

  if (data.nemesis) {
    slides.push({
      key: "nemesis",
      bg: "from-red-600 via-fuchsia-800 to-black",
      body: <RivalBody rival={data.nemesis} kind="nemesis" />,
    });
  }

  slides.push({
    key: "summary",
    bg: "from-fuchsia-600 via-violet-700 to-indigo-900",
    body: (
      <>
        <Kicker>{data.season.name} · Wrapped</Kicker>
        <Headline>{name}</Headline>
        <div className="wrapped-rise mt-6 grid grid-cols-2 gap-3 text-left" style={{ animationDelay: "300ms" }}>
          <SummaryStat label="Record" value={formatRecord(data.record)} />
          <SummaryStat label="Win rate" value={`${data.win_pct}%`} />
          <SummaryStat label="Top team" value={data.most_bet[0]?.team ?? "—"} />
          <SummaryStat label="Best bet" value={data.best_bets[0]?.wager ?? "—"} />
          <SummaryStat label="Twin" value={data.twin?.display_name ?? "—"} />
          <SummaryStat label="Nemesis" value={data.nemesis?.display_name ?? "—"} />
        </div>
        <div className="wrapped-rise mt-8" style={{ animationDelay: "600ms" }}>
          {share}
        </div>
      </>
    ),
  });

  return slides;
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-black/25 p-3">
      <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">{label}</p>
      <p className="mt-0.5 truncate text-lg font-black text-white">{value}</p>
    </div>
  );
}

// ---------------------------------------------------------------- share

function ShareButton({ cardUrl, name }: { cardUrl: string; name: string }) {
  const [busy, setBusy] = useState(false);

  async function share() {
    setBusy(true);
    try {
      const res = await fetch(cardUrl);
      if (!res.ok) throw new Error(`card ${res.status}`);
      const blob = await res.blob();
      const file = new File([blob], `${name}-wrapped.png`, { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `${name}'s season, wrapped` });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      // A dismissed share sheet rejects with AbortError -- not worth a message.
      if (!(err instanceof DOMException && err.name === "AbortError")) console.error(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={share}
      disabled={busy}
      className="w-full rounded-full bg-white px-6 py-3.5 text-base font-black text-slate-950 shadow-xl shadow-black/30 transition hover:scale-[1.02] disabled:opacity-60"
    >
      {busy ? "Making your card…" : "Share your Wrapped"}
    </button>
  );
}

// ---------------------------------------------------------------- story

export function WrappedStory({
  data,
  cardUrl,
  preview,
}: {
  data: WrappedData;
  cardUrl: string;
  preview: boolean;
}) {
  const router = useRouter();
  const slides = buildSlides(data, <ShareButton cardUrl={cardUrl} name={data.member.display_name} />);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const holdStart = useRef(0);

  const last = slides.length - 1;
  const go = useCallback((delta: number) => setIndex((i) => Math.max(0, Math.min(last, i + delta))), [last]);
  const close = useCallback(() => router.push("/picks"), [router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, close]);

  // Nothing scrolls behind the story.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const slide = slides[index];

  function onPointerDown() {
    holdStart.current = Date.now();
    setPaused(true);
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    setPaused(false);
    // A long press is a pause, not a tap.
    if (Date.now() - holdStart.current > 300) return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    go(e.clientX - left < width / 3 ? -1 : 1);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <div
        className={`relative h-full w-full max-w-md overflow-hidden bg-gradient-to-br ${slide.bg} select-none sm:h-[92vh] sm:rounded-3xl sm:shadow-2xl`}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerLeave={() => setPaused(false)}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 60) {
            e.preventDefault();
            go(dx < 0 ? 1 : -1);
          }
        }}
      >
        <div className="wrapped-blob pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
        <div className="wrapped-blob pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-black/25 blur-3xl [animation-delay:-4s]" />

        <div className="absolute inset-x-0 top-0 z-10 px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <div className="flex gap-1">
            {slides.map((s, i) => (
              <div key={s.key} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                {(i < index || (i === last && index === last)) && <div className="h-full w-full bg-white" />}
                {i === index && index !== last && (
                  <div
                    key={`${s.key}-${index}`}
                    className="wrapped-fill h-full bg-white"
                    style={{
                      animationDuration: `${SLIDE_MS}ms`,
                      animationPlayState: paused ? "paused" : "running",
                    }}
                    onAnimationEnd={() => go(1)}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-white/80">
              Wrapped{preview ? " · preview" : ""}
            </span>
            <button
              onClick={close}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/25 text-xl font-bold text-white hover:bg-black/40"
            >
              ×
            </button>
          </div>
        </div>

        <div key={slide.key} className="relative flex h-full flex-col overflow-y-auto px-7 pb-12 pt-24">
          <div className="my-auto">{slide.body}</div>
        </div>
      </div>
    </div>
  );
}
