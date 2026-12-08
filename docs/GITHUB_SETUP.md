# Setting up on GitHub - step by step

Two routes. **Route A** uploads the files with your browser - no command line, nothing to install. **Route B** uses Git on your computer and is better if you will keep updating the game.

Either way the end result is the same: a public URL like
`https://YOUR-USERNAME.github.io/isolate-gmp-audit/`

---

## Part 0 - what you need

* A GitHub account (free) - <https://github.com/join>
* The game folder. It should contain `index.html`, `styles.css`, `vendor/`, `src/` and `docs/`.
* Route B only: Git for Windows / macOS / Linux.

---

## Part 1 - create the repository

> **Which button do I click?** Click **"new repository"** (github.com/new). **Do not use "new codespace"** - a codespace is a cloud development workspace where you edit code in the browser; it cannot publish a website. GitHub Pages always publishes from your **repository**, so the repository comes first, the codespace (if you want one) comes later and is optional.

1. Go to <https://github.com/new>.
2. **Owner**: your account.
3. **Repository name**: `isolate-gmp-audit` (any name works, but this one gives a clean URL).
4. **Description**: `GMP cleanroom audit simulator - PIC/S Annex 1 training game`
5. **Visibility**: **Public**. GitHub Pages on the free plan only serves public repositories. (If your company policy requires a private repo, keep the repo private and use a paid plan, or deploy the same folder to Netlify/Vercel instead - the code is unchanged.)
6. Leave *Add a README file*, `.gitignore` and *Add a license* **unchecked** - we are bringing our own README.
7. Click **Create repository**.

---

## Part 2 - get the code into GitHub

1. On the new repository page click the green **Code** button, then the **Upload files** tab.
2. Drag the *whole folder* into the drop zone. GitHub's web uploader does **not** accept a folder dropped from the desktop in every browser - if it refuses, use the alternative below.
3. If the uploader will not take the folder, upload the contents level by level instead:
   * Select **all files inside `vendor/`** and drag them in.
   * Go back to the file list, delete the two loose files that appeared, and repeat for `src/`, `docs/`, then `index.html` and `styles.css`.
   * Or skip this entirely and use Route B, which is a single command.
4. Scroll to the bottom and click **Commit changes** with the message `Initial release`.
5. **Check the structure before you go any further.** Back on the repository file list you must see the folders `src`, `vendor` and `docs` listed as *folders* (click one to open it), plus the files `index.html`, `styles.css` and `README.md` at the root. If everything landed flat in the root instead, the game's folders are broken - delete them and use Route B (`git push`) instead, which copies the structure exactly.
   * The `.github` folder is hidden on the file list until you click it into view. It is optional: if it did not upload, skip Part 2C and use the *Deploy from a branch* setting in Part 3.

### Route B - push with Git (recommended if you will keep updating)

Open a terminal in the game folder and run:

~~~bash
# 1. make sure you are in the game folder
cd /path/to/isolate-gmp-audit

# 2. turn it into a git repository
git init
git branch -M main

# 3. tell git who you are (use your own name and email)
git config user.name "Your Name"
git config user.email "you@example.com"

# 4. stage and commit everything
git add .
git commit -m "Initial release: GMP cleanroom audit simulator"

# 5. connect to the empty repo you created on GitHub
git remote add origin https://github.com/YOUR-USERNAME/isolate-gmp-audit.git

# 6. push it
git push -u origin main
~~~

When it asks for a password, use a **Personal Access Token**, not your account password:

* GitHub -> click your avatar -> **Settings** -> **Developer settings** -> **Personal access tokens** -> **Tokens (classic)** -> **Generate new token (classic)**.
* Tick `repo`, set an expiry, generate, and copy the token once.
* Paste it when Git asks for the password. The username is your GitHub username.

---

## Part 2C - the one-click route (recommended)

The repository already contains `.github/workflows/pages.yml`. It publishes the game automatically on every push to `main`, so **Part 3 becomes a single setting**:

1. Open **Settings -> Pages**.
2. Under **Build and deployment -> Source**, choose **GitHub Actions** (not *Deploy from a branch*).
3. Save. That is it.

