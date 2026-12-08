import Link from "../models/Link.js";
import Click from "../models/Click.js";
import { asyncHandler, httpError } from "../middleware/error.js";
import { normalizeUrl, hostLabel } from "../utils/url.js";
import { generateUniqueCode, validateAlias } from "../utils/code.js";

const shortUrl = (code) => `${process.env.BASE_URL || "http://localhost:5000"}/${code}`;

function present(link) {
  return {
    id: link._id,
    code: link.code,
    shortUrl: shortUrl(link.code),
    longUrl: link.longUrl,
    host: hostLabel(link.longUrl),
    title: link.title,
    tags: link.tags,
    clicks: link.clicks,
    lastClickAt: link.lastClickAt,
    expiresAt: link.expiresAt,
    active: link.active,
    expired: Boolean(link.expiresAt && new Date(link.expiresAt) <= new Date()),
    createdAt: link.createdAt,
  };
}

export const listLinks = asyncHandler(async (req, res) => {
  const { q = "", sort = "recent" } = req.query;
  const filter = {};
  if (q.trim()) {
    const safe = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const rx = new RegExp(safe, "i");
    filter.$or = [{ code: rx }, { longUrl: rx }, { title: rx }, { tags: rx }];
  }
  const order = sort === "clicks" ? { clicks: -1, createdAt: -1 } : { createdAt: -1 };
  const links = await Link.find(filter).sort(order).limit(200);
  res.json(links.map(present));
});

export const createLink = asyncHandler(async (req, res) => {
  const { longUrl, alias, title = "", tags = [], expiresAt = null } = req.body;

  const normalized = normalizeUrl(longUrl);

  let expiry = null;
  if (expiresAt) {
    expiry = new Date(expiresAt);
    if (Number.isNaN(expiry.getTime())) throw httpError(400, "Expiry date is not a valid date");
    if (expiry <= new Date()) throw httpError(400, "Expiry date must be in the future");
  }

  const code = alias ? validateAlias(alias) : await generateUniqueCode(Link);

  try {
    const link = await Link.create({
      code,
      longUrl: normalized,
      title: String(title).trim().slice(0, 120),
      tags: (Array.isArray(tags) ? tags : []).map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 8),
      expiresAt: expiry,
      createdBy: req.user?.id,
    });
    res.status(201).json(present(link));
  } catch (err) {
    // The unique index is the real guard: a racing insert fails here, not silently.
    if (err?.code === 11000) throw httpError(409, `The code "${code}" is already taken`);
    throw err;
  }
});

export const updateLink = asyncHandler(async (req, res) => {
  const link = await Link.findById(req.params.id);
  if (!link) throw httpError(404, "Link not found");

  if (req.body.longUrl !== undefined) link.longUrl = normalizeUrl(req.body.longUrl);
  if (req.body.title !== undefined) link.title = String(req.body.title).trim().slice(0, 120);
  if (req.body.active !== undefined) link.active = Boolean(req.body.active);
  if (req.body.expiresAt !== undefined) {
    if (!req.body.expiresAt) link.expiresAt = null;
    else {
      const expiry = new Date(req.body.expiresAt);
      if (Number.isNaN(expiry.getTime())) throw httpError(400, "Expiry date is not a valid date");
      link.expiresAt = expiry;
    }
  }
  await link.save();
  res.json(present(link));
});

export const deleteLink = asyncHandler(async (req, res) => {
  const link = await Link.findByIdAndDelete(req.params.id);
  if (!link) throw httpError(404, "Link not found");
  await Click.deleteMany({ link: link._id });
  res.json({ message: "Link deleted" });
});

export const getLink = asyncHandler(async (req, res) => {
  const link = await Link.findById(req.params.id);
  if (!link) throw httpError(404, "Link not found");
  res.json(present(link));
});
