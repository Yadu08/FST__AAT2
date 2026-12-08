import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Link from "./models/Link.js";
import Click from "./models/Click.js";
import { normalizeUrl } from "./utils/url.js";

const DAY = 24 * 60 * 60 * 1000;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const REFERRERS = ["direct", "linkedin.com", "github.com", "x.com", "google.com", "whatsapp.com"];
const DEVICES = ["mobile", "mobile", "mobile", "desktop", "desktop", "tablet"];
const BROWSERS = ["Chrome", "Chrome", "Safari", "Edge", "Firefox", "Bot / tool"];

const LINKS = [
  { code: "launch26", title: "Product launch announcement", url: "https://example.com/blog/launch-2026", tags: ["campaign", "blog"], weight: 9 },
  { code: "resume", title: "Resume PDF", url: "https://example.com/files/resume.pdf", tags: ["personal"], weight: 6 },
  { code: "wkshop", title: "Security workshop signup", url: "https://example.com/events/security-workshop?utm_source=poster", tags: ["event"], weight: 7 },
  { code: "docs-api", title: "Public API documentation", url: "https://example.com/docs/api/v2", tags: ["docs"], weight: 5 },
  { code: "feedback", title: "Feedback form", url: "https://example.com/forms/feedback", tags: ["form"], weight: 3 },
  { code: "repo", title: "Open-source repository", url: "https://example.com/org/linknest", tags: ["code"], weight: 4 },
  { code: "newsltr", title: "Newsletter sign-up", url: "https://example.com/newsletter", tags: ["campaign"], weight: 2 },
  { code: "promo24", title: "Expired festive offer", url: "https://example.com/offers/festive", tags: ["campaign"], weight: 1, expiresInDays: -5 },
  { code: "draft", title: "Disabled draft page", url: "https://example.com/internal/draft", tags: ["internal"], weight: 0, active: false },
];

async function run() {
  await connectDB();
  await Promise.all([User.deleteMany({}), Link.deleteMany({}), Click.deleteMany({})]);

  const admin = await User.create({
    name: "Yadunandan S",
    email: "admin@linknest.local",
    passwordHash: await bcrypt.hash("linknest@2026", 10),
    role: "admin",
  });

  const now = Date.now();
  const clicks = [];

  for (const spec of LINKS) {
    const expiresAt = spec.expiresInDays != null ? new Date(now + spec.expiresInDays * DAY) : null;
    const link = await Link.create({
      code: spec.code,
      longUrl: normalizeUrl(spec.url),
      title: spec.title,
      tags: spec.tags,
      expiresAt,
      active: spec.active !== false,
      createdBy: admin._id,
      createdAt: new Date(now - (20 - spec.weight) * DAY),
    });

    // Spread clicks over the last 14 days with a believable weekday pattern.
    let total = 0;
    let last = null;
    for (let d = 13; d >= 0; d--) {
      const day = new Date(now - d * DAY);
      const weekday = day.getDay();
      const base = spec.weight * (weekday === 0 || weekday === 6 ? 0.4 : 1);
      const count = Math.max(0, Math.round(base * (0.5 + Math.random()) * (d < 4 ? 1.4 : 1)));
      for (let i = 0; i < count; i++) {
        const at = new Date(day);
        at.setHours(8 + Math.floor(Math.random() * 13), Math.floor(Math.random() * 60), 0, 0);
        if (at.getTime() > now) continue;
        clicks.push({ link: link._id, at, referrer: pick(REFERRERS), device: pick(DEVICES), browser: pick(BROWSERS) });
        total++;
        if (!last || at > last) last = at;
      }
    }
    await Link.updateOne({ _id: link._id }, { $set: { clicks: total, lastClickAt: last } });
  }

  if (clicks.length) await Click.insertMany(clicks);

  console.log(`Seeded ${LINKS.length} links and ${clicks.length} clicks`);
  console.log("Login  admin@linknest.local  /  linknest@2026");
  await mongoose.disconnect();
}

run().catch((err) => { console.error(err); process.exit(1); });
