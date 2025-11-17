"use client";

import { useState } from "react";
import { Calendar, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { exportToGoogleCalendar } from "@/app/actions/export-to-calendar";
import { CourseEvent } from "@/lib/types";

interface ExportCalendarButtonProps {
  events: CourseEvent[];
  disabled?: boolean;
}

export function ExportCalendarButton({
  events,
  disabled,
}: ExportCalendarButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const selectedCount = events.filter((e) => e.selected).length;

  const handleExport = async () => {
    setIsExporting(true);
    setResult(null);

    try {
      const response = await exportToGoogleCalendar(events);

      if (response.success) {
        setResult({
          success: true,
          message: response.message || "Events exported successfully!",
        });
        // Clear success message after 5 seconds
        setTimeout(() => setResult(null), 5000);
      } else {
        setResult({
          success: false,
          message: response.error || "Failed to export events.",
        });
      }
    } catch (error) {
      setResult({
        success: false,
        message: "An unexpected error occurred.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-3">
      <button
        onClick={handleExport}
        disabled={disabled || isExporting || selectedCount === 0}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-orange-600 px-5 py-3.5 text-sm font-semibold text-white shadow-soft transition-all hover:bg-orange-700 hover:shadow-soft-lg hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
      >
        {isExporting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" strokeWidth={2.5} />
            Exporting...
          </>
        ) : (
          <>
            <Calendar className="h-5 w-5" strokeWidth={2.5} />
            Export {selectedCount} to Google Calendar
          </>
        )}
      </button>

      {result && (
        <div
          className={`flex items-center gap-2.5 rounded-lg px-4 py-3 text-sm font-medium shadow-sm ${
            result.success
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {result.success ? (
            <CheckCircle className="h-4 w-4 flex-shrink-0" strokeWidth={2} />
          ) : (
            <AlertCircle className="h-4 w-4 flex-shrink-0" strokeWidth={2} />
          )}
          <span>{result.message}</span>
        </div>
      )}
    </div>
  );
}
