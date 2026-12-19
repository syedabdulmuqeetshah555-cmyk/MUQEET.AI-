# Muqeet AI Studio 2.0 — iPhone-first, local-first

Muqeet AI Studio is an independent browser app built around original utilities and task workflows. It does not call ChatGPT, Claude, Gemini, Groq, OpenRouter, or any AI API. No API keys, paid AI subscriptions, accounts, or backend server are required.

## What works without an AI key
- Local chat helper for supported templates, unit conversions, basic arithmetic and guided workflows.
- Original Skills Library: maintenance reports, professional work messages, inspection checklists, Excel tutoring, interview practice, English practice, troubleshooting and study planning.
- Maintenance report builder, unit converter, percentage helper and text cleaner.
- Local document text extraction for supported PDF, DOCX, PPTX, XLSX, CSV, TXT, Markdown, JSON and RTF files.
- Browser-based video conversion with FFmpeg WebAssembly (first use downloads the conversion engine; iPhone memory limits apply).
- Code editor/export, local conversation history and research notes.
- Installable PWA shell for iPhone Safari.

## Important AI limitation
This release is a local-first productivity platform, not a full general-purpose language model. Its built-in chat uses transparent, rule-based workflows. Skills are procedures and templates; they do not create the reasoning ability of a large language model. A powerful fully offline model would require downloading model weights and suitable device hardware. Current iPhones cannot be assumed to run GPT/Claude-class models reliably.

## Run locally
Requires Node.js 20+.

```bash
npm install
npm run dev
```

For a production static build:

```bash
npm run build
npm run preview
```

Deploy the `dist` folder to any static HTTPS host. No environment variables or API keys are needed. The included Render configuration is a static-site deployment, not a paid AI backend. Free hosting providers may have limits and can change their terms.

## Install on iPhone
1. Deploy the static site to an HTTPS address.
2. Open that address in Safari on iPhone.
3. Tap Share → Add to Home Screen → Add.
4. Launch Muqeet AI Studio from the Home Screen.

The app can cache its shell after first successful load. Some optional document/video libraries load on first use and need internet at that time. LocalStorage data is kept in that browser on that device; it is not automatically synced or backed up.

## Privacy
Chat and utilities run in the browser. Files selected for extraction are processed in the browser; this app has no upload endpoint. Avoid using shared/public devices for private files.
