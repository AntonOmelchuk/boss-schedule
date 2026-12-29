export const APP_UPDATE_POLICY_PATH = "app_update_policy";
export const UPDATE_INTERVALS = [5, 15, 30, 60, 120];
export const DEFAULT_UPDATE_POLICY = Object.freeze({ enabled: true, intervalMinutes: 5 });
export const UPDATE_MIN_GAP_MS = 60000;
export const UPDATE_IDLE_MS = 10000;

export function parseUpdatePolicy(value) {
  if (value === null) return DEFAULT_UPDATE_POLICY;
  if (value && typeof value.enabled === "boolean" &&
      UPDATE_INTERVALS.includes(value.intervalMinutes) && Object.keys(value).length === 2) {
    return { enabled: value.enabled, intervalMinutes: value.intervalMinutes };
  }
  return null;
}
