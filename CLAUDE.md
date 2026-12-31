# School route system

Trayo: a site with a home page and a demo where a visitor tries the product as
a school or as a route company. React frontend, FastAPI backend, PostgreSQL,
run together with Docker Compose.

Keep this file short and stable: commands, conventions and where things live.
Update it when an issue adds or moves folders, test helpers or commands.

## Commands

Run them from the folder shown.

| What | Folder | Command |
|------|--------|---------|
| Every test | root | `make test` |
| Lint and type check | root | `make lint` |
| Frontend test file | `frontend/` | `npx vitest run <path>` |
| Frontend tests related to some files | `frontend/` | `npx vitest related --run <paths>` |
| Backend test file | `backend/` | `.venv/bin/python -m pytest -q <path>` |
| Backend end-to-end tests | `backend/` | `.venv/bin/python -m pytest -m e2e` |
| Whole stack | root | `docker compose up --build` |

- The backend tests start a throwaway PostgreSQL container, so Docker must be
  running (OrbStack on this machine).
- The end-to-end tests are left out by default. They build the whole Compose
  stack and take minutes.
- If frontend tests time out on a busy machine, add
  `--maxWorkers=2 --testTimeout=30000` to `npx vitest run`.
- Do not run the whole backend and frontend suites at the same time: on this
  machine they run out of memory and fail by timeout.
- Compose reads its values from `.env`. Copy `.env.example` in a new checkout
  or worktree.

## Where things live

```
frontend/src/
├── App.tsx, main.tsx         router and entry point
├── routes/<route>/           one folder per page: home, demo
│   ├── <Route>Page.tsx       the page
│   ├── constants.ts          constants of the route
│   ├── components/           React components
│   ├── services/             calls to the API
│   ├── utils/                logic without React
│   └── tests/                tests and test helpers of the route
└── shared/
    ├── constants.ts          constants used by several routes
    ├── language/             translations and LocalizedComponent
    ├── drawings/             SVG pieces: Bus, School, Person...
    ├── animations/, layout/, navigation/
    └── tests/                tests of the whole site and shared helpers
backend/
├── app/                      FastAPI app: main.py, companies.py, schools.py, students.py, buses.py, fake_bus.py, models.py, schemas.py
├── migrations/versions/      Alembic migrations
└── tests/                    pytest tests and their *_support.py helpers
```

`frontend/src/shared/tests/folders.test.ts` fails if a file breaks this layout.

## Frontend conventions

- Components are classes. A component that shows text extends
  `LocalizedComponent` and reads it from `this.copy`.
- Every visible text, in Spanish and English, lives in
  `shared/language/translationConstants.ts`. Never write it in a component.
- Test files end in `.test.ts` or `.test.tsx`, and helpers in
  `.testSupport.ts`. Both go in the `tests/` folder of their route or of
  `shared/`.
- Tests use the scenario IDs: `describe("#52 S3 ...")` and `it("#52 S3 ...")`,
  with `// Arrange`, `// Act` and `// Assert`.
- Tests write the expected texts out literally in their helpers, instead of
  importing the production constants.

### Test helpers to reuse

| Helper | What it does |
|--------|--------------|
| `routes/demo/tests/ServerFake.testSupport.ts` | Replaces `fetch`: `answerEach`, `answer`, `loseConnection`, `receivedRequests`, `reset`. `answerEach` also accepts a path with its query, such as `"GET /api/companies?with_buses=true"` |
| `shared/tests/BrowserFake.testSupport.ts` | Fakes the browser: language (`prefer`), path (`openPath`), storage, reduced motion, clock, scroll and visibility; `reset` undoes it |
| `routes/demo/tests/RegisteredCompanies.testSupport.ts` | The companies the fake server has |
| `routes/demo/tests/ExpectedSchool.testSupport.ts` | Texts and drawing expected on the school page |
| `routes/demo/tests/ExpectedSimulation.testSupport.ts` | Texts expected on the demo choice and company pages |
| `routes/demo/tests/ExpectedBus.testSupport.ts` | Texts, requests, answers and drawing expected in the bus steps |
| `routes/demo/tests/ExpectedStudent.testSupport.ts` | Texts, requests, answers and drawings expected when registering students |
| `routes/demo/tests/ExpectedCompanyStudents.testSupport.ts` | Texts, requests, answers and drawings expected when a company registers students |
| `routes/demo/tests/ExpectedSchoolChoice.testSupport.ts` | Texts, schools and answers expected when choosing an existing school |
| `routes/demo/tests/ExpectedSchoolCompanies.testSupport.ts` | Texts, requests and answers expected when changing the companies of a school |
| `routes/demo/tests/AccessibleDescription.testSupport.ts` | Reads what a screen reader says about an element |

Reset `ServerFake` and `BrowserFake` in `afterEach`.

## Backend conventions

- Pydantic models, never dataclasses. Constants in `app/constants.py`, and
  test constants in `tests/constants.py`.
- Helpers live in `tests/*_support.py`, such as `company_support.py`,
  `school_support.py`, `school_choice_support.py`, `bus_support.py`,
  `student_support.py` and `company_student_support.py`.
- A change to the database needs an Alembic migration in
  `migrations/versions/`.
- A migration that changes saved data does not import `app`, and is tested in
  `tests/test_migrations.py`: `database.migrate(revision)` stops at an earlier
  revision.
