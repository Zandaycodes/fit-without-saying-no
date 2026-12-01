import { Activity, Leaf, Scale, TrendingUp } from "lucide-react";
import { usePlanner } from "../lib/store";
import {
  average,
  fmt,
  localDate,
  prettyDate,
  totals,
  trend,
} from "../lib/core";
import { Head, PageTitle } from "./UI";
export default function Weekly() {
  const { s, set } = usePlanner();
  const w = s.weekly;
  const update = (v: Partial<typeof w>) =>
    set((a) => ({ ...a, weekly: { ...a.weekly, ...v } }));
  const parse = (t: string) =>
    t.trim() ? t.split(",").map((v) => (v.trim() ? Number(v) : NaN)) : [];
  const dates = (start: number) =>
    Array.from({ length: 7 }, (_, i) => localDate(start - i));
  const recent = dates(0),
    previous = dates(-7);
  const vs = (ds: string[]) =>
    ds.map((d) => s.weights[d]).filter((v) => v !== undefined);
  const old = w.mode === "diary" ? vs(previous) : parse(w.last),
    now = w.mode === "diary" ? vs(recent) : parse(w.now);
  const invalid = [...old, ...now].some(
    (v) => !Number.isFinite(v) || v < 20 || v > 300,
  );
  const before = average(old),
    after = average(now),
    change =
      before !== null && after !== null && !invalid ? after - before : null;
  const logged = recent.filter((d) => s.entries.some((e) => e.date === d));
  const sum = totals(s.entries.filter((e) => recent.includes(e.date)));
  return (
    <>
      <PageTitle
        icon={Scale}
        eyebrow="THE BIGGER PICTURE"
        title="Your weekly check"
        text="Look at a week of patterns, not a single day on the scale."
      />
      <div className="two-col">
        <section className="card">
          <Head icon={Scale} title="Your weigh-ins" />
          <label className="switch-row">
            <span>Use my diary weigh-ins</span>
            <input
              type="checkbox"
              checked={w.mode === "diary"}
              onChange={(e) =>
                update({ mode: e.target.checked ? "diary" : "manual" })
              }
            />
          </label>
          {w.mode === "manual" ? (
            <>
              <p className="hint">
                Enter morning weights in kg, separated by commas.
              </p>
              <label>
                Previous week
                <input
                  value={w.last}
                  maxLength={500}
                  placeholder="e.g. 68.1, 68.0, 68.2"
                  onChange={(e) => update({ last: e.target.value })}
                />
              </label>
              <label>
                Latest week
                <input
                  value={w.now}
                  maxLength={500}
                  placeholder="e.g. 68.0, 67.9, 68.1"
                  onChange={(e) => update({ now: e.target.value })}
                />
              </label>
              {invalid && (
                <p className="error">
                  Use comma-separated weights from 20 to 300 kg. Remove empty
                  entries.
                </p>
              )}
            </>
          ) : (
            <div className="weight-weeks">
              {[
                [previous, old, "Previous week"],
                [recent, now, "Latest week"],
              ].map(([d, v, t]) => (
                <div key={String(t)}>
                  <b>{String(t)}</b>
                  <p>
                    {prettyDate((d as string[])[6])} –{" "}
                    {prettyDate((d as string[])[0])}
                  </p>
                  <span>{(v as number[]).length} recorded weigh-ins</span>
                </div>
              ))}
            </div>
          )}
          <label>
            Weeks in a row off target
            <select
              value={w.weeks}
              onChange={(e) => update({ weeks: +e.target.value })}
            >
              <option value="0">First week</option>
              <option value="1">1 week</option>
              <option value="2">2 or more</option>
            </select>
          </label>
          <p className="hint">
            Your path: <b>{s.profile.path}</b>. Change it in My numbers.
          </p>
        </section>
        <section className="card">
          <Head icon={TrendingUp} title="Your weekly trend" />
          {change !== null ? (
            <>
              <div className="big-stat">
                {change > 0 ? "+" : ""}
                {change.toFixed(2)} <small>kg change</small>
              </div>
              <div className="chart" aria-label="Average weights in kg">
                {[
                  ["Previous", before],
                  ["Latest", after],
                ].map(([t, v]) => (
                  <div key={String(t)}>
                    <b>{Number(v).toFixed(2)} kg</b>
                    <i
                      style={{
                        height:
                          (100 * Number(v)) / Math.max(before!, after!) + "px",
                      }}
                    />
                    <span>{t}</span>
                  </div>
                ))}
              </div>
              <p className="soft-note" aria-live="polite">
                {trend(s.profile.path, change, w.weeks)}
              </p>
            </>
          ) : (
            <div className="week-empty">
              <span className="big-icon">
                <Activity size={28} />
              </span>
              <h3>A little more information first</h3>
              <p>
                Add at least one valid weigh-in for each week. You can log
                morning weights in the diary or enter them manually.
              </p>
            </div>
          )}
        </section>
      </div>
      <div className="two-col">
        <section className="card">
          <Head
            icon={Activity}
            title="Diary averages"
            sub="Latest seven days · days with food logged only"
          />
          {logged.length ? (
            <>
              <div className="stat-pair">
                <div>
                  <b>{fmt(sum.kcal / logged.length)}</b>
                  <span>kcal / logged day</span>
                </div>
                <div>
                  <b>{(sum.protein / logged.length).toFixed(1)} g</b>
                  <span>{sum.unknown ? "known " : ""}protein / logged day</span>
                </div>
              </div>
              <p className="hint">
                Based on {logged.length} logged{" "}
                {logged.length === 1 ? "day" : "days"}. Missing days are not
                counted as zero.
              </p>
            </>
          ) : (
            <p className="empty">
              Log a meal in your diary to see daily averages here.
            </p>
          )}
        </section>
        <section className="card mindful">
          <Leaf size={22} />
          <h3>Remember the bigger picture.</h3>
          <p>
            Do not change anything after one flex meal, one party or one trip.
            That is noise, not information.
          </p>
        </section>
      </div>
    </>
  );
}
