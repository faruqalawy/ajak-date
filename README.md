# Ajak Date ♡

A small, mobile-first date invitation website built with plain HTML, CSS, and JavaScript.

## Included

- Playful invitation with a fleeing **NGGAK** button and a progressively growing **MAU** button
- Single-choice date selection
- Multi-choice activity selection
- Personal message, photo gallery, short video, and closing page
- Responsive layout optimized for mobile screens

## Publish with GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**.
4. Save and wait for GitHub Pages to finish publishing.

The site will be available at:

https://faruqalawy.github.io/ajak-date/

## Project files

- `index.html` — page structure and content
- `styles.css` — visual design and responsive styles
- `script.js` — page flow and interactions
- `assets/` — photos and video used in the gallery

## Private response storage

The invitation form can send each completed response to a Cloudflare Worker, which writes a separate JSON file to a **private** GitHub repository. See [worker/SETUP.md](worker/SETUP.md). Do not put a GitHub write token in the website's JavaScript or store responses in this public repository.
