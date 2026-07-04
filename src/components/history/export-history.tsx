"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  downloadFile,
  exportHistoryAsCsv,
  exportHistoryAsJson,
} from "@/lib/history-analytics";
import type { CompletedActivity } from "@/types";

interface ExportHistoryProps {
  history: CompletedActivity[];
}

export function ExportHistory({ history }: ExportHistoryProps) {
  const date = new Date().toISOString().slice(0, 10);

  const handleExportJson = () => {
    downloadFile(
      exportHistoryAsJson(history),
      `tiempo-calidad-${date}.json`,
      "application/json"
    );
  };

  const handleExportCsv = () => {
    downloadFile(
      exportHistoryAsCsv(history),
      `tiempo-calidad-${date}.csv`,
      "text/csv"
    );
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        className="gap-2"
        onClick={handleExportJson}
        disabled={history.length === 0}
      >
        <Download className="h-4 w-4" />
        Exportar JSON
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="gap-2"
        onClick={handleExportCsv}
        disabled={history.length === 0}
      >
        <Download className="h-4 w-4" />
        Exportar CSV
      </Button>
    </div>
  );
}
