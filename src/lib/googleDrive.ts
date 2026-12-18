export function normalizeGoogleDriveUrl(input: string): string {
  const url = input.trim();
  if (!url) return url;
  // Формат /file/d/<ID>/view или /file/d/<ID>/
  const m1 = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (m1?.[1]) {
    return `https://drive.google.com/thumbnail?id=${m1[1]}&sz=w1600`;
  }
  // Формат ?id=<ID> или &id=<ID>
  const m2 = url.match(/drive\.google\.com\/.*[?&]id=([a-zA-Z0-9_-]+)/);
  if (m2?.[1]) {
    return `https://drive.google.com/thumbnail?id=${m2[1]}&sz=w1600`;
  }
  return url;
}
