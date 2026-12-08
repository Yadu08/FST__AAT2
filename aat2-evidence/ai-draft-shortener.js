// ===================================================================
// AI FIRST DRAFT - returned by the assistant, saved UNMODIFIED.
// Retained as evidence for the AAT-2 report. Not used by the app.
// ===================================================================

// Generate a short code for a URL
function generateCode() {
  return Math.random().toString(36).substring(2, 8);
}

// Validate that the user gave us a URL
function isValidUrl(url) {
  return url && url.length > 0 && url.includes(".");
}

// Create a new short link
async function createLink(db, longUrl, expiresAt) {
  if (!isValidUrl(longUrl)) {
    throw new Error("Invalid URL");
  }
  const code = generateCode();
  const link = { code: code, longUrl: longUrl, clicks: 0, expiresAt: expiresAt };
  await db.insert(link);
  return link;
}

// Handle a redirect and count the click
async function handleRedirect(db, code) {
  const link = await db.findOne({ code: code });
  if (!link) return { status: 404 };

  if (link.expiresAt && link.expiresAt < Date.now()) {
    return { status: 410 };
  }

  link.clicks = link.clicks + 1;
  await db.save(link);

  return { status: 302, location: link.longUrl };
}

module.exports = { generateCode, isValidUrl, createLink, handleRedirect };
