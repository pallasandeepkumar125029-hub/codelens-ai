# CodeLens AI

Live site: https://codelens-ai-app.vercel.app/

A Next.js code review app that takes a code snippet, runs it through Gemini on the server, and streams back a structured review (quality score, bugs, security issues, time/space complexity, and refactored code).

## How it works

The frontend (`app/page.js`) sends your code, selected language, and review mode to `POST /api/review` (`app/api/review/route.js`). The API route calls the `@google/genai` SDK using `GEMINI_API_KEY` from `.env.local` (falling back from `gemini-2.5-flash` to `gemini-3.5-flash-lite` if needed) and streams text chunks back over a `ReadableStream`. On the client, chunks are decoded with `TextDecoder` and rendered in real time with `react-markdown`.

What's included:
- **4 review modes:** Find Bugs & Edge Cases, Optimize Complexity, Security & Best Practices, and Explain Line-by-Line
- **Languages:** Auto-Detect, Python, C++, JavaScript, Java, and SQL
- **Sample snippets:** 3 quick samples in the sidebar (buggy Python loop, O(n²) C++ two-sum, vulnerable SQL query) plus a search box to filter samples and history
- **Session history:** saves the last 3 reviews in `localStorage` so you can reload them without calling the API again
- **Input validation:** checks for empty input and enforces an 8,000-character limit on both the editor and the `/api/review` endpoint

## Project files

```text
app/
  api/review/route.js     # POST /api/review handler (validation, Gemini stream, error handling)
  globals.css             # Tailwind CSS v4 styles
  layout.js               # Root layout and metadata
  page.js                 # Main page state, streaming fetch, AbortController, localStorage history
components/
  CodeEditorCard.js       # Code textarea, language picker, character count, submit button
  Header.js               # Top bar with mobile menu button and filter input
  HistorySection.js       # Last 3 saved reviews
  ReviewOutputCard.js     # Empty state tiles, loading skeleton, error alert, Markdown output
  Sidebar.js              # Review modes and quick sample buttons
lib/
  constants.js            # Languages, review modes, 8000-char limit, sample code snippets
```

## Running locally

You'll need Node.js (18.18+) and a Google AI Studio API key.

1. Clone the repo and install packages:
   ```bash
   git clone https://github.com/pallasandeepkumar125029-hub/codelens-ai.git
   cd codelens-ai
   npm install
   ```

2. Create a `.env.local` file in the project root with your key (`.env*` is already in `.gitignore`):
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

3. Start the dev server:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000`.

You can also run `npm run lint` or `npm run build` to check for lint/build issues.
