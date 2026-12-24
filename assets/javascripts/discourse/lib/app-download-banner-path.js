export function parseExcludedPaths(raw) {
  const values = Array.isArray(raw)
    ? raw
    : typeof raw === "string"
      ? raw.split(/[|,\n]/)
      : [];

  return values
    .filter((value) => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean);
}

export function normalizePath(path) {
  let normalized = typeof path === "string" ? path.trim() : "";
  normalized = normalized.split(/[?#]/, 1)[0] || "/";

  if (!normalized.startsWith("/")) {
    normalized = `/${normalized}`;
  }

  normalized = normalized.replace(/\/{2,}/g, "/");

  if (normalized.length > 1) {
    normalized = normalized.replace(/\/+$/, "");
  }

  return normalized || "/";
}

function patternToRegExp(pattern) {
  const escaped = normalizePath(pattern)
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*");

  return new RegExp(`^${escaped}$`);
}

export function isPathExcluded(path, patterns) {
  const currentPath = normalizePath(path);

  return patterns.some((pattern) => patternToRegExp(pattern).test(currentPath));
}
