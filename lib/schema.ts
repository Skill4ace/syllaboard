import { z } from "zod";

// Zod schema for validating extracted events from OpenAI
export const eventSchema = z.object({
  title: z.string().min(1, "Event title is required"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  time: z.string().optional(),
  notes: z.string().optional(),
});

export const extractedEventsSchema = z.object({
  courseName: z.string().min(1, "Course name is required"),
  events: z.array(eventSchema).min(1, "At least one event must be extracted"),
});

export type Event = z.infer<typeof eventSchema>;
export type ExtractedEvents = z.infer<typeof extractedEventsSchema>;
