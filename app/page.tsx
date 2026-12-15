"use client";

import { useState } from "react";
import Link from "next/link";

const MAX_CHARACTERS = 12000;

export default function Home() {
  const [input, setInput] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function generateSummary() {
    setError("");
    setSummary("");
    setCopied(false);

    const trimmedText = input.trim();
    if (!trimmedText) {
      setError("Please paste some text before generating a summary.");
      return;
    }
    if (trimmedText.length > MAX_CHARACTERS) {
      setError(`Please keep your text under ${MAX_CHARACTERS.toLocaleString()} characters.`);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmedText }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      if (!response.body) {
        throw new Error("Your browser could not read the response stream.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        setSummary((current) => current + decoder.decode(value, { stream: true }));
      }
      setSummary((current) => current + decoder.decode());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copySummary() {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Could not copy automatically. Please select and copy the summary.");
    }
  }

  return (
    <main className="page-shell">
      <nav className="topbar">
        <Link className="brand" href="/">
          <span className="brand-mark">C</span>
          <span>ClearBrief</span>
       </Link>
        <span className="top-note">AI-powered writing tool</span>
      </nav>

      <section className="hero">
        <div className="eyebrow"><span className="sparkle">✦</span> YOUR READING ASSISTANT</div>
        <h1>Less reading.<br /><span>More understanding.</span></h1>
        <p className="hero-copy">
          Turn lengthy articles, notes, and documents into clear summaries.
          Paste your text and let AI do the heavy lifting.
        </p>
      </section>

      <section className="workspace" aria-label="Text summarizer">
        <div className="panel input-panel">
          <div className="panel-heading">
            <div>
              <span className="step-label">STEP 01</span>
              <h2>Your text</h2>
            </div>
            <span className="soft-tag">INPUT</span>
          </div>
          <label className="sr-only" htmlFor="source-text">Paste the text to summarize</label>
          <textarea
            id="source-text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Paste an article, lecture notes, report, or any text you want to understand quickly..."
            maxLength={MAX_CHARACTERS}
            disabled={loading}
          />
          <div className="input-footer">
            <span>{input.length.toLocaleString()} / {MAX_CHARACTERS.toLocaleString()} characters</span>
            <button className="clear-button" onClick={() => { setInput(""); setSummary(""); setError(""); }} disabled={loading}>
              Clear text
            </button>
          </div>
          <button className="generate-button" onClick={generateSummary} disabled={loading}>
            {loading ? <><span className="spinner" /> Generating summary...</> : <>Generate summary <span>→</span></>}
          </button>
          <p className="privacy-note"><span>🔒</span> Your text is processed securely through the server.</p>
        </div>

        <div className="panel output-panel">
          <div className="panel-heading">
            <div>
              <span className="step-label">STEP 02</span>
              <h2>Your summary</h2>
            </div>
            <span className="soft-tag output-tag">OUTPUT</span>
          </div>
          <div className={`summary-area ${summary ? "has-summary" : ""}`} aria-live="polite">
            {summary ? (
              <p className="summary-text">{summary}{loading && <span className="cursor">▍</span>}</p>
            ) : loading ? (
              <div className="empty-state">
                <span className="loading-orb"><span /></span>
                <strong>Reading your text...</strong>
                <span>Your summary will appear here as it is generated.</span>
              </div>
            ) : (
              <div className="empty-state">
                <div className="document-icon">▤</div>
                <strong>Your summary will appear here</strong>
                <span>Add your text on the left and select Generate summary.</span>
              </div>
            )}
          </div>
          <div className="output-footer">
            <span>{summary ? `${summary.trim().split(/\s+/).filter(Boolean).length} words` : "AI-generated result"}</span>
            <button className="copy-button" onClick={copySummary} disabled={!summary || loading}>
              {copied ? "Copied ✓" : "Copy summary"}
            </button>
          </div>
        </div>
      </section>

      {error && <div className="error-message" role="alert"><span>!</span>{error}</div>}

      <footer className="footer">
        <span>ClearBrief</span>
        <span>Built with Next.js & OpenAI</span>
      </footer>
    </main>
  );
}
