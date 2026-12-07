"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { parseVerifiedDecember } = require("./lib/keyword_monthly_verified_december.cjs");
const {
  readVerifiedDecemberState,
  publishVerifiedDecemberRow
} = require("./lib/keyword_monthly_verified_december_store.cjs");

const KEYWORDS = [
  "가평글램핑", "경남글램핑", "경북글램핑", "경주글램핑", "대구글램핑", "대전글램핑", "부산글램핑",
  "사천글램핑", "서울근교글램핑", "여수글램핑", "전남글램핑", "전북글램핑", "충남글램핑", "포천글램핑"
];
const INITIAL = "2026-12-07T05:24:36.552097Z";
const NO_DATA = {
  latestAdoptedDay: null, latestObservedStayDay: null, observedRows: 0, partialRows: 0,
  supply: null, publicBookings: null, phoneBookings: null, sold: null, reservationRate: null,
  coveredCompanyDays: 0, expectedCompanyDays: 31, coverageRate: 0, estimatedRevenue: null,
  revenueCoveredCompanyDays: 0
};

function baseline() {
  return {
    schemaVersion: 1, month: "2026-12", capturedAt: INITIAL,
    reportStart: "2026-12-01", reportEnd: "2026-12-31",
    sourceSha256: "a".repeat(64), indexedRows: 45078, auditChecks: 832291,
    reports: KEYWORDS.map((keyword, index) => ({
      keyword,
      products: {
        lodging: {
          ...NO_DATA, latestAdoptedDay: index === 0 ? "2026-12-07" : "2026-11-26",
          latestObservedStayDay: "2026-12-31", observedRows: 2, partialRows: 1, supply: 3,
          publicBookings: 0, phoneBookings: 1, sold: 1, reservationRate: 0.333333,
          coveredCompanyDays: 2, coverageRate: 0.064516, estimatedRevenue: 0, revenueCoveredCompanyDays: 1
        },
        dayuse: { ...NO_DATA }
      },
      backedUpFields: { preserve: index }
    }))
  };
}

async function setup(t) {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "verified-december-store-"));
  const operations = path.join(dataDir, "operations");
  const directory = path.join(operations, "keyword-monthly-verified-december-v1");
  const file = path.join(directory, "report.json");
  const official = path.join(dataDir, "official-reference.json");
  const otherLock = path.join(dataDir, "worker-lock.json");
  const original = baseline();
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  await fs.writeFile(file, JSON.stringify(original), { mode: 0o600 });
  await fs.writeFile(official, "official generation reference");
  await fs.writeFile(otherLock, "preexisting locked worker");
  t.after(async () => {
    for (const entry of ["report.json", "report-write.lock"]) await fs.rm(path.join(directory, entry), { force: true });
    for (const entry of [official, otherLock]) await fs.rm(entry, { force: true });
    for (const parent of [directory, operations, dataDir]) await fs.rmdir(parent);
  });
  return { dataDir, directory, file, official, otherLock, original };
}

function changedCandidate(dataDir, state, overrides = {}) {
  const keyword = overrides.keyword || "가평글램핑";
  const current = state.reports.find(row => row.keyword === keyword);
  return {
    dataDir, keyword, expectedSha256: state.sha256, adopted: true,
    runId: "regular_20261208_test",
    dbCompletedAt: "2026-12-07T16:04:00.000Z", capturedAt: "2026-12-07T16:05:00Z",
    sourceSha256: "c".repeat(64), indexedRows: 45125, auditChecks: 176,
    products: {
      ...current.products, lodging: {
        ...current.products.lodging, latestAdoptedDay: "2026-12-08",
        publicBookings: 1, phoneBookings: 1, sold: 2, reservationRate: 0.666667
      }
    },
    ...overrides
  };
}

test("publishes one scoped row and preserves every other object and file", async t => {
  const { dataDir, directory, file, otherLock, official, original } = await setup(t);
  const first = await readVerifiedDecemberState({ dataDir });
  assert.equal(first.initialCapturedAt, INITIAL);
  assert.deepEqual(first.watermarks, {});
  const input = changedCandidate(dataDir, first);
  assert.equal((await publishVerifiedDecemberRow(input)).status, "published");
  const raw = JSON.parse(await fs.readFile(file, "utf8"));
  const parsed = parseVerifiedDecember(JSON.stringify(raw));
  assert.equal(parsed.reports[0].products.lodging.latestAdoptedDay, "2026-12-08");
  assert.equal(parsed.reports[0].products.lodging.sold, 2);
  assert.deepEqual(raw.reports.slice(1), original.reports.slice(1));
  assert.ok(!Object.hasOwn(parsed, "refreshState"));
  const state = await readVerifiedDecemberState({ dataDir });
  assert.equal(state.initialCapturedAt, INITIAL);
  assert.deepEqual(state.watermarks, { "가평글램핑": { dbCompletedAt: input.dbCompletedAt, runId: input.runId, adopted: input.adopted } });
  assert.equal((await publishVerifiedDecemberRow({ ...input, expectedSha256: state.sha256 })).status, "ignored");
  assert.equal(await fs.readFile(official, "utf8"), "official generation reference");
  assert.equal(await fs.readFile(otherLock, "utf8"), "preexisting locked worker");
  assert.ok((await fs.readdir(directory)).every(name => name === "report.json" || name === "report-write.lock"));
});

