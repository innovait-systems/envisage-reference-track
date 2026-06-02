"use client";

import { useState, useCallback } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import type { DateRange } from "@/lib/types";

export interface FilterState {
  preset: DateRange;
  from: string;
  to: string;
}

interface Props {
  onFilter: (filters: FilterState) => void;
  loading: boolean;
}

export function DashboardFilters({ onFilter, loading }: Props) {
  const today = new Date();
  const [preset, setPreset] = useState<DateRange>("current_month");
  const [from, setFrom] = useState(format(today, "yyyy-MM-dd"));
  const [to, setTo] = useState(format(today, "yyyy-MM-dd"));

  const handleApply = useCallback(() => {
    onFilter({ preset, from, to });
  }, [preset, from, to, onFilter]);

  return (
    <div className="flex flex-wrap gap-3 items-end bg-slate-900 border border-slate-800 rounded-xl p-4">
      <div className="flex flex-col gap-1.5 min-w-[160px]">
        <Label className="text-slate-400 text-xs uppercase tracking-wide">Period</Label>
        <Select value={preset} onValueChange={(v) => setPreset(v as DateRange)}>
          <SelectTrigger className="bg-slate-800 border-slate-700 text-slate-200 h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700 text-slate-200">
            <SelectItem value="current_month">Current Month</SelectItem>
            <SelectItem value="last_month">Last Month</SelectItem>
            <SelectItem value="custom">Custom Range</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {preset === "custom" && (
        <>
          <div className="flex flex-col gap-1.5">
            <Label className="text-slate-400 text-xs uppercase tracking-wide">From</Label>
            <Input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="bg-slate-800 border-slate-700 text-slate-200 h-9 w-36"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-slate-400 text-xs uppercase tracking-wide">To</Label>
            <Input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="bg-slate-800 border-slate-700 text-slate-200 h-9 w-36"
            />
          </div>
        </>
      )}

      <Button
        onClick={handleApply}
        disabled={loading}
        className="bg-indigo-600 hover:bg-indigo-700 text-white h-9 mt-auto"
      >
        {loading ? "Loading…" : "Apply"}
      </Button>
    </div>
  );
}
