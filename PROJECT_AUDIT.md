# Project Audit: Earn with Pritesh

Audit of the current `Earn-With-Pritesh` codebase to support rebuilding it into a clean, SQL-backed business portfolio and lead-management application.

---

## 1. Folder & File Structure

| Path | Description |
| :--- | :--- |
| `.vscode/settings.json` | VS Code Live Server configuration pinning local dev port to `5502`. |
| `src/index.html` | Public landing page with inline CSS/JS, multilingual toggles, animated counters, screenshot gallery/carousel/lightbox, static testimonials, and CTA/social links. |
| `src/form.html` | Lead-capture page ("Join the Free Mentorship") submitting via classic HTML `POST` to a Google Apps Script endpoint. |
| `src/share.html` | Public review submission page ("Share Your Experience") posting `FormData` via `fetch` to a separate Google Apps Script endpoint. |
| `src/thankyou.html` | Post-submission confirmation page with a 10-second meta-refresh redirect back to `index.html`. |
| `src/privacy.html` | Standalone 9-section multilingual Privacy Policy page (last updated June 3, 2025) with inline CSS/JS. |
| `src/admin.html` | Unauthenticated admin dashboard displaying lead submissions, Chart.js analytics, feedback moderation, and Firebase/Apps Script screenshot management. |
| `src/scripts/script.js` | Client-side validation for `form.html` (age, email, phone normalization) and legacy `.delete-btn` click handler. |
| `src/styles/styles.css` | Shared CSS file linked by `form.html` and `share.html` (contains merged/duplicated rules from `form`, `thankyou`, and `share` pages). |
| `src/assets/favicon.ico` | Site favicon referenced across all HTML pages. |

> **Note:** No backend source code (`.gs` / Node / Python), SQL migrations, `package.json`, or build tooling exist in this repository. All persistence lives externally in Google Sheets (via Google Apps Script Web Apps) and Firebase Storage.

---

## 2. Tech Stack & Current Architecture

### Frontend & Libraries
- **Markup / Logic:** Static HTML5, CSS3, and vanilla ES6+ JavaScript (no framework, bundler, or dependency manager).
- **External CDN Dependencies (used only in `src/admin.html`):**
  - `Chart.js` (`https://cdn.jsdelivr.net/npm/chart.js`) for bar charts.
  - `Firebase JS SDK v11.10.0` (`firebase-app.js`, `firebase-storage.js` from `gstatic.com`) for image uploads to Firebase Storage project `earnwithpritesh-322da`.
- **Styling Split:** `index.html`, `privacy.html`, and `admin.html` use inline `<style>` tags; `form.html` and `share.html` link `styles/styles.css`; `thankyou.html` links `styles.css` (broken relative path).
- **Client Storage:** None (`localStorage`, `sessionStorage`, and cookies are not used).

### Data Flow (Google Sheets via Google Apps Script + Firebase Storage)
Three **distinct** Google Apps Script Web App `/exec` URLs are hardcoded across the frontend:

1. **Mentorship Lead Capture (`src/form.html` -> Google Sheets):**
   - Submits via standard HTML `<form method="POST">` (full-page redirect) to:
     `https://script.google.com/macros/s/AKfycbynu3046duCDIuzAPCltMxcIWdekHavZUl6HMqvs9Gfuqk64Uo5Y7UIHiLoB4xN5e1R/exec`
   - Payload fields: `name`, `age`, `city`, `phone`, `email`, `profession`, `reason`.
2. **Experience / Review Submission (`src/share.html` -> Google Sheets):**
   - Submits via `fetch(..., { method: "POST", body: FormData })` to:
     `https://script.google.com/macros/s/AKfycbwhGPp9eI_XeChiLoZVtxfdRqEWIZGTZM3zp6xSIjIxA1oiJU6Wc9RLzfH1YxfvjVDz/exec`
   - Payload fields: `name`, `comment`.
