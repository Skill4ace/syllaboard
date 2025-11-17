"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Mail, Clock, MapPin, BookOpen, FileText } from "lucide-react";
import { CourseEvent, CourseMetadata } from "@/lib/types";

interface StoredSyllabus {
  id: string;
  courseName?: string;
  fileName: string;
  pageCount?: number;
  events?: CourseEvent[];
  metadata?: CourseMetadata;
}

export function DashboardClient() {
  const [syllabi, setSyllabi] = useState<StoredSyllabus[]>([]);
  const router = useRouter();

  useEffect(() => {
    // Load syllabi from localStorage
    const stored = localStorage.getItem("syllabi");
    if (stored) {
      try {
        const data = JSON.parse(stored);
        setSyllabi(data);
      } catch (error) {
        console.error("Failed to load syllabi:", error);
        router.push("/");
      }
    } else {
      // No data, redirect to upload
      router.push("/");
    }
  }, [router]);

  const handleViewCalendar = () => {
    router.push("/calendar");
  };

  const handleUploadNew = () => {
    localStorage.removeItem("syllabi");
    router.push("/");
  };

  if (syllabi.length === 0) {
    return null; // Loading or redirecting
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
      {/* Header Section */}
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">Your Courses</h1>
          <p className="mt-2 text-lg text-slate-600">
            {syllabi.length} {syllabi.length === 1 ? "course" : "courses"} loaded
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleUploadNew}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:shadow"
          >
            <FileText className="inline h-4 w-4 mr-2" strokeWidth={2.5} />
            Upload New
          </button>
          <button
            onClick={handleViewCalendar}
            className="rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-orange-700 hover:shadow"
          >
            <Calendar className="inline h-4 w-4 mr-2" strokeWidth={2.5} />
            View Calendar
          </button>
        </div>
      </div>

      {/* Course Cards Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {syllabi.map((syllabus) => (
          <div
            key={syllabus.id}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-soft transition-all hover:shadow-soft-lg"
          >
            {/* Course Header */}
            <div className="mb-5 border-b border-slate-100 pb-4">
              <h2 className="text-2xl font-bold text-slate-900">
                {syllabus.courseName || syllabus.fileName}
              </h2>
              {syllabus.metadata?.courseDescription && (
                <p className="mt-2 text-sm text-slate-600">
                  {syllabus.metadata.courseDescription}
                </p>
              )}
            </div>

            {/* Course Details */}
            <div className="space-y-4">
              {/* Instructor */}
              {syllabus.metadata?.instructorName && (
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100">
                    <BookOpen className="h-5 w-5 text-orange-600" strokeWidth={2} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Instructor
                    </p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {syllabus.metadata.instructorName}
                    </p>
                    {syllabus.metadata.instructorEmail && (
                      <a
                        href={`mailto:${syllabus.metadata.instructorEmail}`}
                        className="mt-1 flex items-center gap-1.5 text-sm text-orange-600 hover:text-orange-700"
                      >
                        <Mail className="h-4 w-4" strokeWidth={2} />
                        {syllabus.metadata.instructorEmail}
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Meeting Times */}
              {syllabus.metadata?.meetingTimes && (
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                    <Clock className="h-5 w-5 text-blue-600" strokeWidth={2} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Class Schedule
                    </p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {syllabus.metadata.meetingTimes}
                    </p>
                    {syllabus.metadata.meetingLocation && (
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                        <MapPin className="h-4 w-4" strokeWidth={2} />
                        {syllabus.metadata.meetingLocation}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Office Hours */}
              {syllabus.metadata?.officeHours && (
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                    <Calendar className="h-5 w-5 text-emerald-600" strokeWidth={2} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Office Hours
                    </p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {syllabus.metadata.officeHours}
                    </p>
                  </div>
                </div>
              )}

              {/* Important Dates Count */}
              {syllabus.events && syllabus.events.length > 0 && (
                <div className="mt-6 rounded-lg border border-orange-200 bg-orange-50/50 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        Important Dates
                      </p>
                      <p className="mt-1 text-2xl font-bold text-orange-600">
                        {syllabus.events.length}
                      </p>
                    </div>
                    <Calendar className="h-10 w-10 text-orange-400" strokeWidth={1.5} />
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
