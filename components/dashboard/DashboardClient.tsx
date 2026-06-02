"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { getDateRange, buildDailyStats, buildSummary } from "@/lib/utils/dates";
import { StatsCards } from "./StatsCards";
import { TrendChart } from "./TrendChart";
import { ConversionBarChart } from "./BarChart";
import { SessionsTable } from "./SessionsTable";
import { DashboardFilters, type FilterState } from "./DashboardFilters";
import { logout } from "@/app/login/actions";
import { BarChart3, LogOut, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, parseISO, startOfMonth, endOfMonth } from "date-fns";
import type { ReferenceRow, DailyStat, SummaryStats } from "@/lib/types";

interface Props {
  userEmail: string;
}

const DEFAULT_FILTERS: FilterState = {
  preset: "current_month",
  from: format(startOfMonth(new Date()), "yyyy-MM-dd"),
  to: format(endOfMonth(new Date()), "yyyy-MM-dd"),
};

export function DashboardClient({ userEmail }: Props) {
  const [rows, setRows] = useState<ReferenceRow[]>([]);
  const [dailyStats, setDailyStats] = useState<DailyStat[]>([]);
  const [summary, setSummary] = useState<SummaryStats>({
    total: 0,
    converted: 0,
    unconverted: 0,
    conversionRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const activeFilters = useRef<FilterState>(DEFAULT_FILTERS);

  const fetchData = useCallback(async (filters: FilterState) => {
    activeFilters.current = filters;
    setLoading(true);
    const supabase = createClient();

    let from: Date;
    let to: Date;

    if (filters.preset === "custom") {
      from = parseISO(filters.from);
      to = parseISO(filters.to);
    } else {
      const range = getDateRange(filters.preset);
      from = range.from;
      to = range.to;
    }

    const { data, error } = await supabase
      .from("reference_track")
      .select("*")
      .gte("created_at", from.toISOString())
      .lte("created_at", to.toISOString())
      .order("created_at", { ascending: true });

    console.log("[dashboard]", { data, error, from: from.toISOString(), to: to.toISOString() });

    if (error) {
      console.error("[dashboard] fetch error:", error.message);
    }

    if (!error && data) {
      setRows(data as ReferenceRow[]);
      setDailyStats(buildDailyStats(data as ReferenceRow[], from, to));
      setSummary(buildSummary(data as ReferenceRow[]));
      setLastUpdated(new Date());
    }

    setLoading(false);
  }, []);

  // Initial load
  useEffect(() => {
    fetchData(DEFAULT_FILTERS);
  }, [fetchData]);

  // Realtime — re-fetch on any change to reference_track
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("reference-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "api", table: "reference_track" },
        () => fetchData(activeFilters.current)
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchData]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 bg-slate-900 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <BarChart3 className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">Reference Counter</h1>
            <p className="text-xs text-slate-500">Analytics Dashboard</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-slate-500 hidden sm:block">
              Updated {format(lastUpdated, "HH:mm:ss")}
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fetchData(activeFilters.current)}
            disabled={loading}
            className="text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <span className="text-slate-400 hidden sm:block text-sm">{userEmail}</span>
          <form action={logout}>
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <LogOut className="h-4 w-4 mr-1.5" />
              Sign out
            </Button>
          </form>
        </div>
      </header>

      <main className="p-6 space-y-6 max-w-screen-xl mx-auto">
        <DashboardFilters onFilter={fetchData} loading={loading} />
        <StatsCards stats={summary} />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <TrendChart data={dailyStats} />
          <ConversionBarChart data={dailyStats} />
        </div>
        <SessionsTable rows={rows} />
      </main>
    </div>
  );
}