3. **Admin & Homepage Read/Write API (`src/admin.html` & `src/index.html` <-> Google Sheets + Firebase):**
   - Base URL: `https://script.google.com/macros/s/AKfycbylGpzbhCjhUsuIP9KTSYtj_HHj8yvTg3I7HiJZbGZaIiEXmpJK6JLrN0TLDTr19iLD/exec`
   - `GET ?action=getSubmissions` (`admin.html`): Returns array of 8-element row arrays `[Date, Name, Age, City, Phone, Email, Profession, Reason]`.
   - `GET ?action=getFeedback` (`admin.html`): Returns array of `[name, comment, status]` rows.
   - `POST ?action=updateFeedback` (`admin.html`): Sends JSON `{ index, action }` (`"Approved"` or `"Deleted"`).
   - `GET ?action=getScreenshots` (`index.html` x2, `admin.html`): Returns array of `{ url, caption }` objects.
   - `POST ?action=addScreenshot` (`admin.html`): Uploads image file directly from browser to Firebase Storage (`screenshots/${Date.now()}_${file.name}`), obtains `downloadURL`, then posts JSON `{ url: downloadURL, caption }` to Apps Script.
   - `POST ?action=deleteScreenshot` (`admin.html`): Sends JSON `{ index }` to Apps Script.

---

## 3. Public Landing Page / Funnel Sections

### Global Navigation & Multilingual Support
- **Slide-out Sidebar (`#sidebar` + `#menuBtn` + `#overlay`):** Present on `index.html`, `form.html`, `share.html`, `privacy.html`. Links to `index.html`, `form.html`, `share.html`, `privacy.html`, plus a hover dropdown (`Contact Me`) with `tel:+919861180704` and `mailto:earnwithpritesh@gmail.co`.
- **Language Switcher (`en` English, `hi` हिन्दी, `or` ଓଡ଼ିଆ):** Uses `data-en`, `data-hi`, `data-or` attributes. Rendered as a hover globe menu (`.lang-dropdown`) in `index.html` and inline buttons (`.lang-buttons`) on secondary pages.

### `src/index.html` Sections (Top to Bottom)
1. **Hero Header (`<header>`):** Headline (`Welcome to Earn with Pritesh`) and tagline (`Transform Your Future with Me!`).
2. **About / Value Proposition (`section.about`):** Introduces Pritesh mentoring students, housewives, professionals, and retirees toward financial independence via online earning.
3. **Social Proof / Accomplishments (`#accomplishments`):** 4 static animated counter cards (`100` Students, `70` Housewives, `50` Professionals, `30` Positive Feedback) triggered via `IntersectionObserver`.
4. **Success Stories (`section.screenshots`):** Dynamically fetches `?action=getScreenshots` twice to populate a clickable thumbnail grid (`#screenshotGallery` with `#lightbox` modal) and an auto-scrolling infinite horizontal marquee (`#carouselTrack`).
5. **Testimonials (`section.comments-section` — "What People Say"):** Displays 1 empty `.comment` div and 1 hardcoded testimonial (`"Pritesh's mentorship changed my life! Highly recommended."`), each with a `Delete` button (`display: none`), plus a `"Share Your Own Experience"` CTA button linking to `share.html`. *(Does not fetch live reviews from Google Sheets.)*
6. **Primary Funnel CTA (`section.call-to-action`):** `"Ready to Start Your Journey?"` with `"Get Mentored for Free"` button routing to `form.html`.
7. **Connect / Social Links (`section.footer-section`):** Links to Email, Instagram, Telegram, Facebook, and WhatsApp (currently placeholders).
8. **Footer (`<footer>`):** `© 2025 Earn with Pritesh` copyright and link to `privacy.html`.

### Form Input Fields & Validation Rules

