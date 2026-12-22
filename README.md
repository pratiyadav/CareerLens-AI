# CareerLens AI

A student-facing internship comparison prototype. Adjust career priorities, check which skills appear in your profile, and read the original review behind a score before saving a role.

![CareerLens demo](docs/preview.png)

**Demo data** · Six invented companies and 32 fictional English review excerpts. No ONE CAREER data, affiliation, interviews or measured business outcomes. Built with AI assistance. See [CREDITS](CREDITS.md) for upstream components.

## Windows quick start

1. Extract the ZIP completely. Open the folder containing start.py in VS Code.
2. Open Terminal → New Terminal. Use PowerShell and run the commands below. Python 3.13 x64 and an internet connection are needed for the initial install. Node, Docker and API keys are optional.

~~~powershell
py -3.13 --version
py -3.13 start.py
~~~

Or double-click START-WINDOWS.cmd. The launcher creates .venv and .env in this folder. Leave the terminal open. Visit http://127.0.0.1:8012 if your browser does not open. Ctrl+C stops the server. Run the same command to restart.

If Python 3.13 is missing, install it with winget install -e --id Python.Python.3.13 and reopen VS Code, or use py -3.12 start.py with an existing Python 3.12. If port 8012 is occupied, run $env:PORT='8013' in the same terminal before launching. Do not stop your other applications.

## Two-minute demo

1. With the default profile, select Compare on Orbit Labs and Arc Analytics, then click Compare (2/3).
2. Click the Orbit work-life balance score. Notice the conflicting accounts. Ask “How were working hours?” and inspect the exact rows. Close with Escape.
3. Look at global exposure for Arc. A missing source is shown as a dash. Increase the importance of balance and reduce global exposure. Watch the order change.
4. Save a role with the bookmark and check Shortlist. Try AWS, Docker, Terraform, Linux as your profile. Turn Skill fit to 10 and the other sliders to 0. Tide Systems should lead.
5. Open Analytics. Local test activity is included. Use Print comparison to save a PDF from the browser.

## Optional features

### Gemini

Stop the server. Open .env in VS Code and paste your own Gemini API key after GEMINI_API_KEY=. Do not include quotes, publish the file, or share a screenshot of its contents. Adjust GEMINI_MODEL to an available text model on your account if necessary. Restart. In View evidence, enable the checkbox before asking. Only the question and retrieved excerpts are sent to Google. API charges or quota limits may apply. Leave it off for private data. Local mode retrieves excerpts and reports tone, without generating a free-form answer. The server checks cited IDs against retrieval results. It cannot certify a generated claim.

### Semantic matching on local Python

After the first launch, stop the server. Run the following command in the project folder. This is an optional large download including PyTorch.

~~~powershell
.\.venv\Scripts\python.exe -m pip install sentence-transformers
~~~

Set EMBEDDINGS=1 in .env, then restart. The first request to load all-MiniLM-L6-v2 needs network access and may take several minutes. Check http://127.0.0.1:8012/api/health for MiniLM. Return to EMBEDDINGS=0 to restore TF-IDF. Docker uses TF-IDF.

### Docker Desktop and PostgreSQL

Stop the Python launcher first. Start Docker Desktop in Linux containers mode. Keep the generated password in .env for subsequent launches.

~~~powershell
py -3.13 configure.py
docker compose config --quiet
docker compose up -d --build --wait
Invoke-RestMethod http://127.0.0.1:8012/api/health
Start-Process http://127.0.0.1:8012
~~~

Use docker compose logs --tail 80 web to diagnose startup. After editing Gemini settings, run docker compose up -d --force-recreate web. Stop with docker compose down. The database volume persists. Docker uses an independent event history. The same browser origin shares preferences across modes.

### Data and privacy

For local Python, copy roles.json and reviews.csv into a new private folder named private in the project. Set DATA_DIR=private in .env. Edit these copies and restart. Keep the schema, unique short lowercase company IDs, at least two roles, nonempty skills lists, ISO dates and matching company IDs. Use UTF-8 CSV and quote text containing commas. Use one aspect per row when possible. Only use permitted, de-identified data. The Docker build always uses the bundled sample. Avoid mixing cohorts by setting LOCAL_DB=pilot.db in .env and using fresh browser profiles for the pilot.

Skills, preferences and bookmarks stay in browser storage and the profile is sent to the local ranking server. The database stores a random browser ID, event, company ID and timestamp. Clear site data to reset browser settings. Run on localhost only. This prototype has no account isolation, public hosting safeguards or authentication. Before publishing, add access controls, rate limits, a retention policy and consent tools.

## Development

- app.py contains the FastAPI routes, event store and optional Gemini call. Visit /docs on the local server.
- engine.py loads the corpus, scores reviews, ranks roles and retrieves evidence.
- ui/main.tsx and ui/theme.css are the React/TypeScript sources. static contains the ready-to-run build. To rebuild with Node 22, run the following commands.

~~~powershell
cd ui
npm ci
npm run build
cd ..
~~~

After launching once, run the tests from the project folder.

~~~powershell
.\.venv\Scripts\python.exe -m pip install pytest
.\.venv\Scripts\python.exe -m pytest -q
~~~

The default suite uses temporary SQLite and mocked Gemini. TEST_DATABASE_URL must only point at an empty disposable test database. GitHub Actions includes a Docker Compose health check. No cloud deployment is configured.

## Product work

Read [the product brief](docs/Product.md), use [the research plan](docs/Pilot.md) and copy the blank pilot log into private before collecting data. Do not commit interviews or secrets. Keep upstream license files intact.
