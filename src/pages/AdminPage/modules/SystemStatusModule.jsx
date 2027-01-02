import {
  Activity, ArrowDownCircle, CheckCircle2, Globe, Monitor, RefreshCw, Smartphone, Users,
} from "lucide-react";
import { useEffect, useState } from "react";

import useTranslation from "../../../hooks/useTranslation";
import { matchesLaunch, summarizeActivity } from "../../../services/activity";
import { environment, loadActivity, pingApi, publishedRelease } from "../../../services/systemStatus";
import useAuthStore from "../../../store/useAuthStore";
import DiagnosticsPanel from "./DiagnosticsPanel";
import { diagnosticTranslations } from "./diagnosticTranslations";
import { statusTranslations } from "./statusTranslations";

const cards = [
  ["total", Users, "text-slate-100"],
  ["latest", CheckCircle2, "text-emerald-400"],
  ["outdated", ArrowDownCircle, "text-amber-300"],
  ["pwa", Smartphone, "text-sky-400"],
  ["browser", Globe, "text-violet-300"],
  ["desktop", Monitor, "text-cyan-300"],
];

function useStatus(uid, period, refresh) {
  const [status, setStatus] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let active = true;
    const timer = setTimeout(() => controller.abort(), 20000);
    setStatus({});
    const requests = [
      ["latency", pingApi(signal)],
      ["release", publishedRelease(signal)],
      ["data", loadActivity(uid, period, signal)],
    ];
    Promise.all(requests.map(async ([key, promise]) => {
      const value = await promise.catch(() => null);
      if (active) setStatus((prev) => ({ ...prev, [key]: value, checked: Date.now() }));
    })).then(() => clearTimeout(timer));
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [uid, period, refresh]);
  return status;
}

function MemberVersions({ data, build, filter, copy }) {
  const [search, setSearch] = useState("");
  const rows = data.members.filter((row) =>
    matchesLaunch(row, build, filter) && row.nickname.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/60">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <h3 className="font-bold text-white">{copy.versions} · {rows.length}</h3>
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
          aria-label={copy.search} placeholder={copy.search}
          className="min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3
            text-base text-white outline-none focus:border-sky-400 sm:w-64 sm:text-sm" />
      </div>
      <p className="px-4 pb-3 text-xs text-slate-400">{copy.memberNote}</p>
      <VersionRows rows={rows} build={build} copy={copy} members />
    </div>
  );
}

function LaunchTable({ data, build, filter, copy }) {
  const rows = data.launches.filter((row) => matchesLaunch(row, build, filter));
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/60">
      <VersionRows rows={rows} build={build} copy={copy} />
    </div>
  );
}

