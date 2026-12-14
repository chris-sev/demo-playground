"use client";
import { useState, useEffect } from "react";
import { actions, type Action, type Report } from "@/lib/usage";
import Link from "next/link";

export function Dashboard() {
  const [days, setDays] = useState(30);
  const [access, setAccess] = useState("");
  const [data, setData] = useState<Report>();
  const [message, setMessage] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/stats?days=" + days, {
      cache: "no-store",
      headers: access ? { Authorization: "Bearer " + access } : {},
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok)
          throw new Error(
            res.status === 401
              ? access
                ? "Access key rejected."
                : "Enter your team’s stats key."
              : "Reporting storage unavailable.",
          );
        const report = await res.json();
        if (!controller.signal.aborted) {
          setMessage("");
          setData(report);
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          setData(undefined);
          setMessage(e.message);
        }
      });
    return () => controller.abort();
  }, [days, access]);
  const rows =
    data?.rows
      .filter((r) => !r.sample && Object.keys(r.counts).length)
      .sort((a, b) => (b.counts.view || 0) - (a.counts.view || 0)) ?? [];
  const total = (action: Action) => rows.reduce((sum, r) => sum + (r.counts[action] || 0), 0);
  const resources = rows.filter((r) => /^\/(demos|playbooks)\//.test(r.path));
  const reports = total("helpful") + total("partial") + total("blocked");
  return (
    <section className="stats">
      <div className="section-title">
        <h1>Toolbox usage</h1>
        {data && (
          <select aria-label="Period" value={days} onChange={(e) => setDays(+e.target.value)}>
            {[7, 30, 90].map((d) => (
              <option key={d} value={d}>
                Last {d} days
              </option>
            ))}
          </select>
        )}
      </div>
      {message && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setAccess(String(new FormData(e.currentTarget).get("token")));
          }}
        >
          <p>{message}</p>
          <input
            required
            name="token"
            aria-label="Stats key"
            type="password"
            autoComplete="current-password"
          />
          <button className="primary">View stats</button>
        </form>
      )}
      {!data && !message && <p>Loading usage…</p>}
      {data && (
        <>
          <p>{data.source} · UTC days · Sample resources excluded</p>
          <dl>
            {[
              ["Page views", total("view")],
              ["Download clicks", total("download")],
              ["Use reports", reports],
              ["Worked well", reports ? Math.round((100 * total("helpful")) / reports) + "%" : "—"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <h2>Demos and playbooks</h2>
          <p>
            Each reaction is a report from someone who tried the resource. Views and downloads measure
            interest. Counts include repeat visits.
          </p>
          <div className="stats-table">
            <table>
              <thead>
                <tr>
                  {[
                    "Resource",
                    "Views",
                    "Downloads",
                    "Setup copies",
                    "Repo clicks",
                    "Worked well",
                    "Partly",
                    "Got stuck",
                  ].map((label) => (
                    <th key={label}>{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {!resources.length && (
                  <tr>
                    <td colSpan={8}>No demo or playbook activity in this period.</td>
                  </tr>
                )}
                {resources.map((r) => (
                  <tr key={r.path}>
                    <th>
                      <Link href={r.path}>{r.title}</Link>
                    </th>
                    {(
                      ["view", "download", "copy_setup", "cta_repo", "helpful", "partial", "blocked"] as const
                    ).map((a) => (
                      <td key={a}>{r.counts[a] || 0}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h2>Discovery and preparation</h2>
          <p>
            {total("search_empty")} of {total("search_empty") + total("search_results")} searches had no
            results. Search text and chat messages stay out of these metrics.
          </p>
          {rows.map((row) => (
            <details key={row.path}>
              <summary>{row.title}</summary>
              <div>
                {actions
                  .filter((a) => row.counts[a])
                  .map((a) => (
                    <p key={a}>
                      {a.replaceAll("_", " ")} <strong>{row.counts[a]}</strong>
                    </p>
                  ))}
              </div>
            </details>
          ))}
        </>
      )}
    </section>
  );
}
