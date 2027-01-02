import { AlertCircle, AlertTriangle, CheckCircle2, CircleHelp, ShieldAlert } from "lucide-react";
import { useEffect, useState } from "react";

import NativeSelect from "../../../components/UI/NativeSelect";
import { loadDiagnostics } from "../../../services/systemStatus";
import { diagnosticTotals, filterDiagnostics } from "../../../utils/diagnostics";

const levels = ["WARNING", "ERROR", "CRITICAL"];
const services = ["frontend", "api", "firebase", "google_sheets", "push", "analytics", "discord", "ocr"];
const color = {
  WARNING: "text-amber-300", ERROR: "text-rose-300", CRITICAL: "text-red-400",
};
const filterStyle = "min-h-10 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white";

function useDiagnostics(uid, refresh) {
  const [state, setState] = useState(undefined);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let active = true;
    setState(undefined);
    loadDiagnostics(uid, controller.signal)
      .then((data) => { if (active) setState(data); })
      .catch(() => { if (active) setState(null); })
      .finally(() => clearTimeout(timer));
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [uid, refresh]);
  return state;
}

function StatusCard({ service, status, copy }) {
  const Icon = status === "available" ? CheckCircle2
    : status === "unavailable" ? AlertCircle : status === "observed" ? AlertTriangle : CircleHelp;
  const tone = status === "available" ? "text-emerald-400" : status === "unavailable"
    ? "text-rose-400" : status === "observed" ? "text-amber-300" : "text-slate-400";
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
      <Icon size={18} className={tone + " shrink-0"} />
      <div className="min-w-0">
        <div className="font-semibold text-white">{copy[service]}</div>
        <div className={"text-xs " + tone}>{copy[status]}</div>
      </div>
    </div>
  );
}

function Summary({ rows, copy, latency, data }) {
  const totals = diagnosticTotals(rows);
  const cards = [
    ["WARNING", "warning", AlertTriangle], ["ERROR", "error", AlertCircle],
    ["CRITICAL", "critical", ShieldAlert],
  ];
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {cards.map(([level, label, Icon]) => (
          <div key={level} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <span className={"flex items-center gap-1 text-xs " + color[level]}>
              <Icon size={14} className="shrink-0" />{copy[label]}
            </span>
            <strong className={"mt-1 block text-2xl tabular-nums " + color[level]}>{totals[level]}</strong>
          </div>
        ))}
      </div>
      <h3 className="font-semibold text-white">{copy.status}</h3>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((service) => {
          let status = rows.some((row) => row.service === service) ? "observed" : "unknown";
          if (service === "api") {
            status = latency === undefined ? "checking" : latency === null ? "unavailable" : "available";
          }
          if (service === "firebase" && data) status = "available";
          return <StatusCard key={service} service={service} status={status} copy={copy} />;
        })}
      </div>
      <p className="text-xs text-slate-400">{copy.note}</p>
    </>
  );
}

function Filter({ name, value, onChange, options, copy }) {
  return (
    <NativeSelect aria-label={copy[name]} className={filterStyle} value={value}
      onChange={(event) => onChange(event.target.value)}>
      <option value="all">{copy[name]} · {copy.all}</option>
      {options.map((option) => <option key={option} value={option}>{copy[option] || option}</option>)}
    </NativeSelect>
  );
}

export default function DiagnosticsPanel({ uid, refresh, period, tab, copy, latency, locale }) {
  const data = useDiagnostics(uid, refresh);
  const [level, setLevel] = useState("all");
  const [source, setSource] = useState("all");
  const [service, setService] = useState("all");
  if (data === undefined) return <p role="status" className="text-sm text-slate-400">{copy.checking}</p>;
  if (!data) return <p role="alert" className="text-sm text-rose-300">{copy.failed}</p>;
  const rows = filterDiagnostics(data.rows, { period, level, source, service });
  if (tab === "overview") {
    const overview = filterDiagnostics(data.rows, { period, level: "all", source: "all", service: "all" });
    return <Summary rows={overview} copy={copy} latency={latency} data={data} />;
  }
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Filter name="severity" value={level} onChange={setLevel} options={levels} copy={copy} />
        <Filter name="source" value={source} onChange={setSource}
          options={["shared", "dev", "production"]} copy={copy} />
        <Filter name="service" value={service} onChange={setService} options={services} copy={copy} />
      </div>
      <p className="text-xs text-slate-400">{copy.retained}</p>
      {!rows.length && <p className="rounded-xl border border-slate-800 p-6 text-center">{copy.empty}</p>}
      <ul className="divide-y divide-slate-800 overflow-hidden rounded-xl border border-slate-800">
        {rows.map((row) => (
          <li key={[row.day, row.source, row.service, row.level, row.code].join(":")}
            className="grid gap-2 bg-slate-950/60 p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
            <div className="min-w-0">
              <strong className={color[row.level]}>{row.level}</strong>
              <span className="ml-2 text-xs text-slate-400">{copy[row.source]}</span>
              <div className="break-words text-sm text-white">{row.code.replaceAll("_", " ")}</div>
            </div>
            <div>
              <div className="text-sm text-slate-200">{copy[row.service]}</div>
              <div className="text-xs text-slate-400">
                {new Date(row.lastSeen * 1000).toLocaleString(locale, { timeZone: "UTC" })} UTC
              </div>
            </div>
            <strong className="font-mono text-lg text-white tabular-nums">×{row.count}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
