"use client";

import { UploadZone } from "@/components/upload-zone";
import { SyllabusList } from "@/components/syllabus-list";
import { useState } from "react";
import * as React from "react";
import { SyllabusFile } from "@/lib/types";
import { validateFiles } from "@/lib/validation";
import { extractPdfText } from "@/app/actions/extract-pdf";
import { extractEvents } from "@/app/actions/extract-events";
import { extractCourseMetadata } from "@/app/actions/extract-metadata";
import { useRouter } from "next/navigation";

export function SyllaboardClient() {
  const [syllabi, setSyllabi] = useState<SyllabusFile[]>([]);
  const router = useRouter();

  const handleFilesSelected = async (files: File[]) => {
    // Validate files
    const { valid, invalid } = validateFiles(files);

    // Add invalid files with error status
    const invalidSyllabi: SyllabusFile[] = invalid.map((item) => ({
      id: crypto.randomUUID(),
      file: item.file,
      status: "error",
      error: item.error,
      fileSize: item.file.size,
    }));

    // Add valid files with uploading status
    const validSyllabi: SyllabusFile[] = valid.map((file) => ({
      id: crypto.randomUUID(),
      file,
      status: "uploading",
      fileSize: file.size,
    }));

    // Add all files to state
    setSyllabi((prev) => [...prev, ...invalidSyllabi, ...validSyllabi]);

    // Process valid files one at a time (sequential)
    for (const syllabus of validSyllabi) {
      try {
        // Update status to processing
        setSyllabi((prev) =>
          prev.map((s) =>
            s.id === syllabus.id ? { ...s, status: "processing" } : s
          )
        );

        // Create FormData and extract text
        const formData = new FormData();
        formData.append("file", syllabus.file);
        formData.append("fileId", syllabus.id);

        const result = await extractPdfText(formData);

        if (result.success) {
          // Update status to extracting
          setSyllabi((prev) =>
            prev.map((s) =>
              s.id === syllabus.id
                ? {
                    ...s,
                    status: "extracting",
                    courseName: result.data.courseName,
                    textContent: result.data.textContent,
                    pageCount: result.data.pageCount,
                  }
                : s
            )
          );

          // Extract events and metadata with AI in parallel for this syllabus
          const [eventsResult, metadataResult] = await Promise.all([
            extractEvents(result.data.textContent, result.data.courseName),
            extractCourseMetadata(result.data.textContent, result.data.courseName),
          ]);

          const courseEvents: CourseEvent[] = eventsResult.success
            ? eventsResult.data.events.map((event) => ({
                id: crypto.randomUUID(),
                title: event.title,
                date: event.date,
                time: event.time,
                notes: event.notes,
                selected: true,
                syllabusId: syllabus.id,
                courseName: result.data.courseName,
              }))
            : [];

          const metadata = metadataResult.success ? metadataResult.data : undefined;

          // Update with events and metadata
          setSyllabi((prev) =>
            prev.map((s) =>
              s.id === syllabus.id
                ? { ...s, status: "ready", events: courseEvents, metadata }
                : s
            )
          );
        } else {
          // Update with error
          setSyllabi((prev) =>
            prev.map((s) =>
              s.id === syllabus.id
                ? { ...s, status: "error", error: result.error }
                : s
            )
          );
        }
      } catch (error) {
        // Handle unexpected errors
        console.error("Upload error:", error);
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Unable to process PDF. Please try another file.";

        setSyllabi((prev) =>
          prev.map((s) =>
            s.id === syllabus.id
              ? {
                  ...s,
                  status: "error",
                  error: errorMessage,
                }
              : s
          )
        );
      }
    }
  };

  const readySyllabi = syllabi.filter((s) => s.status === "ready");

  // When all syllabi are ready, store in localStorage and redirect to dashboard
  const allReady = syllabi.length > 0 && syllabi.every((s) => s.status === "ready" || s.status === "error");

  React.useEffect(() => {
    if (allReady && readySyllabi.length > 0) {
      // Store syllabi data in localStorage
      const syllabData = readySyllabi.map((s) => ({
        id: s.id,
        courseName: s.courseName,
        fileName: s.file.name,
        pageCount: s.pageCount,
        events: s.events,
        metadata: s.metadata,
      }));
      localStorage.setItem("syllabi", JSON.stringify(syllabData));

      // Redirect to dashboard after a brief delay
      setTimeout(() => {
        router.push("/dashboard");
      }, 1000);
    }
  }, [allReady, readySyllabi, router]);


  return (
    <main className="mx-auto max-w-4xl px-6 py-10 lg:px-8">
      <div className="space-y-10">
        {/* Upload Section */}
        <section>
          <div className="mb-6 text-center">
            <h2 className="text-4xl font-bold text-slate-900">
              Upload Your Syllabi
            </h2>
            <p className="mt-3 text-lg text-slate-600">
              Extract course information, schedules, and important dates automatically
            </p>
          </div>
          <UploadZone onFilesSelected={handleFilesSelected} />
        </section>

        {/* Processing Status */}
        {syllabi.length > 0 && (
          <section>
            <div className="mb-5">
              <h3 className="text-2xl font-bold text-slate-900">
                Processing Files
              </h3>
              <p className="mt-2 text-sm font-medium text-slate-600">
                {readySyllabi.length} of {syllabi.length} completed
              </p>
            </div>
            <SyllabusList syllabi={syllabi} />

            {allReady && readySyllabi.length > 0 && (
              <div className="mt-6 rounded-xl border-2 border-emerald-200 bg-emerald-50 p-6 text-center">
                <h4 className="text-lg font-bold text-emerald-900">
                  Processing Complete!
                </h4>
                <p className="mt-2 text-sm font-medium text-emerald-700">
                  Redirecting to your dashboard...
                </p>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
