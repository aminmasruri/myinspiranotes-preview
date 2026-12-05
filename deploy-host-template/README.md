# Portable Web-Host Security & Teacher Login Pack (`deploy-host-template/`)

When you move off temporary GitHub hosting onto your permanent web host, these drop-in files protect your lessons against unauthorized visitors, direct file downloading, hotlinking, and iframe embedding — **without locking you into Cloudflare or WordPress**.

---

## Option A: Standard Web Hosting (cPanel / Apache / LiteSpeed + PHP)

Almost all regular web hosts (Hostinger, SiteGround, Namecheap, Niagahoster, cPanel VPS) support PHP + `.htaccess` out of the box:

1. Upload your public presentation files (`index.html`, `styles.css`, `app.js`, `logo_*.png`, `data/`, `lessons/`, `meiosis_micrographs/`, `uploads/`) to `public_html/`.
   - **Never upload** `cms.html`, `cms.css`, `cms.js`, `server.py`, or `start_cms.bat` — keep CMS Studio strictly offline on your PC!
2. Copy the files from `deploy-host-template/` into `public_html/`:
   - `.htaccess` -> `public_html/.htaccess` (blocks direct public downloads from `/lessons/` and `/data/*.json`, disables directory listing, and sets `X-Frame-Options: DENY` + `frame-ancestors 'none'`).
   - `auth-config.sample.php` -> rename to `public_html/auth-config.php` and set your teacher email(s) and bcrypt password hashes.
   - `login.php` -> `public_html/login.php`
   - `logout.php` -> `public_html/logout.php`
   - `api/lesson.php` -> `public_html/api/lesson.php` (streams 1 lesson file at a time with `Cache-Control: no-store` **only** to logged-in teachers).
3. Rename `index.html` to `app-shell.html` and rename `protected-index.php` to `index.php`:
   - Unauthenticated visitors are immediately redirected to `login.php` before receiving a single byte of `app.js` or `lessons/`.
   - Logged-in teachers automatically receive `window.MYIN_GATEWAY_URL = 'api/lesson.php'` and `window.MYIN_AUTH_USER = '<teacher-email>'` (for subtle classroom watermark deterrence).

---

## Option B: Static Edge Host (Cloudflare Pages / Netlify)

1. Keep your Git repository **Private**.
2. Copy `deploy-host-template/_headers` to the project root so every response includes `X-Frame-Options: DENY` and `Content-Security-Policy: frame-ancestors 'none'`.
3. Enable **Cloudflare Access (Zero Trust)** on your domain with your approved teacher email list so visitors must authenticate before loading any page or asset.
