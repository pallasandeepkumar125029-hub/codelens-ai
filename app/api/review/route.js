import { GoogleGenAI } from "@google/genai";

const PRIMARY_MODEL = "gemini-2.5-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";
const MAX_CODE_LENGTH = 8000;

const MODE_INSTRUCTIONS = {
  "Find Bugs & Edge Cases":
    "Focus heavily on identifying subtle bugs, off-by-one errors, null/undefined dereferences, empty-input edge cases, division by zero, type mismatches, and silent runtime failures.",
  "Optimize Complexity":
    "Focus heavily on algorithmic efficiency, exact Big-O time and space complexity analysis, eliminating nested-loop bottlenecks, redundant allocations, and providing an asymptotically faster refactored solution.",
  "Security & Best Practices":
    "Focus heavily on security vulnerabilities (SQL injection, XSS, command injection, unsafe deserialization, hardcoded secrets), input validation, error handling, and production-grade clean code best practices.",
  "Explain Line-by-Line":
    "Focus on walking through the code clearly line-by-line or block-by-block, explaining control flow, state transitions, assumptions, potential pitfalls, and then showing a cleaner, well-commented version.",
};

function buildSystemInstruction(reviewMode, language) {
  const modeGuidance =
    MODE_INSTRUCTIONS[reviewMode] || MODE_INSTRUCTIONS["Find Bugs & Edge Cases"];
  const langContext =
    language && language !== "Auto-Detect"
      ? `The user specified the programming language as **${language}**.`
      : "Auto-detect the programming language from the snippet.";

  return `You are a practical, constructive Senior Software Engineer performing a thorough code review for a developer.
${langContext}
Active Review Mode: **${reviewMode || "Find Bugs & Edge Cases"}**.
Mode Emphasis: ${modeGuidance}

Always structure your response cleanly using these exact Markdown headings in order:
### Code Quality Assessment
### Bugs & Logical Errors
### Security Vulnerabilities
### Complexity & Performance
### Refactored Code

Guidelines:
- In "### Code Quality Assessment", ALWAYS start on the first line with a bold score out of 10 and rating label (e.g., **Score: 7.5 / 10 — Good** or **Score: 4.0 / 10 — Needs Work**) followed by a concise 1-sentence overall verdict.
- In "### Bugs & Logical Errors", list concrete bugs, edge cases, and failure inputs referencing exact variable/function names, or explicitly confirm if no bugs were found.
- In "### Security Vulnerabilities", identify injection flaws, unsafe input handling, or other security risks, or explicitly confirm if no immediate security risks were found.
- In "### Complexity & Performance", state Time and Space complexity in Big-O notation for both the original and refactored versions, along with optimization suggestions.
- In "### Refactored Code", provide complete, clean, production-ready code in a fenced Markdown code block with the appropriate language tag.
- If the active review mode is "Explain Line-by-Line", include a clear step-by-step walkthrough inside the relevant sections while keeping all five headings intact.
- Be concise, accurate, and actionable—avoid fluff.`;
}

function isModelNotFoundError(error) {
  const status = error?.status ?? error?.statusCode;
  const rawMessage = typeof error?.message === "string" ? error.message : "";
  const lower = rawMessage.toLowerCase();

  return (
    status === 404 ||
    lower.includes("404") ||
    lower.includes("not_found") ||
    lower.includes("not found") ||
    lower.includes("not supported")
  );
}

function formatApiError(error) {
  const status = error?.status ?? error?.statusCode;
  const rawMessage = typeof error?.message === "string" ? error.message : "";
  const lower = rawMessage.toLowerCase();

  if (isModelNotFoundError(error)) {
    return {
      status: 404,
      message:
        "The configured AI model was not found or is unsupported for this API key. Please verify your Google AI Studio model configuration and try again.",
    };
  }

  if (
    status === 429 ||
    lower.includes("429") ||
    lower.includes("resource_exhausted") ||
    lower.includes("rate limit") ||
    lower.includes("quota")
  ) {
    return {
      status: 429,
      message:
        "Rate limit or API quota exceeded. Please wait a moment before retrying, or check your Google AI Studio usage limits.",
    };
  }

  return {
    status: typeof status === "number" && status >= 400 ? status : 500,
    message: rawMessage || "Failed to generate code review. Please try again.",
  };
}

async function generateReviewStream(ai, userPrompt, systemInstruction) {
  try {
    return await ai.models.generateContentStream({
      model: PRIMARY_MODEL,
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.3,
      },
    });
  } catch (error) {
    if (!isModelNotFoundError(error)) {
      throw error;
    }

    // Automatic fallback when gemini-2.5-flash is unavailable/404 for the key
    return await ai.models.generateContentStream({
      model: FALLBACK_MODEL,
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.3,
      },
    });
  }
}

export async function POST(request) {
  try {
    if (
      !process.env.GEMINI_API_KEY ||
      process.env.GEMINI_API_KEY.trim().length === 0
    ) {
      return Response.json(
        { error: "Server configuration error: Missing GEMINI_API_KEY." },
        { status: 500 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "Invalid request payload. Expected JSON body." },
        { status: 400 }
      );
    }

    const { code, language = "Auto-Detect", reviewMode = "Find Bugs & Edge Cases" } =
      body || {};

    if (!code || typeof code !== "string" || code.trim().length === 0) {
      return Response.json(
        { error: "Input cannot be empty. Please paste some code to review." },
        { status: 400 }
      );
    }

    if (code.length > MAX_CODE_LENGTH) {
      return Response.json(
        { error: "Code exceeds the maximum limit of 8,000 characters." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const systemInstruction = buildSystemInstruction(reviewMode, language);
    const userPrompt = `Review the following ${
      language && language !== "Auto-Detect" ? language : "source"
    } code under the "${reviewMode}" review mode:\n\n\`\`\`\n${code}\n\`\`\``;

    const responseStream = await generateReviewStream(
      ai,
      userPrompt,
      systemInstruction
    );

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of responseStream) {
            const text = typeof chunk?.text === "string" ? chunk.text : "";
            if (text.length > 0) {
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();
        } catch (streamError) {
          controller.error(streamError);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("Code review API error:", error);
    const { status, message } = formatApiError(error);

    return Response.json({ error: message }, { status });
  }
}

