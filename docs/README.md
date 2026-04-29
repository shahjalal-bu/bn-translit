# Demo site

Live demo of `bn-translit`, hosted from this folder via GitHub Pages.

The HTML imports the **same code** that ships in the npm package — bundled
once into `lib/bn-translit.js` so the demo and the package can never drift
apart. When you change anything in `src/`, rebuild the bundle:

```bash
bun run build:demo
```

(That's `bun build src/index.ts --target browser --format esm --outfile docs/lib/bn-translit.js` — defined as the `build:demo` script in the root `package.json`.)

## Run locally

```bash
# from the repo root
python3 -m http.server -d docs 8080
# open http://localhost:8080
```

Or any static file server. Note: opening `index.html` directly with `file://`
won't work because browsers block ES-module imports from the local filesystem;
serve over HTTP instead.

## Deploy on GitHub Pages

In the repo's **Settings → Pages**:

- **Source:** Deploy from a branch
- **Branch:** `main` (or whichever) — folder: **`/docs`**
- Save

Pages will publish at `https://<user>.github.io/<repo>/`.

Make sure `docs/lib/bn-translit.js` is committed — it's needed at runtime.
