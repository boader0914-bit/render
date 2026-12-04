"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createKeywordMonthlyVerifiedPeriodsHandler, parseVerifiedPeriods } = require("./lib/keyword_monthly_verified_periods.cjs");

function snapshot() {
  const dayCounts = {
    observedCompanyDays: 1, expectedCompanyDays: 2, confirmedPublicBookings: 3,
    partialPublicBookings: 0, verifiedSupply: 8, estimatedReservations: 2
  };
  return {
    schemaVersion: 1,
    reports: [{
      keyword: "포천글램핑", month: "2026-12", productType: "lodging", startDate: "2026-12-01", endDate: "2026-12-02",
      collectionFrom: null, collectionThrough: "2026-12-04",
      summary: { ...dayCounts, companyCount: 2, expectedCompanyDays: 4 },
      daily: [
        { date: "2026-12-01", ...dayCounts, extra: "not returned" },
        { date: "2026-12-02", observedCompanyDays: 0, expectedCompanyDays: 2, confirmedPublicBookings: null,
          partialPublicBookings: null, verifiedSupply: null, estimatedReservations: null }
      ],
      companies: [
        { id: "company_a", name: "A 글램핑", observedDays: 1, confirmedPublicDays: 1, unresolvedDays: 1,
          confirmedPublicBookings: 3, verifiedSupply: 8, estimatedReservations: 2, reservationRate: 0.25, reason: null },
        { id: "company_b", name: "B 글램핑", observedDays: 0, confirmedPublicDays: 0, unresolvedDays: 2,
          confirmedPublicBookings: null, verifiedSupply: null, estimatedReservations: null, reservationRate: null, reason: "수량 미관측" }
      ]
    }]
  };
}

async function setup(t) {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "monthly-verified-periods-"));
  const directory = path.join(dataDir, "operations", "keyword-monthly-verified-periods-v1");
  const file = path.join(directory, "report.json");
  const extraLink = path.join(directory, "second.json");
  await fs.mkdir(directory, { recursive: true });
  t.after(async () => {
    await fs.rm(file, { force: true });
    await fs.rm(extraLink, { force: true });
    await fs.rmdir(directory);
    await fs.rmdir(path.dirname(directory));
    await fs.rmdir(dataDir);
  });
  const handler = createKeywordMonthlyVerifiedPeriodsHandler({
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
  async function request({ method = "GET", role = "admin", suffix = "" } = {}) {
    const res = { headers: {}, setHeader(name, value) { this.headers[name] = value; } };
    const reqUrl = new URL(`http://local.test/api/keyword-monthly/verified-periods${suffix}`);
    const handled = await handler({ method }, res, reqUrl, { role });
    return { handled, ...res };
  }
  return { file, extraLink, request };
}

test("serves bounded saved rows to administrators and preserves null and observed zero", async t => {
  const { file, request } = await setup(t);
  await fs.writeFile(file, JSON.stringify(snapshot()));
  const result = await request();
  assert.equal(result.handled, true);
  assert.equal(result.status, 200);
  assert.equal(result.contentType, "application/json; charset=utf-8");
  assert.deepEqual(result.headers, { "Cache-Control": "private, no-store", Vary: "Cookie" });
  assert.equal(result.body.status, "available");
  const [report] = result.body.reports;
  assert.equal(report.summary.partialPublicBookings, 0);
  assert.equal(report.daily[1].partialPublicBookings, null);
  assert.equal(report.companies[1].estimatedReservations, null);
  assert.equal(report.collectionFrom, null);
  assert.ok(!("extra" in report.daily[0]));

  const nonAdmin = await request({ role: "member" });
  assert.equal(nonAdmin.status, 403);
  assert.equal(nonAdmin.body, undefined);
  const nonRead = await request({ method: "POST" });
  assert.equal(nonRead.status, 405);
  assert.equal(nonRead.headers.Allow, "GET");
  assert.equal((await request({ suffix: "?extra=1" })).status, 400);
  assert.equal((await request({ suffix: "/unrelated" })).handled, false);
});

test("distinguishes missing from invalid and rejects oversize or multiply linked files", async t => {
  const { file, extraLink, request } = await setup(t);
  const missing = await request();
  assert.deepEqual(missing.body, { schemaVersion: 1, status: "empty", reports: [] });

  for (const contents of ["", "{", Buffer.alloc(256 * 1024 + 1, 32)]) {
    await fs.writeFile(file, contents);
    const invalid = await request();
    assert.equal(invalid.status, 503);
    assert.equal(invalid.body.status, "needs_verification");
    assert.deepEqual(invalid.body.reports, []);
    assert.ok(!JSON.stringify(invalid.body).includes(file));
  }
  await fs.writeFile(file, JSON.stringify(snapshot()));
  await fs.link(file, extraLink);
  assert.equal((await request()).status, 503);
});

test("rejects duplicate dates, inconsistent totals and ambiguous selection keys", () => {
  const cases = [
    data => { data.reports[0].daily[1].date = "2026-12-01"; },
    data => { data.reports[0].summary.estimatedReservations = 3; },
    data => { data.reports[0].summary.expectedCompanyDays = 5; },
    data => { data.reports[0].companies[1].id = "company_a"; },
    data => { data.reports[0].companies[0].reservationRate = 0.5; },
    data => { data.reports[0].daily[0].partialPublicBookings = 4; },
    data => { data.reports.push(data.reports[0]); }
  ];
  for (const change of cases) {
    const data = snapshot();
    change(data);
    assert.throws(() => parseVerifiedPeriods(JSON.stringify(data)), { code: "KEYWORD_MONTHLY_VERIFIED_PERIODS_INVALID" });
  }
});
