import mongoose from "mongoose";
import Link from "../models/Link.js";
import Click from "../models/Click.js";
import { asyncHandler, httpError } from "../middleware/error.js";

const WINDOW_DAYS = 14;

/** Local calendar day as YYYY-MM-DD. Avoids the UTC shift toISOString() causes. */
function dayKey(date) {
  const d = new Date(date);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Bucket click timestamps into one entry per day, including days with no
 * traffic so the chart keeps an even x-axis.
 *
 * Grouping happens here rather than with $dateToString because that operator
 * buckets in UTC unless a timezone is supplied, and it is not portable across
 * every MongoDB-compatible server. The window is bounded to 14 days, so the
 * number of documents handled stays small.
 */
function dailySeries(clicks, since) {
  const counts = new Map();
  for (const click of clicks) {
    const key = dayKey(click.at);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const series = [];
  for (let i = 0; i < WINDOW_DAYS; i++) {
    const day = new Date(since);
    day.setDate(since.getDate() + i);
    const key = dayKey(day);
    series.push({ day: key, clicks: counts.get(key) || 0 });
  }
  return series;
}

/** Dashboard totals plus clicks for the last 14 days. */
export const overview = asyncHandler(async (req, res) => {
  const now = new Date();
  const since = new Date(now);
  since.setDate(since.getDate() - (WINDOW_DAYS - 1));
  since.setHours(0, 0, 0, 0);

  const [counters, active] = await Promise.all([
    Link.find().select("clicks").lean(),
    Link.countDocuments({ active: true, $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] }),
  ]);
  const totals = {
    links: counters.length,
    clicks: counters.reduce((sum, l) => sum + (l.clicks || 0), 0),
  };

  const recent = await Click.find({ at: { $gte: since } }).select("at").lean();
  const series = dailySeries(recent, since);

  const top = await Link.find().sort({ clicks: -1 }).limit(5).select("code title longUrl clicks");

  res.json({
    links: totals.links,
    clicks: totals.clicks,
    active,
    expired: totals.links - active,
    series,
    top: top.map((l) => ({ code: l.code, title: l.title, longUrl: l.longUrl, clicks: l.clicks })),
  });
});

/** Per-link breakdown: daily clicks, referrers, devices and browsers. */
export const linkStats = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw httpError(400, "Invalid link id");
  const link = await Link.findById(id);
  if (!link) throw httpError(404, "Link not found");

  const linkId = new mongoose.Types.ObjectId(String(id));
  const since = new Date();
  since.setDate(since.getDate() - (WINDOW_DAYS - 1));
  since.setHours(0, 0, 0, 0);

  const group = (field) => Click.aggregate([
    { $match: { link: linkId } },
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 6 },
  ]);

  const [recent, referrers, devices, browsers] = await Promise.all([
    Click.find({ link: linkId, at: { $gte: since } }).select("at").lean(),
    group("referrer"),
    group("device"),
    group("browser"),
  ]);

  const series = dailySeries(recent, since);
  const shape = (rows) => rows.map((r) => ({ label: r._id || "unknown", count: r.count }));
  res.json({ series, referrers: shape(referrers), devices: shape(devices), browsers: shape(browsers) });
});
