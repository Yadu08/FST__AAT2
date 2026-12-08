import test from "node:test";
import assert from "node:assert/strict";
import { classifyUserAgent, referrerHost } from "../utils/useragent.js";

test("classifies the common device families", () => {
  assert.equal(classifyUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)").device, "mobile");
  assert.equal(classifyUserAgent("Mozilla/5.0 (iPad; CPU OS 17_0)").device, "tablet");
  assert.equal(classifyUserAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)").device, "desktop");
  assert.equal(classifyUserAgent("").device, "unknown");
});

test("prefers the more specific browser token", () => {
  // Edge and Chrome both contain "Chrome/"; Edge must win.
  assert.equal(classifyUserAgent("Mozilla/5.0 Chrome/120 Safari/537.36 Edg/120").browser, "Edge");
  assert.equal(classifyUserAgent("Mozilla/5.0 Chrome/120 Safari/537.36").browser, "Chrome");
  assert.equal(classifyUserAgent("curl/8.4.0").browser, "Bot / tool");
});

test("referrers collapse to a host, and junk becomes direct", () => {
  assert.equal(referrerHost("https://www.linkedin.com/feed/x"), "linkedin.com");
  assert.equal(referrerHost("not-a-url"), "direct");
  assert.equal(referrerHost(undefined), "direct");
});
