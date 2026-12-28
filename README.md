# latch-site

The launch page for [Latch](https://github.com/krrish612/Latch), a small Python layer that lets language models call typed Python functions. It is one static page, open source and non-commercial, built with Next.js 16, React 19, Tailwind CSS 4 and TypeScript.

## What's on the page

- **Hero:** a diagram of one turn of the Latch loop, with an OK path and a fault path you can play and pause.
- **Get started:** eight setup steps for PowerShell, bash/zsh and CMD, with copy buttons and fixes for common problems.
- **How it works:** four drawings: argument checks, call scheduling, timeouts and retries, and trace redaction. The scheduler is a simulation.
- **Code:** three Python examples.
- **Trace & drift:** a recorded conversation to step through, and a switch that shows how a replay reports a changed tool result.
- **Status:** what has and has not been tested for each provider, the faults found and fixed, and links to Latch's decision records.

The header has a light/dark switch and a snowfall switch. Panels show a short skeleton when you change tabs. If your system asks for reduced motion, animations stop and snow starts switched off.

## Run it locally

You need Git and Node.js 20.19+, 22.13+ or 24+. That range comes from ESLint 10; Next.js alone needs 20.9 or newer.

```bash
git clone https://github.com/krrish612/latch-site.git
cd latch-site
npm install
npm run dev
```

Open <http://localhost:3000>.

To see the production build, stop the dev server and run:

```bash
npm run build
npm run start
```

`next/font` fetches the page fonts from Google when they are not cached, so the first run needs a network connection. Visitors get the fonts from the site itself.

## Checks

Run these before you commit. There is no test suite.

```bash
npm run lint
npm run build
npx tsc --noEmit
```

Run `tsc` after the build, not during it, because it reads type files that Next.js generates.

## Repository structure

| Path | Role |
|---|---|
| `app/page.tsx` | The page: header, hero, sections and footer |
| `app/layout.tsx` | Fonts, metadata and the script that sets the theme and snow before the first paint |
| `app/globals.css` | Colours for both themes, and the CSS animations |
| `app/opengraph-image.tsx` | The 1200×630 share image, built as a static PNG |
| `components/` | The interactive parts, such as `terminal-guide.tsx`, `code-tabs.tsx`, `trace-demo.tsx`, `state-schematic.tsx`, `subsystem-graphics.tsx`, `theme-toggle.tsx` and `snowfall.tsx` |
| `lib/content.ts` | Links, test and tool versions, faults, provider status and the decision record list |
| `lib/terminal-steps.ts` | The setup steps for each shell |
| `lib/snippets.ts` | The Python examples |
| `lib/trace-demo.json` | The data behind the trace section |
| `lib/highlight.tsx` | A small highlighter for the Python, JSON and shell on this page |
| `lib/theme.ts` | Storage keys and the script that runs before the first paint |
| `assets/` | Font subsets for the share image, with their licences |
| `instrumentation-client.ts` | In development only, keeps browser extension crashes out of the Next.js error overlay |

### Where the examples come from

- **`lib/snippets.ts`:** the Groq and Anthropic code is copied from the Latch README, with some blocks joined so that each example has its imports. The README has no full OpenAI example, so those lines were written for this site from its notes.
- **Not run live:** the OpenAI example, which uses `gpt-5.6-terra`, has never been sent to the real API. No Anthropic call has completed either.
- **`lib/trace-demo.json`:** generated offline with Latch's own `record_conversation()` and `replay()`, and a scripted model in place of a real one.

### Share image fonts

The three `.ttf` files in `assets/` are subsets of Newsreader and IBM Plex Mono. They hold only the characters that `app/opengraph-image.tsx` draws. If you change that text, any new character needs a new subset. The subsets are prebuilt, and this repo has no script to rebuild them.

## Runtime and deployment

- `/` and the share image are built ahead of time. There are no API routes.
- No environment variables are needed. On Vercel, `app/layout.tsx` reads `VERCEL_PROJECT_PRODUCTION_URL`, or else `VERCEL_URL`, to build the share links. Vercel can set both for you.
- The page saves two choices in `localStorage`: `latch-theme` (`light` or `dark`) and `latch-snow` (`on` or `off`). It has no analytics and sets no cookies.

To deploy, import the repo in Vercel and keep the default Next.js settings. On another host, the share links use `http://localhost:3000` until you change `metadataBase` in `app/layout.tsx`.

## Keeping it in step with Latch

The page describes Latch v0.1 at commit `2c2e5c1`. When Latch changes:

- [ ] Update versions, faults and provider status in `lib/content.ts`.
- [ ] Run each command in `lib/terminal-steps.ts` against the new Latch before changing it.
- [ ] Compare `lib/snippets.ts` with the Latch README.
- [ ] Generate `lib/trace-demo.json` again if the trace format or `get_weather` changed.
- [ ] Update the commit in `app/page.tsx`, `lib/snippets.ts` and `lib/terminal-steps.ts`.

The `latch` package on PyPI belongs to LatchBio and is a different project. Install Latch from its GitHub repo.

## License

This repo has no license file yet. The MIT license named on the page is [Latch's](https://github.com/krrish612/Latch/blob/main/LICENSE). The fonts in `assets/` are under the SIL Open Font License; see `assets/OFL-newsreader.txt` and `assets/OFL-ibmplexmono.txt`.
