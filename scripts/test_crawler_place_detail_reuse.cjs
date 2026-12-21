"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
const vm = require("node:vm");
const crypto = require("node:crypto");
const { gunzipSync } = require("node:zlib");
const { placeDetailScope, validatePlaceDetailInput, validateBookingResult, PLACE_DETAIL_ARTIFACT, MAX_PLACE_DETAIL_BYTES } = require("./lib/collection_place_detail_reuse.cjs");
const source = fs.readFileSync(path.join(__dirname, "gyeongnam_glamping_crawl.cjs"), "utf8");
const startMain = source.lastIndexOf("\nmain().catch(");
assert.ok(startMain > 0);
const copy = value => JSON.parse(JSON.stringify(value));
const dates = Array.from({ length: 30 }, (_, day) => new Date(Date.parse("2026-11-29T00:00:00Z") + day * 86400000).toISOString().slice(0, 10));
const scope = placeDetailScope({ keyword: "가평글램핑", trigger: "scheduled", workerKey: "web",
  checkIn: dates[0], checkOut: dates.at(-1), adults: 2, bookingRangeDays: 30,
  productMode: "all", dayUseMode: "inspect", collectionMode: "precision", collectionPurpose: "revenue_detail", detailRankRanges: "1-20" });

async function temporary(t) {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), "naver-detail-crawler-fixture-"));
  t.after(async () => {
    assert.equal(path.dirname(root), path.resolve(os.tmpdir()));
    assert.ok(path.basename(root).startsWith("naver-detail-crawler-fixture-"));
    await fsp.rm(root, { recursive: true, force: true });
  });
  return root;
}

async function contextFile(root, value = { scope, entries: [] }, name = "reuse-input.json") {
  const filename = path.join(root, name);
  await fsp.writeFile(filename, JSON.stringify(value), { flag: "wx", mode: 0o600 });
  return filename;
}

