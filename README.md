# Khulegu Tumennast — Portfolio

Personal portfolio of **Khulegu Tumennast**, a Computer Science student at Asia University (Taichung, Taiwan) and full-stack developer working with C#, ASP.NET Core and SQL Server.

**Live site:** https://khulegu1025-ui.github.io/Main-Portfolio/
**Resume (PDF):** [Resume.pdf](Resume.pdf)

---

## About the site

A one-page portfolio built around the concept **"Steppe → Stack"**: a developer from Ulaanbaatar, building in Taichung, who cares about every layer of the stack.

**Sections:** Hero · About · Education · Skills · Work · Contact

### Highlights

- **Generative ridgeline landscape** in the hero (canvas, value noise), with a glow that follows the cursor
- **Variable-weight name**: the hero letters change weight as the cursor gets close
- **Dark / light theme** with a circular reveal (View Transitions API)
- **Scroll effects**: word-by-word statement, count-up stats, a timeline that draws itself
- **Isometric skills stack**: skills grouped into layers, from Interface (L4) to Foundations (L1)
- **Small touches**: magnetic buttons, cursor badge on project cards, live Taichung clock, copy-email toast, credentials lightbox
- **Accessible and fast**: semantic HTML, keyboard friendly, `prefers-reduced-motion` support, content visible without JavaScript, WebP images, no framework runtime

## Tech stack

- Plain **HTML, CSS and JavaScript** (no framework, no build step)
- Native browser APIs: Canvas, IntersectionObserver, View Transitions, CSS scroll-driven animations
- Fonts: Bricolage Grotesque, Instrument Serif, JetBrains Mono (Google Fonts)
- Hosted on **GitHub Pages**

## Project structure

```
index.html              page content (search for "EDIT:" comments)
assets/css/style.css    design tokens at the top, then one block per section
assets/js/main.js       one init function per feature, started in boot()
assets/img/             optimized web images
assets/favicon.svg
resume/resume.html      source of the one-page resume
Resume.pdf              exported resume (linked from "Download CV")
Resume.html, Education.html   redirects from old links
DESIGN.md               design notes: concept, palette, typography, editing guide
```

## Run locally

```bash
python -m http.server 5173
```

Then open http://localhost:5173.

## Update the resume PDF

The resume content must match `index.html`. After editing `resume/resume.html`, re-export it with the local server running:

```bash
"C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --no-pdf-header-footer --print-to-pdf=Resume.pdf http://127.0.0.1:5173/resume/resume.html
```

## Deploy

Push to `main`. GitHub Pages publishes the site automatically.

## Contact

- Email: [khulegu.tumennast@gmail.com](mailto:khulegu.tumennast@gmail.com)
- LinkedIn: [linkedin.com/in/khulgee-tumnee-0a177a3b5](https://www.linkedin.com/in/khulgee-tumnee-0a177a3b5/)
- GitHub: [github.com/khulegu1025-ui](https://github.com/khulegu1025-ui)

Open to software engineering and full-stack internships, and freelance work.

---

© Khulegu Tumennast. Design and code are personal work; please don't reuse the content or images without permission.
