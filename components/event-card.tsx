"use client";

import { CourseEvent } from "@/lib/types";
import { Calendar, Clock, FileText, Edit2, Trash2, X, Check } from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";
import { useState } from "react";

interface EventCardProps {
  event: CourseEvent | null;
  onToggle: (eventId: string) => void;
  onEdit?: (eventId: string, updates: Partial<CourseEvent>) => void;
  onDelete?: (eventId: string) => void;
  onSave?: (event: Omit<CourseEvent, "id">) => void;
  onCancel?: () => void;
  isEditing?: boolean;
}

// Generate consistent color for course names
function getCourseColor(courseName: string): { bg: string; text: string } {
  const colors = [
    { bg: "bg-blue-50", text: "text-blue-600" },
    { bg: "bg-teal-50", text: "text-teal-600" },
    { bg: "bg-emerald-50", text: "text-emerald-600" },
    { bg: "bg-amber-50", text: "text-amber-600" },
    { bg: "bg-rose-50", text: "text-rose-600" },
    { bg: "bg-cyan-50", text: "text-cyan-600" },
  ];

  // Simple hash function to get consistent color for same course name
  let hash = 0;
  for (let i = 0; i < courseName.length; i++) {
    hash = courseName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
}

export function EventCard({
  event,
  onToggle,
  onEdit,
  onDelete,
  onSave,
  onCancel,
  isEditing: initialEditing = false,
}: EventCardProps) {
  const [isEditing, setIsEditing] = useState(initialEditing);
  const [formData, setFormData] = useState<Partial<CourseEvent>>({
    title: event?.title || "",
    date: event?.date || "",
    time: event?.time || "",
    notes: event?.notes || "",
    courseName: event?.courseName || "",
    selected: event?.selected ?? true,
    syllabusId: event?.syllabusId || "manual",
  });

  const handleSave = () => {
    if (event && onEdit) {
      onEdit(event.id, formData);
      setIsEditing(false);
    } else if (onSave) {
      onSave(formData as Omit<CourseEvent, "id">);
    }
  };

  const handleCancel = () => {
    if (event) {
      setFormData({
        title: event.title,
        date: event.date,
        time: event.time,
        notes: event.notes,
        courseName: event.courseName,
        selected: event.selected,
        syllabusId: event.syllabusId,
      });
      setIsEditing(false);
    } else if (onCancel) {
      onCancel();
    }
  };

  if (isEditing) {
    return (
      <div className="rounded-xl border-2 border-primary-400 bg-white p-5 shadow-soft">
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Event Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900 placeholder-slate-400 transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              placeholder="e.g., Midterm Exam"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900 transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Time (optional)
              </label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900 transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Course Name
            </label>
            <input
              type="text"
              value={formData.courseName}
              onChange={(e) =>
                setFormData({ ...formData, courseName: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900 placeholder-slate-400 transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              placeholder="e.g., CS 101"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Notes (optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900 placeholder-slate-400 transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              placeholder="Additional details..."
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={handleSave}
              disabled={!formData.title || !formData.date || !formData.courseName}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-700 hover:shadow disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Check className="h-4 w-4" strokeWidth={2.5} />
              Save
            </button>
            <button
              onClick={handleCancel}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:shadow"
            >
              <X className="h-4 w-4" strokeWidth={2.5} />
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!event) return null;

  return (
    <div
      className={`group relative rounded-xl border p-5 transition-all ${
        event.selected
          ? "border-orange-200 bg-orange-50/30 shadow-soft"
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-soft"
      }`}
    >
      {/* Selection checkbox */}
      <div className="absolute left-4 top-4">
        <input
          type="checkbox"
          checked={event.selected}
          onChange={() => onToggle(event.id)}
          className="h-4 w-4 cursor-pointer rounded border-slate-300 text-primary-600 transition-all focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        />
      </div>

      {/* Event content */}
      <div className="pl-7">
        {/* Course name badge at top */}
        <div className="mb-3">
          <span className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${getCourseColor(event.courseName).bg} ${getCourseColor(event.courseName).text}`}>
            {event.courseName}
          </span>
        </div>

        <h3 className="text-base font-semibold text-slate-900">
          {event.title}
        </h3>

        <div className="mt-3 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Calendar className="h-4 w-4" strokeWidth={2} />
            <span className="font-medium">{formatDate(event.date)}</span>
          </div>

          {event.time && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Clock className="h-4 w-4" strokeWidth={2} />
              <span className="font-medium">{formatTime(event.time)}</span>
            </div>
          )}

          {event.notes && (
            <div className="mt-1 flex items-start gap-2 text-sm text-slate-500">
              <FileText className="mt-0.5 h-4 w-4 flex-shrink-0" strokeWidth={2} />
              <span className="line-clamp-2">{event.notes}</span>
            </div>
          )}
        </div>

        {/* Edit/Delete buttons */}
        <div className="mt-4 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:shadow"
          >
            <Edit2 className="h-3.5 w-3.5" strokeWidth={2} />
            Edit
          </button>
          {onDelete && (
            <button
              onClick={() => onDelete(event.id)}
              className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 shadow-sm transition-all hover:bg-red-50 hover:shadow"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