function harness(root, { rangeDays = 30, keyword = "가평글램핑", workerKey = "web", input, at = "2026-11-29T00:00:00.000Z", dayUseOnly = false, failedDate = null, rankIds = ["456"], block = null, finishAdvanceMs = 0, artifactWriteFailure = false } = {}) {
  const calls = [];
  let fixed = Date.parse(at);
  class FixtureDate extends Date { constructor(...args) { super(...(args.length ? args : [fixed])); } static now() { return fixed; } }
  const env = { CHECK_IN: dates[0], CHECK_OUT: dates[rangeDays - 1], BOOKING_RANGE_DAYS: String(rangeDays), OUTPUTS_DIR: root,
    SEARCH_MODE: "keyword", COLLECTION_MODE: "precision", COLLECTION_PURPOSE: "revenue_detail", DETAIL_RANK_RANGES: rangeDays === 20 ? "1-10" : "1-20",
    PRODUCT_MODE: "all", DAY_USE_MODE: "inspect", SCHEDULED_COLLECTION: "1", COLLECTOR_TRIGGER: "scheduled",
    COLLECTOR_WORKER_KEY: workerKey, COLLECTOR_WEB_RUNTIME: workerKey === "web" ? "1" : "0",
    COLLECTOR_WORKER_RUNTIME: workerKey === "manual" ? "1" : "0", NAVER_SCHEDULE_DELAY_MS: "0",
    NAVER_COUPON_PAGE_FALLBACK: "0", ...(input ? { COLLECTOR_PLACE_DETAIL_REUSE_FILE: input } : {}) };
  const fetchImpl = async (url, init = {}) => {
    const request = init.body ? JSON.parse(init.body) : null;
    calls.push({ url: String(url), operation: request?.operationName || "rank" });
    if (!request) {
      const query = new URL(url).searchParams.get("query");
      const key = `accommodationSearch(${JSON.stringify({ input: { query, display: 50 } })})`;
      const state = { ROOT_QUERY: { [key]: { business: { total: rankIds.length, items: rankIds.map(id => ({ __ref: `Place:${id}` })) } } } };
      for (const id of rankIds) state[`Place:${id}`] = { id, name: `현재 검색 업체 ${id}`, category: "글램핑", hasBooking: true };
      return new Response(`<script>window.__APOLLO_STATE__ = ${JSON.stringify(state)};</script>`);
    }
    if (block) return new Response("blocked", { status: block });
    if (request.operationName === "searchBizItem") return Response.json({ data: { searchBizItem: { bizItems: [
      { bizItemId: "101", name: dayUseOnly ? "데이유즈" : "숙박", bizItemSubType: dayUseOnly ? "ACCOMMODATION_DAY_USE" : "ACCOMMODATION_NIGHT" }
    ] } } });
    assert.equal(request.operationName, "dailySchedule");
    const date = request.variables.scheduleParams.startDateTime.slice(0, 10);
    if (date === dates.at(-1)) fixed += finishAdvanceMs;
    if (date === failedDate) return Response.json({ errors: [{ extensions: { code: "FIXTURE_UNAVAILABLE" } }] });
    return Response.json({ data: { schedule: { bizItemSchedule: { daily: { date: {
      [date]: { stock: 10, bookingCount: dates.indexOf(date) % 3, occupiedBookingCount: 0,
        prices: [{ price: 100000 }], isBusinessDay: true, isSaleDay: true }
    } } } } } });
  };
  const sandbox = {
    Date: FixtureDate, Buffer, URL, Response, TextDecoder, setTimeout, clearTimeout,
    console: { log() {}, error() {} }, fetch: fetchImpl,
    process: { argv: ["node", "crawler", keyword], env },
    require: name => name === "xlsx" ? {} : name === "node:fs/promises" && artifactWriteFailure ? { ...fsp,
      writeFile: async (filename, ...args) => {
        if (path.basename(filename) === PLACE_DETAIL_ARTIFACT) throw Object.assign(new Error("fixture storage unavailable"), { code: "ENOSPC" });
        return fsp.writeFile(filename, ...args);
      } } : require(name),
  };
  const api = vm.runInNewContext(`${source.slice(0, startMain)}
    delay = async () => {};
    getNaverBookingBusiness = async () => ({ bookingBusinessId: "777", bookingUrl: "https://booking.naver.com/booking/3/bizes/777" });
    ({ main, loadPlaceDetailReuseInput, collectNaverMain, collectNaverBookingAvailability,
       enrichNaverRowsWithBookingAvailability, rememberFreshPlaceDetail, writePlaceDetailArtifact, addCollectionDiagnostics,
       currentPlaceDetailScope, outputDir: OUTPUT_DIR,
       stopForTest: () => { naverRequestBlockedStatus = 429; },
       diagnostics: () => ({ freshBookingChecked, freshBookingSucceeded, reused: [...placeDetailReused.values()],
         fresh: [...placeDetailFresh.values()], schedule: { ...scheduledCollectionDiagnostics }, gate: naverRequestGate.diagnostics() }) })`, sandbox);
  return { ...api, calls, env };
}

function manifestFor(crawler, ranking, booking) {
  const m = { keyword: crawler.env.COLLECTOR_WORKER_KEY === "manual" ? "포천글램핑" : "가평글램핑",
    collectionMode: "precision", collectionPurpose: "revenue_detail", productMode: "all", dayUseMode: "inspect",
    checkIn: dates[0], checkOut: dates.at(-1), adults: 2, bookingRangeDays: 30, detailRankRanges: "1-20",
    collectionProfileFlags: { collectBookingStock: true, collectWeeklyRange: true },
    naverAttemptedQueries: [{ status: 200 }], counts: { naverOverall: ranking.overall.length,
      naverBookingStockEligible: booking.eligible, naverBookingStockChecked: booking.collected,
      naverBookingStockSucceeded: booking.successful, naverOtaObservationChecked: 0, naverOtaBlocked: 0, naverOtaFailed: 0 } };
  crawler.addCollectionDiagnostics(m);
  return m;
}

async function freshFixture(t, options = {}) {
  const root = await temporary(t), input = await contextFile(root);
  const crawler = harness(root, { input, ...options });
  await fsp.mkdir(crawler.outputDir, { recursive: true });
  await crawler.loadPlaceDetailReuseInput();
  const ranking = await crawler.collectNaverMain();
  const booking = await crawler.enrichNaverRowsWithBookingAvailability(ranking.overall);
  const fileRoles = {}, descriptor = await crawler.writePlaceDetailArtifact(fileRoles);
  const encoded = await fsp.readFile(path.join(crawler.outputDir, PLACE_DETAIL_ARTIFACT));
  return { root, crawler, ranking, booking, fileRoles, descriptor, encoded,
    artifact: JSON.parse(gunzipSync(encoded).toString("utf8")), manifest: manifestFor(crawler, ranking, booking) };
}

