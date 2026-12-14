# ClearBrief — AI Text Summarizer

A simple AI-powered text summarizer built with Next.js, React, and the Gemini API.

## Features

- Paste text and generate a summary.
- Streaming output.
- Loading and error states.
- Input validation with a 12,000-character limit.
- Gemini API key stays on the backend.
- Copy the generated summary.

## Technology

- Next.js + React
- TypeScript + CSS
- Gemini API
- Next.js backend API route
- Vercel

## 1. Requirements

Install Node.js 20.9 or newer and npm.

Check installation:

```bash
node -v
npm -v
```

## 2. Run locally

Open this folder in VS Code. Open its terminal and run:

```bash
npm install
```

Create a file named `.env.local` in the project root. Add your Gemini API key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-3.8-flash
```

Get your API key from [Google AI Studio](https://aistudio.google.com/apikey).

Keep the key private. Do not upload `.env.local` to GitHub.

Start the app:

```bash
npm run dev
```

Open http://localhost:3000.

## 3. Test

1. Paste text and click **Generate summary**.
2. Confirm that the summary appears progressively.
3. Click **Copy summary**.
4. Submit empty input and confirm the validation message appears.
5. Test an input longer than 12,000 characters.
6. If you test an invalid API key, confirm that an error appears. Restore the valid key afterward.

## 4. Push to GitHub

Create an empty repository on GitHub. In the VS Code terminal, run:

```bash
git init
git add .
git commit -m "Build Gemini AI Text Summarizer"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the URL with your own repository URL.

Check that `.env.local` is not included before pushing:

```bash
git status
```

## 5. Deploy on Vercel

1. Sign in at [Vercel](https://vercel.com) using GitHub.
2. Import your GitHub repository.
3. Add these environment variables before deploying:

| Name | Value |
|---|---|
| `GEMINI_API_KEY` | Your Gemini API key |
| `GEMINI_MODEL` | `gemini-3.8-flash` |

4. Click **Deploy**.
5. Open the public URL provided by Vercel.
6. Test the live app with normal text and empty input.

If you change environment variables later, redeploy the project.

## How it works

```text
User enters text
      |
      v
Next.js React frontend
      |
      | POST /api/summarize
      v
Next.js backend route
      |
      | Reads GEMINI_API_KEY securely
      v
Gemini API (streamGenerateContent)
      |
      | Streams text chunks
      v
Frontend displays the summary
```

## Main files

| File | Purpose |
|---|---|
| `app/page.tsx` | Text input, summary output, loading and error states |
| `app/api/summarize/route.ts` | Validates input and calls Gemini from the backend |
| `app/globals.css` | Page styling |
| `app/layout.tsx` | Root layout and page metadata |
| `.env.example` | Required environment variable names |
| `.gitignore` | Excludes secret and build files |

The API key is stored only in server environment variables. It is not included in frontend code or returned to the browser.

For a public production application, add rate limiting and abuse protection before allowing unrestricted use.
