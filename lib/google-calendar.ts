import { google } from "googleapis";
import { CourseEvent } from "./types";

export interface CalendarEventInput {
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:MM
  notes?: string;
  courseName: string;
}

export async function createCalendarEvent(
  accessToken: string,
  event: CalendarEventInput
) {
  try {
    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: accessToken });

    const calendar = google.calendar({ version: "v3", auth: oauth2Client });

    // Parse date and time
    const startDateTime = event.time
      ? `${event.date}T${event.time}:00`
      : `${event.date}T09:00:00`; // Default to 9 AM if no time specified

    // Calculate end time (1 hour later for timed events, all-day for date-only)
    const endDateTime = event.time
      ? `${event.date}T${addHours(event.time, 1)}:00`
      : `${event.date}T10:00:00`;

    const calendarEvent = {
      summary: `${event.title} - ${event.courseName}`,
      description: event.notes || `${event.courseName} event`,
      start: event.time
        ? {
            dateTime: startDateTime,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          }
        : {
            date: event.date,
          },
      end: event.time
        ? {
            dateTime: endDateTime,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          }
        : {
            date: event.date,
          },
      colorId: "9", // Blue color for course events
    };

    const response = await calendar.events.insert({
      calendarId: "primary",
      requestBody: calendarEvent,
    });

    return {
      success: true,
      eventId: response.data.id,
      htmlLink: response.data.htmlLink,
    };
  } catch (error) {
    console.error("Calendar event creation error:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to create calendar event",
    };
  }
}

export async function createBatchCalendarEvents(
  accessToken: string,
  events: CalendarEventInput[]
) {
  const results = [];

  for (const event of events) {
    const result = await createCalendarEvent(accessToken, event);
    results.push({
      event,
      result,
    });
  }

  const successful = results.filter((r) => r.result.success).length;
  const failed = results.filter((r) => !r.result.success).length;

  return {
    total: events.length,
    successful,
    failed,
    results,
  };
}

// Helper function to add hours to a time string (HH:MM)
function addHours(time: string, hours: number): string {
  const [h, m] = time.split(":").map(Number);
  const newHour = (h + hours) % 24;
  return `${String(newHour).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Convert CourseEvent to CalendarEventInput
export function courseEventToCalendarInput(
  event: CourseEvent
): CalendarEventInput {
  return {
    title: event.title,
    date: event.date,
    time: event.time,
    notes: event.notes,
    courseName: event.courseName,
  };
}
