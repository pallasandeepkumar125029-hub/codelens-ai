# CodeLens AI

🔗 **Live App:** [https://codelens-ai-app.vercel.app/](https://codelens-ai-app.vercel.app/)

**CodeLens AI** is a full-stack AI-powered code review and optimization web application built with Next.js (App Router), Tailwind CSS, and the Google GenAI SDK.

Developers can open the [live application](https://codelens-ai-app.vercel.app/), paste source code in multiple languages, pick a review focus, and receive structured, real-time streaming feedback covering code quality scoring, bug and edge-case detection, security checks, Big-O complexity analysis, and refactored code—without leaving a clean dashboard workspace.

---

## Key Features

- **Real-Time Streaming Reviews:** Tokens stream directly from the server to the browser as they are generated, with instant Markdown and code-block rendering.
- **Code Quality Assessment:** Every review begins with a numeric score out of `10` (for example, `7.5 / 10 — Good`) alongside a concise one-sentence verdict.
- **Bug & Logical Error Detection:** Highlights off-by-one loops, null/undefined edge cases, zero-division traps, and unexpected type behavior with concrete failing inputs.
- **Security Vulnerability Checks:** Flags injection risks (such as SQL string concatenation), unsafe input handling, and common production security pitfalls.
- **Complexity & Performance Analysis:** Evaluates original and refactored time and space complexity in Big-O notation and suggests practical optimizations.
- **Refactored Production-Ready Code:** Outputs a clean, improved version of the submitted snippet ready to copy via the one-click **Copy Review** button.
- **Multi-Language Support:** Supports `Auto-Detect`, `Python`, `C++`, `JavaScript`, `Java`, and `SQL`.
- **Four Specialized Review Modes:**
  - *Find Bugs & Edge Cases*
  - *Optimize Complexity*
  - *Security & Best Practices*
  - *Explain Line-by-Line*
- **Quick Sample Snippets:** Built-in one-click samples (*Buggy Python Loop*, *Slow C++ Array*, *Vulnerable SQL Query*) plus a top-bar search input to filter samples and history.
- **Recent Session History:** Persists the last 3 completed reviews in browser `localStorage` so previous runs can be revisited without re-running API calls.
- **Client & Server Input Validation:** Enforces non-empty input checks and an 8,000-character maximum on both the UI and the API endpoint.

---

## Tech Stack & Architecture

- **Frontend:** Next.js 16 (App Router, JavaScript), React 19, Tailwind CSS v4, `react-markdown`, `lucide-react`
- **Backend:** Next.js Route Handler (`POST /api/review`) streaming UTF-8 text chunks over a Web `ReadableStream`
- **AI Integration:** Official Google GenAI SDK (`@google/genai`) configured exclusively on the server using `GEMINI_API_KEY`, with `gemini-2.5-flash` as the primary model and automatic fallback to `gemini-3.5-flash-lite` if the primary model is unavailable for a key

### Request Flow

1. The client submits `{ code, language, reviewMode }` from `app/page.js` to `POST /api/review` using `fetch` and `AbortController`.
2. `app/api/review/route.js` validates the payload, constructs a mode-specific system instruction, and opens a streaming request through `@google/genai`.
3. Chunks are encoded with `TextEncoder` and piped through a `ReadableStream` back to `ReviewOutputCard.js`, where `react-markdown` renders formatted headings, inline code pills, and syntax-styled code blocks as chunks arrive.

---

## Project Folder Structure

```text
├── app/
│   ├── api/
│   │   └── review/
│   │       └── route.js        # Server-only POST /api/review handler with validation, model fallback, and streaming
│   ├── globals.css             # Tailwind CSS v4 setup, theme font variables, and base workspace styling
│   ├── layout.js               # Root layout and HTML metadata configuration
│   └── page.js                 # Main dashboard workspace, streaming reader, hero banner, and session history state
├── components/
│   ├── CodeEditorCard.js       # Source code textarea, language dropdown, character counter, and validation controls
│   ├── Header.js               # Top navigation bar with mobile drawer toggle, filter input, and status indicator
│   ├── HistorySection.js       # Clickable cards for revisiting the last 3 completed review sessions
│   ├── ReviewOutputCard.js     # Dynamic review panel handling empty, loading, error, and live Markdown states
│   └── Sidebar.js              # Fixed desktop sidebar / mobile drawer for Review Modes and Quick Samples
├── lib/
│   └── constants.js            # Supported languages, review mode definitions, character limit, and sample snippets
├── .env.local                  # Local environment variables (gitignored; stores GEMINI_API_KEY)
├── .gitignore                  # Excludes .env*, node_modules, and .next build artifacts
├── eslint.config.mjs           # ESLint configuration using eslint-config-next
├── jsconfig.json               # Path alias configuration (@/*)
├── next.config.mjs             # Next.js configuration
├── package.json                # Project dependencies and npm scripts
└── postcss.config.mjs          # PostCSS configuration for Tailwind CSS v4
```

---

## Deployment

**CodeLens AI** is deployed in production on **Vercel** at [https://codelens-ai-app.vercel.app/](https://codelens-ai-app.vercel.app/).

- **Server-Side Secrets:** `GEMINI_API_KEY` is stored as an encrypted Vercel environment variable and accessed only on the server inside `app/api/review/route.js`.
- **Automatic Builds:** Production builds run `next build` on Vercel with zero client-side exposure of API credentials.

---

## Local Development Setup

### Prerequisites

- **Node.js** 18.18+ (tested with Node 24)
- A **Google AI Studio API key**

### 1. Clone the Repository

```bash
git clone https://github.com/pallasandeepkumar125029-hub/CodeLens-AI---App.git
cd CodeLens-AI---App
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root and add your Google AI Studio API key:

```env
GEMINI_API_KEY=your_google_ai_studio_key_here
```

### 4. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Optional Production Checks

```bash
npm run lint
npm run build
npm run start
```

---

## Security & Validation Highlights

- **Server-Side API Key Isolation:** `GEMINI_API_KEY` is read solely inside `app/api/review/route.js`. No `NEXT_PUBLIC_` prefix is used, so credentials are never bundled into client JavaScript.
- **Git Secret Protection:** `.gitignore` explicitly ignores `.env*`, `/node_modules`, and `/.next/` so local secrets and dependencies are never committed.
- **Dual-Layer Input Validation:**
  - **Client-side (`CodeEditorCard.js`):** Tracks live character counts against the `8,000`-character cap and disables submission when input is empty or over limit.
  - **Server-side (`route.js`):** Rejects malformed JSON, empty/whitespace-only code, and payloads exceeding `8,000` characters with HTTP `400` JSON errors before invoking the AI SDK.
- **Graceful Error Handling:** Missing server configuration (`500`), unsupported model errors (`404`, with automatic fallback to `gemini-3.5-flash-lite`), and rate-limit/quota errors (`429`) return clear JSON messages rendered in a dismissible alert banner.

