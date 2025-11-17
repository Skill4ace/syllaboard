"use server";

import { SyllabusMetadata } from "@/lib/types";
import { extractText, getDocumentProxy } from "unpdf";

export async function extractPdfText(
  formData: FormData
): Promise<
  { success: true; data: SyllabusMetadata } | { success: false; error: string }
> {
  try {
    const file = formData.get("file") as File;
    const fileId = formData.get("fileId") as string;

    if (!file) {
      return { success: false, error: "No file provided" };
    }

    // Convert file to Uint8Array for unpdf
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    // Extract text from PDF using unpdf
    const { text, totalPages } = await extractText(uint8Array, { mergePages: false });

    // Get page count
    const numPages = totalPages;

    // Combine all text
    const fullText = Array.isArray(text) ? text.join("\n\n") : text;

    // Derive course name from filename (remove .pdf extension and clean up)
    let courseName = file.name.replace(/\.pdf$/i, "").trim();

    // Try to extract course name from first page text
    const firstPageText = Array.isArray(text) ? text[0] : text;
    const firstPageLines = firstPageText?.split("\n").slice(0, 20) || [];

    // Helper function to check if a line looks like a meeting schedule
    const looksLikeSchedule = (line: string): boolean => {
      const schedulePatternsToAvoid = [
        /\d{1,2}:\d{2}/,                    // Time like 09:30 or 12:00
        /(mon|tue|wed|thu|fri|sat|sun)/i,   // Day abbreviations
        /room\s+[A-Z0-9-]+/i,              // Room numbers
        /meetings?\s/i,                     // Word "meeting" or "meetings"
      ];
      return schedulePatternsToAvoid.some(pattern => pattern.test(line));
    };

    // Look for course code patterns (e.g., "PSY 101", "HIST 210", "CS-101")
    // Must be 2-4 letters (but NOT "ISBN"), followed by space/dash and 3-4 digits
    const courseCodePattern = /\b(?!ISBN)([A-Z]{2,4})[\s-](\d{3,4})\b/;

    // Helper to check if something is NOT a course code
    const isNotCourseCode = (line: string): boolean => {
      return /^ISBN\b/i.test(line.trim());
    };

    // Try multiple strategies to find the course name
    for (const line of firstPageLines) {
      const trimmedLine = line.trim();
      if (!trimmedLine || trimmedLine.length < 3) continue;

      // Skip lines that look like schedules or ISBNs
      if (looksLikeSchedule(trimmedLine) || isNotCourseCode(trimmedLine)) continue;

      // Strategy 1: Look for course code pattern anywhere in the line
      const codeMatch = trimmedLine.match(courseCodePattern);
      if (codeMatch) {
        // Extract just the course code (e.g., "MATH 115")
        courseName = `${codeMatch[1]} ${codeMatch[2]}`;
        break;
      }

      // Strategy 2: Look for explicit course labels
      const labelPattern = /(?:course|class|subject)[\s:]+(.+)/i;
      const labelMatch = trimmedLine.match(labelPattern);
      if (labelMatch && labelMatch[1].trim().length > 0) {
        courseName = labelMatch[1].trim();
        break;
      }
    }

    // Fallback: use first substantial non-schedule line
    if (courseName === file.name.replace(/\.pdf$/i, "")) {
      const firstGoodLine = firstPageLines.find(
        (line) => {
          const trimmed = line.trim();
          return (
            trimmed.length > 5 &&
            trimmed.length < 100 &&
            !looksLikeSchedule(trimmed)
          );
        }
      );
      if (firstGoodLine) {
        courseName = firstGoodLine.trim();
      }
    }

    const metadata: SyllabusMetadata = {
      id: fileId,
      courseName,
      fileName: file.name,
      pageCount: numPages,
      textContent: fullText,
      fileSize: file.size,
    };

    return { success: true, data: metadata };
  } catch (error) {
    console.error("PDF extraction error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to extract PDF text",
    };
  }
}
