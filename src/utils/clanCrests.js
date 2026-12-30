export const MAX_CREST_BYTES = 100 * 1024;
export const CREST_MIME_TYPES = ["image/png", "image/webp", "image/jpeg"];

export function validCrest(value) {
  if (!value) return true;
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function validCombinedCrest(value) {
  if (!value || typeof value !== "string") return false;
  if (validCrest(value)) return true;
  if (value.length > 4 * Math.ceil(MAX_CREST_BYTES / 3) + 23) return false;
  const match = /^data:image\/(png|webp|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return false;
  try {
    const bytes = atob(match[2]);
    if (!bytes.length || bytes.length > MAX_CREST_BYTES || btoa(bytes) !== match[2]) return false;
    if (match[1] === "png") return bytes.startsWith("\x89PNG\r\n\x1a\n");
    if (match[1] === "jpeg") return bytes.startsWith("\xff\xd8\xff");
    return bytes.startsWith("RIFF") && bytes.slice(8, 12) === "WEBP";
  } catch {
    return false;
  }
}

export function crestSources(clan = {}) {
  return {
    combined: clan.crestMode === "combined" && validCombinedCrest(clan.combinedCrest) ? clan.combinedCrest : null,
    ally: validCrest(clan.allyCrest) ? clan.allyCrest || null : null,
    clan: validCrest(clan.crest) ? clan.crest || null : null,
  };
}

export function crestFileError(file) {
  if (!file || !CREST_MIME_TYPES.includes(file.type)) return "crestFileType";
  if (!file.size || file.size > MAX_CREST_BYTES) return "crestFileSize";
  return null;
}
