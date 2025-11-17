"use server";

import OpenAI from "openai";
import { CourseMetadata } from "@/lib/types";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function extractCourseMetadata(
  syllabusText: string,
  courseName: string
): Promise<
  | { success: true; data: CourseMetadata }
  | { success: false; error: string }
> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return {
        success: false,
        error: "OpenAI API key not configured",
      };
    }

    const systemPrompt = `You are an expert at extracting course information from syllabi.

Your task is to extract:
1. Instructor name
2. Instructor email
3. Office hours (days and times)
4. Regular class meeting times (days and times)
5. Class meeting location/room
6. Brief course description

Important rules:
- Only extract information you're confident about
- Format office hours as a readable string (e.g., "Mon/Wed 2:00-3:30 PM")
- Format meeting times similarly (e.g., "Mon/Wed/Fri 10:00-10:50 AM")
- If information is not found, leave it as null
- Keep descriptions brief (1-2 sentences)`;

    const userPrompt = `Extract course information from this syllabus for "${courseName}":

${syllabusText.slice(0, 8000)}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5-nano",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      functions: [
        {
          name: "extract_course_info",
          description: "Extract course metadata from a syllabus",
          parameters: {
            type: "object",
            properties: {
              instructorName: {
                type: "string",
                description: "Full name of the instructor",
              },
              instructorEmail: {
                type: "string",
                description: "Instructor's email address",
              },
              officeHours: {
                type: "string",
                description: "Office hours days and times",
              },
              meetingTimes: {
                type: "string",
                description: "Regular class meeting schedule",
              },
              meetingLocation: {
                type: "string",
                description: "Classroom location or room number",
              },
              courseDescription: {
                type: "string",
                description: "Brief 1-2 sentence course description",
              },
            },
          },
        },
      ],
      function_call: { name: "extract_course_info" },
    });

    const functionCall = completion.choices[0]?.message?.function_call;

    if (!functionCall || !functionCall.arguments) {
      return {
        success: false,
        error: "Could not extract course metadata",
      };
    }

    const metadata = JSON.parse(functionCall.arguments) as CourseMetadata;

    // If description is missing, fallback to a sensible first paragraph from the syllabus text
    if (!metadata.courseDescription) {
      const paragraphs = syllabusText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter((p) => p.length > 25 && p.length < 600);

      // Prefer a paragraph mentioning course/subject if present
      const courseParagraph = paragraphs.find((p) =>
        /\bcourse\b|\bclass\b|\bintro\b|\bstudy\b/i.test(p)
      );

      metadata.courseDescription = courseParagraph || paragraphs[0] || undefined;
    }

    return {
      success: true,
      data: metadata,
    };
  } catch (error) {
    console.error("Metadata extraction error:", error);

    if (error instanceof Error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: false,
      error: "Failed to extract course metadata",
    };
  }
}