test("native fresh 30-day booking becomes a typed pre-projection donor bound to the exact gzip bytes", async t => {
  const f = await freshFixture(t, { finishAdvanceMs: 60000 });
  assert.equal(f.manifest.collectionQuality.status, "complete", JSON.stringify(f.manifest.collectionQuality));
  assert.equal(f.artifact.entries.length, 1);
  assert.ok(validatePlaceDetailInput(f.artifact, scope));
  const entry = f.artifact.entries[0];
  assert.equal(entry.placeId, "456"); assert.equal(entry.workerKey, "web");
  assert.equal(entry.sourceRunId, path.basename(f.crawler.outputDir));
  assert.equal(entry.observedAt, "2026-11-29T00:01:00.000Z");
  assert.ok(Date.parse(entry.observedAt) > Date.parse(f.manifest.startedAt), "observation is captured after the full provider detail finishes");
  assert.equal(entry.bookingResult.weekly.calculationVersion, "booking-observation-v3");
  assert.ok(validateBookingResult(entry.bookingResult, scope));
  assert.deepEqual(entry.bookingResult.weekly.dates.map(row => row.date), dates);
  assert.equal(entry.bookingResult.collectionProductCoverage.expectedDays, 30);
  assert.equal(f.crawler.calls.filter(call => call.operation === "dailySchedule").length, 30);
  assert.equal(f.crawler.diagnostics().schedule.naverScheduleRequested, 30);
  assert.equal(f.crawler.diagnostics().gate.requestCount, 32);
  assert.equal(f.fileRoles.naverPlaceDetails, PLACE_DETAIL_ARTIFACT);
  assert.equal(f.descriptor.bytes, f.encoded.length);
  assert.equal(f.descriptor.sha256, crypto.createHash("sha256").update(f.encoded).digest("hex"));
  assert.equal(f.manifest.naverPlaceDetailReuse, undefined);
  await assert.rejects(f.crawler.writePlaceDetailArtifact({}), { code: "EEXIST" });
});

test("another keyword and worker reuse booking data while fresh ranking and actual HTTP counters remain independent", async t => {
  const donor = await freshFixture(t);
  const root = await temporary(t), input = await contextFile(root, donor.artifact);
  const crawler = harness(root, { keyword: "포천글램핑", workerKey: "manual", input,
    at: "2026-11-29T01:00:00.000Z", rankIds: ["999", "456"] });
  await fsp.mkdir(crawler.outputDir, { recursive: true });
  await crawler.loadPlaceDetailReuseInput();
  const ranking = await crawler.collectNaverMain();
  assert.deepEqual(Array.from(ranking.overall, row => row.place_id), ["999", "456"]);
  const row = ranking.overall[1], duplicateAd = { ...row, ad_order: 1 };
  const booking = await crawler.enrichNaverRowsWithBookingAvailability([row, duplicateAd]);
  assert.equal(row.overall_rank, 2); assert.equal(duplicateAd.ad_order, 1);
  assert.equal(row.query, "포천글램핑"); assert.equal(row.업체명, "현재 검색 업체 456");
  assert.equal(booking.collected, 1); assert.equal(booking.successful, 1);
  assert.equal(crawler.calls.length, 1); assert.equal(crawler.calls[0].operation, "rank");
  const d = crawler.diagnostics();
  assert.equal(d.gate.requestCount, 1); assert.equal(d.schedule.naverScheduleRequested, 0);
  assert.equal(d.freshBookingChecked, 0); assert.equal(d.freshBookingSucceeded, 0);
  assert.equal(d.reused.length, 1); assert.equal(d.reused[0].sourceRunId, donor.artifact.entries[0].sourceRunId);
  assert.equal(d.reused[0].workerKey, "web"); assert.equal(d.reused[0].businessId, "777");
  assert.equal(d.reused[0].coverage.days.length, 30);
  const m = manifestFor(crawler, ranking, booking);
  assert.equal(m.naverPlaceDetailReuse.reused.length, 1);
  assert.equal(m.collectionQuality.status, "complete", JSON.stringify(m.collectionQuality));
  const descriptor = await crawler.writePlaceDetailArtifact({});
  assert.equal(descriptor.count, 0, "a reused donor must not acquire a new source observation timestamp");
});