function VersionRows({ rows, build, copy, members = false }) {
  return (
    <>
      <div className="grid grid-cols-3 gap-2 bg-slate-900/80 p-4 text-xs font-semibold text-slate-400">
        {members && <span>{copy.nickname}</span>}
        <span>{copy.version}</span><span>{copy.mode}</span>
        {!members && <span className="text-right">{copy.total}</span>}
      </div>
      {!rows.length && <p className="px-4 py-8 text-center text-sm text-slate-400">{copy.empty}</p>}
      <ul className="divide-y divide-slate-800">
        {rows.map((row, i) => (
          <li key={members ? i : [row.version, row.build, row.mobile, row.mode].join(":")}
            className="grid grid-cols-3 items-center gap-2 px-4 py-3 text-sm text-slate-200">
            {members && <strong className="wrap-anywhere">{row.nickname}</strong>}
            <div>
              <span className={!build ? "text-slate-300" : row.build === build ? "text-emerald-400" : "text-amber-300"}>
                v{row.version}
              </span>
              <span className="block font-mono text-xs text-slate-400">{row.build.slice(0, 7)}</span>
            </div>
            <span>{row.mobile ? copy[row.mode] : copy.desktop + " · " + (row.mode === "pwa" ? "PWA" : copy.web)}</span>
            {!members && <strong className="text-right tabular-nums text-white">{row.count}</strong>}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function SystemStatusModule() {
  const { language } = useTranslation();
  const copy = statusTranslations[language] || statusTranslations.en;
  const locale = language === "ua" ? "uk-UA" : "en-GB";
  const uid = useAuthStore((state) => state.user?.discord_id);
  const [period, setPeriod] = useState("week");
  const [tab, setTab] = useState("overview");
  const diagnosticsCopy = diagnosticTranslations[language] || diagnosticTranslations.en;
  const [filter, setFilter] = useState("total");
  const [refresh, setRefresh] = useState(0);
  const { data, release, latency, checked } = useStatus(uid, period, refresh);
  const counts = data && summarizeActivity(data, release?.build);
  const loading = [data, release, latency].includes(undefined);
  const activeFilter = !release && ["outdated", "latest"].includes(filter) ? "total" : filter;
  return (
    <section className="min-w-0 space-y-4 text-left text-slate-200">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800
        bg-slate-900/80 p-4">
        <div className="space-y-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Activity size={20} className="text-sky-400" />{copy.title}
            <span className="rounded-md bg-slate-800 px-2 py-1 font-mono text-xs uppercase text-slate-300">
              {environment === "dev" ? "Dev" : "Prod"}
            </span>
          </h2>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400" aria-live="polite">
            {latency === null && <span className="text-rose-400">{copy.offline}</span>}
            {Number.isFinite(latency) && <span className="text-emerald-400">API · {latency} {copy.ms}</span>}
            {release === null && <span>{copy.unknown}</span>}
            {release && <span className="font-mono">v{release.version} · {release.build.slice(0, 7)}</span>}
            {checked && <span>{copy.checked} {new Date(checked).toLocaleTimeString(locale)}</span>}
          </div>
          {data?.api && (
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400">
              <span>{copy.sharedApi} {new Date(data.api.since * 1000).toLocaleString(locale, {
                month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
              })}</span>
              <span>{copy.requests} · <b className="text-slate-200">
                {data.api.requests.toLocaleString(locale)}
              </b></span>
              <span>{copy.serverErrors} · <b className={data.api.serverErrors ? "text-rose-300" : "text-emerald-400"}>
                {data.api.serverErrors.toLocaleString(locale)}
              </b></span>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-slate-950 p-1">
            {["day", "week"].map((key) => (
              <button type="button" key={key} aria-pressed={period === key} onClick={() => setPeriod(key)}
                className="min-h-9 cursor-pointer rounded-lg px-3 text-xs font-semibold text-slate-400
                  hover:text-white aria-pressed:bg-slate-700 aria-pressed:text-white">
                {copy[key]}
              </button>
            ))}
          </div>
          <button type="button" disabled={loading} onClick={() => setRefresh(refresh + 1)} aria-label={copy.refresh}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-sky-500/40
              bg-sky-500/10 px-3 text-sm text-sky-300 hover:bg-sky-500/20 disabled:opacity-50">
            <RefreshCw size={16} className={loading ? "motion-safe:animate-spin" : ""} />
            <span className="hidden sm:inline">{copy.refresh}</span>
          </button>
        </div>
      </header>
      <nav className="grid grid-cols-3 gap-1 rounded-xl bg-slate-900 p-1">
        {["overview", "logs", "versions"].map((key) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}
            className="min-h-10 rounded-lg px-2 text-sm font-semibold text-slate-400
              aria-pressed:bg-slate-700 aria-pressed:text-white">
            {diagnosticsCopy[key]}
          </button>
        ))}
      </nav>
      {tab !== "versions" && <DiagnosticsPanel uid={uid} refresh={refresh} period={period}
        tab={tab} copy={diagnosticsCopy} latency={latency} locale={locale} />}
      {tab !== "logs" && data === null && <p role="alert" className="text-sm text-rose-300">{copy.failed}</p>}
      {tab !== "logs" && data === undefined && <p role="status" className="text-sm text-slate-400">{copy.loading}</p>}
      {tab !== "logs" && counts && <>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:gap-3 xl:grid-cols-6">
          {cards.map(([key, Icon, color]) => {
            const unknown = !release && (key === "latest" || key === "outdated");
            return (
              <button key={key} type="button" disabled={unknown} aria-pressed={activeFilter === key}
                onClick={() => setFilter(activeFilter === key ? "total" : key)}
                className="cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/70 p-3 text-left
                  hover:border-slate-600 disabled:cursor-default aria-pressed:border-sky-400
                  aria-pressed:bg-sky-950/40">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <Icon size={16} className={"shrink-0 " + color} /> {copy[key]}
                </span>
                <span className={"mt-1 block text-2xl font-bold tabular-nums " + color}>
                  {unknown ? "—" : counts[key]}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-xs leading-5 text-slate-400">
          {copy.note}
        </p>
        {tab === "versions" && <MemberVersions data={data} build={release?.build} filter={activeFilter} copy={copy} />}
        {tab === "versions" && (counts.total > 0 ? (
          <LaunchTable data={data} build={release?.build} filter={activeFilter} copy={copy} />
        ) : <p role="status" className="py-6 text-center text-slate-400">{copy.noData}</p>)}
      </>}
    </section>
  );
}
