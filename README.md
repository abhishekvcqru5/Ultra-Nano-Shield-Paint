# UltraNanoShield — Warranty Terms & Conditions Website

Static website for the **UltraNanoShield Paint Protection Film — Limited Manufacturer Warranty**, designed for free hosting on **GitHub Pages** and clean viewing inside mobile apps (WebView) and desktop browsers.

## Files Included

- `index.html` — Complete warranty document with semantic sections, keyword search, and table of contents
- `styles.css` — Responsive light/dark theme styling and print/PDF stylesheet
- `script.js` — Section scrollspy, live keyword search & highlighting, mobile drawer, and `?embed=1` mode
- `.nojekyll` — Tells GitHub Pages to serve files directly without Jekyll processing

## How to Host on GitHub Pages for Free

1. **Create a public repository on GitHub** (for example: `ultranano-warranty-terms`).
2. **Upload or push these files** to the root of the `main` branch (`index.html`, `styles.css`, `script.js`, `.nojekyll`):
   ```bash
   git init
   git add index.html styles.css script.js .nojekyll README.md
   git commit -m "Add UltraNanoShield warranty terms website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```
   *(Or drag and drop `index.html`, `styles.css`, `script.js`, and `.nojekyll` directly via **Add file → Upload files** on GitHub.com.)*
3. **Enable GitHub Pages**:
   - Open your repository on GitHub → **Settings** → **Pages**.
   - Under **Build and deployment → Source**, choose **Deploy from a branch**.
   - Select Branch: `main` and Folder: `/ (root)`, then click **Save**.
4. Wait ~1–2 minutes and your free HTTPS site will be live at:
   `https://<your-username>.github.io/<your-repo-name>/`

## App Integration Tips

- **Standard Link**: Open `https://<your-username>.github.io/<your-repo-name>/` in your app's in-app browser or external browser.
- **Compact App WebView Mode**: Append `?embed=1` to hide the top header, hero banner, and footer while keeping the full searchable warranty document and floating section jump controls:
  `https://<your-username>.github.io/<your-repo-name>/?embed=1`
- **Direct Section Links**: Link directly to specific clauses such as `#maintenance`, `#section-3` (Eligibility), or `#section-8` (Claims Procedure).

