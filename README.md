# CareerLens AI

[![Live demo](https://img.shields.io/badge/Live_demo-Open_CareerLens-00675F?style=for-the-badge)](https://careerlens-ai-pratiyadav.onrender.com/)

**Which internship would you choose if the best skills match also had mixed reviews about working hours?** CareerLens lets students compare up to three internships, adjust five priorities and read the reviews behind each score.

[Try the demo](https://careerlens-ai-pratiyadav.onrender.com/) · [Pilot results](#pilot-results) · [Research](#research) · [Ranking experiment](#ranking-experiment) · [Roadmap](#roadmap) · [Run locally](#quick-start) · [Architecture](#architecture) · [Screenshots](#screenshots)

![CareerLens dashboard showing internship rankings and adjustable priorities](docs/screenshots/01-dashboard.png)

An independent HR-tech project by **Pratibha Yadav**. The public demo uses TF-IDF and local review search across six fictional employers and 32 synthetic English reviews. MiniLM and Gemini are optional in the local build.

## Pilot results

In a paired usability study with **12 students**, 10 finished faster with CareerLens, one took longer and one reached the 240-second limit in both tasks. **Median time saved was 31.0%** for the 11 students who completed both methods. Completion was identical at 11/12 per method.

| Measure | Observed | Interpretation |
|---|---|---|
| Decision time | 170 seconds with traditional research, 125 seconds with CareerLens | Medians among the 11 successful pairs. The median individual difference was 45 seconds. |
| Confidence | 2.75 to 4.08 out of 5 | Before and after ratings across all 12. The study cannot attribute the change to one method alone. |
| Recommendation helpfulness | 4.17/5 | 10 of 12 rated it at least 4. |
| AI evidence audit | 39 of 41 claims supported | 2 unsupported claims (4.88%). Review these cases before expanding. The public demo uses local search. |
| Shortlisting | 7 of 12 (58.3%) | Pilot actions only. Production conversion and retention remain unmeasured. |

I calculated each successful pair’s saving as `(traditional seconds − CareerLens seconds) / traditional seconds` and took the median. Including the shared timeout as zero saving gives 29.8% across all 12. Six students used each order. These are directional results for a small pilot.

[Product impact measurement](docs/Product-Impact-Measurement.pdf) · [Business impact strategy](docs/Business-Impact-Strategy.pdf)

## Product case study

### What does a 50 mean?

At Orbit Labs, a review describes long hours before releases (R003). Another describes flexible hours on the search team (R005). Both experiences could be accurate. The work-life balance score is **50/100**, and the most useful follow-up might be *How does this team handle release weeks?*

At Arc Analytics, **no review mentions global exposure**. The interface shows a dash, but the ranking engine assigns the same 50 points. I tested how much that choice matters before deciding what to change.

## Research

I compared **ONE CAREER, Mynavi, Rikunabi, OpenWork and Wantedly** across discovery, employer comparison, review evidence and follow-up. ONE CAREER already provides review summaries and company comparisons. OpenWork surfaces advantages and concerns. I focused CareerLens on a narrower question. Can a student see when a missing fact could change their choice?

| Finding | Product decision |
|---|---|
| In Career-tasu’s June 2026 survey, 29.8% of offer recipients continued searching while holding an offer. | Test the comparison flow with students who already have plausible options. See [market research, p. 3](docs/Japanese-HR-Tech-Market-Research.pdf#page=3). |
| In the supplied survey data, 11 of 12 records reported conflicting reviews at least sometimes. Only 3 listed them as the biggest difficulty. | Keep the comparison concise and let students open both sides of a mixed rating on demand. |
| Career growth appeared in 5 of 12 records. Mentorship and technical learning appeared in 4 each. | Let students adjust priorities independently and explain which change moved a role ahead. |
| Of 9 records indicating definite or possible interest in Japan, 7 cited language barriers or visa uncertainty. | Propose separate fields for working language, interview language and sponsorship, with a source or an explicit unknown. |

The 12 records also yield a mean confidence rating of **2.75/5**. Recruitment, collection dates and sampling methods are undocumented. These counts describe the supplied data only. They cannot establish the app’s effect on students.

### Research documents

| Document | What it covers |
|---|---|
| [Japanese HR-tech market research](docs/Japanese-HR-Tech-Market-Research.pdf) | Graduate hiring timelines, international applicants and employer disclosures |
| [Competitor analysis](docs/Competitor-Analysis.pdf) | Five platforms, their business models and comparison features |
| [User research report](docs/User-Research-Report.pdf) | Survey distributions, cross-tabs and research limitations |
| [User personas](docs/User-Personas.pdf) | Three composite profiles for testing design choices |
| [Product validation report](docs/Product-Validation-Report.pdf) | Ranking check and original study plan, written before the pilot |
| [Product roadmap](docs/Product-Roadmap.pdf) | Six-week plan, release criteria and partner experiment |
| [Product impact measurement](docs/Product-Impact-Measurement.pdf) | Paired results, timeouts and AI evidence audit |
| [Business impact strategy](docs/Business-Impact-Strategy.pdf) | Feedback priorities, conversion definition and next experiment |

## Ranking experiment

**The leading role changed in 13 of 121 settings** when I excluded missing scores and redistributed their weights across the observed criteria. In all 13 cases, the top match switched from Orbit Labs to Arc Analytics.

| Current rule | Exclude missing scores | Settings |
|---|---|---:|
| Orbit Labs | Orbit Labs | 100 |
| Orbit Labs | Arc Analytics | 13 |
| Arc Analytics | Arc Analytics | 8 |

I used the TF-IDF profile `Python, SQL, Docker, React` and compared Orbit, Arc and Fern. I held skill fit at 8, learning at 8 and mentorship at 7. For both work-life balance and global exposure, I tested every integer weight from 0 through 10. Each role’s score was rounded to one decimal before comparing leaders.

This measures the sensitivity of one shortlist to a scoring rule. It gives no estimate of the share of students who would change their decision. [Reproduction details](docs/Product-Validation-Report.pdf#page=2) · [Ranking code](engine.py)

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

## Roadmap

| Proposed phase | Change | Check |
|---|---|---|
| Weeks 1–2 | Explain how missing evidence affects the score. | Students can distinguish disagreement from no reviews. |
| Weeks 3–4 | Preserve the previous ranking and the reason a student saved a role. | Students can explain which priority changed their choice. |
| Weeks 5–6 | Add dated employer sources for language and sponsorship. | Every condition has a source or is marked unknown. |

### What changes after the pilot?

Three suggestions addressed score explanations or review coverage. Three more addressed navigation or instructions. I would test clearer evidence labels and a simpler comparison flow first. Language and visa filters need role-specific sources. Salary, stability, growth and skill guidance follow once reliable inputs are available.

**Proposed North Star metric** — Weekly unique students who compare at least two roles, inspect evidence and record a reasoned shortlist or rejection. This requires additional tracking.

The current dashboard counts browser profiles that save at or after their first comparison. For a future 40% conversion target, measure first-time comparers who save within seven days, exclude test traffic and allow a full observation window. No application or revenue increase has been established.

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

The question and retrieved review text are sent to Google only when the option is selected. API usage may incur charges. Keep secrets and private research out of Git. Keep the public deployment in demo mode. The local configuration has no per-user access controls.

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

