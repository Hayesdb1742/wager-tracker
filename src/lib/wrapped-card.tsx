import { ImageResponse } from "next/og";
import { formatRecord } from "@/lib/wagers";
import { formatMargin, type WrappedData } from "@/lib/wrapped";

// The share card: the story's last slide as a 9:16 PNG, sized for a phone's share sheet.
export function renderWrappedCard(data: WrappedData): ImageResponse {
  const rows: [string, string][] = [
    ["Record", formatRecord(data.record)],
    ["Win rate", `${data.win_pct}%`],
    ["Top team", data.most_bet[0]?.team ?? "—"],
    [
      "Best bet",
      data.best_bets[0] ? `${data.best_bets[0].wager} (${formatMargin(data.best_bets[0].margin)})` : "—",
    ],
    [
      "Worst bet",
      data.worst_bets[0] ? `${data.worst_bets[0].wager} (${formatMargin(data.worst_bets[0].margin)})` : "—",
    ],
    ["Betting twin", data.twin?.display_name ?? "—"],
    ["Nemesis", data.nemesis?.display_name ?? "—"],
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "120px 90px",
          color: "white",
          backgroundImage: "linear-gradient(160deg, #c026d3 0%, #6d28d9 45%, #312e81 100%)",
        }}
      >
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700, letterSpacing: 8, opacity: 0.75 }}>
          {`${data.season.name.toUpperCase()} · WRAPPED`}
        </div>
        <div style={{ display: "flex", marginTop: 40, fontSize: 120, fontWeight: 900, lineHeight: 1 }}>
          {data.member.display_name}
        </div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 44, opacity: 0.85 }}>
          {`${data.graded_picks} picks · ${data.units > 0 ? "+" : ""}${data.units} points`}
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 90, gap: 28 }}>
          {rows.map(([label, value]) => (
            <div
              key={label}
              style={{
                display: "flex",
                flexDirection: "column",
                padding: "28px 40px",
                borderRadius: 36,
                backgroundColor: "rgba(0,0,0,0.25)",
              }}
            >
              <div style={{ display: "flex", fontSize: 28, fontWeight: 700, letterSpacing: 4, opacity: 0.65 }}>
                {label.toUpperCase()}
              </div>
              <div style={{ display: "flex", marginTop: 6, fontSize: 56, fontWeight: 900 }}>{value}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
      headers: { "Cache-Control": "private, no-store" },
    }
  );
}
