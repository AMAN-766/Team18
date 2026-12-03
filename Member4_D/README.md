# GitHub Portfolio Generator (PS01)

A full-stack developer portfolio & one-page résumé generator powered by **Spring Boot 3**, **React + Vite + Tailwind CSS**, **Apache PDFBox**, and the **GitHub REST API**.

Enter any public GitHub username to fetch repositories, automatically rank the top 6 featured projects, edit and reorder content in real time, switch between three original templates, publish to a unique `/u/{slug}` URL, and download a one-page résumé PDF with clickable repository links.

---

## Features

- **GitHub Profile & Repository Fetching**: Paginated public repository fetching, language aggregation, README inspection, rate-limit/network fallback to clearly labeled demo data, and zero-repo/invalid-username handling.
- **Normalized Repository Ranking**: Documented multi-signal scoring formula (`Stars 28%`, `Forks 17%`, `Recent Activity 22%`, `README Quality 15%`, `Description & Topics 10%`, `Language Diversity 8%`) with original-repo prioritization and transparent ranking reasons.
- **Live Portfolio Editor**: Instant preview updates for profile details, skills, contact links, project titles/descriptions, visibility (hide/show), featured selection, reordering, and custom projects.
- **Field-Level Edit Preservation on Resync**: Resyncing from GitHub refreshes live stars, forks, and newly added repositories without overwriting any manually edited fields.
- **Three Original Templates**:
  1. **Modern Developer** — Clean white canvas with indigo/blue accents and structured cards.
  2. **Creative Developer** — Vibrant gradient hero, dark slate surface, and interactive language filters.
  3. **Minimal Professional** — Neutral editorial typography optimized for rapid recruiter review.
- **One-Page Résumé PDF Export**: Generated on-demand via Apache PDFBox (`GET /u/{slug}/resume.pdf`) from the exact live portfolio data, featuring clickable links and overflow protection.
- **Real-Time Progress (SSE + Polling Fallback)**: Streams 7 pipeline stages over `GET /api/jobs/{id}/events` with automatic polling fallback (`GET /api/jobs/{id}`).
- **Optional AI Copy Enhancement + Offline Fallback**: Enhances summaries/descriptions when `OPENAI_API_KEY` or `AI_API_KEY` is configured on the backend, while working 100% offline using README/metadata extraction.

---

## Technology Stack

- **Frontend**: React 18, Vite 6, Tailwind CSS 3, Lucide React, React Router
- **Backend**: Java 21, Spring Boot 3.4.3, Spring Web MVC, Spring Data JPA, Spring Cache, Apache PDFBox 3.0.3
- **Database**: Embedded H2 file-backed persistence (`./data/portfoliodb`) — zero external DB setup required

---

## Installation & Running

### 1. Prerequisites
- Java 17+ (tested on JDK 24 targeting Java 21)
- Maven 3.9+
- Node.js 18+ and npm

### 2. Run Backend (Port `8080`)
```bash
cd backend
mvn spring-boot:run
```
Optional environment variables (backend-only, never exposed to frontend):
- `GITHUB_TOKEN` — Increases GitHub REST API rate limit from 60 to 5,000 requests/hour.
- `OPENAI_API_KEY` (or `AI_API_KEY`) — Enables optional AI copy refinement.

### 3. Run Frontend (Port `5173`)
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

---

## Backend REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/portfolios/generate` | Generate portfolio from `{ "username": "...", "template": "modern" }` |
| `GET` | `/api/jobs/{id}/events` | SSE stream for 7-stage generation progress (`GET /api/jobs/{id}` polling fallback) |
| `GET` | `/api/portfolios` | List recently generated portfolios |
| `GET` | `/api/portfolios/{id}` | Fetch portfolio details by ID |
| `PATCH` | `/api/portfolios/{id}` | Update profile, skills, contact, template, or projects (tracks edited fields) |
| `POST` | `/api/portfolios/{id}/resync` | Resync GitHub snapshot while preserving manually edited fields |
| `POST` | `/api/portfolios/{id}/publish` | Publish portfolio to `/u/{slug}` |
| `POST` | `/api/portfolios/{id}/unpublish` | Revert portfolio to private draft |
| `GET` | `/api/templates` | List available portfolio templates |
| `GET` | `/u/{slug}` | Fetch published public portfolio JSON |
| `GET` | `/u/{slug}/resume.pdf` | Download one-page résumé PDF generated from live portfolio data |

---

## Team Contribution & Ownership Structure

The codebase is modularized so 4 developers can work in parallel without merge conflicts:

- **Member 1 — GitHub API & Ranking**
  - `backend/src/main/java/com/portfolio/github/`
  - `backend/src/main/java/com/portfolio/services/github/`
  - `backend/src/main/java/com/portfolio/services/ranking/`
  - `backend/src/main/java/com/portfolio/services/ai/`
- **Member 2 — Frontend & Live Editor**
  - `frontend/src/pages/`
  - `frontend/src/components/`
  - `frontend/src/editor/`
- **Member 3 — PDF & Templates**
  - `backend/src/main/java/com/portfolio/pdf/`
  - `backend/src/main/java/com/portfolio/templates/`
  - `frontend/src/templates/`
- **Member 4 — Database, Caching & Integration**
  - `backend/src/main/java/com/portfolio/models/`
  - `backend/src/main/java/com/portfolio/repositories/`
  - `backend/src/main/java/com/portfolio/config/`
  - `backend/src/main/java/com/portfolio/controllers/`
  - `backend/src/test/java/com/portfolio/`

### GitHub Fork & Pull Request Workflow
1. Fork the main repository and clone your fork.
2. Create a feature branch scoped to your ownership area (e.g., `feat/m1-ranking-weights`, `feat/m2-live-editor`, `feat/m3-minimal-template`, `feat/m4-cache-resync`).
3. Commit changes only within your assigned directories whenever possible.
4. Run `cd backend && mvn test` and `cd frontend && npm run build` before opening a Pull Request.
5. Open a PR against `main` for peer review and merge.
