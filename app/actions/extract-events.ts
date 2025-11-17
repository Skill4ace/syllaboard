"use server";

import OpenAI from "openai";
import { extractedEventsSchema } from "@/lib/schema";
import { ExtractedEventsResult } from "@/lib/types";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function extractEvents(
  syllabusText: string,
  courseName: string
): Promise<
  | { success: true; data: ExtractedEventsResult }
  | { success: false; error: string }
> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return {
        success: false,
        error: "OpenAI API key not configured",
      };
    }

    const systemPrompt = `You are an expert at extracting important dates and deadlines from course syllabi.

Your task is to:
1. Identify all important academic events (assignments, exams, quizzes, projects, presentations, etc.)
2. Extract the date for each event in YYYY-MM-DD format
3. Extract the time if mentioned (in 24-hour format like "14:30")
4. Include any relevant notes or context about the event

Important rules:
- Only extract events with clear dates
- Convert all dates to YYYY-MM-DD format
- If only a day of week is given without a full date, skip it
- If a time is mentioned, format it as HH:MM in 24-hour format
- Be conservative - only extract events you're confident about
- Group related items (e.g., "Exam 1" not "Exam 1 Part A", "Exam 1 Part B")`;

    const userPrompt = `Extract all important dates and events from this syllabus for "${courseName}":

${syllabusText.slice(0, 8000)}`; // Limit to avoid token limits

    const completion = await openai.chat.completions.create({
      model: "gpt-5-nano",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      functions: [
        {
          name: "extract_events",
          description: "Extract course events with dates from a syllabus",
          parameters: {
            type: "object",
            properties: {
              courseName: {
                type: "string",
                description: "The name of the course",
              },
              events: {
                type: "array",
                description: "List of events extracted from the syllabus",
                items: {
                  type: "object",
                  properties: {
                    title: {
                      type: "string",
                      description: "Event title (e.g., 'Midterm Exam', 'Assignment 1')",
                    },
                    date: {
                      type: "string",
                      description: "Event date in YYYY-MM-DD format",
                    },
                    time: {
                      type: "string",
                      description: "Optional time in HH:MM 24-hour format",
                    },
                    notes: {
                      type: "string",
                      description: "Optional additional context or notes",
                    },
                  },
                  required: ["title", "date"],
                },
              },
            },
            required: ["courseName", "events"],
          },
        },
      ],
      function_call: { name: "extract_events" },
    });

    const functionCall = completion.choices[0]?.message?.function_call;

    if (!functionCall || !functionCall.arguments) {
      return {
        success: false,
        error: "No events could be extracted from this syllabus",
      };
    }

    // Parse and validate with Zod
    const rawData = JSON.parse(functionCall.arguments);
    const validatedData = extractedEventsSchema.parse(rawData);

    return {
      success: true,
      data: validatedData,
    };
  } catch (error) {
    console.error("Event extraction error:", error);

    if (error instanceof Error) {
      // Check for API key errors
      if (error.message.includes("API key")) {
        return {
          success: false,
          error: "Invalid or missing OpenAI API key. Please check your .env.local file.",
        };
      }

      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: false,
      error: "Failed to extract events from syllabus",
    };
  }
}
