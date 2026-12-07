# Ajak Date ♡

A small, mobile-first date invitation website built with plain HTML, CSS, and JavaScript.

## Included

- Playful invitation with a fleeing **NGGAK** button and a progressively growing **MAU** button
- Single-choice date selection
- Multi-choice activity selection plus custom agenda input
- Personal message, photo gallery, short video, and closing page
- Responsive layout optimized for mobile screens
- Response submission to a Google Sheet through Google Apps Script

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
- `config.js` — Apps Script Web App URL
- `apps-script/` — Google Apps Script (`Code.gs`) and setup instructions
- `assets/` — gallery images and animation

## Response storage

Responses are appended as rows to a private Google Sheet via Google Apps Script. See [apps-script/SETUP.md](apps-script/SETUP.md).
