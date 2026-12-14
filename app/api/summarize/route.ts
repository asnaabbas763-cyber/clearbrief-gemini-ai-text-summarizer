import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_CHARACTERS = 12000;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const text = typeof body.text === "string" ? body.text.trim() : "";

    if (!text) {
      return NextResponse.json({ error: "Text cannot be empty." }, { status: 400 });
    }

    if (text.length > MAX_CHARACTERS) {
      return NextResponse.json(
        { error: `Text must be ${MAX_CHARACTERS.toLocaleString()} characters or fewer.` },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is missing. Add GEMINI_API_KEY to your environment variables." },
        { status: 500 }
      );
    }

    const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text:
                    "Summarize the following text in clear, simple language. Keep the main ideas and important facts. Use a short heading and bullet points where useful. Do not add information that is not in the original text.\n\n" +
                    text,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.4,
          },
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorBody = await geminiResponse.json().catch(() => null);
      const message =
        errorBody?.error?.message || "Gemini could not process your request.";
      return NextResponse.json({ error: message }, { status: geminiResponse.status });
    }

    if (!geminiResponse.body) {
      return NextResponse.json(
        { error: "Gemini did not return a response stream." },
        { status: 502 }
      );
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const reader = geminiResponse.body.getReader();

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let buffer = "";

        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() ?? "";

            for (const line of lines) {
              if (!line.startsWith("data:")) continue;

              const payload = line.slice(5).trim();
              if (!payload || payload === "[DONE]") continue;

              try {
                const chunk = JSON.parse(payload);
                const parts = chunk.candidates?.[0]?.content?.parts ?? [];
                for (const part of parts) {
                  if (typeof part.text === "string") {
                    controller.enqueue(encoder.encode(part.text));
                  }
                }
              } catch {
                // Ignore incomplete SSE messages.
              }
            }
          }

          controller.close();
        } catch {
          controller.error(new Error("The summary stream was interrupted."));
        } finally {
          reader.releaseLock();
        }
      },
      cancel() {
        reader.cancel();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request. Please refresh the page and try again." },
      { status: 400 }
    );
  }
}
