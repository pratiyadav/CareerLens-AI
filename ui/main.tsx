import { useState as state, useEffect as effect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Aperture,
  Bookmark,
  ChartNoAxesColumn,
  Compass,
  ArrowRight,
  SlidersHorizontal,
  Check,
  RotateCcw,
  Orbit,
  Leaf,
  Waves,
  Triangle,
  ChartSpline,
  Trees,
  X,
  Send,
  Scale,
  MessagesSquare,
  MapPin,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import "./theme.css";
type Review = {
  id: string;
  text: string;
  date: string;
  source: string;
  topics: string[];
  tone: string;
};
type Role = {
  id: string;
  name: string;
  role: string;
  location: string;
  score: number;
  reviews: Review[];
  description: string;
  skills: string[];
  missing: string[];
  metrics: Record<
    string,
    { score: number | null; status: string; count: number }
  >;
};
type Answer = { mode: string; answer: string; sources: Review[] };
type Stats = {
  counts: Record<string, { users: number; total: number }>;
  compared: number;
  converted: number;
};
const icons = [Orbit, Leaf, Waves, Triangle, ChartSpline, Trees];
const keys = ["orbit", "fern", "tide", "prism", "arc", "pine"];
const defaults: Record<string, number> = {
  Skills: 8,
  Growth: 8,
  Mentorship: 7,
  Balance: 5,
  Global: 4,
};
const initial = "Python, SQL, Docker, React";
const labels: Record<string, string> = {
  Skills: "Skill fit",
  Growth: "Learning",
  Mentorship: "Mentorship",
  Balance: "Work-life balance",
  Global: "Global exposure",
};
const visitor = (localStorage.visitor ||= crypto.randomUUID());
async function api(path: string, data?: unknown) {
  let r = await fetch(
    "/api/" + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  if (!r.ok) throw Error("Check your inputs and server connection.");
  return r.json();
}
function track(action: string, company = "") {
  return api("event", { visitor, action, company }).catch(() => {});
}
function Logo({ id }: { id: string }) {
  const i = Math.max(0, keys.indexOf(id)),
    Icon = icons[i];
  return (
    <span className={"logo l" + i}>
      <Icon size={25} />
    </span>
  );
}
function Quotes({ rows }: { rows: Review[] }) {
  return (
    <>
      {rows.map((r) => (
        <article key={r.id}>
          <small>
            {r.id} · {r.date} · {r.source}
          </small>
          <p>“{r.text}”</p>
          <span className={r.tone}>{r.tone}</span>{" "}
          <small>{r.topics.join(" / ")}</small>
        </article>
      ))}
    </>
  );
}
function Detail({
  r,
  topic,
  gemini,
  close,
}: {
  r: Role;
  topic: string;
  gemini: boolean;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = state(topic),
    [q, setQ] = state("How was the mentorship?"),
    [answer, show] = state<Answer>(),
    [busy, wait] = state(false),
    [cloud, toggle] = state(false),
    [vote, voted] = state(false);
  effect(() => {
    dialog.current?.showModal();
  }, []);
  const rows = r.reviews.filter((x) => tab === "All" || x.topics.includes(tab));
  return (
    <dialog ref={dialog} onCancel={close}>
      <div className="row">
        <Logo id={r.id} />
        <div>
          <h2>{r.name}</h2>
          <small>{r.role}</small>
        </div>
        <button className="push" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      <p>{r.description}</p>
      <h3>Skills to check</h3>
      <p>
        {r.missing.length
          ? r.missing.join(" · ") + " did not appear in your profile."
          : "All listed skills appear in your profile."}
      </p>
      <form
        onSubmit={async (ev) => {
          ev.preventDefault();
          wait(true);
          voted(false);
          track("ask", r.id);
          try {
            show(
              await api("ask", { company: r.id, question: q, gemini: cloud }),
            );
          } catch {
            show({
              mode: "Error",
              answer: "Check the server and try again.",
              sources: [],
            });
          } finally {
            wait(false);
          }
        }}
      >
        <h3>
          <MessagesSquare size={17} /> Ask about {r.name}
        </h3>
        <div className="row">
          <input
            aria-label="Question"
            value={q}
            minLength={2}
            maxLength={400}
            onChange={(ev) => setQ(ev.target.value)}
          />
          <button className="primary" disabled={busy || q.trim().length < 2}>
            {busy ? "Searching…" : "Ask"} <Send size={15} />
          </button>
        </div>
        {gemini ? (
          <label>
            <input
              type="checkbox"
              checked={cloud}
              onChange={() => toggle(!cloud)}
            />{" "}
            Send question and relevant excerpts to Gemini
          </label>
        ) : (
          <small>Local review search · Gemini is off</small>
        )}
        {answer && (
          <section aria-live="polite">
            <small>{answer.mode}</small>
            <p>{answer.answer}</p>
            <Quotes rows={answer.sources} />
            {vote ? (
              "Feedback saved"
            ) : (
              <div className="row">
                Helpful?{" "}
                {["helpful", "unhelpful"].map((v, i) => (
                  <button
                    type="button"
                    aria-label={v}
                    key={v}
                    onClick={() => {
                      track(v, r.id);
                      voted(true);
                    }}
                  >
                    {i ? <ThumbsDown size={16} /> : <ThumbsUp size={16} />}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}
      </form>
      <h3>Review evidence</h3>
      <div className="wrap">
        {["All", ...Object.keys(labels).slice(1)].map((t) => (
          <button
            key={t}
            className={t === tab ? "active" : ""}
            onClick={() => setTab(t)}
          >
            {t} {r.metrics[t]?.score ?? (t === "All" ? r.reviews.length : "—")}
          </button>
        ))}
      </div>
      <p>
        {r.metrics[tab]?.status} {tab !== "All" && "· "}
        {rows.length} excerpts. Tone is estimated automatically and can be
        wrong.
      </p>
      <Quotes rows={rows} />
    </dialog>
  );
}
function Analytics() {
  const [s, set] = state<Stats>();
  effect(() => {
    api("stats")
      .then(set)
      .catch(() => alert("Cannot load analytics"));
  }, []);
  if (!s) return <p>Loading events…</p>;
  return (
    <section>
      <h2>
        Comparison to shortlist ·{" "}
        {s.compared ? Math.round((100 * s.converted) / s.compared) + "%" : "—"}
      </h2>
      <p>
        {s.converted} of {s.compared} browser profiles saved a role at or after
        their first comparison. Includes demo activity.
      </p>
      <table>
        <thead>
          <tr>
            <th>Event</th>
            <th>Actions</th>
            <th>Browser profiles</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(s.counts).map(([k, v]) => (
            <tr key={k}>
              <td>{k}</td>
              <td>{v.total}</td>
              <td>{v.users}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Random browser IDs are recorded with events. Counts can include repeat
        tests. No profile or question text is logged to this database.
      </p>
    </section>
  );
}
function App() {
  const [health, H] = state<any>({}),
    [roles, R] = state<Role[]>([]),
    [profile, P] = state(localStorage.profile || initial),
    [weights, W] = state<Record<string, number>>(
      JSON.parse(localStorage.weights || "null") || defaults,
    ),
    [page, go] = state("Explore"),
    [saved, S] = state<string[]>(JSON.parse(localStorage.saved || "[]")),
    [picked, C] = state<string[]>([]),
    [open, O] = state<[Role, string]>(),
    [err, E] = state("");
  effect(() => {
    api("health")
      .then(H)
      .catch(() => E("Server unavailable"));
    track("visit");
  }, []);
  effect(() => {
    let live = true;
    const timer = setTimeout(async () => {
      if (!profile.trim() || !Object.values(weights).some(Boolean)) {
        E("Enter skills and set at least one priority above zero.");
        R([]);
        return;
      }
      try {
        const data = await api("rank", { profile, weights });
        if (live) {
          E("");
          R(data);
          localStorage.profile = profile;
          localStorage.weights = JSON.stringify(weights);
        }
      } catch {
        if (live) {
          E("Unable to rank. Check the server.");
          R([]);
        }
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      live = false;
    };
  }, [profile, weights]);
  function save(r: Role) {
    const exists = saved.includes(r.id);
    const next = exists ? saved.filter((x) => x !== r.id) : [...saved, r.id];
    S(next);
    localStorage.saved = JSON.stringify(next);
    track(exists ? "remove" : "save", r.id);
  }
  function bookmark(r: Role) {
    const b = saved.includes(r.id);
    return (
      <button
        aria-label={(b ? "Remove " : "Save ") + r.name}
        className={"push " + (b ? "active" : "")}
        onClick={() => save(r)}
      >
        <Bookmark size={17} fill={b ? "currentColor" : "none"} />
      </button>
    );
  }
  function detail(r: Role, t = "All") {
    O([r, t]);
    track("evidence", r.id);
  }
  let shown = roles.filter((r) =>
    page === "Shortlist"
      ? saved.includes(r.id)
      : page === "Compare"
        ? picked.includes(r.id)
        : true,
  );
  const comparing = page === "Compare";
  return (
    <>
      <header>
        <nav>
          <strong>
            <Aperture size={29} />
            CareerLens <em>AI</em>
          </strong>
          <div className="row">
            {[Compass, Bookmark, ChartNoAxesColumn].map((Icon, i) => {
              const name = ["Explore", "Shortlist", "Analytics"][i];
              return (
                <button
                  key={name}
                  className={page === name ? "active" : ""}
                  onClick={() => go(name)}
                >
                  <Icon size={16} />
                  {name}
                  {i === 1 ? " " + saved.length : ""}
                </button>
              );
            })}
          </div>
          <small className="push">
            {health.dataset} · {health.reviews ?? 0} reviews
          </small>
        </nav>
      </header>
      <main>
        {health.public_demo && (
          <p role="note">
            Public demo · TF-IDF matching and review search. Enter sample skills
            only. Activity counts include other visitors and reset on restart.
          </p>
        )}
        <div className="row title">
          <div>
            <small className="eyebrow">CAREER WORKSPACE</small>
            <h1>
              {
                (
                  {
                    Explore: "Find your next internship",
                    Shortlist: "Your shortlist",
                    Compare: "Compare internships",
                    Analytics: "Product analytics",
                  } as Record<string, string>
                )[page]
              }
            </h1>
          </div>
          {page !== "Analytics" &&
            (comparing ? (
              <button className="push" onClick={() => go("Explore")}>
                Back to matches
              </button>
            ) : (
              <button
                className="primary push"
                disabled={picked.length < 2}
                onClick={() => {
                  go("Compare");
                  track("compare");
                }}
              >
                <Scale size={17} />
                Compare ({picked.length}/3)
              </button>
            ))}
        </div>
        {page === "Analytics" ? (
          <Analytics />
        ) : (
          <div className="layout">
            <aside>
              <div className="row">
                <h2>
                  <SlidersHorizontal size={17} /> Your priorities
                </h2>
                <button
                  className="push"
                  aria-label="Reset preferences"
                  onClick={() => {
                    W(defaults);
                    P(initial);
                  }}
                >
                  <RotateCcw size={15} />
                </button>
              </div>
              <label>
                Your skills & interests
                <textarea
                  maxLength={2000}
                  value={profile}
                  onChange={(ev) => P(ev.target.value)}
                />
              </label>
              <small>
                Use commas between skills. Rankings update automatically.
              </small>
              <hr />
              {Object.entries(weights).map(([k, v]) => (
                <label key={k}>
                  {labels[k]}
                  <b>{v}</b>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={v}
                    onChange={(ev) => W({ ...weights, [k]: +ev.target.value })}
                  />
                </label>
              ))}
              <details>
                <summary>How scores work</summary>
                <p>
                  Weighted average out of 100. Skill fit combines 80% listed
                  skill coverage and 20% {health.matching} similarity. Other
                  scores use review tone. Missing evidence contributes a neutral
                  50. These scores do not predict hiring odds.
                </p>
              </details>
            </aside>
            <div className="results">
              {err && <p role="alert">{err}</p>}
              {comparing && shown.length > 0 ? (
                <section className="scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Priorities</th>
                        {shown.map((r) => (
                          <th key={r.id}>
                            <Logo id={r.id} />
                            {r.name}
                            {bookmark(r)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <th>Match / 100</th>
                        {shown.map((r) => (
                          <td key={r.id}>
                            <strong>{r.score}</strong>
                          </td>
                        ))}
                      </tr>
                      {Object.entries(labels).map(([k, v]) => (
                        <tr key={k}>
                          <th>{v}</th>
                          {shown.map((r) => (
                            <td key={r.id}>
                              <button
                                onClick={() =>
                                  detail(r, k === "Skills" ? "All" : k)
                                }
                              >
                                {r.metrics[k].score ?? "—"} ↗
                              </button>
                              <small>{r.metrics[k].status}</small>
                            </td>
                          ))}
                        </tr>
                      ))}
                      <tr>
                        <th>Skills to check</th>
                        {shown.map((r) => (
                          <td key={r.id}>{r.missing.join(", ") || "None"}</td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                  <p>
                    Select a score to inspect evidence. Adjust priorities to
                    simulate a different ranking.
                  </p>
                  <button onClick={() => window.print()}>
                    Print comparison / Save PDF
                  </button>
                </section>
              ) : (
                <>
                  <div className="row line">
                    <h3>{shown.length} opportunities</h3>
                    <small className="push">Highest match first</small>
                  </div>
                  {!shown.length && !err && (
                    <p>
                      {page === "Shortlist"
                        ? "Use the bookmark on an internship to save it here."
                        : "Loading matches…"}
                    </p>
                  )}
                  <div className="grid">
                    {shown.map((r) => {
                      const selected = picked.includes(r.id);
                      let mixed = Object.keys(r.metrics).filter(
                        (k) => r.metrics[k].status === "Mixed",
                      );
                      return (
                        <section key={r.id}>
                          <div className="row">
                            <Logo id={r.id} />
                            <div>
                              <h2>{r.name}</h2>
                              <small>
                                <MapPin size={12} />
                                {r.location}
                              </small>
                            </div>
                            {bookmark(r)}
                          </div>
                          <h3>{r.role}</h3>
                          <div className="row">
                            <strong>
                              {r.score}
                              <small> / 100</small>
                            </strong>
                            <div className="meter">
                              <div style={{ width: r.score + "%" }} />
                            </div>
                          </div>
                          <div className="wrap">
                            {r.skills.map((s) => (
                              <span
                                className={
                                  r.missing.includes(s) ? "tag gap" : "tag"
                                }
                                key={s}
                              >
                                {!r.missing.includes(s) && <Check size={12} />}
                                {s}
                              </span>
                            ))}
                          </div>
                          <small>
                            {r.reviews.length} reviews ·{" "}
                            {mixed.length
                              ? "Mixed on " + mixed.join(", ").toLowerCase()
                              : Object.values(r.metrics).some(
                                    (m) => m.score === null,
                                  )
                                ? "Some evidence missing"
                                : "Limited sample"}
                          </small>
                          <hr />
                          <div className="row">
                            <label>
                              <input
                                type="checkbox"
                                disabled={!selected && picked.length >= 3}
                                checked={selected}
                                onChange={() =>
                                  C(
                                    selected
                                      ? picked.filter((x) => x !== r.id)
                                      : [...picked, r.id],
                                  )
                                }
                              />{" "}
                              Compare
                            </label>
                            <button
                              className="push link"
                              onClick={() => detail(r)}
                            >
                              View evidence <ArrowRight size={16} />
                            </button>
                          </div>
                        </section>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
        {open && (
          <Detail
            r={open[0]}
            topic={open[1]}
            gemini={health.gemini}
            close={() => O(undefined)}
          />
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
