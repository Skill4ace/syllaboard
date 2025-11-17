"use client";

import { CourseEvent } from "@/lib/types";
import { EventCard } from "./event-card";
import { CalendarCheck, Plus } from "lucide-react";
import { useState } from "react";
import { ExportCalendarButton } from "./export-calendar-button";

interface EventPreviewProps {
  events: CourseEvent[];
  onToggleEvent: (eventId: string) => void;
  onEditEvent: (eventId: string, updates: Partial<CourseEvent>) => void;
  onAddEvent: (event: Omit<CourseEvent, "id">) => void;
  onDeleteEvent: (eventId: string) => void;
}

export function EventPreview({
  events,
  onToggleEvent,
  onEditEvent,
  onAddEvent,
  onDeleteEvent,
}: EventPreviewProps) {
  const [isAdding, setIsAdding] = useState(false);
  const selectedCount = events.filter((e) => e.selected).length;

  const handleAddEvent = (event: Omit<CourseEvent, "id">) => {
    onAddEvent(event);
    setIsAdding(false);
  };

  if (events.length === 0 && !isAdding) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-soft">
        <CalendarCheck
          className="mx-auto h-14 w-14 text-slate-300"
          strokeWidth={1.5}
        />
        <p className="mt-5 text-sm font-medium text-slate-500">
          Upload syllabi to see detected dates
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Export Button */}
      <ExportCalendarButton events={events} />

      {/* Events List */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-soft">
        <div className="mb-5 flex items-baseline justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            Detected Dates
          </h3>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-slate-500">
              {selectedCount} of {events.length} selected
            </span>
            <button
              onClick={() => setIsAdding(true)}
              className="flex items-center gap-1.5 rounded-lg bg-slate-700 px-3 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-slate-800 hover:shadow"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              Add Date
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {isAdding && (
            <EventCard
              event={null}
              onToggle={() => {}}
              onEdit={() => {}}
              onDelete={() => {}}
              onSave={handleAddEvent}
              onCancel={() => setIsAdding(false)}
              isEditing={true}
            />
          )}
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onToggle={onToggleEvent}
              onEdit={onEditEvent}
              onDelete={onDeleteEvent}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