test("a provider block wins before consuming a previously verified booking detail", async t => {
  const donor = await freshFixture(t);
  const root = await temporary(t), input = await contextFile(root, donor.artifact);
  const crawler = harness(root, { keyword: "포천글램핑", workerKey: "manual", input, at: "2026-11-29T01:00:00.000Z" });
  await crawler.loadPlaceDetailReuseInput(); crawler.stopForTest();
  await assert.rejects(crawler.collectNaverBookingAvailability("456", new Map(), { collectRange: true }), { code: "NAVER_REQUEST_BLOCKED" });
  assert.equal(crawler.calls.length, 0); assert.equal(crawler.diagnostics().reused.length, 0);
});

test("a cached place cannot broaden current ranks or turn a single-date task into a range reuse", async t => {
  const donor = await freshFixture(t);
  const root = await temporary(t), input = await contextFile(root, donor.artifact);
  const crawler = harness(root, { keyword: "포천글램핑", workerKey: "manual", input, at: "2026-11-29T01:00:00.000Z" });
  await crawler.loadPlaceDetailReuseInput();
  const skipped = await crawler.enrichNaverRowsWithBookingAvailability([{ place_id: "456", 예약: "Y", overall_rank: 21 }]);
  assert.equal(skipped.collected, 0); assert.equal(skipped.skippedByRank, 1);
  assert.equal(crawler.calls.length, 0); assert.equal(crawler.diagnostics().reused.length, 0);
  const singleDate = await crawler.collectNaverBookingAvailability("456", new Map(), { collectRange: false });
  assert.equal(singleDate.weekly, null);
  assert.equal(crawler.calls.filter(call => call.operation === "dailySchedule").length, 1);
  assert.equal(crawler.diagnostics().reused.length, 0);
});

test("a genuine day-use-only inspect result remains normal but never promises an unqueried 30-day donor", async t => {
  const f = await freshFixture(t, { dayUseOnly: true });
  assert.equal(f.manifest.collectionQuality.status, "complete", JSON.stringify(f.manifest.collectionQuality));
  assert.equal(f.crawler.diagnostics().schedule.naverScheduleRequested, 0);
  assert.equal(f.booking.successful, 1); assert.equal(f.artifact.entries.length, 0);
  assert.equal(f.descriptor.count, 0);
});

test("a partially missing native schedule is preserved as partial and cannot become a shared donor", async t => {
  const f = await freshFixture(t, { failedDate: dates[8] });
  assert.equal(f.manifest.collectionQuality.status, "partial");
  assert.equal(f.manifest.collectionQuality.reason, "booking_schedule_responses_incomplete");
  assert.equal(f.crawler.diagnostics().schedule.naverScheduleRequested, 30);
  assert.equal(f.crawler.diagnostics().schedule.naverScheduleFailed, 1);
  assert.equal(f.artifact.entries.length, 0);
});

test("missing, malformed, future or ineligible optional transport is rejected before external work", async t => {
  const root = await temporary(t);
  const missing = harness(root, { input: path.join(root, "missing.json") });
  await assert.rejects(missing.main(), { code: "COLLECTOR_PLACE_DETAIL_REUSE_INVALID" });
  assert.equal(missing.calls.length, 0);
  const malformedFile = await contextFile(root, { scope: { ...scope, bookingRangeDays: 29 }, entries: [] }, "malformed.json");
  const malformed = harness(root, { input: malformedFile });
  await assert.rejects(malformed.loadPlaceDetailReuseInput(), { code: "COLLECTOR_PLACE_DETAIL_REUSE_INVALID" });
  const validFile = await contextFile(root, { scope, entries: [] }, "valid.json");
  const ineligible = harness(root, { input: validFile, keyword: "경남글램핑" });
  await assert.rejects(ineligible.loadPlaceDetailReuseInput(), { code: "COLLECTOR_PLACE_DETAIL_REUSE_INVALID" });
  const donor = await freshFixture(t), futureValue = copy(donor.artifact);
  futureValue.entries[0].observedAt = "2026-11-29T01:00:00.000Z";
  const futureFile = await contextFile(root, futureValue, "future.json");
  const future = harness(root, { input: futureFile });
  await assert.rejects(future.loadPlaceDetailReuseInput(), { code: "COLLECTOR_PLACE_DETAIL_REUSE_INVALID" });
  assert.equal(future.calls.length, 0);
});

