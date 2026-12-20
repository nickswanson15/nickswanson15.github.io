# Nick Swanson

[Personal site](https://nickswanson15.github.io/) · [LinkedIn](https://www.linkedin.com/in/nickswanson15) · [Research](https://nickswanson15.github.io/research/) · [Google Scholar](https://scholar.google.com/citations?user=Kpx1zbUAAAAJ)

This repository contains my site and interactive REST and GraphQL example. Everything runs as static HTML, CSS and browser JavaScript.

Run `python3 -m http.server 8000` from the repository root. Open `http://localhost:8000/` in a browser. No dependencies are required for the site.

## Site guide

| Section | Source | What to look for |
| --- | --- | --- |
| Home and background | [Home](index.html) and [About](about/index.html) | Profile, Payment Risk work and education |
| Projects | [Project index](projects/index.html) and [sorting walkthrough](projects/sorting/index.html) | Links to the repositories and notes on the animations |
| Response calculator | [HTML and JavaScript](projects/api-comparison/index.html) | A small library dataset, response templates and UTF-8 byte counts |
| Writing | [Research index](research/index.html) | Thesis, technical note and proposal with links to the PDFs |
| Photos | [Gallery](gallery/index.html) and [controls](site.js) | Responsive WebP files, keyboard navigation and touch gestures |
| Résumé | [Reader](resume/index.html) and [PDF](resume/nick-swanson.pdf) | In-page zoom, selectable text and a direct download |
| Design | [Stylesheet](style.css) and [wave icon](tide.svg) | Shared typography, responsive layout and navigation |

The site serves [Geist](assets/fonts/geist-license.txt) and [Geist Mono](assets/fonts/geist-mono-license.txt) locally. The résumé page uses [Mozilla PDF.js](https://github.com/mozilla/pdf.js) 6.5.438 under the [Apache License 2.0](resume/pdfjs/LICENSE). The browser can also open the PDF directly.

## Checking a change

1. Serve the repository root so the root-relative CSS and asset URLs resolve. Check the header and profile links at narrow and wide widths.
2. Open the [calculator](https://nickswanson15.github.io/projects/api-comparison/) and change a field selection. The response previews and byte counts should update together.
3. Check the canonical URL of each new page against [sitemap.xml](sitemap.xml). The sitemap also includes published work hosted in other GitHub Pages repositories, so those URLs need the live site.
4. Verify that [robots.txt](robots.txt) points to the live sitemap. Keep the verification files in place when deploying.
