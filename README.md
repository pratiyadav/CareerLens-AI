# CareerLens AI

**Compare internships, change your priorities, and check the reviews behind each score.**

A student choosing between two internships might value mentorship more than a perfect skills match. CareerLens lets them explore that trade-off, see where reviewers disagree, and save a shortlist they can explain.

[Quick start](#quick-start) · [Product case study](#product-case-study) · [Architecture](#architecture) · [Screenshots](#screenshots) · [Pilot plan](docs/Pilot.md)

![CareerLens dashboard with internship rankings and adjustable priorities](docs/screenshots/01-dashboard.png)

**Self-directed HR-tech prototype by Pratibha Yadav.** The demo uses six fictional companies and 32 synthetic English reviews. All examples and dashboard events are demonstrations. No employer data or student outcomes are claimed.

## Product case study

### What happens when a high score hides disagreement?

Orbit Labs has a work-life balance score of **50/100**. One reviewer describes stressful hours before launches. Another praises the flexible hours on their team. A student seeing only the average could miss the most useful question to ask a recruiter: *How does this particular team handle release weeks?*

CareerLens shows both accounts. It also distinguishes mixed evidence from missing evidence. For example, Arc Analytics has no reviews about global exposure, so the comparison shows a dash for that criterion.

### A decision you can reproduce

With the default TF-IDF model, enter `Python, SQL, Docker, React`. Compare Orbit Labs, Arc Analytics and Fern Studio. Keep skill fit at 8, learning at 8 and mentorship at 7. Change the other two priorities as shown below.

| Priorities | Orbit Labs | Arc Analytics | Fern Studio | Top match |
|---|---:|---:|---:|---|
| Balance 5, global exposure 4 | **71.1** | 65.1 | 57.9 | Orbit Labs |
| Balance 10, global exposure 0 | 67.1 | **69.9** | 68.4 | Arc Analytics |

These are observed demo scores. MiniLM can produce different values. The example shows how a student's priorities can change the recommendation even when their skills stay the same.

![Comparison of three internships by criterion, with skill gaps and evidence labels](docs/screenshots/02-comparison.png)

### Product decisions

| Student question | Design choice | Limitation |
|---|---|---|
| Why does this role rank first? | Show five weighted scores and let the student adjust each priority. | The weights reflect preferences, not hiring odds. |
| Which skills should I check? | Flag listed skills absent from the profile text. | A missing mention does not establish a skill gap. |
| Can I trust this summary? | Link the answer to review IDs, dates and CSV rows. | Valid IDs alone cannot establish that a claim is accurate. |
| What if reviewers disagree? | Show positive and negative excerpts together with the review count. | Different teams can have different experiences. |
| What should I revisit? | Save roles in the browser and print a comparison. | Bookmarks are local to that browser and origin. |

### How I would evaluate it

**Hypothesis:** Students using the evidence view can explain a trade-off faster without making more unsupported claims.

The proposed pilot compares a plain review list with the prototype on matched tasks. Rotate task order and measure completion time, evidence accuracy and whether participants can identify a limitation. The initial target is a **20% reduction in median paired task time** among students who complete both tasks. Report failures separately.

The dashboard tracks how many browser profiles save a role at or after their first comparison, divided by all profiles that compared roles. This is an engagement signal. A student can also make a good decision by rejecting both options. Demo activity, including manual API tests, must be separated from pilot data.

[Product brief](docs/Product.md) · [Interview and usability guide](docs/Pilot.md) · [Blank pilot log](docs/pilot.csv)

## Architecture

```mermaid
flowchart TD
    UI["React and TypeScript"] --> API["FastAPI"]
    UI --> Local["Browser storage for preferences and shortlist"]
    API --> Rank["Weighted ranking"]
    API --> Search["Review retrieval"]
    API --> Events["Event tracking and analytics"]
    Roles["Role descriptions and skills"] --> Rank
    Reviews["Review excerpts"] --> Tone["Theme rules and VADER sentiment"]
    Tone --> Rank
    Reviews --> Search
    Search --> Sources["Source rows and review IDs"]
    Sources --> Answer["Local evidence view"]
    Sources --> Gemini["Optional Gemini summary"]
    Events --> DB["SQLite or PostgreSQL"]
```

### Ranking and AI pipeline

1. **Profile matching.** The default uses scikit-learn TF-IDF. The optional MiniLM model uses Sentence Transformers and PyTorch to compare the profile with each role description and its skills.
2. **Skill fit.** Listed skill coverage contributes up to 80 points and cosine similarity contributes up to 20. An interests-only profile can therefore receive a low score even when it is semantically relevant. A future experiment would separate interests from demonstrated skills.
3. **Review analysis.** English keyword rules identify learning, mentorship, work-life balance and global exposure. Each theme scores `round(50 + 50 × mean VADER compound sentiment)`. Opposing sentiment labels trigger a mixed indicator. A missing theme contributes 50 in the calculation and displays as missing.
4. **Ranking.** The weighted mean of skill fit and the four review themes determines the order. A score of 80 means 80 points under these rules, not an 80% chance of selection.
5. **Review Q&A.** A separate TF-IDF search with a topic boost retrieves up to six excerpts from the selected company. Gemini can summarize those excerpts when enabled. The app checks recognized citation IDs against retrieved rows and falls back to local search if the call fails or citation checks fail. Readers still need to verify the text.

## Screenshots

| Ask a question with Gemini | Inspect mixed reviews |
|---|---|
| [![Gemini answer with source citations](docs/screenshots/03-gemini-ai.png)](docs/screenshots/03-gemini-ai.png) | [![Positive and negative work-life balance excerpts](docs/screenshots/04-review-intelligence.png)](docs/screenshots/04-review-intelligence.png) |
| **Review saved roles** | **Inspect demo activity** |
| [![Saved internship shortlist](docs/screenshots/05-shortlist.png)](docs/screenshots/05-shortlist.png) | [![Analytics for the demonstration session](docs/screenshots/06-analytics.png)](docs/screenshots/06-analytics.png) |

## Quick start

Run the commands from the repository root in Windows PowerShell. Choose one setup. The local version includes a prebuilt frontend. Docker rebuilds it from TypeScript.

### Local demo with SQLite

Install Python 3.13, then run:

```powershell
py -3.13 start.py
```

The launcher creates a virtual environment and a local `.env`, installs dependencies and opens [the dashboard](http://127.0.0.1:8012). An API key is optional. Stop with Ctrl+C.

For local MiniLM, stop the launcher, install the additional package, set `EMBEDDINGS=1` in `.env` and restart.

```powershell
.\.venv\Scripts\python.exe -m pip install sentence-transformers
notepad .env
py -3.13 start.py
```

### Docker with PostgreSQL and MiniLM

Start Docker Desktop with Linux containers. The first build downloads CPU PyTorch, Sentence Transformers and the MiniLM model. Keep the generated database password in `.env` between launches.

```powershell
py -3.13 configure.py
$env:PORT = "8013"
docker compose -f compose.yaml -f compose.minilm.yaml up -d --build --wait
Invoke-RestMethod http://127.0.0.1:8013/api/health
```

Open [CareerLens](http://127.0.0.1:8013) or the [interactive API docs](http://127.0.0.1:8013/docs). Check for `ready=True`, `database=PostgreSQL` and `matching=MiniLM`. Use the same port setting in new PowerShell sessions. SQLite and PostgreSQL keep separate event histories.

To stop while retaining the PostgreSQL volume:

```powershell
docker compose -f compose.yaml -f compose.minilm.yaml down
```

For the lighter Docker baseline, use `docker compose up -d --build --wait` without the MiniLM override. This selects TF-IDF.

### Optional Gemini setup

Use the local `.env` file created by the launcher or configuration script. Set `GEMINI_API_KEY` and a `GEMINI_MODEL` available to your account. Restart the launcher or rerun the Docker startup commands. A true Gemini health flag means a key is configured. Confirm a live answer through **View evidence** by enabling the Gemini checkbox and asking about work-life balance.

The question and retrieved review text are sent to Google only when the option is selected. API usage may incur charges. Keep secrets and private research out of Git. The project is designed for local use and has no public authentication or per-user access controls.

## Engineering and tests

| Area | Implementation |
|---|---|
| Frontend | React, TypeScript, CSS, esbuild |
| API and storage | Python, FastAPI, SQLite, PostgreSQL |
| NLP and AI | scikit-learn, VADER, MiniLM, PyTorch, Gemini |
| Delivery | Docker Compose, GitHub Actions, pytest |

Run the local launcher once before testing. From a second PowerShell terminal:

```powershell
.\.venv\Scripts\python.exe -m pip install pytest
.\.venv\Scripts\python.exe -m pytest -v
```

Seven automated tests cover health, profile matching, priority validation, mixed and missing evidence, retrieval, mocked generation and analytics. The default suite uses temporary SQLite and TF-IDF. Live Gemini and Docker MiniLM are separate manual checks. The [CI workflow](.github/workflows/ci.yml) runs the tests and checks the default Docker stack.

After editing [the frontend](ui/main.tsx), rebuild the bundled files with Node.js 22:

```powershell
cd ui
npm ci
npm run build
cd ..
```

Explore the [ranking engine](engine.py), [API](app.py), [sample roles](roles.json) and [review data](reviews.csv).

## Credits

Built with AI coding assistance. CareerLens reuses source tracking from Discovery Lens and adapts sentiment classification from Rereflect. See [credits and implementation notes](CREDITS.md) and [upstream licenses](vendor/). This is an independent portfolio project.

