# Portfolio — design notes & editing guide

## 1. Concept: "Steppe → Stack"

The site tells one story: **a developer from Ulaanbaatar, building in Taichung, who cares about every layer of the stack.** Every creative decision supports that story.

| Idea | Where it shows up |
|---|---|
| **The steppe.** The hills behind Ulaanbaatar in your photo become a generative *ridgeline landscape*: layered lines that drift slowly and rise under the cursor. | Hero canvas, the logo mark, the favicon |
| **The stack.** Full-stack work is shown as layers you can see: an isometric stack of plates, L4 Interface → L1 Foundations. | Skills section |
| **The engineer's notebook.** Mono labels, numbered sections (`01 — About`), a blueprint grid behind the project art, and a C# class as a business card. | Whole site |
| **Editorial confidence.** Huge type, lots of space, one strong accent. It reads like a magazine spread, not a resume. | Whole site |

The first three seconds are the name rising out of a mask in giant type, the landscape fading in underneath, and the accent glow following your mouse. That is the moment that makes people say "this looks really good."

## 2. Colour palette

One accent, warm neutrals and nothing else, so the accent always means something: "look here" or "click this."

| Token | Dark ("Ink & Ember") | Light ("Paper & Brick") | Use |
|---|---|---|---|
| `--bg` | `#0C0C0B` | `#F2EFE8` | Page background (warm, never pure black or white) |
| `--bg-elev` | `#151513` | `#FBFAF6` | Cards |
| `--fg` | `#EEEBE4` (16.4:1) | `#141412` (16:1) | Main text |
| `--fg-muted` | `#A19D94` (7.2:1) | `#5C5850` (6.2:1) | Secondary text |
| `--accent` | `#FF5533` Ember (6.2:1) | `#C2330F` Brick (4.9:1) | Links, highlights, CTAs |
| `--gold` | `#E3B458` | `#8A6100` | Tiny touches only (code strings), a nod to the Soyombo gold |
| `--ok` | `#3DDC84` | `#1A8F4C` | The "available" status dot |

The numbers in brackets are WCAG contrast ratios against the background. Every text colour passes AA. The ember red carries your old brand colour (`#b74b4b`) forward, but brighter and more confident.

## 3. Typography

| Role | Font | Why |
|---|---|---|
| Display + body | **Bricolage Grotesque** (variable: weight 200–800, width 75–100) | Characterful but very readable grotesk. The variable weight axis powers the hero letter effect. |
| Accent | **Instrument Serif** *Italic* | The elegant italic words (*database*, *last pixel*). The contrast between serif and sans is a 2025–26 editorial signature. |
| Labels + code | **JetBrains Mono** | Engineering flavour for metadata, dates and the C# card. |

Sizes are fluid (`clamp()`), so they scale smoothly from phone to 4K. The scale tokens live at the top of `style.css` (`--step--1` … `--step-hero`).

## 4. Signature details (creative but not gimmicky)

1. **Ridgeline landscape** (hero): 30 noise-generated hills drawn on a canvas. Nearer hills hide farther ones; an accent glow follows the cursor. It pauses off-screen.
2. **Variable-weight name**: letters get thinner as the cursor gets close. This only works because of the variable font.
3. **Word-by-word statement**: the About sentence lights up as you scroll through it.
4. **Count-up stats**: Top 1.3% · 100/100 · 512 hrs · 91.7%.
5. **Self-drawing timeline**: the rail fills with accent and the dots light up as you scroll.
6. **Isometric stack**: hovering a skill layer lifts its plate. When idle, it cycles on its own.
7. **Project illustrations as mini-UIs**: an exam screen for lever.mn and a terminal for the open freelance slot. They animate on hover (the timer ring fills, the question grid lights up). The two cards sit in full-width rows, the second one mirrored.
8. **Cursor badge**: a "Visit ↗" / "Code ↗" bubble follows the mouse over project cards.
9. **Circular theme switch**: the new theme grows as a circle out of the toggle (View Transitions API).
10. **Small touches**: live Taichung clock, pulsing availability dot, rotating "Open to work" badge, magnetic buttons, a DevTools console greeting, and a giant fading footer wordmark.

