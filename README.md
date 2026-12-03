# GitHub Portfolio Generator

**Turn your GitHub profile into a professional developer portfolio and résumé.**

GitHub Portfolio Generator is a full-stack web application that automatically transforms a developer's GitHub profile into a customizable, professionally designed portfolio and a downloadable one-page résumé PDF.

Simply enter a GitHub username, and the application fetches public repositories, programming languages, and selected README files to generate a personalized portfolio. Users can edit their content, customize project selections, choose from multiple templates, and publish their portfolio with a unique URL.

## Features

### 1. GitHub Profile Integration
- Fetch public GitHub profile information.
- Retrieve paginated public repositories.
- Fetch repository programming languages.
- Extract information from selected README files.
- Cache GitHub profile snapshots to reduce repeated API requests.

### 2. Intelligent Project Ranking
- Automatically rank repositories using a documented scoring formula.
- Identify the six most relevant projects.
- Consider factors such as stars, forks, recency, repository activity, and documentation.
- Display featured projects in the generated portfolio.

### 3. AI-Powered Content Generation
- Generate personalized portfolio descriptions.
- Create professional project summaries.
- Validate generated content before displaying it.
- Provide an offline fallback when AI services are unavailable.

### 4. Live Portfolio Editor
- Edit profile information and project descriptions.
- Reorder featured projects.
- Hide or show individual projects.
- Add custom projects manually.
- Preview changes before publishing.

### 5. Multiple Portfolio Templates
- Choose from three original portfolio designs.
- Switch templates and preview the results.
- Customize portfolio presentation.

### 6. Publishing & Sharing
- Generate a unique portfolio URL.
- Publish and unpublish portfolios.
- Share portfolios publicly.
- Access a downloadable one-page résumé PDF.

### 7. Résumé PDF Generation
- Automatically generate a professional one-page résumé.
- Include profile details, technical skills, and featured projects.
- Download the résumé directly from the public portfolio.

### 8. Real-Time Generation Progress
- Display generation progress through Server-Sent Events (SSE).
- Provide live updates during GitHub data fetching and portfolio generation.

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Backend | Java, Spring Boot |
| API Architecture | Spring MVC REST |
| Real-Time Updates | Server-Sent Events (SSE) |
| Database | Spring Data JPA |
| Caching | Caffeine / Redis |
| External Integration | GitHub REST API |
| PDF Generation | Apache PDFBox |
| Version Control | Git & GitHub |

---

## Application Workflow

1. User enters a GitHub username.
2. Backend fetches GitHub profile information and public repositories.
3. Repository languages and selected README files are retrieved.
4. The system ranks repositories and selects six featured projects.
5. AI generates personalized portfolio content, with an offline fallback.
6. Generated information is stored and displayed in the frontend.
7. User edits the portfolio, reorders projects, or adds custom projects.
8. User selects a portfolio template and previews the final design.
9. User publishes the portfolio using a unique URL.
10. User downloads a professionally formatted one-page résumé PDF.

---

## Project Architecture

```text
GitHub Portfolio Generator
│
├── frontend/
│   └── src/
│       ├── components/
│       └── pages/
│
├── backend/
│   ├── github/
│   ├── services/
│   ├── pdf/
│   ├── templates/
│   ├── models/
│   └── repositories/
│
├── config/
│
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/portfolios/generate` | Generate a portfolio from a GitHub username |
| GET | `/api/jobs/{id}/events` | Receive real-time generation progress |
| PATCH | `/api/portfolios/{id}` | Update portfolio information |
| GET | `/u/{slug}` | View a published portfolio |
| GET | `/u/{slug}/resume.pdf` | Download the résumé PDF |

*Additional endpoints may be introduced during development.*

---

## Data Model

The application uses the following primary entities:

- **User:** Stores creator information.
- **GitHubSnapshot:** Stores fetched GitHub profile and repository data.
- **Portfolio:** Stores generated portfolio details and publishing information.
- **Project:** Stores featured and custom project information.
- **Template:** Stores available portfolio template configurations.

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Java Development Kit (JDK)
- Node.js and npm
- Git
- Maven
- MySQL or another configured relational database

### 1. Clone the Repository

```bash
git clone <repository-url>
cd <repository-folder>
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Configure the required database connection and application properties.

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### 4. Open the Application

Open the local development URL displayed by your frontend development server.

*Note: Detailed environment variables and configuration instructions will be added as the implementation progresses.*

---

## Team Responsibilities

The project is developed collaboratively by a team of four members.

| Member | Role | Responsibilities |
|---|---|---|
| Member 1 | Backend & GitHub API | GitHub integration, repository fetching, project ranking and generation APIs |
| Member 2 | Frontend & Portfolio Editor | User interface, portfolio preview, live editing, project management and publishing controls |
| Member 3 | Résumé PDF & Templates | Three original templates and one-page résumé PDF generation |
| Member 4 | Database, Integration & Deployment | Database entities, caching, SSE, integration, testing and deployment |

---

## Future Enhancements

- Advanced portfolio customization.
- More professional portfolio templates.
- Improved AI-generated professional summaries.
- Enhanced repository analytics.
- Portfolio visitor analytics.
- Additional résumé customization options.

---

## Contribution

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push the branch.
5. Open a Pull Request for review.

---

## License

This project is developed as part of a collaborative development project. License details will be added as finalized by the team.

---

**Build your professional identity, one GitHub profile at a time.**
