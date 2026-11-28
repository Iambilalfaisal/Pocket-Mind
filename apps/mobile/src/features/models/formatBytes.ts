const MEGABYTE = 1_000_000;
const GIGABYTE = 1_000_000_000;

/** File sizes the way phone settings show them (decimal units). */
export function formatBytes(bytes: number): string {
  if (bytes >= GIGABYTE) return `${(bytes / GIGABYTE).toFixed(2)} GB`;
  return `${Math.round(bytes / MEGABYTE)} MB`;
}
