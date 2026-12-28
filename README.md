# latch-site

The launch page for [Latch](https://github.com/krrish612/Latch). One static page built with Next.js and Tailwind CSS. It has no API routes and needs no environment variables.

```bash
npm install
npm run dev
```

Before you commit, run `npm run lint`, `npx tsc --noEmit` and `npm run build`.

- `lib/content.ts` holds the page's facts and links.
- `lib/terminal-steps.ts` holds the setup steps. Check each command against Latch before you change it.
- `lib/snippets.ts` holds the code examples, taken from the Latch README.
- `lib/trace-demo.json` was generated offline by Latch's own `record_conversation()` and `replay()`, with a scripted model.
- `assets/` holds small font subsets for the share image. They contain only the characters in `app/opengraph-image.tsx`, so rebuild them if its text changes.
