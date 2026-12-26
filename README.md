# orafdev.tech

The website of ORAFDEV, a web development studio. It is live at **[orafdev.tech](https://orafdev.tech)** in English and at **[orafdev.tech/ar](https://orafdev.tech/ar/)** in Arabic.

It is written in plain HTML, CSS and JavaScript, with no framework and no bundler. The only library is [three.js](https://threejs.org), used for the 3D scene at the top of the home page.

![ORAFDEV: websites, web apps and custom software systems](assets/img/og-image.png)

## What is in it

- **3D hero scene** in three.js. It starts only after the first paint, so the text is never held back by the graphics.
- **Silk background** in raw WebGL. The ribbon is placed on the GPU from a few values, so a frame costs two draw calls.
- **English and Arabic as real pages.** Arabic has its own addresses under `/ar/` and a right-to-left layout, so search engines can index it and a shared link opens in the right language.
- **Light and dark themes**, with an ink-spread switch built on the View Transitions API.
- **Case studies** for the studio's projects, and a short brief form that opens WhatsApp or email with the message already written.
- **Search set-up:** structured data (JSON-LD), `hreflang` links and a generated sitemap.

## How the Arabic pages are made

The English pages are the source. `tools/build-ar.mjs` joins them with the dictionary in `assets/js/i18n.js` and writes the pages under `/ar/`, the few Arabic strings the scripts need, and `sitemap.xml`.

If an English text has no Arabic version, the script lists it and exits with an error, so a missing translation is caught before publishing.

```bash
node tools/build-ar.mjs
```

Run it after every change to an English page or to the dictionary. Do not edit `/ar/` or `assets/js/ar.js` by hand.

## Keeping it fast

The site has a lot of motion, so most of the engineering went into making it cheap to draw.

- **The biggest cause of lag was animation nobody could see.** Endless CSS animations in sections already scrolled past kept running, and the browser restyled them on every frame. In a test of the projects section with the processor slowed six times to imitate a phone, pausing them took main-thread work from 17.5 ms to 2.3 ms per frame. With the fix in place, scrolling went from 38-40 to 59 frames per second in the same kind of test, and the design did not change.
- **Decorative lights rest while the page is scrolling** and start again when it stops.
- **There is a fallback for every heavy effect.** Without WebGL or a graphics card, the page keeps still images. Visitors who ask for reduced motion get a calmer page.

## Run it locally

You need any static file server, opened at the root of the project:

```bash
git clone https://github.com/OmarShawqi22/orafdev.git
cd orafdev
python -m http.server 8000
```

Then open `http://localhost:8000`. Node.js is needed only for the Arabic build script.

## Where things are

| Path | What it holds |
|---|---|
| `index.html`, `work/`, `privacy.html` | English pages |
| `ar/` | Arabic pages (generated) |
| `assets/css/styles.css` | All styles and both themes |
| `assets/js/main.js` | Navigation, scroll effects, reviews, brief form |
| `assets/js/hero3d.js` | 3D hero scene (three.js) |
| `assets/js/silk3d.js` | Silk background (WebGL) |
| `assets/js/config.js` | Contact details, project links and reviews |
| `assets/js/i18n.js` | Arabic dictionary |
| `tools/build-ar.mjs` | Builds the Arabic pages and the sitemap |

The site is hosted on GitHub Pages.

## About

Built by [Omar Shawqi](https://omarshawqi.dev), founder of ORAFDEV, with [Claude Code](https://claude.com/claude-code) as the coding assistant: planning a change, reviewing the code, testing it in the browser, and undoing it when it does not hold up.

This repository contains the studio's own website. The client and team projects it presents live elsewhere.
