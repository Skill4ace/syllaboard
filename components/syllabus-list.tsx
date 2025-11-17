import { SyllabusFile } from "@/lib/types";
import { SyllabusCard } from "./syllabus-card";
import { FileStack } from "lucide-react";

interface SyllabusListProps {
  syllabi: SyllabusFile[];
}

export function SyllabusList({ syllabi }: SyllabusListProps) {
  if (syllabi.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-14 text-center shadow-soft">
        <FileStack
          className="mx-auto h-14 w-14 text-slate-300"
          strokeWidth={1.5}
        />
        <p className="mt-5 text-sm font-medium text-slate-500">
          No syllabi uploaded yet
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {syllabi.map((syllabus) => (
        <SyllabusCard key={syllabus.id} syllabus={syllabus} />
      ))}
    </div>
  );
}