#### A. Mentorship Lead Form (`src/form.html` — `#mentorship-form`, validated by `src/scripts/script.js`)
| Field (`name`) | Type | HTML Rules | JavaScript Validation & Normalization |
| :--- | :--- | :--- | :--- |
| `name` | `text` | `required` | None. |
| `age` | `number` | `required` | Blocks submit if `parseInt(age) < 18` (`"🚫 Sorry, you are not eligible. Your age must be 18 or above."`). |
| `city` | `text` | `required` | None. |
| `phone` | `tel` | `required` | Trims input; prepends `+91` if missing `+`; strips spaces/dashes; requires `^(\+\d{1,4})(\d{10,15})$`; if `+91`, enforces 10 digits matching `^[6-9]\d{9}$`. Writes normalized `${countryCode}${numberPart}` back to input. |
| `email` | `email` | `required` | Regex check: `/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/`. |
| `profession` | `text` | `required` | None. |
| `reason` | `textarea` | `required` | None. |

#### B. Experience Review Form (`src/share.html` — `#experienceForm`)
| Field (`name`) | Type | HTML Rules | JavaScript Validation |
| :--- | :--- | :--- | :--- |
| `name` | `text` | `required` | None (HTML5 `required` only). |
| `comment` | `textarea` | `required` | None (HTML5 `required` only). |

---

## 4. Admin / Owner Dashboard Features (`src/admin.html`)

- **Authentication / Login:** **None.** `admin.html` has no login screen, password, token check, or session state.
- **KPI Cards / Filters / Search / Status Tags:** **None.** There are no summary KPI cards, search inputs, date/profession/status filters, pagination, or styled status pills.
- **Submissions Overview (`#submissionsTable`):**
  - Renders raw rows from `getSubmissions` across 8 columns: `Date`, `Name`, `Age`, `City`, `Phone`, `Email`, `Profession`, `Reason`.
  - Read-only; no lead status tracking, notes, export, or row actions.
- **User Statistics (Chart.js):**
  - `#professionChart`: Bar chart (`"Users by Profession"`) counting exact string occurrences of `Profession` (`row[6]`).
  - `#ageChart`: Bar chart (`"Users by Age Group"`) grouping `Age` (`row[2]`) into decade buckets.
- **Feedback / Reviews (`#feedbackTable`):**
  - Columns: `Name`, `Feedback`, `Status` (plain text), `Actions`.
  - Action buttons per row: `Approve` (`updateFeedback(index, 'Approved')`) and `Delete` (`updateFeedback(index, 'Deleted')`).
- **Manage Screenshots (`#screenshotForm` & `#screenshotList`):**
  - Upload form: Image file picker (`accept="image/*"`, `required`), optional caption text input, and `Upload` button (pushes to Firebase Storage, saves URL + caption via Apps Script).
  - List view: Displays each screenshot thumbnail, caption, and a `🗑️ Delete` button (`deleteScreenshot(index)`).

---

## 5. Core Business Logic & Formulas

- **Lead Scoring, Commission & Referral Tracking:** **None.** No referral IDs, UTM/source tracking, commission percentages, payout records, or lead-scoring weights exist in the codebase.
- **Implemented Logic & Formulas:**
  - **Eligibility Gate (`script.js`):** Hard minimum age cutoff at `18` (`age < 18` rejected), matching `privacy.html` Section 7.
  - **Phone Normalization (`script.js`):** Defaults bare numbers to India (`+91`), strips `[\s-]`, validates country code length (1–4 digits) + subscriber length (10–15 digits), and enforces Indian mobile prefix `[6-9]` for `+91`.
  - **Age Group Bucketing (`admin.html`):** `Math.floor(parseInt(row[2]) / 10) * 10 + "+"` (e.g., `18` -> `"10+"`, `25` -> `"20+"`).
  - **Feedback State Transitions (`admin.html`):** Triggered by row array index (`{ index, action }`) with two target states: `"Approved"` and `"Deleted"`.
  - **Counter Animation (`index.html`):** Steps every `20ms` by `Math.ceil(count + target / 100)` until reaching `data-target`.

---

## 6. Current Pain Points & Messy Areas

