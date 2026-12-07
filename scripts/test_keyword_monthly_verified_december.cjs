"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createKeywordMonthlyVerifiedDecemberHandler, parseVerifiedDecember } = require("./lib/keyword_monthly_verified_december.cjs");

const ROUTE = "/api/keyword-monthly/verified-december";
const KEYWORDS = [
  "가평글램핑", "경남글램핑", "경북글램핑", "경주글램핑", "대구글램핑", "대전글램핑", "부산글램핑",
  "사천글램핑", "서울근교글램핑", "여수글램핑", "전남글램핑", "전북글램핑", "충남글램핑", "포천글램핑"
];

function snapshot() {
  const unobserved = {
    latestAdoptedDay: null, latestObservedStayDay: null, observedRows: 0, partialRows: 0,
    supply: null, publicBookings: null, phoneBookings: null, sold: null, reservationRate: null,
    coveredCompanyDays: 0, expectedCompanyDays: 31, coverageRate: 0, estimatedRevenue: null,
    revenueCoveredCompanyDays: 0
  };
  return {
    schemaVersion: 1, month: "2026-12", capturedAt: "2026-12-06T15:24:36.552097Z",
    reportStart: "2026-12-01", reportEnd: "2026-12-31",
    sourceSha256: "a".repeat(64), indexedRows: 45078, auditChecks: 832291,
    privateFixtureField: "discard",
    reports: KEYWORDS.map((keyword, index) => ({
      keyword,
      products: {
        lodging: {
          ...unobserved,
          latestAdoptedDay: index === 0 ? "2026-11-26" : "2026-12-07", latestObservedStayDay: "2026-12-31",
          observedRows: 2, partialRows: 1, supply: 3, publicBookings: 0, phoneBookings: 1, sold: 1,
          reservationRate: 0.333333, coveredCompanyDays: 2, coverageRate: 0.064516,
          estimatedRevenue: 0, revenueCoveredCompanyDays: 1
        },
        dayuse: { ...unobserved }
      }
    }))
  };
}

async function setup(t) {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "monthly-verified-december-"));
  const operations = path.join(dataDir, "operations");
  const directory = path.join(operations, "keyword-monthly-verified-december-v1");
  const oldDirectory = path.join(operations, "keyword-monthly-verified-periods-v1");
  const file = path.join(directory, "report.json");
  const extraLink = path.join(directory, "second-link.json");
  const oldFile = path.join(oldDirectory, "report.json");
  await fs.mkdir(directory, { recursive: true });
  await fs.mkdir(oldDirectory);
  await fs.writeFile(oldFile, "existing standalone periods");
  t.after(async () => {
    for (const entry of [file, extraLink, oldFile]) await fs.rm(entry, { force: true });
    for (const parent of [directory, oldDirectory, operations, dataDir]) await fs.rmdir(parent);
  });

  const handler = createKeywordMonthlyVerifiedDecemberHandler({
    dataDir,
    requireAdmin(session, req, res) {
      if (session?.role === "admin") return true;
      res.status = 403;
      return false;
    },
    send(res, status, body, contentType, headers) {
      res.status = status;
      res.body = body;
      res.contentType = contentType;
      Object.assign(res.headers, headers);
    }
  });
  async function request({ method = "GET", role = "admin", location = ROUTE } = {}) {
    const res = { headers: {}, setHeader(name, value) { this.headers[name] = value; } };
    const handled = await handler({ method }, res, new URL(location, "http://local.test"), { role });
    return { handled, ...res };
  }
  return { file, oldFile, extraLink, request };
}

test("isolates the December read and serves 14 authenticated scopes with future stays and null dayuse", async t => {
  const { file, oldFile, request } = await setup(t);
  assert.deepEqual((await request()).body, { schemaVersion: 1, status: "empty", reports: [] });
  await fs.writeFile(file, JSON.stringify(snapshot()));
  const reply = await request();
  assert.equal(reply.status, 200);
  assert.deepEqual(reply.headers, { "Cache-Control": "private, no-store", Vary: "Cookie" });
  assert.equal(reply.body.status, "available");
  assert.equal(reply.body.reports.length, 14);
  assert.equal(reply.body.capturedAt, "2026-12-06T15:24:36.552097Z");
  const { lodging, dayuse } = reply.body.reports[0].products;
  assert.equal(lodging.latestAdoptedDay, "2026-11-26");
  assert.equal(lodging.latestObservedStayDay, "2026-12-31");
  assert.equal(lodging.publicBookings, 0);
  assert.equal(lodging.estimatedRevenue, 0);
  assert.equal(dayuse.supply, null);
  assert.equal(dayuse.reservationRate, null);
  assert.equal(dayuse.coverageRate, 0);
  assert.ok(!("privateFixtureField" in reply.body));
  assert.equal(await fs.readFile(oldFile, "utf8"), "existing standalone periods");
  assert.equal((await request({ location: "/api/keyword-monthly/verified-periods" })).handled, false);
  const nonAdmin = await request({ role: "member" });
  assert.equal(nonAdmin.status, 403);
  assert.equal(nonAdmin.body, undefined);
  assert.equal(nonAdmin.headers["Cache-Control"], "private, no-store");
  const post = await request({ method: "POST" });
  assert.equal(post.status, 405);
  assert.equal(post.headers.Allow, "GET");
  assert.equal((await request({ location: `${ROUTE}?month=2026-12` })).status, 400);
});

test("rejects modified figures, missing scopes, duplicate keywords and ambiguous dates", () => {
  for (const change of [
    data => data.reports.pop(),
    data => { data.reports[0].keyword = data.reports[1].keyword; },
    data => { data.reports[0].keyword = "내부자료"; },
    data => { data.sourceSha256 = "unverified"; },
    data => { data.auditChecks = 0; },
    data => { data.capturedAt = "2026-12-06T24:00:00Z"; },
    data => { data.reports[0].products.lodging.latestAdoptedDay = "2026-12-08"; },
    data => { data.reports[0].products.lodging.latestObservedStayDay = "2027-01-01"; },
    data => { data.reports[0].products.lodging.phoneBookings = 2; },
    data => { data.reports[0].products.lodging.reservationRate = 0.4; },
    data => { data.reports[0].products.lodging.coverageRate = 0.4; },
    data => { data.reports[0].products.dayuse.supply = 0; }
  ]) {
    const data = snapshot();
    change(data);
    assert.throws(() => parseVerifiedDecember(JSON.stringify(data)), { code: "KEYWORD_MONTHLY_VERIFIED_DECEMBER_INVALID" });
  }
});

test("returns a private unavailable response for corrupt, oversized and multiply linked input", async t => {
  const { file, extraLink, request } = await setup(t);
  for (const input of ["{", Buffer.alloc(256 * 1024 + 1)]) {
    await fs.writeFile(file, input);
    const reply = await request();
    assert.equal(reply.status, 503);
    assert.equal(reply.body.code, "KEYWORD_MONTHLY_VERIFIED_DECEMBER_INVALID");
    assert.deepEqual(reply.body.reports, []);
    assert.ok(!JSON.stringify(reply.body).includes(file));
  }
  await fs.writeFile(file, JSON.stringify(snapshot()));
  await fs.link(file, extraLink);
  assert.equal((await request()).status, 503);
});
