export function isSafeCmsMediaPath(path: string): boolean {
  if (!path || path.length > 1024 || path.startsWith("/") || path.includes("\\") || path.includes("..")) {
    return false;
  }

  const segments = path.split("/");
  return (
    segments.length >= 2 &&
    segments.every((segment) => segment.length > 0 && /^[A-Za-z0-9._-]+$/.test(segment))
  );
}

export function contentReferencesMediaPath(value: unknown, path: string): boolean {
  if (typeof value === "string") {
    if (value === path) return true;

    const routeReference = `/api/public/media/${path}`;
    let index = value.indexOf(routeReference);
    while (index >= 0) {
      const afterReference = value[index + routeReference.length];
      if (!afterReference || /["'?#)\s,;]/.test(afterReference)) return true;
      index = value.indexOf(routeReference, index + 1);
    }
    return false;
  }

  if (Array.isArray(value)) {
    return value.some((entry) => contentReferencesMediaPath(entry, path));
  }

  if (value && typeof value === "object") {
    return Object.values(value).some((entry) => contentReferencesMediaPath(entry, path));
  }

  return false;
}