test("without the optional transport, an eligible legacy job still performs the original fresh booking path", async t => {
  const root = await temporary(t), crawler = harness(root);
  assert.equal(await crawler.loadPlaceDetailReuseInput(), null);
  const ranking = await crawler.collectNaverMain();
  await fsp.mkdir(crawler.outputDir, { recursive: true });
  const booking = await crawler.enrichNaverRowsWithBookingAvailability(ranking.overall);
  assert.equal(booking.successful, 1);
  assert.equal(crawler.diagnostics().schedule.naverScheduleRequested, 30);
  assert.equal(await crawler.writePlaceDetailArtifact({}), null);
  assert.equal(manifestFor(crawler, ranking, booking).naverPlaceDetailReuse, undefined);
});

test("oversized donor evidence remains a hard export failure even if a per-place caller catches it", async t => {
  const donor = await freshFixture(t), root = await temporary(t), input = await contextFile(root);
  const crawler = harness(root, { input }); await crawler.loadPlaceDetailReuseInput();
  const oversized = { ...donor.artifact.entries[0].bookingResult, inventoryMemo: "x".repeat(MAX_PLACE_DETAIL_BYTES) };
  assert.throws(() => crawler.rememberFreshPlaceDetail("456", oversized, "2026-11-29T00:00:00.000Z"),
    { code: "COLLECTOR_PLACE_DETAIL_ARTIFACT_LIMIT" });
  await assert.rejects(crawler.writePlaceDetailArtifact({}), { code: "COLLECTOR_PLACE_DETAIL_ARTIFACT_LIMIT" });
  assert.equal(crawler.calls.length, 0);
});

test("a source artifact storage failure is not silently converted to a successful manifest reference", async t => {
  const donor = await freshFixture(t), root = await temporary(t), input = await contextFile(root);
  const crawler = harness(root, { input, artifactWriteFailure: true }); await crawler.loadPlaceDetailReuseInput();
  crawler.rememberFreshPlaceDetail("456", donor.artifact.entries[0].bookingResult, "2026-11-29T00:00:00.000Z");
  const roles = {};
  await assert.rejects(crawler.writePlaceDetailArtifact(roles), { code: "ENOSPC" });
  assert.deepEqual(roles, {});
});

test("20-day BG Pocheon detail can be shared with same-day BG Seoul only in the matching scope", async t => {
  const root = await temporary(t), options = { rangeDays: 20, workerKey: "manual" };
  const short = {...scope, checkOut: dates[19], bookingRangeDays:20, detailRankRanges:"1-10"};
  const input = await contextFile(root,{scope:short, entries:[]});
  const donor = await freshFixture(t,{...options,input,keyword:"포천글램핑"});
  assert.deepEqual(donor.artifact.scope,short);
  assert.equal(donor.artifact.entries.length,1);
  const second = await temporary(t), from = await contextFile(second,donor.artifact);
  const crawler = harness(second,{...options,input:from,keyword:"서울근교글램핑",at:"2026-11-29T05:00:00.000Z"});
  await fsp.mkdir(crawler.outputDir,{recursive:true});
  await crawler.loadPlaceDetailReuseInput();
  const ranking = await crawler.collectNaverMain();
  const result = await crawler.enrichNaverRowsWithBookingAvailability(ranking.overall);
  assert.equal(result.successful,1); assert.equal(crawler.calls.length,1);
  assert.equal(crawler.calls[0].operation,"rank");
  const mismatch = harness(second,{keyword:"서울근교글램핑",workerKey:"manual",input:from});
  await assert.rejects(mismatch.loadPlaceDetailReuseInput());
  assert.equal(mismatch.calls.length,0);
});
