# profile-showcase

Live profile hub for **Dhanush Shankar — AI & Security Engineer**.

Auto-pulls GitHub stats, featured repos, and totals straight from the GitHub API on every visit. Zero build step, vanilla HTML/CSS/JS, deployable on GitHub Pages.

## Run locally
```bash
python3 -m http.server 4173 --bind 127.0.0.1
# open http://127.0.0.1:4173/
```

## Check the fallback

Block requests to `api.github.com` in browser developer tools and reload.
The page should still link to the full project list. With JavaScript disabled,
that same link is available in the initial HTML. When GitHub responds, only
selected repositories appear and descriptions render as plain text.

## Deploy

In repository settings, enable GitHub Pages for the root of the production
branch. Confirm that the Pages deployment succeeds before sharing the site URL.

## License

MIT — see [LICENSE](LICENSE).

## Browser tests

Requires Node.js 22 and Chromium. GitHub API responses are simulated to test
both healthy and rate-limited states without account credentials.

```sh
npm install --no-save --package-lock=false playwright@1.58.2
npx --no-install playwright install chromium
node tests/browser.cjs
```
