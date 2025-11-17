import { FileText, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { SyllabusFile } from "@/lib/types";
import { formatFileSize } from "@/lib/validation";

interface SyllabusCardProps {
  syllabus: SyllabusFile;
}

export function SyllabusCard({ syllabus }: SyllabusCardProps) {
  const statusConfig = {
    uploading: {
      icon: Loader2,
      label: "Uploading",
      color: "text-slate-600",
      bgColor: "bg-slate-100",
    },
    processing: {
      icon: Loader2,
      label: "Processing",
      color: "text-primary-600",
      bgColor: "bg-primary-100",
    },
    extracting: {
      icon: Loader2,
      label: "Extracting dates",
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    ready: {
      icon: CheckCircle2,
      label: "Ready",
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
    },
    error: {
      icon: AlertCircle,
      label: "Error",
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
  };

  const config = statusConfig[syllabus.status];
  const StatusIcon = config.icon;
  const isAnimating =
    syllabus.status === "uploading" ||
    syllabus.status === "processing" ||
    syllabus.status === "extracting";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-soft transition-all hover:shadow-soft-lg">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-slate-100 to-slate-50">
            <FileText className="h-6 w-6 text-slate-600" strokeWidth={2} />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-base font-bold text-slate-900">
                {syllabus.courseName || syllabus.file.name}
              </h3>
              <p className="mt-1 truncate text-sm text-slate-500">
                {syllabus.file.name}
              </p>
            </div>

            <div
              className={`flex flex-shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${config.bgColor} ${config.color}`}
            >
              <StatusIcon
                className={`h-3.5 w-3.5 flex-shrink-0 ${isAnimating ? "animate-spin" : ""}`}
                strokeWidth={2}
              />
              <span className="whitespace-nowrap">{config.label}</span>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-4 text-xs font-medium text-slate-500">
            <span>{formatFileSize(syllabus.fileSize)}</span>
            {syllabus.pageCount && <span>{syllabus.pageCount} pages</span>}
            {syllabus.status === "ready" && syllabus.events && (
              <span className="font-semibold text-primary-600">
                {syllabus.events.length} dates
              </span>
            )}
          </div>

          {syllabus.error && (
            <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3">
              <p className="text-sm font-medium text-red-700">{syllabus.error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
