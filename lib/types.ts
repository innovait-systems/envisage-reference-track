export interface ReferenceRow {
  id: number;
  created_at: string;
  converted_reference: number | null;
  total_reference: number | null;
  unconverted_reference: number | null;
  project_name: string | null;
}

export interface DailyStat {
  date: string;
  total: number;
  converted: number;
  unconverted: number;
}

export interface SummaryStats {
  total: number;
  converted: number;
  unconverted: number;
  conversionRate: number;
}

export type DateRange = "current_month" | "last_month" | "custom";
