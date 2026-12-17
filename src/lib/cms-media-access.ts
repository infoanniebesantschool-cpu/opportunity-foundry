const EXTENSION_IMAGE_MIME_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  bmp: "image/bmp",
  ico: "image/x-icon",
};

const SAFE_RASTER_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
  "image/bmp",
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "image/tiff",
]);

export function sanitizeMediaFilename(filename: string): string {
  const cleaned = filename
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/\.{2,}/g, ".")
    .replace(/^[.-]+/, "");
  return cleaned || "image";
}

export function inferImageContentTypeFromName(filename: string): string | null {
  const ext = filename.split(".").pop()?.toLowerCase();
  if (!ext) return null;
  return EXTENSION_IMAGE_MIME_TYPES[ext] ?? null;
}

export function resolveUploadImageContentType(file: { type?: string; name: string }): string | undefined {
  const declared = file.type?.trim().toLowerCase();
  if (declared && SAFE_RASTER_MIME_TYPES.has(declared)) {
    return declared === "image/jpg" ? "image/jpeg" : declared;
  }
  return inferImageContentTypeFromName(file.name) ?? undefined;
}

function matchesAscii(bytes: Uint8Array, offset: number, text: string): boolean {
  if (bytes.length < offset + text.length) return false;
  for (let i = 0; i < text.length; i += 1) {
    if (bytes[offset + i] !== text.charCodeAt(i)) return false;
  }
  return true;
}

function looksLikeMarkup(bytes: Uint8Array): boolean {
  let offset = 0;
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    offset = 3;
  }
  while (offset < bytes.length) {
    const byte = bytes[offset]!;
    if (byte === 0x20 || byte === 0x09 || byte === 0x0a || byte === 0x0d) {
      offset += 1;
      continue;
    }
    return byte === 0x3c; // '<'
  }
  return false;
}

export function detectSafeImageContentType(
  bytes: Uint8Array,
  declaredType?: string | null,
): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (matchesAscii(bytes, 0, "GIF87a") || matchesAscii(bytes, 0, "GIF89a")) {
    return "image/gif";
  }
  if (matchesAscii(bytes, 0, "RIFF") && matchesAscii(bytes, 8, "WEBP")) {
    return "image/webp";
  }
  if (bytes.length >= 2 && bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return "image/bmp";
  }
  if (bytes.length >= 4 && bytes[0] === 0x00 && bytes[1] === 0x00 && bytes[2] === 0x01 && bytes[3] === 0x00) {
    return "image/x-icon";
  }
  if (
    bytes.length >= 4 &&
    ((bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2a && bytes[3] === 0x00) ||
      (bytes[0] === 0x4d && bytes[1] === 0x4d && bytes[2] === 0x00 && bytes[3] === 0x2a))
  ) {
    return "image/tiff";
  }
  if (matchesAscii(bytes, 4, "ftyp") && bytes.length >= 12) {
    const brand = String.fromCharCode(bytes[8]!, bytes[9]!, bytes[10]!, bytes[11]!);
    if (brand === "avif" || brand === "avis") return "image/avif";
    if (brand === "heic" || brand === "heix" || brand === "mif1" || brand === "msf1") {
      return "image/heic";
    }
  }

  const normalizedDeclared = declaredType?.split(";")[0]?.trim().toLowerCase();
  if (
    normalizedDeclared &&
    SAFE_RASTER_MIME_TYPES.has(normalizedDeclared) &&
    bytes.length > 0 &&
    !looksLikeMarkup(bytes)
  ) {
    return normalizedDeclared === "image/jpg" ? "image/jpeg" : normalizedDeclared;
  }

  return null;
}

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
    if (value === path || value.replace(/^\/+/, "") === path) return true;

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