### Security & Access Control
- **Unprotected Admin Dashboard:** `admin.html` exposes all user PII (phones, emails, cities, ages, reasons) and destructive write endpoints with zero authentication.
- **Unauthenticated Firebase Storage Uploads:** Firebase config (`earnwithpritesh-322da`) is hardcoded in `admin.html` with client-direct uploads (`screenshots/...`).
- **Stored XSS Risk:** `admin.html` (`loadFeedback`, `loadScreenshots`) and `index.html` (`loadHomepageScreenshots`) inject untrusted strings (`name`, `comment`, `caption`, `url`) directly into `innerHTML`.
- **Exposed Apps Script Endpoints:** Anyone inspecting page source can post spam leads/reviews or call `updateFeedback`, `addScreenshot`, and `deleteScreenshot`.

### Fragile Persistence & Sync (Google Sheets vs. SQL)
- **No Relational Persistence or Source-Controlled Backend:** Apps Script code is outside the repo; no schemas, foreign keys, timestamps, or unique IDs exist.
- **Split Apps Script Deployments:** Three different `/exec` URLs are used across `form.html`, `share.html`, and `admin.html`/`index.html`.
- **Race-Condition-Prone Index Mutations:** `updateFeedback` and `deleteScreenshot` identify records by array `index` instead of immutable row/record IDs.
- **CORS / Content-Type Mismatch:** `admin.html` sends `POST` requests with `Content-Type: application/json`, which triggers CORS preflight (`OPTIONS`) requests that Google Apps Script Web Apps reject, whereas `share.html` uses `FormData` and `form.html` uses classic form submission.
- **Orphaned Firebase Files:** `deleteScreenshot` removes the reference from Google Sheets but never deletes the blob from Firebase Storage.
- **Missing Error Handling & Chart Re-init Bug:** `admin.html` fetch calls lack `response.ok` checks and `try/catch`; calling `loadSubmissions()` more than once crashes Chart.js because existing chart instances on `#professionChart` / `#ageChart` are not destroyed.

### Broken UI, Dead Code & Duplication
- **Broken Stylesheet Path (`thankyou.html`):** Links `href="styles.css"` instead of `styles/styles.css`, leaving the page unstyled.
- **Testimonials Disconnected (`index.html`):** "What People Say" does not load approved reviews from `getFeedback`; instead it renders one empty `.comment` box and one hardcoded review with client-side `Delete` buttons.
- **Duplicate Network Call (`index.html`):** Calls `GET ?action=getScreenshots` twice on page load (once for `#screenshotGallery`, once for `#carouselTrack`).
- **Placeholder & Broken Contact Info:**
  - Sidebar `mailto:` across 4 HTML files has typo `earnwithpritesh@gmail.co` (missing `m`).
  - `index.html` social links point to `pritesh@example.com`, `instagram.com/pritesh`, `t.me/pritesh`, `facebook.com/pritesh`, `wa.me/1234567890`.
  - `privacy.html` email link replaces visible `earnwithpritesh@gmail.com` with `pritesh@example.com` when `setLanguage()` runs; line 467 also has broken Odia text (`"ଯଦି ଆପଣଙ୍କ ପାଖରେ କ forward questions"`).
- **CSS & HTML Structural Clutter:**
  - `styles/styles.css` is a raw concatenation of three page stylesheets with conflicting duplicate selectors (`body`, `header`, `footer`, `.form-container`, `.lang-buttons`).
  - `index.html` and `privacy.html` duplicate sidebar/header CSS & JS inline instead of sharing components.
  - `index.html` has an empty `<li></li>` in the sidebar and nested `<button>` tags in `#langToggle`; `share.html` has nested `<main>` tags and an unclosed wrapper `<div>`.
  - `form.html` submit button (`<input type="submit">`) is not translated by `setLanguage()` because the script sets `.textContent` instead of `.value`.
  - Outdated `© 2025` copyright year across public pages.
