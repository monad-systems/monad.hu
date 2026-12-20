monad.systems website

## Runtime & Tooling Baseline

- Next.js 16 (Pages Router, static export)
- React 19
- ESLint 10 with flat config (`eslint.config.mjs`)
- Node.js current LTS recommended (supported: 20.19+, 22.13+, or 24+)

Linting uses Espree for JavaScript and JSX because Next's bundled Babel parser does
not yet implement ESLint 10's required ScopeManager API. Next's rule configuration
is retained, including its compatibility wrappers for React and import rules.
Scoped npm overrides allow the React, import, and accessibility plugins to use
ESLint 10 despite their older peer ranges. Remove these workarounds when the
upstream parser and plugins support ESLint 10.

## Development

```bash
npm install
npm run dev
```

Set `PORT` in `.env.local` to change the local dev/start port, for example:

```bash
PORT=3010
```

## Quality checks

```bash
npm run lint
npm run build
npm audit --omit=dev
```

`next.config.js` is set to `output: 'export'`, so `npm run build` also produces static output in `out/`.

Because the site is statically exported, server-level 301 redirects are not available on GitHub Pages.
The deploy workflow rewrites all exported `/en/*.html` pages into canonical redirect pages that immediately
forward to clean English URLs (for example, `/en/posts/slug` -> `/posts/slug`).

The deploy workflow also runs `scripts/generate-sitemap-and-feed.mjs`, which writes `sitemap.xml` and the
English RSS feed (`feed.xml`) into `out/` from the pages and `posts/` front matter. The public origin
(`https://monad.hu`) lives in `lib/site.js`, which also builds canonical and `hreflang` links, Open Graph
URLs, and JSON-LD structured data; keep the script's copy of the origin in sync with it.

The same script writes `llms.txt` (the [llmstxt.org](https://llmstxt.org) format) into `out/`. Titles and meta
descriptions are read back from the exported HTML and post front matter, so the file repeats what the pages already
publish and adds no copy of its own. After the Pages deploy, `scripts/ping-indexnow.mjs` submits every URL in
`sitemap.xml` to [IndexNow](https://www.indexnow.org) so Bing and the search products built on it hear about changes.
The key lives in `public/<key>.txt` and in the workflow's `INDEXNOW_KEY`; it is public by design, not a secret. The
step uses `continue-on-error`, so a failed ping never fails the deploy. To rotate the key, change both. Preview the
request without sending it with `INDEXNOW_KEY=<key> node scripts/ping-indexnow.mjs --dry-run` after a build.

## Posts authoring

Posts are markdown files in `posts/`.

```yaml
---
title: 'Your post title'
date: '2026-03-19'
lead: 'Short summary'
metaDescription: 'SEO description'
---
```

Notes:

- Mermaid blocks are rendered as figures, and headings like `Visual: ...` become `figcaption` text with the `Visual:` prefix removed.
  Mermaid loads only when the first diagram nears the viewport, so it costs nothing on first paint.
- English is canonical. `posts/hu/<slug>.md` is optional; a missing translation falls back to the English text with a notice.
- The `image` cover (a 1200×630 JPEG in `public/images/posts/`) is also the Open Graph image. After adding or
  replacing one, run `node scripts/generate-cover-webp.mjs` and commit the `.webp` it writes next to it; the page
  serves the WebP (about a fifth of the size) when it exists and the JPEG otherwise.
- A translated cover sits next to the English one as `<slug>-<locale>.jpg` (for example `<slug>-hu.jpg`) and needs no
  front matter change: the translated post uses it when the file exists and the English cover otherwise.

## Share cards

Pages that are not posts get their link preview from `getPageOgImage(page, locale)` in `lib/site.js`. The cards
are 1200×630 PNGs in `public/images/share/`, one per page and language, each with alt text in its own language.
A page without its own card gets the homepage card of its canonical locale: `og_1200_630.png` in English,
`images/share/home-hu.png` in Hungarian. LinkedIn and Facebook cache previews, so give a changed card a new file
name or re-scrape the page in their post inspectors.

## Fonts

Open Sans is the one webfont, self-hosted from `styles/fonts/` and declared in `styles/fonts.css` with a
metric-matched Arial fallback. Each weight (400/500/600/700) is subset to Latin-1 plus ő ű Ő Ű and common
punctuation, about 20 KB, so Hungarian copy never pulls a latin-ext file. Labels and eyebrows are Open Sans 600
caps (`--font-label`); `--font-mono` is web-safe and for code only, nothing is downloaded for it. This follows
the MONAD Design System (Nov 2026). Re-run `node scripts/subset-open-sans.mjs` (needs
`pip install fonttools brotli`) after upgrading `@expo-google-fonts/open-sans`.

### Hungarian copy

Hungarian text follows MONAD's copy rules, which are kept outside this repository:
site pages address readers formally, blog posts use the inclusive first person plural,
engineering terms such as contract, observability and review stay in English, and
calques from English get rewritten.

## Analytics

Page views are tracked with [Umami](https://umami.is/), which is cookie-free. The script is only
included when `NEXT_PUBLIC_UMAMI_WEBSITE_ID` is set at build time, and it only counts visits on
`monad.hu`, so local builds are never tracked. Set `NEXT_PUBLIC_UMAMI_SCRIPT_URL` as well when
using a self-hosted Umami instance; it defaults to Umami Cloud.

The script also reports Core Web Vitals (LCP, INP, CLS, FCP, TTFB) through `data-performance`,
which needs Umami 3.1 or later. They appear under the site's Performance tab in Umami. Search
Console's Core Web Vitals report is separate: Google fills it from Chrome UX Report field data,
and nothing on the site feeds it.

For GitHub Pages deployment, add both as repository secrets (the script URL is optional).

Custom events: `get-in-touch-click`, `review-cta-click` (homepage buttons to the review page), and
`contact-form-sent`.

## Contact form

The homepage contact form uses [ALTCHA](https://altcha.org), a proof-of-work
bot check, instead of Google reCAPTCHA: no third-party scripts, cookies or
requests. The widget solves a short puzzle in Web Workers while the visitor
fills in the form, and the form posts the result together with the message to
the contact endpoint, which issues and verifies the challenges.

The endpoint is not part of this repository. The site only needs its public
base URL at build time:

- `NEXT_PUBLIC_CONTACT_API_URL`: base URL of the contact endpoint, without a
  trailing slash. Unset, the form renders as unavailable and points visitors to
  office@monad.hu.

For GitHub Pages deployment, add it as a repository secret.
