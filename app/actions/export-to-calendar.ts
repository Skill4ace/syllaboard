"use server";

import { auth } from "@/auth";
import {
  createBatchCalendarEvents,
  courseEventToCalendarInput,
} from "@/lib/google-calendar";
import { CourseEvent } from "@/lib/types";

export async function exportToGoogleCalendar(events: CourseEvent[]) {
  try {
    const session = await auth();

    if (!session || !session.accessToken) {
      return {
        success: false,
        error: "Not authenticated. Please sign in with Google first.",
      };
    }

    // Filter only selected events
    const selectedEvents = events.filter((e) => e.selected);

    if (selectedEvents.length === 0) {
      return {
        success: false,
        error: "No events selected for export.",
      };
    }

    // Convert to calendar input format
    const calendarEvents = selectedEvents.map(courseEventToCalendarInput);

    // Create events in Google Calendar
    const result = await createBatchCalendarEvents(
      session.accessToken,
      calendarEvents
    );

    if (result.successful > 0) {
      return {
        success: true,
        data: result,
        message: `Successfully exported ${result.successful} of ${result.total} events to Google Calendar.`,
      };
    } else {
      return {
        success: false,
        error: "Failed to export events to Google Calendar.",
        data: result,
      };
    }
  } catch (error) {
    console.error("Export to calendar error:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while exporting events.",
    };
  }
}