test("records a non-adopting run without altering the published report or skipping another scope", async t => {
  const { dataDir, file, original } = await setup(t);
  const first = await readVerifiedDecemberState({ dataDir });
  const input = {
    dataDir, expectedSha256: first.sha256, keyword: "대전글램핑", adopted: false,
    dbCompletedAt: "2026-12-07T21:04:00.000Z", runId: "daegeon_ignored"
  };
  assert.equal((await publishVerifiedDecemberRow(input)).status, "watermarked");
  const raw = JSON.parse(await fs.readFile(file, "utf8"));
  assert.deepEqual(raw.refreshState.watermarks["대전글램핑"], { dbCompletedAt: input.dbCompletedAt, runId: input.runId, adopted: input.adopted });
  delete raw.refreshState;
  assert.deepEqual(raw, original);
  const state = await readVerifiedDecemberState({ dataDir });
  assert.equal((await publishVerifiedDecemberRow({ ...input, expectedSha256: state.sha256 })).status, "ignored");
  assert.equal((await publishVerifiedDecemberRow(changedCandidate(dataDir, state))).status, "published");
});

test("uses the original capture independently even after another scope has a later capture", async t => {
  const { dataDir, file } = await setup(t);
  const first = await readVerifiedDecemberState({ dataDir });
  const later = changedCandidate(dataDir, first, {
    keyword: "서울근교글램핑", runId: "seoul_20261208",
    dbCompletedAt: "2026-12-07T20:03:00Z", capturedAt: "2026-12-07T20:07:00Z"
  });
  await publishVerifiedDecemberRow(later);
  const state = await readVerifiedDecemberState({ dataDir });
  assert.equal((await publishVerifiedDecemberRow(changedCandidate(dataDir, state))).status, "published");
  const raw = JSON.parse(await fs.readFile(file, "utf8"));
  assert.equal(raw.capturedAt, later.capturedAt);
  assert.equal(Object.keys(raw.refreshState.watermarks).length, 2);
});

test("rejects protected keywords, invalid products, stale revisions and concurrent last-writer-wins", async t => {
  const { dataDir, file, original } = await setup(t);
  const first = await readVerifiedDecemberState({ dataDir });
  const candidate = changedCandidate(dataDir, first);
  await assert.rejects(() => publishVerifiedDecemberRow({ ...candidate, keyword: "경북글램핑" }));
  await assert.rejects(() => publishVerifiedDecemberRow({ ...candidate, dbCompletedAt: "2026-12-07T25:00:00Z" }));
  await assert.rejects(() => publishVerifiedDecemberRow({ ...candidate, products: {
    ...candidate.products, lodging: { ...candidate.products.lodging, reservationRate: 0.5 }
  } }));
  await assert.rejects(() => publishVerifiedDecemberRow({ ...candidate, products: {
    ...candidate.products, lodging: { ...candidate.products.lodging, latestAdoptedDay: "2026-12-06" }
  } }));
  assert.equal((await publishVerifiedDecemberRow({
    ...candidate, runId: "old_run", dbCompletedAt: "2026-12-07T02:00:00Z"
  })).status, "ignored");
  assert.deepEqual(JSON.parse(await fs.readFile(file, "utf8")), original);
  assert.equal((await publishVerifiedDecemberRow({ ...candidate, canPublish: async () => false })).status, "deferred");
  assert.deepEqual(JSON.parse(await fs.readFile(file, "utf8")), original);
  const concurrent = await Promise.all([publishVerifiedDecemberRow(candidate),
    publishVerifiedDecemberRow(changedCandidate(dataDir, first, { keyword: "경남글램핑", runId: "different_run" }))]);
  assert.equal(concurrent.filter(row => row.status === "published").length, 1);
  assert.equal(concurrent.filter(row => row.status === "busy" || row.status === "stale").length, 1);
  assert.equal((await publishVerifiedDecemberRow(candidate)).status, "stale");
  const raw = JSON.parse(await fs.readFile(file, "utf8"));
  assert.deepEqual(raw.reports.slice(2), original.reports.slice(2));
});
