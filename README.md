# Belajar Cyber

Matrix-inspired, Indonesian-language cybersecurity learning platform.

## Current starter

- Responsive Matrix-style landing page and navigation
- Academy learning paths
- Local mock Cyber Labs:
  - Login & access-control concept lab
  - Shop business-logic review
  - Synthetic log analysis
  - Secure code-review choice
- Defensive security checklist
- Base64 CTF challenge with flag validation
- Decorative Matrix rain with reduced-motion support

## Run locally

This is a static site with no build step:

1. Clone or download this repository.
2. Open `index.html` in a modern browser, or serve the directory with any static file server.
3. No account, API key, or database is required for the current demo.

## Deploy

Deploy as a static site on Vercel or GitHub Pages. Use the repository root as the project root; no build command is needed and the output directory is `.`.

## Safety design

All interactions currently run in browser-side mock code with fictional data. The labs do not scan or send requests to public websites, do not accept real credentials, and do not execute user-supplied code. This starter is a UI/prototype, not a production cyber range.

Before adding real isolated labs, use a separate sandboxed environment with network egress restrictions, resource limits, reset capability, and strict authorization boundaries. Never connect the training labs to third-party targets.

## Roadmap

- [ ] Add structured lessons and quizzes
- [ ] Persist progress and bookmarks
- [ ] Add more defensive analysis labs
- [ ] Add isolated server-side sandbox only after threat modeling
- [ ] Add admin content management
- [ ] Add accessibility and browser/device testing
