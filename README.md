# latch-site

The launch page for [Latch](https://github.com/krrish612/Latch). One static page built with Next.js and Tailwind CSS. It has no API routes and needs no environment variables.

```bash
npm install
npm run dev
```

Before you commit, run `npm run lint`, `npx tsc --noEmit` and `npm run build`.

- `lib/content.ts` holds the page's facts and links.
- `lib/snippets.ts` holds the code examples, taken from the Latch README.
- `lib/trace-demo.json` was generated offline by Latch's own `record_conversation()` and `replay()`, with a scripted model.
