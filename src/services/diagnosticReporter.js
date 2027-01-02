import { BASE_URL } from "../constants/general";
import { canReport } from "./systemStatus";

const COOLDOWN = 5 * 60 * 1000;
const codes = new Set(["runtime_error", "unhandled_rejection", "render_error"]);
const lastSent = new Map();

// Fixed diagnostic labels only. Never send exception text, stacks, URLs,
// request payloads, account identifiers, browser metadata or auth tokens.
export function reportDiagnostic(code) {
  if (!canReport || !navigator.onLine || !codes.has(code)) return;
  const now = Date.now();
  if (now - (lastSent.get(code) ?? -Infinity) < COOLDOWN) return;
  lastSent.set(code, now);
  void fetch(BASE_URL + "/api/system/diagnostics", {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
    signal: AbortSignal.timeout?.(10000),
  }).catch(() => {});
}

export function startDiagnosticReporter() {
  if (!canReport) return;
  window.addEventListener("error", (event) => {
    if (!(event instanceof ErrorEvent) || !event.filename) return;
    try {
      if (new URL(event.filename, location.origin).origin === location.origin) {
        reportDiagnostic("runtime_error");
      }
    } catch {
      // Resource and extension errors are not app diagnostics.
    }
  });
  window.addEventListener("unhandledrejection", () => reportDiagnostic("unhandled_rejection"));
}
