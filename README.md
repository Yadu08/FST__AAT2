# LinkNest — URL Shortener with Click Analytics

A full-stack **MERN** application built by **Yadunandan S**.
Course: Full Stack Technologies (22CSE73) · AAT-2 AI-Augmented Development · New Horizon College of Engineering.

## AAT-2 submission

| | |
| --- | --- |
| Student | Yadunandan S (1NH23CS302) |
| Semester / Section | 7th / F |
| Course | Full Stack Technologies (22CSE73) |
| Assessment | AAT-2 — AI-Augmented Development |
| AI tool used | Claude (Anthropic); ChatGPT for cross-checking |
| Report | [`docs/AAT2_Report_LinkNest.pdf`](docs/AAT2_Report_LinkNest.pdf) |

### How AI was used

An AI assistant wrote the first draft of the core shortener logic (code generation, URL validation, redirect and click counting). That draft is kept unmodified in [`aat2-evidence/ai-draft-shortener.js`](aat2-evidence/ai-draft-shortener.js). Running it through a probe script exposed five defects, each fixed in the application and locked in by a test:

| # | Defect in the AI draft | Fix in LinkNest |
| --- | --- | --- |
| 1 | `url.includes(".")` accepted `javascript:` payloads and rejected `localhost` | WHATWG `URL` parsing, http/https only, credentials rejected, length cap |
| 2 | `Math.random()` codes with no uniqueness check (6 collisions in 200k) | `crypto.randomInt` codes, unique index, retry and widen |
| 3 | Read-modify-write click counter lost updates under concurrency | Single `findOneAndUpdate` with `$inc` |
| 4 | Expiry compared a Date with a number | Expiry enforced in the query filter; 410 vs 404 |
| 5 | No normalisation or length limit | Lower-cased host, default port and fragment stripped |

Reproduce:

```bash
cd aat2-evidence && node probe.cjs   # shows the defects in the AI draft
cd ../server && npm test             # 20 regression tests
```

See [Screenshots](#screenshots) for the running app and the evidence output.

## Objective

Shorten a long URL to a short code, redirect visitors safely, and report what happened afterwards — clicks by day, referrer, device and browser.

## Features

- **Auth** — JWT register and login, bcrypt password hashing. The first account on an empty install becomes `admin`.
- **Short links** — generated 7-character codes or a custom alias, optional title, tags and expiry date.
- **Safe redirects** — only `http` and `https` destinations are accepted; the code is resolved and the click counted in a single atomic database operation.
- **Link states** — live, expired (HTTP 410), disabled (410) and unknown (404) are reported distinctly.
- **Analytics** — 14-day click chart plus referrer, device and browser breakdowns per link.
- **Dashboard** — total links, active links, total clicks and the most-clicked links.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router, Axios, Recharts |
| Backend | Node.js, Express 4, JWT, bcryptjs |
| Database | MongoDB with Mongoose |
| Testing | `node:test` (20 tests) |

## Run it

```bash
# API
cd server
cp .env.example .env          # set MONGO_URI and JWT_SECRET
npm install
npm run seed                  # sample links and 14 days of clicks
npm run dev                   # http://localhost:5000

# Client (second terminal)
cd client
npm install
npm run dev                   # http://localhost:5173

# Tests
cd server && npm test
```

Demo login after seeding: `admin@linknest.local` / `linknest@2026`.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Liveness |
| POST | `/api/auth/register`, `/api/auth/login` | Create account, obtain JWT |
| GET | `/api/auth/me` | Current user |
| GET, POST | `/api/links` | List and create links |
| GET, PATCH, DELETE | `/api/links/:id` | Read, update, delete a link |
| GET | `/api/stats/overview` | Dashboard totals and 14-day series |
| GET | `/api/stats/link/:id` | Per-link analytics |
| GET | `/:code` | **Public** redirect (302), 410 expired/disabled, 404 unknown |

Every route except the health check and the public redirect requires `Authorization: Bearer <token>`.

## Screenshots

### Sign in
![Sign-in screen](screenshots/01-login.png)

### Dashboard — totals and 14-day click chart
![Dashboard](screenshots/02-dashboard.png)

### Link management — create, search, copy, disable, delete
![Links](screenshots/03-links.png)

### Per-link analytics — daily clicks, referrers, devices, browsers
![Analytics](screenshots/04-analytics.png)

### Defect 1 fixed — a `javascript:` destination is refused
![Validation](screenshots/05-validation.png)

### Mobile view
<img src="screenshots/06-mobile.png" alt="Dashboard at phone width" width="320">

### AAT-2 evidence — defects found in the AI first draft
![Probe output](screenshots/07-defects.png)

### Regression suite — 20 tests passing
![Tests](screenshots/08-tests.png)

## Project structure

```
linknest/
├── server/  config/ models/ controllers/ routes/ middleware/ utils/ tests/ seed.js
├── client/  src/ api/ context/ components/ pages/
└── screenshots/
```

## Author

Yadunandan S — [github.com/Yadu08](https://github.com/Yadu08)
