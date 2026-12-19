# Zenvio website

Plain HTML, CSS and JavaScript. No install, no build step.

## Files
- `index.html` – all the text. Open it in any editor and change the words.
- `css/style.css` – colours (top of the file: `--red`, `--org`, `--bg`) and layout.
- `js/main.js` – effects. The `CONFIG` block at the top sets your email, image folder and loading screen.
- `images/` – drop your pictures here. See `images/README.txt` for the exact file names.

## Add your images
Save a picture as `images/hero-background.jpg` and refresh. It appears in its place. Each empty spot shows the file name it expects.

## Put it on GitHub (free hosting)
1. On github.com click **New repository**, name it, keep it Public, create it.
2. Click **uploading an existing file**, drag in everything from this folder (keep the `css`, `js` and `images` folders), then **Commit changes**.
3. Go to **Settings → Pages**, set Source to **Deploy from a branch**, choose `main` and `/ (root)`, and Save.
4. After about a minute your site is live at `https://YOUR-NAME.github.io/REPO-NAME/`.

To update later, edit or upload files in the repository and commit. The site refreshes by itself.