Guard rails: all motion is switched off under *Reduced motion*, cursor effects only run with a mouse, and with JavaScript off every bit of content is still visible.

## 5. Tech choice: plain HTML + CSS + JS (recommended)

I recommend staying framework-free rather than moving to React or Next.js:

- **GitHub Pages ready**: no build step, so you just push.
- **Fast**: about 136 KB of code plus about 72 KB for the portrait, with no framework runtime. Images are WebP and lazy-loaded.
- **Easy to maintain**: one HTML file, one CSS file, one JS file, each with a table of contents and comments.
- Every effect above is done with native APIs (Canvas, IntersectionObserver, View Transitions, CSS scroll-driven animations), so no GSAP or Framer Motion is needed.

Move to Next.js only if you add many case-study pages or a blog.

## 6. Files

```
index.html              content (look for "EDIT:" comments)
assets/css/style.css    design tokens at the top, then one block per section
assets/js/main.js       one init function per feature; toggle them in boot()
assets/img/             optimized images (web copies of /pictures)
assets/favicon.svg
Resume.pdf              the CV behind both "Download CV" buttons (exported from resume/resume.html)
resume/resume.html      one-page resume source — keep it identical in content to index.html
Resume.html, Education.html   redirect old links to index.html
```

## 7. Common edits

- **Change any text**: search `index.html` for `EDIT:`.
- **Change colours**: edit the tokens in section 0 of `style.css`. Change both the dark and the light block.
- **Add a project**: copy one `<article class="project">` block. To use a screenshot instead of the illustration, replace the `<svg>` inside `.project-media` with `<img src="assets/img/shot.webp" width="1280" height="800" alt="…" loading="lazy">` (a 16:10 image works best).
- **Project row order**: new rows copy the lever.mn `<article>`; alternate them by adding `project--reverse`. Keep the open slot last and renumber the `project-meta` numbers.
- **Promote a skill**: change `class="chip"` to `class="chip chip--core"`.
- **Add a timeline entry**: copy one `<li class="tl-item">`. Put `is-current` on the entry you are doing now.
- **Turn an effect off**: delete its line in `boot()` at the bottom of `main.js`.
- **Tune the landscape**: change `SPEED` and `HEIGHT` at the top of `initRidges()`, and the line count in `resize()`.

## 8. Preview & deploy

- Local preview: `python -m http.server 5173`, then open http://localhost:5173
- Deploy: commit and push to `main`. With GitHub Pages enabled, the site will be live at
  `https://khulegu1025-ui.github.io/Main-Portfolio/`. The old `Resume.html#home` link redirects there.

## 9. Resume

`Resume.pdf` is generated from `resume/resume.html` (A4, single column, ATS-friendly: real text, standard headings, native bullets, no tables or icons). **Every fact in it must match index.html** — when you change one, change the other, then re-export with the local server running:

```
"C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --no-pdf-header-footer --print-to-pdf=Resume.pdf http://127.0.0.1:5173/resume/resume.html
```

## 10. Ideas for later

- **Real case studies**: one page per project (problem → approach → result, with screenshots). This is the single biggest upgrade for recruiters.
- **Social share image**: a 1200×630 card with your name over the ridgelines, for LinkedIn and Discord previews. The portrait is used for now.
- **Language switch (EN / MN / 中文)**: shows off the trilingual profile.
- **"Now" strip**: a single line, such as "Currently: building X with ASP.NET Core 9", that you update monthly so the site feels alive.
- **Contact form**: [Formspree](https://formspree.io) works on a static site. The big email link is deliberately the main action for now.
- **Privacy-friendly analytics** (GoatCounter or Plausible), so you can see when recruiters visit.
