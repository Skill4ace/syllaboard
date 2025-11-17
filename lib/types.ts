export type SyllabusStatus = "uploading" | "processing" | "extracting" | "ready" | "error";

export interface CourseEvent {
  id: string;
  title: string;
  date: string; // ISO 8601 date string
  time?: string; // Optional time (e.g., "14:30")
  notes?: string; // Additional context
  selected: boolean; // User toggle for export
  syllabusId: string; // Reference to parent syllabus
  courseName: string; // Denormalized for easy display
}

export interface SyllabusFile {
  id: string;
  file: File;
  status: SyllabusStatus;
  courseName?: string;
  textContent?: string;
  error?: string;
  pageCount?: number;
  fileSize: number;
  events?: CourseEvent[]; // Extracted events
  metadata?: CourseMetadata; // Course info (instructor, office hours, etc.)
}

export interface CourseMetadata {
  instructorName?: string;
  instructorEmail?: string;
  officeHours?: string;
  meetingTimes?: string;
  meetingLocation?: string;
  courseDescription?: string;
}

export interface SyllabusMetadata {
  id: string;
  courseName: string;
  fileName: string;
  pageCount: number;
  textContent: string;
  fileSize: number;
  metadata?: CourseMetadata;
}

export interface ExtractedEventsResult {
  courseName: string;
  events: Array<{
    title: string;
    date: string;
    time?: string;
    notes?: string;
  }>;
}