4. Push your code. The **Actions** tab shows a workflow called *Deploy to GitHub Pages* running; when it turns green the site is live at `https://YOUR-USERNAME.github.io/isolate-gmp-audit/`.

> You must still complete Part 1 and Part 2 first - the workflow publishes whatever is in the repository. If the workflow fails with *Error: Page not found*, set the Source back to **Deploy from a branch** (main / root) once, save, then switch back to **GitHub Actions**.

---

## Part 3 - switch on GitHub Pages

1. Open your repository: `https://github.com/YOUR-USERNAME/isolate-gmp-audit`
2. Click the **Settings** tab (top of the repository, not your profile settings).
3. In the left sidebar click **Pages**.
4. Under **Build and deployment** -> **Source**, choose **Deploy from a branch**.
5. Under **Branch**, select `main` and the folder `/ (root)`. Click **Save**.
6. Wait 1-3 minutes. GitHub builds the site and shows a green banner:
   *Your site is live at https://YOUR-USERNAME.github.io/isolate-gmp-audit/*
7. Click the link. The game loads.

> If `Pages` is not in the sidebar, the account is not verified yet, or the repository is private on a free plan. Verify your email (Settings -> Emails) and confirm the repository is public.

---

## Part 4 - check it works

Open the live URL and confirm:

* The title screen **ISOLATE** appears with the four briefing fields.
* **Begin audit** puts you in the gowning room - floor tiles, walls, the Grade D orange band and the room sign.
* Press **M** for the mission panel, **E** next to the CCS board to open the first audit question.
* Press **R** - a PDF named `GMP_Audit_Report_AUD-2026-014_<date>.pdf` downloads.
* Press **L** - the findings log lists all 77 findings with severity and status.
* On a phone, the left thumb-stick and the **E** button appear.

---

## Part 5 - updating the game later

~~~bash
git add .
git commit -m "describe the change"
git push origin main
~~~

GitHub Pages rebuilds automatically. Changes are live in about a minute.

If you edit in the browser (the GitHub web editor), Pages still rebuilds on every commit to `main`.

---

## Part 6 - optional: your own domain

1. **Settings** -> **Pages** -> **Custom domain**: type `game.yourcompany.com`.
2. At your DNS host add a **CNAME** record for `game` pointing to `YOUR-USERNAME.github.io`.
3. Tick **Enforce HTTPS** once the certificate is issued.

---

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| 404 on the Pages URL | Pages not enabled, or the wrong branch/folder | Settings -> Pages -> Deploy from a branch -> `main` / `(root)` -> Save |
| Blank page, nothing renders | A JS module failed to load | Open the browser console (F12) and check for a 404 on `src/main.js` or `vendor/three.module.js` |
| Game loads but the 3D view is white | WebGL blocked | Enable hardware acceleration in the browser settings; try Chrome or Edge |
| PDF button does nothing | jsPDF blocked | Confirm `vendor/jspdf.umd.min.js` exists in the repo and that `window.jspdf` is defined in the console |
| Audio silent | Browsers block audio until you interact | Click once on the canvas; the audio context starts on the first interaction |
| Repository is private and Pages 404s | Free plan does not serve private Pages | Make the repo public, or deploy the same folder to Netlify / Vercel |
| Changes not appearing | Cache | Hard reload with `Ctrl` + `Shift` + `R` |

---

## Deploying somewhere else with the same files

The game is plain static files, so any static host works with no changes:

* **Netlify** - drag the folder onto <https://app.netlify.com/drop>.
* **Vercel** - `npx vercel --prod` from the folder.
* **GitLab Pages** - Settings -> Pages -> choose the `main` branch.
* **Cloudflare Pages** - connect the repo, build command empty, output directory `/`.

---

## Quick reference - every command used above

~~~bash
git init
git branch -M main
git config user.name "Your Name"
git config user.email "you@example.com"
git add .
git commit -m "Initial release: GMP cleanroom audit simulator"
git remote add origin https://github.com/YOUR-USERNAME/isolate-gmp-audit.git
git push -u origin main
~~~