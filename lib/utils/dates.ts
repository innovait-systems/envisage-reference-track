import {
  startOfMonth,
  endOfMonth,
  subMonths,
  format,
  eachDayOfInterval,
} from "date-fns";
import type { ReferenceRow, DailyStat, SummaryStats } from "@/lib/types";

export function getDateRange(
  preset: "current_month" | "last_month",
): { from: Date; to: Date } {
  const now = new Date();
  if (preset === "current_month") {
    return { from: startOfMonth(now), to: endOfMonth(now) };
  }
  const last = subMonths(now, 1);
  return { from: startOfMonth(last), to: endOfMonth(last) };
}

export function buildDailyStats(
  rows: ReferenceRow[],
  from: Date,
  to: Date
): DailyStat[] {
  const days = eachDayOfInterval({ start: from, end: to });
  const map = new Map<string, DailyStat>();

  days.forEach((d) => {
    const key = format(d, "yyyy-MM-dd");
    map.set(key, { date: key, total: 0, converted: 0, unconverted: 0 });
  });

  rows.forEach((row) => {
    const key = format(new Date(row.created_at), "yyyy-MM-dd");
    const entry = map.get(key);
    if (entry) {
      entry.total += row.total_reference ?? 0;
      entry.converted += row.converted_reference ?? 0;
      entry.unconverted += row.unconverted_reference ?? 0;
    }
  });

  return Array.from(map.values());
}

export function buildSummary(rows: ReferenceRow[]): SummaryStats {
  const total = rows.reduce((s, r) => s + (r.total_reference ?? 0), 0);
  const converted = rows.reduce(
    (s, r) => s + (r.converted_reference ?? 0),
    0
  );
  const unconverted = rows.reduce(
    (s, r) => s + (r.unconverted_reference ?? 0),
    0
  );
  const conversionRate = total > 0 ? Math.round((converted / total) * 100) : 0;
  return { total, converted, unconverted, conversionRate };
}
