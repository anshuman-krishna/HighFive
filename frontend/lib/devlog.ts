const ENABLED =
  typeof process !== "undefined" && process.env.NODE_ENV !== "production";

export function devlog(tag: string, data?: unknown): void {
  if (!ENABLED) return;
  if (typeof console === "undefined") return;
  if (data === undefined) {
    console.log(`[hf:${tag}]`);
  } else {
    console.log(`[hf:${tag}]`, data);
  }
}
