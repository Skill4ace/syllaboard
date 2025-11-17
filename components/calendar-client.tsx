"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CourseEvent, CourseMetadata } from "@/lib/types";
import { EventPreview } from "@/components/event-preview";

interface StoredSyllabus {
  id: string;
  courseName?: string;
  fileName: string;
  pageCount?: number;
  events?: CourseEvent[];
  metadata?: CourseMetadata;
}

export function CalendarClient() {
  const [syllabi, setSyllabi] = useState<StoredSyllabus[]>([]);
  const [allEvents, setAllEvents] = useState<CourseEvent[]>([]);
  const router = useRouter();

  useEffect(() => {
    // Load syllabi from localStorage
    const stored = localStorage.getItem("syllabi");
    if (stored) {
      try {
        const data = JSON.parse(stored);
        setSyllabi(data);

        // Flatten all events
        const events = data.flatMap((s: StoredSyllabus) => s.events || []);
        setAllEvents(events);
      } catch (error) {
        console.error("Failed to load syllabi:", error);
        router.push("/");
      }
    } else {
      // No data, redirect to upload
      router.push("/");
    }
  }, [router]);

  const handleToggleEvent = (eventId: string) => {
    setAllEvents((prev) =>
      prev.map((e) =>
        e.id === eventId ? { ...e, selected: !e.selected } : e
      )
    );
  };

  const handleEditEvent = (eventId: string, updates: Partial<CourseEvent>) => {
    setAllEvents((prev) =>
      prev.map((e) => (e.id === eventId ? { ...e, ...updates } : e))
    );
  };

  const handleAddEvent = (event: Omit<CourseEvent, "id">) => {
    const newEvent: CourseEvent = {
      ...event,
      id: crypto.randomUUID(),
    };
    setAllEvents((prev) => [...prev, newEvent]);
  };

  const handleDeleteEvent = (eventId: string) => {
    setAllEvents((prev) => prev.filter((e) => e.id !== eventId));
  };

  // Save changes back to localStorage when events change
  useEffect(() => {
    if (syllabi.length > 0 && allEvents.length > 0) {
      const updatedSyllabi = syllabi.map((s) => ({
        ...s,
        events: allEvents.filter((e) => e.syllabusId === s.id),
      }));
      localStorage.setItem("syllabi", JSON.stringify(updatedSyllabi));
    }
  }, [allEvents, syllabi]);

  if (syllabi.length === 0) {
    return null; // Loading or redirecting
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10 lg:px-8">
      {/* Header Section */}
      <div className="mb-8">
        <button
          onClick={() => router.push("/dashboard")}
          className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
          Back to Dashboard
        </button>
        <h1 className="text-4xl font-bold text-slate-900">Calendar Export</h1>
        <p className="mt-2 text-lg text-slate-600">
          Select dates to export to your Google Calendar
        </p>
      </div>

      {/* Events Section */}
      {allEvents.length > 0 ? (
        <EventPreview
          events={allEvents}
          onToggleEvent={handleToggleEvent}
          onEditEvent={handleEditEvent}
          onAddEvent={handleAddEvent}
          onDeleteEvent={handleDeleteEvent}
        />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-soft">
          <p className="text-lg font-semibold text-slate-500">
            No dates found in your syllabi
          </p>
          <button
            onClick={() => router.push("/dashboard")}
            className="mt-4 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-700"
          >
            Go to Dashboard
          </button>
        </div>
      )}
    </main>
  );
}
