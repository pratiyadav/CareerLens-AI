# CareerLens AI | Product brief

## Decision

Can students choosing between internships identify a trade-off faster while still noticing where evidence is weak? The [first pilot](Product-Impact-Measurement.pdf) measured time and completion. The ability to recognize weak evidence needs a separate check. The initial audience is students comparing two or three roles with different priorities.

## Scope and trade-offs

| User need | Implementation | Acceptance check |
|---|---|---|
| Explore by priorities | Editable skills and five weights | Selecting skills alone favours a complete skill match |
| Understand trade-offs | Compare two or three roles | Changing weights updates the displayed order |
| Challenge a score | Review date, text, tone and source row | Orbit shows mixed opinions on working hours |
| Avoid false confidence | Missing evidence and one-review warnings | Arc shows no global exposure data |
| Act on a choice | Bookmark and reopen | A saved role survives refresh in the same browser |
| Check usefulness | Local event counts | Repeated saves by one browser count once in conversion |

The smallest useful workflow is comparison with source inspection. Public profiles, application submission, hiring decisions and salary prediction are outside this pilot.

## Scoring contract

Skill fit = 80 × fraction of listed skills mentioned + 20 × cosine similarity clipped to [0,1]. The query combines skills and interests, so a mention does not prove proficiency. The default compares TF-IDF word unigrams and bigrams with the role text. MiniLM is an optional substitute for the similarity term only.

English keyword patterns assign reviews to themes. VADER supplies a compound value between −1 and 1. Theme score = round(50 + 50 × mean compound). Mixed means at least one positive and one negative review under the Rereflect thresholds. It does not establish a factual contradiction. Dates are displayed without time weighting. One comment can affect multiple themes. Opposite opinions in a single sentence, sarcasm and non-English text may be misclassified.

The final score is the weighted mean of skill fit and the four theme scores. A missing theme contributes 50. This modeling assumption can favour a company with little evidence over a company with negative evidence. Excluding missing criteria changed the leader in [13 of 121 settings](Product-Validation-Report.pdf#page=2). Scores measure preference fit under these assumptions, never hiring likelihood.

## Feedback loop

A student opens two roles, checks the conflicting evidence, changes priorities, saves a role and reports whether a retrieved answer helped. The dashboard measures the share of unique comparing browser IDs with a save at or after the first comparison. This is a proxy for product engagement. A decision to reject both roles may also be a good outcome. Use the pilot rubric alongside the funnel.

## Release decision

Proceed to a larger pilot only if participants can explain the trade-off and distinguish missing information from weak performance. Pause and redesign if readers treat a score as an acceptance probability or rely on a fabricated claim. Before any Japan-specific conclusion, validate with students familiar with Japanese recruiting and evaluate Japanese-language processing separately.
