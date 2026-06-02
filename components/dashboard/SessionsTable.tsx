import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import type { ReferenceRow } from "@/lib/types";

interface Props {
  rows: ReferenceRow[];
}

export function SessionsTable({ rows }: Props) {
  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader>
        <CardTitle className="text-slate-200 text-base">
          Sessions ({rows.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-slate-800 hover:bg-transparent">
                <TableHead className="text-slate-400">Date</TableHead>
                <TableHead className="text-slate-400">Project</TableHead>
                <TableHead className="text-slate-400 text-right">Total</TableHead>
                <TableHead className="text-slate-400 text-right">Converted</TableHead>
                <TableHead className="text-slate-400 text-right">Unconverted</TableHead>
                <TableHead className="text-slate-400 text-right">Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center text-slate-500 py-10"
                  >
                    No sessions found for this period.
                  </TableCell>
                </TableRow>
              )}
              {rows.map((row) => {
                const rate =
                  row.total_reference && row.total_reference > 0
                    ? Math.round(
                        ((row.converted_reference ?? 0) / row.total_reference) *
                          100
                      )
                    : 0;
                return (
                  <TableRow key={row.id} className="border-slate-800 hover:bg-slate-800/50">
                    <TableCell className="text-slate-300 text-sm">
                      {format(new Date(row.created_at), "MMM d, yyyy HH:mm")}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="border-indigo-500/40 text-indigo-300 bg-indigo-500/10 text-xs"
                      >
                        {row.project_name ?? "—"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-slate-300">
                      {row.total_reference ?? 0}
                    </TableCell>
                    <TableCell className="text-right text-emerald-400">
                      {row.converted_reference ?? 0}
                    </TableCell>
                    <TableCell className="text-right text-red-400">
                      {row.unconverted_reference ?? 0}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        className={`text-xs ${
                          rate >= 70
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                            : rate >= 40
                            ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"
                            : "bg-red-500/20 text-red-300 border-red-500/30"
                        }`}
                        variant="outline"
                      >
                        {rate}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
