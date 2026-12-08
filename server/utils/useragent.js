/** Minimal user-agent classification for the analytics view. */
export function classifyUserAgent(ua = "") {
  const s = String(ua);
  const device = /Mobi|Android|iPhone|iPod/i.test(s)
    ? "mobile"
    : /iPad|Tablet/i.test(s)
      ? "tablet"
      : s
        ? "desktop"
        : "unknown";

  const browser = /Edg\//i.test(s)
    ? "Edge"
    : /OPR\/|Opera/i.test(s)
      ? "Opera"
      : /Chrome\//i.test(s)
        ? "Chrome"
        : /Safari\//i.test(s)
          ? "Safari"
          : /Firefox\//i.test(s)
            ? "Firefox"
            : /curl|wget|bot|spider/i.test(s)
              ? "Bot / tool"
              : "Other";

  return { device, browser };
}

/** Keep only the host of the referrer; the full path is not needed. */
export function referrerHost(referrer) {
  if (!referrer) return "direct";
  try {
    return new URL(referrer).hostname.replace(/^www\./, "");
  } catch {
    return "direct";
  }
}
