"""Small-corpus retrieval and transparent multi-criteria ranking."""

import csv, json, re, os
from datetime import date
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from vendor.source_map import build_source_map
from vendor.sentiment import _classify_label

ROOT = Path(__file__).parent
DATA = Path(os.getenv("DATA_DIR") or ROOT)
roles = json.loads((DATA / "roles.json").read_text(encoding="utf-8-sig"))
ids = [r["id"] for r in roles]
assert len(set(ids)) == len(ids) >= 2 and all(r["skills"] for r in roles)
themes = {
    "Mentorship": r"mentor\w*|feedback|coach\w*|guidance",
    "Growth": r"learn\w*|training|growth|development|skills",
    "Balance": r"hours|weekend\w*|overtime|workload|balance|flexible|on-call",
    "Global": r"global|international|abroad|overseas|multilingual",
}


def topics(text):
    return [k for k, v in themes.items() if re.search(r"\b(" + v + r")\b", text, re.I)]


analyzer = SentimentIntensityAnalyzer()
reviews = []
with (DATA / "reviews.csv").open(encoding="utf-8-sig", newline="") as f:
    for i, row in enumerate(csv.DictReader(f), 2):
        s = row["text"].strip()
        if row["company"] not in ids or not s:
            raise ValueError(f"Check reviews.csv row {i}")
        date.fromisoformat(row["date"])
        value = analyzer.polarity_scores(s)["compound"]
        reviews.append(
            dict(
                id=f"R{i - 1:03}",
                company=row["company"],
                date=row["date"],
                topics=topics(s),
                tone=_classify_label(value),
                value=value,
                text=s,
            )
        )
sources = build_source_map(
    [
        dict(
            chunk_id=r["id"],
            text=r["text"],
            filename=f"reviews.csv row {i}",
            source_type="review",
        )
        for i, r in enumerate(reviews, 2)
    ],
    [
        dict(
            cluster_id=i,
            all_chunk_ids=[r["id"] for r in reviews if r["company"] == key],
        )
        for i, key in enumerate(ids)
    ],
)
for r in reviews:
    r["source"] = sources[r["id"]]["filename"]


def analyze(rows):
    if not rows:
        return dict(score=None, status="No evidence", count=0)
    tones = {x["tone"] for x in rows}
    return dict(
        score=round(50 + 50 * sum(x["value"] for x in rows) / len(rows)),
        count=len(rows),
        status="Mixed"
        if {"positive", "negative"} <= tones
        else "One review"
        if len(rows) == 1
        else "Multiple reviews",
    )


def tokenize(s):
    return re.findall(r"[\w+#.-]+", s.lower().rstrip("."))


def normalize(s):
    for a, b in [
        ("machine learning", "ml"),
        ("artificial intelligence", "ai"),
        ("scikit learn", "scikit-learn"),
        ("sklearn", "scikit-learn"),
        ("natural language processing", "nlp"),
        ("amazon web services", "aws"),
        ("react.js", "react"),
    ]:
        s = s.lower().replace(a, b)
    return s


documents = [
    normalize(" ".join([x["role"], x["description"], *x["skills"]])) for x in roles
]
vectorizer = TfidfVectorizer(
    tokenizer=tokenize, token_pattern=None, ngram_range=(1, 2), stop_words="english"
)
matrix = vectorizer.fit_transform(documents)
model = None
if os.getenv("EMBEDDINGS") == "1":
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
    embeddings = model.encode(documents, normalize_embeddings=True)


def rank(profile, weights):
    query = normalize(profile)
    similarities = (matrix @ vectorizer.transform([query]).T).toarray().ravel()
    if model is not None:
        similarities = embeddings @ model.encode(query, normalize_embeddings=True)
    result = []
    for role, sim in zip(roles, similarities):
        rows = [r for r in reviews if r["company"] == role["id"]]
        metrics = {t: analyze([r for r in rows if t in r["topics"]]) for t in themes}
        missing = [
            s
            for s in role["skills"]
            if not re.search(
                r"(?<![\w+#])" + re.escape(normalize(s)) + r"(?![\w+#])", query
            )
        ]
        coverage = 1 - len(missing) / len(role["skills"])
        metrics["Skills"] = dict(
            score=round(80 * coverage + 20 * max(0, min(1, float(sim)))),
            status="Profile match",
            count=len(role["skills"]),
        )
        score = sum(
            weights[k] * (m["score"] if m["score"] is not None else 50)
            for k, m in metrics.items()
        ) / sum(weights.values())
        result.append(
            dict(
                **role,
                metrics=metrics,
                score=round(score, 1),
                reviews=rows,
                missing=missing,
                similarity=round(float(sim), 3),
            )
        )
    return sorted(result, key=lambda x: -x["score"])


def retrieve(company, q):
    rows = [r for r in reviews if r["company"] == company]
    if not rows:
        return []
    wanted = topics(q)
    v = TfidfVectorizer(stop_words="english")
    try:
        a = v.fit_transform([r["text"] for r in rows])
        scores = (a @ v.transform([q]).T).toarray().ravel()
    except ValueError:
        scores = [0] * len(rows)
    hits = [
        (s + int(bool(set(wanted) & set(r["topics"]))), r) for s, r in zip(scores, rows)
    ]
    return [r for s, r in sorted(hits, key=lambda pair: -pair[0]) if s > 0][:6]
