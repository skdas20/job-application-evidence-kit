# Contributing

Run `npm run lint`, `npm test`, and `npm run build` with Node.js 24. Serve `out/` with a local static server to verify UI changes. Use fictional projects and check keyboard and mobile behavior.

## Keyboard export test

This optional browser test needs Chrome and Playwright. With Node.js 24, run
`npm install --no-save --package-lock=false playwright` and `npm run build`.
Serve `out/` at `http://127.0.0.1:8000` (for example, with
`python -m http.server 8000 --bind 127.0.0.1 --directory out`).
In a second terminal, run `node --test tests/keyboard-export.mjs` from the project root.

The test uses only the keyboard to enter a fictional example, map the evidence
and download the brief. It checks the filename, mapped example and remaining
gap at desktop and phone widths.
