// The first dev build described a seven-day choice. Only an explicit switch
// under the new wording enables ongoing sharing for this profile.
const keyFor = (uid) => "diagnostics:v2:" + (uid || "guest");
const isInstallation = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

export function getInstallation(uid) {
  try {
    const id = localStorage.getItem(keyFor(uid));
    return isInstallation(id) ? id : null;
  } catch {
    return null;
  }
}

export function setSharing(uid, enabled) {
  const key = keyFor(uid);
  if (!enabled) {
    localStorage.removeItem(key);
    return;
  }

  // Reuse the same report slot if a dev tester explicitly opts in again.
  const legacyKey = "diagnostics:v1:" + (uid || "guest");
  const prior = localStorage.getItem(legacyKey);
  const id = getInstallation(uid) || (isInstallation(prior) ? prior : crypto.randomUUID());
  if (isInstallation(prior)) localStorage.setItem(legacyKey, "off");
  localStorage.setItem(key, id);
}
