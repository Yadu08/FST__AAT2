import Link from "../models/Link.js";
import Click from "../models/Click.js";
import { asyncHandler } from "../middleware/error.js";
import { classifyUserAgent, referrerHost } from "../utils/useragent.js";

/**
 * Resolve a short code and send the visitor on.
 *
 * The counter is incremented inside the same findOneAndUpdate that selects the
 * link, so two simultaneous visits cannot read the same value and write it
 * back. The draft read the document, added one in JavaScript and saved it,
 * which loses every update but the last under load.
 */
export const followLink = asyncHandler(async (req, res) => {
  const { code } = req.params;
  const now = new Date();

  const link = await Link.findOneAndUpdate(
    {
      code,
      active: true,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
    },
    { $inc: { clicks: 1 }, $set: { lastClickAt: now } },
    { new: true },
  );

  if (!link) {
    // Separate "gone" from "never existed" so the visitor gets a true answer.
    const existing = await Link.findOne({ code });
    if (existing && existing.expiresAt && existing.expiresAt <= now) {
      return res.status(410).type("html").send(page("This link has expired", "The owner set an expiry date that has passed."));
    }
    if (existing && !existing.active) {
      return res.status(410).type("html").send(page("This link is disabled", "The owner has turned this short link off."));
    }
    return res.status(404).type("html").send(page("Link not found", "No short link matches that code."));
  }

  const { device, browser } = classifyUserAgent(req.get("user-agent"));
  // Analytics must never delay or break the redirect.
  Click.create({
    link: link._id,
    at: now,
    referrer: referrerHost(req.get("referer")),
    device,
    browser,
  }).catch((err) => console.error("click log failed:", err.message));

  res.redirect(302, link.longUrl);
});

function page(heading, detail) {
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${heading} · LinkNest</title>
<style>body{font-family:ui-sans-serif,system-ui,sans-serif;background:#0f1115;color:#e7e9ee;display:grid;place-items:center;height:100vh;margin:0;text-align:center}
h1{font-size:1.5rem;margin:0 0 .5rem}p{color:#9aa3b2;margin:0}</style>
<div><h1>${heading}</h1><p>${detail}</p></div>`;
}
