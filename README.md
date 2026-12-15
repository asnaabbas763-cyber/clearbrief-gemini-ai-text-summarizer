# ClearBrief – AI Text Summarizer

ClearBrief is an AI-powered text summarization web application that converts lengthy text into short, clear, and easy-to-understand summaries using the Google Gemini API.

## Features
- Summarizes lengthy text into concise summaries.
- Displays generated summaries through streaming output.
- Provides loading and error messages.
- Supports text input up to 12,000 characters.
- Allows users to copy generated summaries.
- Keeps the Gemini API key secure on the backend.

## Technologies Used
- Next.js
- React
- TypeScript
- CSS
- Google Gemini API

## How It Works
Users enter text into the application and click the Generate Summary button. The text is sent to the Next.js backend API route, which communicates with the Google Gemini API. The generated summary is streamed back and displayed in the application.
Demo link: https://clearbrief-gemini-ai-text-summarize-ruby.vercel.app/

## Project Purpose
The purpose of ClearBrief is to make reading and understanding lengthy content easier by providing quick, clear, and meaningful summaries.
