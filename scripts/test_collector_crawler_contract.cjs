"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const { inspectManifest, allowsDerivedUpdates } = require("./daily_collection_quality.cjs");

const source = fs.readFileSync(path.join(__dirname, "gyeongnam_glamping_crawl.cjs"), "utf8");
const entryPoint = source.lastIndexOf("\nmain().catch(");
assert.ok(entryPoint > 0);
const root = path.resolve(os.tmpdir(), "collector-contract-virtual");
const contextFile = path.join(root, "booking-context.json");

function harness(options = {}) {
  const writes = new Map();
  const logs = [];
  const files = options.files || new Map();
  const fsMock = {
    readFile: async file => { if (!files.has(file)) throw new Error("fixture_missing"); return files.get(file); },
    readdir: options.readdir || (async () => { throw new Error("fixture_missing"); }),
    mkdir: async () => {},
    writeFile: async (file, value) => { writes.set(file, value); },
  };
  const processMock = { env: { CHECK_IN: "2026-09-22", CHECK_OUT: "2026-09-23", OUTPUTS_DIR: root, ...options.env }, argv: ["node", "crawler", options.keyword || "경남글램핑"] };
  const context = {
    process: processMock,
    console: { log: (...args) => logs.push(args.join(" ")), error: (...args) => logs.push(args.join(" ")) },
    fetch: options.fetchImpl || (async () => { throw new Error("unexpected_external_request"); }),
    setTimeout, clearTimeout, URL, Response, TextDecoder, Buffer,
    require: name => {
      if (name === "node:fs/promises") return fsMock;
      if (name === "xlsx") return {utils:{aoa_to_sheet:()=>({}),book_new:()=>({}),book_append_sheet(){}}, writeFile(){}};
      return require(name);
    },
  };
  const setup = source.slice(0, entryPoint);
  if (options.runMainFailure) return { completion: vm.runInNewContext(source, context), writes, logs, process: processMock };
  if (options.runFailure) {
    const script = `${setup}\nmain = async () => { await fetch('https://m.booking.naver.com/graphql'); throw new Error('fixture-sensitive-body'); };${source.slice(entryPoint)}`;
    return { completion: vm.runInNewContext(script, context), writes, logs, process: processMock };
  }
  const exports = vm.runInNewContext(`${setup}\n${options.setup || ""}\n({
    loadHistoricalNaverBookingBusinessMap, getHistoricalNaverBookingBusiness, getNaverDailySchedule,
    addCollectionDiagnostics, diagnostics: scheduledCollectionDiagnostics,
    collectNaverSchedulesForItems, collectWeeklyNaverAvailability, collectNaverBookingAvailability, compactNaverScheduleDetail, productCoverage, outputDir: OUTPUT_DIR,
    profile: COLLECTION_PROFILE, searchRegion: SEARCH_REGION, query: NAVER_QUERY, collectNaverMain, enrichNaverRowsWithBookingAvailability,
    concurrency: [NAVER_BOOKING_DETAIL_CONCURRENCY, NAVER_SCHEDULE_CONCURRENCY, NAVER_OTA_OBSERVATION_CONCURRENCY],
  })`, context);
  return { ...exports, writes, logs, process: processMock };
}

function manifestFixture() {
  return {
    workerCollection: true, collectionMode: "precision", collectionPurpose: "revenue_detail",
    collectionProfileFlags: { collectBookingStock: true, collectWeeklyRange: true },
    naverAttemptedQueries: [{ status: 200 }],
    counts: {
      naverOverall: 5, naverBookingStockEligible: 2, naverBookingStockChecked: 2, naverBookingStockSucceeded: 2,
      naverOtaObservationChecked: 2, naverOtaBlocked: 0, naverOtaFailed: 0,
      naverScheduleRequested: 2, naverScheduleSucceeded: 2, naverScheduleFailed: 0, naverScheduleBlocked: 0,
    },
  };
}

function assertRequestTimeline(manifest, expectedRequests, expectedRestriction = null) {
  const pacing = manifest.requestPacing, timeline = pacing.requestTimeline;
  assert.equal(timeline.schemaVersion, 1);
  assert.equal(timeline.scope, "naver_request_gate");
  assert.equal(timeline.bucketSizeMs, 60000);
  assert.equal(timeline.countBasis, "gate_request_start");
  assert.equal(timeline.complete, true, JSON.stringify(timeline.incompleteReasons));
  assert.equal(timeline.truncated, false);
  assert.equal(timeline.droppedRequestCount, 0);
  assert.equal(timeline.missingTimestampRequestCount, 0);
  assert.equal(pacing.requestCount, expectedRequests);
  assert.equal(timeline.minuteBuckets.reduce((sum, bucket) => sum + bucket.requestCount, 0), expectedRequests);
  assert.ok(Number.isFinite(Date.parse(timeline.measurementStartedAt)));
  assert.ok(Number.isFinite(Date.parse(timeline.snapshotObservedAt)));
  assert.ok(Number.isFinite(Date.parse(timeline.firstRequestStartedAt)));
  assert.ok(Number.isFinite(Date.parse(timeline.lastRequestStartedAt)));
  if (expectedRestriction) {
    assert.equal(timeline.restrictionEvents.length, 1);
    const observed = timeline.restrictionEvents[0];
    assert.equal(observed.code, expectedRestriction.code);
    assert.equal(observed.httpStatus, expectedRestriction.httpStatus);
    assert.ok(Number.isFinite(Date.parse(observed.detectedAt)));
    assert.ok(Date.parse(observed.detectedAt) >= Date.parse(timeline.firstRequestStartedAt));
  } else assert.equal(timeline.restrictionEvents.length, 0);
  assert.doesNotMatch(JSON.stringify(timeline), /https?:|fixture-sensitive-body|wtm-captcha-root/);
}

test('approved target receives detail at its original search rank without including a similarly named company',async()=>{
  const crawler=harness({keyword:'동명글램핑',env:{SEARCH_MODE:'company',NAVER_TARGET_PLACE_ID:'123',DETAIL_RANK_RANGES:'1-1',COLLECTOR_WORKER_RUNTIME:'1'},
    setup:'collectNaverBookingAvailability=async placeId=>({status:"성공",bookingBusinessId:placeId,nightTotalStock:10,nightAvailableStock:8,nightSoldOutStock:2});'});
  const row={place_id:'123',업체명:'동명글램핑',overall_rank:9,예약:'Y'};
  const result=await crawler.enrichNaverRowsWithBookingAvailability([row]);
  assert.equal(result.eligible,1);assert.equal(result.successful,1);assert.equal(row.overall_rank,9);assert.equal(row.네이버예약사업자ID,'123');
});

test("worker restores historical stage pools and preserves explicit low-load job profiles", () => {
  assert.deepEqual(Array.from(harness().concurrency), [2, 4, 2]);
  assert.deepEqual(Array.from(harness({ env: { COLLECTOR_WORKER_RUNTIME: "1" } }).concurrency), [2, 4, 2]);
  assert.deepEqual(Array.from(harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_REQUEST_PACING_ENABLED: "0" } }).concurrency), [2, 4, 2]);
  assert.deepEqual(Array.from(harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_REQUEST_PACING_ENABLED: "1" } }).concurrency), [1, 2, 1]);
  const explicit = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_BOOKING_DETAIL_CONCURRENCY: "2", NAVER_SCHEDULE_CONCURRENCY: "4", NAVER_OTA_OBSERVATION_CONCURRENCY: "2", COLLECTION_PURPOSE: "basic_db" } });
  assert.deepEqual(Array.from(explicit.concurrency), [2, 4, 2]);
  assert.equal(explicit.profile.collectBookingStock, true);
  assert.equal(explicit.profile.collectWeeklyRange, false);
});

test("real booking path preserves seven lodging dates and only queries day-use dates for detail", async () => {
  for (const mode of ["inspect", "lodging_only", "detail"]) {
    const called = [];
    const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", DAY_USE_MODE: mode, BOOKING_RANGE_DAYS: "7",
      NAVER_SCHEDULE_DELAY_MS: "0", NAVER_COUPON_PAGE_FALLBACK: "0" },
      setup: 'getNaverBookingBusiness = async () => ({bookingBusinessId:"123",bookingUrl:"fixture"});',
      fetchImpl: async (_url, init) => {
        const query = JSON.parse(init.body);
        if (query.operationName === "searchBizItem") return new Response(JSON.stringify({ data: { searchBizItem: { bizItems: [
          { bizItemId: "night", name: "숙박", bizItemSubType: "ACCOMMODATION_NIGHT" },
          { bizItemId: "day", name: "데이유즈", bizItemSubType: "ACCOMMODATION_DAY_USE" }
        ] } } }));
        assert.equal(query.operationName, "dailySchedule");
        const params = query.variables.scheduleParams; called.push(params);
        const date = params.startDateTime.slice(0, 10);
        return new Response(JSON.stringify({ data: { schedule: { bizItemSchedule: { daily: { date: {
          [date]: { stock: 10, bookingCount: 1, occupiedBookingCount: 0, price: 100000 }
        } } } } } }));
      }
    });
    const result = await crawler.collectNaverBookingAvailability("456", new Map(), { collectRange: true });
    assert.equal(called.filter(row => row.bizItemId === "night").length, 7, mode);
    assert.equal(called.filter(row => row.bizItemId === "day").length, mode === "detail" ? 7 : 0, mode);
    assert.equal(result.dayUsePresence, "present");
    assert.equal(result.dayUseSharingStatus, "unconfirmed");
    assert.equal(result.weekly.dates.length, 7);
    if (mode !== "detail") { assert.equal(result.dayUseTotalStock, null); assert.equal(result.dayUseEstimatedRevenue, null); }
    const manifest = manifestFixture();
    manifest.counts.naverBookingStockEligible = manifest.counts.naverBookingStockChecked = manifest.counts.naverBookingStockSucceeded = 1;
    crawler.addCollectionDiagnostics(manifest);
    assert.equal(manifest.collectionQuality.status, "complete", JSON.stringify(manifest.collectionQuality));
    assert.equal(manifest.dayUseMode, mode);
  }
});

test("basic collection never adds day-use schedule requests even when detail is selected", async () => {
  const called = [];
  const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", DAY_USE_MODE: "detail", COLLECTION_PURPOSE: "basic_db", NAVER_COUPON_PAGE_FALLBACK: "0" },
    setup: 'getNaverBookingBusiness = async () => ({bookingBusinessId:"123",bookingUrl:"fixture"});',
    fetchImpl: async (_url, init) => {
      const query = JSON.parse(init.body);
      if (query.operationName === "searchBizItem") return new Response(JSON.stringify({ data: { searchBizItem: { bizItems: [
        { bizItemId: "night", name: "숙박", bizItemSubType: "ACCOMMODATION_NIGHT" },
        { bizItemId: "day", name: "데이유즈", bizItemSubType: "ACCOMMODATION_DAY_USE" }
      ] } } }));
      const params = query.variables.scheduleParams; called.push(params.bizItemId);
      return new Response(JSON.stringify({ data: { schedule: { bizItemSchedule: { daily: { date: {
        "2026-09-22": { stock: 0, bookingCount: 0, occupiedBookingCount: 0 }
      } } } } } }));
    }
  });
  const result = await crawler.collectNaverBookingAvailability("456", new Map());
  assert.deepEqual(called, ["night"]);
  assert.equal(result.dayUsePresence, "present");
  assert.equal(result.dayUseScheduleStatus, "not_requested_basic");
  assert.equal(result.dayUseTotalStock, null);
});

test("real lodging path queries all 68 or 85 unique products on the first and subsequent dates and retains every detail", async () => {
  for (const productCount of [68, 85]) {
    const products = Array.from({ length: productCount }, (_, index) => ({
      bizItemId: String(index), name: "숙박 상품", bizItemSubType: "ACCOMMODATION_NIGHT",
    }));
    const called = [];
    const dates = ["2026-09-22", "2026-09-23", "2026-09-24"];
    const crawler = harness({
      env: { COLLECTOR_WORKER_RUNTIME: "1", DAY_USE_MODE: "inspect", BOOKING_RANGE_DAYS: "3",
        NAVER_SCHEDULE_DELAY_MS: "0", NAVER_COUPON_PAGE_FALLBACK: "0" },
      setup: 'getNaverBookingBusiness = async () => ({bookingBusinessId:"123",bookingUrl:"fixture"});',
      fetchImpl: async (_url, init) => {
        const query = JSON.parse(init.body);
        if (query.operationName === "searchBizItem") return new Response(JSON.stringify({ data: {
          searchBizItem: { bizItems: [...products, { ...products[0] }, { ...products[productCount - 1] }] },
        } }));
        assert.equal(query.operationName, "dailySchedule");
        const params = query.variables.scheduleParams;
        const date = params.startDateTime.slice(0, 10);
        called.push({ date, id: params.bizItemId });
        return new Response(JSON.stringify({ data: { schedule: { bizItemSchedule: { daily: { date: {
          [date]: { stock: 1, bookingCount: 0, occupiedBookingCount: 0, price: 100000 },
        } } } } } }));
      },
    });
    const result = await crawler.collectNaverBookingAvailability("456", new Map(), { collectRange: true });
    assert.equal(called.length, productCount * dates.length);
    assert.equal(result.itemDetails.length, productCount);
    assert.equal(result.weekly.productDetails.length, productCount * dates.length);
    for (const date of dates) {
      const ids = called.filter(row => row.date === date).map(row => row.id).sort();
      assert.deepEqual(ids, products.map(row => row.bizItemId).sort());
      assert.equal(result.weekly.dates.find(row => row.date === date).productDetails.length, productCount);
    }
    const coverage = crawler.productCoverage.snapshot();
    assert.equal(coverage.discovered, productCount);
    assert.equal(coverage.queried, productCount);
    assert.equal(coverage.truncated, 0);
    assert.equal(result.collectionProductCoverage.businessId, "123");
    assert.equal(result.collectionProductCoverage.eligible, productCount);
    for (const day of coverage.targets[0].days) {
      assert.equal(day.queried, productCount);
      assert.equal(day.succeeded, productCount);
      assert.equal(day.failed, 0);
      assert.equal(day.truncated, 0);
    }
    const manifest = manifestFixture();
    manifest.counts.naverBookingStockEligible = manifest.counts.naverBookingStockChecked = manifest.counts.naverBookingStockSucceeded = 1;
    crawler.addCollectionDiagnostics(manifest);
    assert.equal(manifest.collectionQuality.status, "complete", JSON.stringify(manifest.collectionQuality));
  }
});

test("transferred historical identifiers survive absent worker history and local CSV history retains precedence", async () => {
  const files = new Map([[contextFile, '\uFEFF[{"placeId":"123","businessId":"456"},{"placeId":"789","businessId":"987"}]']]);
  const seeded = harness({ env: { HISTORY_BOOKING_BUSINESS_CONTEXT_FILE: contextFile }, files });
  assert.equal((await seeded.getHistoricalNaverBookingBusiness("123")).bookingBusinessId, "456");
  assert.equal((await seeded.getHistoricalNaverBookingBusiness("789")).sourceRun, "worker-context");
  assert.equal(await seeded.getHistoricalNaverBookingBusiness("999"), null);

  const csvName = "fixture_네이버전체순위.csv";
  files.set(path.join(root, "history", csvName), "place_id,네이버예약사업자ID\n123,654\n");
  const merged = harness({ env: { HISTORY_BOOKING_BUSINESS_CONTEXT_FILE: contextFile }, files,
    readdir: async (_file, options) => options?.withFileTypes ? [{ name: "history", isDirectory: () => true }] : [csvName],
  });
  assert.equal((await merged.getHistoricalNaverBookingBusiness("123")).bookingBusinessId, "654");
  assert.equal((await merged.getHistoricalNaverBookingBusiness("789")).bookingBusinessId, "987");
});

test("malformed context fails with a constant safe error and fallback opt-out preserves local behavior", async () => {
  for (const body of ["private-invalid-json", "{}", '[{"placeId":"123","businessId":"456","token":"private"}]', '[{"placeId":"123","businessId":456}]', '[{"placeId":"123","businessId":"https://private"}]', '[{"placeId":"123","businessId":"456"},{"placeId":"123","businessId":"789"}]']) {
    const crawler = harness({ env: { HISTORY_BOOKING_BUSINESS_CONTEXT_FILE: contextFile }, files: new Map([[contextFile, body]]) });
    await assert.rejects(crawler.loadHistoricalNaverBookingBusinessMap(), error => error.message === "HISTORY_BOOKING_CONTEXT_INVALID" && error.code === "HISTORY_BOOKING_CONTEXT_INVALID");
    assert.deepEqual(crawler.logs, []);
  }
  const disabled = harness({ env: { HISTORY_BOOKING_BUSINESS_CONTEXT_FILE: contextFile, NAVER_BOOKING_ID_FALLBACK: "0" } });
  assert.equal((await disabled.loadHistoricalNaverBookingBusinessMap()).size, 0);
  assert.equal((await harness().loadHistoricalNaverBookingBusinessMap()).size, 0);
});

test("manual worker counts successful schedules and records worker marker without scheduled marker", async () => {
  const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_REQUEST_MIN_INTERVAL_MS: "0" }, fetchImpl: async () => new Response(JSON.stringify({ data: { schedule: { bizItemSchedule: { daily: { date: { "2026-09-22": { stock: 0 } } } } } } })) });
  await crawler.getNaverDailySchedule("123", "456");
  crawler.productCoverage.discover("123", [{ bizItemId: "456" }], [{ bizItemId: "456" }], ["2026-09-22"]);
  crawler.productCoverage.record("123", [{ bizItemId: "456" }], 40, "2026-09-22", [{ bizItemId: "456", stock: 0 }]);
  const manifest = manifestFixture();
  crawler.addCollectionDiagnostics(manifest);
  assert.equal(manifest.workerCollection, true);
  assert.equal(manifest.scheduledCollection, undefined);
  assert.equal(manifest.counts.naverScheduleRequested, 1);
  assert.equal(manifest.counts.naverScheduleSucceeded, 1);
  assert.equal(manifest.requestPacing.enabled, false);
  assert.equal(manifest.requestPacing.guardEnabled, true);
  assert.equal(manifest.requestPacing.minIntervalMs, 0);
  assert.equal(manifest.requestPacing.maxConcurrentRequests, null);
  assertRequestTimeline(manifest, 1);
  assert.equal(manifest.collectionQuality.status, "complete");
});

test("job-derived alphabetic prefixes preserve the legacy suffix and real collection timestamps", () => {
  const before = Date.now();
  const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", COLLECTOR_WORKER_KEY: "scheduled", COLLECTOR_TRIGGER: "manual",
    COLLECTOR_RUN_TOKEN: "abcdefghijklmnopabcdefgh", COLLECTOR_JOB_ID: "collector_fixture", COLLECTOR_ENGINE: "archive-keyword-adapted-v2" } });
  const runId = path.basename(crawler.outputDir);
  assert.match(runId, /^gyeongnam_scheduled_[a-p]{24}_glamping_20260922_\d{6}$/);
  assert.match(runId, /_glamping_\d{8}(?:_\d{6})?$/);
  assert.equal(runId.match(/\d{8}/)[0], "20260922");
  const manifest = manifestFixture(); crawler.addCollectionDiagnostics(manifest);
  assert.equal(manifest.workerKey, "scheduled");
  assert.equal(manifest.trigger, "manual");
  assert.equal(manifest.jobId, "collector_fixture");
  assert.equal(manifest.collectorEngine, "archive-keyword-adapted-v2");
  assert.ok(Date.parse(manifest.startedAt) >= before && Date.parse(manifest.startedAt) <= Date.now());
  assert.throws(() => harness({ env: { COLLECTOR_RUN_TOKEN: "20260101" } }), /COLLECTOR_RUN_TOKEN_INVALID/);
});

test("operating web manual and scheduled collection initialize the real crawler and preserve basic speed and complete evidence", async () => {
  const token = "abcdefghijklmnopabcdefgh";
  for (const trigger of ["manual", "scheduled"]) {
  const crawler = harness({ env: { COLLECTOR_WEB_RUNTIME: "1", NAVER_REQUEST_PACING_ENABLED: "0",
    COLLECTOR_WORKER_RUNTIME: "0", COLLECTOR_WORKER_KEY: "web", COLLECTOR_TRIGGER: trigger,
    SCHEDULED_COLLECTION: trigger === "scheduled" ? "1" : "0",
    COLLECTOR_RUN_TOKEN: token, COLLECTOR_JOB_ID: "collector_web_fixture", RENDER_SERVICE_ID: "srv-web-fixture" },
    fetchImpl: async () => new Response(JSON.stringify({ data: { schedule: { bizItemSchedule: { daily: { date: { "2026-09-22": { stock: 0 } } } } } } })),
  });
  assert.deepEqual(Array.from(crawler.concurrency), [2, 4, 2]);
  assert.match(path.basename(crawler.outputDir), /^gyeongnam_web_[a-p]{24}_glamping_20260922_\d{6}$/);
  await crawler.getNaverDailySchedule("123", "456");
  crawler.productCoverage.discover("123", [{ bizItemId: "456" }], [{ bizItemId: "456" }], ["2026-09-22"]);
  crawler.productCoverage.record("123", [{ bizItemId: "456" }], 40, "2026-09-22", [{ bizItemId: "456", stock: 0 }]);
  const manifest = manifestFixture();
  delete manifest.workerCollection;
  crawler.addCollectionDiagnostics(manifest);
  assert.equal(manifest.webCollection, true);
  assert.equal(manifest.workerCollection, undefined);
  assert.equal(manifest.scheduledCollection, trigger === "scheduled" ? true : undefined);
  assert.equal(manifest.executionHost.role, "operating_web");
  assert.equal(manifest.executionHost.serviceId, "srv-web-fixture");
  assert.equal(manifest.workerKey, "web");
  assert.equal(manifest.trigger, trigger);
  assert.equal(manifest.collectorRunToken, token);
  assert.equal(manifest.jobId, "collector_web_fixture");
  assert.equal(manifest.collectorEngine, "operating-web-v2");
  assert.equal(manifest.counts.naverScheduleRequested, 1);
  assert.equal(manifest.counts.naverScheduleSucceeded, 1);
  assert.equal(manifest.requestPacing.pacingEnabled, false);
  assert.equal(manifest.requestPacing.guardEnabled, true);
  assert.equal(manifest.requestPacing.minIntervalMs, 0);
  assert.equal(manifest.requestPacing.maxConcurrentRequests, null);
  assertRequestTimeline(manifest, 1);
  assert.equal(manifest.collectionQuality.status, "complete");
  assert.equal(allowsDerivedUpdates(manifest), true);
  }
});

test("web role rejects worker, schedule and engine identity mismatches before any request", () => {
  let requests = 0;
  for (const env of [
    { COLLECTOR_WEB_RUNTIME: "1", COLLECTOR_WORKER_RUNTIME: "1" },
    { COLLECTOR_WEB_RUNTIME: "1", COLLECTOR_WORKER_RUNTIME: "1", SCHEDULED_COLLECTION: "1", COLLECTOR_TRIGGER: "scheduled" },
    { COLLECTOR_WEB_RUNTIME: "1", SCHEDULED_COLLECTION: "1", COLLECTOR_TRIGGER: "manual" },
    { COLLECTOR_WEB_RUNTIME: "1", COLLECTOR_WORKER_KEY: "manual" },
    { COLLECTOR_WEB_RUNTIME: "1", COLLECTOR_TRIGGER: "scheduled" },
    { COLLECTOR_WEB_RUNTIME: "1", SCHEDULED_COLLECTION: "0", COLLECTOR_TRIGGER: "scheduled" },
    { COLLECTOR_WEB_RUNTIME: "1", COLLECTOR_WORKER_KEY: "scheduled", SCHEDULED_COLLECTION: "1", COLLECTOR_TRIGGER: "scheduled" },
    { COLLECTOR_WEB_RUNTIME: "1", COLLECTOR_TRIGGER: "invalid" },
    { COLLECTOR_WEB_RUNTIME: "1", COLLECTOR_ENGINE: "archive-keyword-adapted-v2" },
    { COLLECTOR_WORKER_KEY: "web" },
  ]) assert.throws(() => harness({ env, fetchImpl: async () => { requests++; throw new Error("unexpected_request"); } }), /COLLECTOR_ROLE_MISMATCH/);
  assert.equal(requests, 0);
});

const webScheduledEnv = {
  COLLECTOR_WEB_RUNTIME: "1", COLLECTOR_WORKER_RUNTIME: "0", COLLECTOR_WORKER_KEY: "web",
  COLLECTOR_TRIGGER: "scheduled", SCHEDULED_COLLECTION: "1", COLLECTOR_ENGINE: "operating-web-v2",
  NAVER_REQUEST_PACING_ENABLED: "0", CHECK_IN: "2026-10-14", CHECK_OUT: "2026-11-13",
  BOOKING_RANGE_DAYS: "31", DETAIL_RANK_RANGES: "1-10", DAY_USE_MODE: "inspect",
  SEARCH_MODE: "keyword", SEARCH_INTENT: "keyword", SEARCH_REGION: "", SEARCH_SCOPE: "keyword",
  COLLECTION_MODE: "precision", COLLECTION_PURPOSE: "revenue_detail", PRODUCT_MODE: "all",
  SOURCE_ROLE: "admin", COLLECTION_SOURCE: "admin_search", COLLECTOR_JOB_ID: "web-scheduled-fixture",
};

test("full web scheduled crawler entry preserves its failure receipt and scope on a first-search error", async () => {
  let calls = 0;
  const crawler = harness({ runMainFailure: true, keyword: "부산글램핑", env: webScheduledEnv,
    readdir: async () => [], fetchImpl: async () => { calls++; return new Response("fixture-sensitive-body", {status: 503}); } });
  await crawler.completion;
  assert.equal(calls, 1);
  assert.equal(crawler.process.exitCode, 1);
  const json = [...crawler.writes.entries()].find(([file]) => path.basename(file) === "manifest.json")?.[1];
  assert.ok(json, "actual main().catch must save a receipt after full initialization");
  const manifest = JSON.parse(json);
  assert.equal(manifest.webCollection, true);
  assert.equal(manifest.workerCollection, undefined);
  assert.equal(manifest.scheduledCollection, true);
  assert.equal(manifest.workerKey, "web");
  assert.equal(manifest.trigger, "scheduled");
  assert.equal(manifest.collectorEngine, "operating-web-v2");
  assert.equal(manifest.collectionFailed, true);
  assert.equal(manifest.collectionQuality.status, "failed");
  assert.equal(manifest.collectionQuality.failure.code, "NAVER_SEARCH_HTTP_ERROR");
  for (const [field, value] of Object.entries({keyword: "부산글램핑", checkIn: "2026-10-14", checkOut: "2026-11-13",
    bookingRangeDays: 31, detailRankRanges: "1-10", dayUseMode: "inspect", searchRegion: "", productMode: "all"})) {
    assert.equal(manifest[field], value, field);
  }
  assert.equal(manifest.requestPacing.guardEnabled, true);
  assert.equal(manifest.requestPacing.pacingEnabled, false);
  assert.equal(manifest.requestPacing.minIntervalMs, 0);
  assert.equal(manifest.requestPacing.maxConcurrentRequests, null);
  assert.equal(manifest.requestPacing.stopped, false);
  assertRequestTimeline(manifest, 1);
  assert.doesNotMatch(json + crawler.logs.join(" "), /fixture-sensitive-body/);
});

test("scheduled web HTTP 403, 429 and HTTP 200 rate-limit or captcha stop new requests and retain blocked receipts", async () => {
  for (const [status, body, blockedCode] of [
    [403, "fixture-sensitive-body", null],
    [429, "fixture-sensitive-body", null],
    [200, JSON.stringify({errors: [{message: "fixture-sensitive-body", extensions: {code: "BookingAPITooManyRequests"}}]}), "BookingAPITooManyRequests"],
    [200, '<html><body><div id="wtm-captcha-root"></div></body></html>', "NAVER_CAPTCHA"],
  ]) {
    // Execute the complete crawler setup and actual main entry, with only fetch
    // and filesystem mocked. The parent collector does not fabricate this receipt.
    let calls = 0;
    const crawler = harness({runMainFailure: true, keyword: "부산글램핑", env: webScheduledEnv, readdir: async () => [],
      fetchImpl: async () => { calls++; return new Response(body, {status}); }});
    await crawler.completion;
    assert.equal(calls, 1, `${status}/${blockedCode} main fallback must not issue another request`);
    assert.equal(crawler.process.exitCode, 1);
    const json = [...crawler.writes.entries()].find(([file]) => path.basename(file) === "manifest.json")?.[1];
    assert.ok(json);
    const manifest = JSON.parse(json);
    assert.equal(manifest.webCollection, true);
    assert.equal(manifest.scheduledCollection, true);
    assert.equal(manifest.workerCollection, undefined);
    assert.equal(manifest.collectionQuality.status, "blocked");
    assert.equal(manifest.requestPacing.guardEnabled, true);
    assert.equal(manifest.requestPacing.pacingEnabled, false);
    assert.equal(manifest.requestPacing.stopped, true);
    assert.equal(manifest.requestPacing.blockedStatus, status);
    assert.equal(manifest.requestPacing.blockedCode, blockedCode);
    assert.equal(manifest.naverAttemptedQueries[0]?.responseShape, undefined);
    assertRequestTimeline(manifest, 1, { code: blockedCode || "NAVER_REQUEST_BLOCKED", httpStatus: status });
    assert.equal(allowsDerivedUpdates(manifest), false);
    assert.doesNotMatch(json + crawler.logs.join(" "), /fixture-sensitive-body|wtm-captcha-root/);

    // Separately exercise the real booking path after the guard has latched.
    let bookingCalls = 0;
    const booking = harness({env: webScheduledEnv, fetchImpl: async () => { bookingCalls++; return new Response(body, {status}); }});
    if (blockedCode === "NAVER_CAPTCHA") {
      // The existing schedule parser returns no schedule for HTML. The shared
      // request guard still stops the next attempt before reaching fetch.
      const first = await booking.getNaverDailySchedule("123", "456");
      assert.equal(first.day, null);
    } else {
      await assert.rejects(booking.getNaverDailySchedule("123", "456"), /NAVER_SCHEDULE_BLOCKED/);
    }
    await assert.rejects(booking.getNaverDailySchedule("123", "789", "2026-10-15"), /NAVER_(?:SCHEDULE|REQUEST)_BLOCKED/);
    assert.equal(bookingCalls, 1, "later products and dates must not restart requests");
    const bookingManifest = manifestFixture(); delete bookingManifest.workerCollection;
    booking.addCollectionDiagnostics(bookingManifest);
    assert.equal(bookingManifest.scheduledCollection, true);
    if (blockedCode !== "NAVER_CAPTCHA") {
      assert.equal(bookingManifest.counts.naverScheduleRequested, 1);
      assert.equal(bookingManifest.counts.naverScheduleFailed, 1);
      assert.equal(bookingManifest.counts.naverScheduleBlocked, 1);
    }
    assert.equal(bookingManifest.requestPacing.stopped, true);
    assertRequestTimeline(bookingManifest, 1, { code: blockedCode || "NAVER_REQUEST_BLOCKED", httpStatus: status });
    assert.equal(bookingManifest.collectionQuality.status, "blocked");
  }
});

test("web main-stage standalone captcha preserves a blocked receipt without a worker or scheduled marker", async () => {
  let calls = 0;
  const crawler = harness({ runFailure: true, env: { COLLECTOR_WEB_RUNTIME: "1", COLLECTOR_JOB_ID: "web-block-fixture" },
    readdir: async () => [],
    fetchImpl: async () => { calls++; return new Response('<html><body><div id="wtm-captcha-root"></div></body></html>'); },
  });
  await crawler.completion;
  const saved = Array.from(crawler.writes.values());
  assert.equal(calls, 1);
  assert.equal(crawler.process.exitCode, 1);
  assert.equal(saved.length, 1);
  const manifest = JSON.parse(saved[0]);
  assert.equal(manifest.webCollection, true);
  assert.equal(manifest.workerCollection, undefined);
  assert.equal(manifest.scheduledCollection, undefined);
  assert.equal(manifest.jobId, "web-block-fixture");
  assert.equal(manifest.executionHost.role, "operating_web");
  assert.equal(manifest.collectionQuality.status, "blocked");
  assert.equal(manifest.requestPacing.blockedCode, "NAVER_CAPTCHA");
  assert.equal(allowsDerivedUpdates(manifest), false);
  assert.doesNotMatch(saved[0] + crawler.logs.join(" "), /wtm-captcha-root|fixture-sensitive-body/);
});

test("real schedule reader preserves zero, missing and failure while coverage records limited products for every date", async () => {
  const items = Array.from({ length: 42 }, (_, index) => ({ bizItemId: String(index), name: `객실 ${index}`, bizItemSubType: "ACCOMMODATION_NIGHT" }));
  const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_SCHEDULE_DELAY_MS: "0" }, fetchImpl: async (_url, init) => {
    const params = JSON.parse(init.body).variables.scheduleParams;
    const date = params.startDateTime.slice(0, 10);
    const id = Number(params.bizItemId);
    if (id === 2) throw new Error("fixture network failure");
    return new Response(JSON.stringify({ data: { schedule: { bizItemSchedule: { daily: { date: { [date]: { stock: id === 0 ? 0 : id === 1 ? null : 3, bookingCount: 0, occupiedBookingCount: 0 } } } } } } }));
  } });
  crawler.productCoverage.discover("biz", [...items, { bizItemId: "excluded" }], items, ["2026-09-22", "2026-09-23"]);
  const first = await crawler.collectNaverSchedulesForItems("biz", items, 40);
  assert.equal(first.length, 40);
  assert.equal(first[0].stock, 0); assert.equal(first[0].collectionFailed, false);
  assert.equal(first[1].stock, null); assert.equal(first[1].collectionFailed, true);
  assert.equal(first[2].stock, null); assert.equal(first[2].collectionFailed, true);
  await crawler.collectWeeklyNaverAvailability("biz", items, first, 2, "개", 40);
  const coverage = crawler.productCoverage.snapshot();
  assert.equal(coverage.discovered, 43); assert.equal(coverage.eligible, 42); assert.equal(coverage.excluded, 1);
  assert.equal(coverage.queried, 40); assert.equal(coverage.truncated, 2);
  for (const day of coverage.targets[0].days) { assert.equal(day.queried, 40); assert.equal(day.succeeded, 38); assert.equal(day.failed, 2); assert.equal(day.truncated, 2); }
});

test("schedule failure details retain safe evidence without guessing causes or leaking provider text", async () => {
  const secret = "private-token=https://fixture.invalid/path?access_token=do-not-persist";
  const dayBody = (day, errors) => ({ data: { schedule: { bizItemSchedule: { daily: { date: { "2026-09-22": day } } } } }, errors });
  const cases = [
    { name: "normal zero", body: dayBody({ stock: 0, bookingCount: 0 }), status: 200, code: "", failed: false },
    { name: "timeout name", error: Object.assign(new Error(secret), { name: "TimeoutError" }), status: 0, code: "TIMEOUT" },
    { name: "timeout cause", error: new TypeError("fetch failed", { cause: { code: "UND_ERR_HEADERS_TIMEOUT", message: secret } }), status: 0, code: "TIMEOUT" },
    { name: "network cause", error: new TypeError("fetch failed", { cause: { code: "ECONNRESET", message: secret } }), status: 0, code: "NETWORK_ERROR" },
    { name: "http response", body: { message: secret }, status: 503, code: "HTTP_ERROR" },
    { name: "graphql response", body: dayBody({ stock: 2 }, [{ message: secret, extensions: { code: "INTERNAL_SERVER_ERROR" } }]), status: 200, code: "GRAPHQL_ERROR", requests: 2 },
    { name: "missing schedule", body: dayBody(null), status: 200, code: "MISSING_SCHEDULE" },
    { name: "invalid stock", body: dayBody({ stock: "unavailable" }), status: 200, code: "INVALID_STOCK" },
    { name: "unknown error", error: new Error(secret), status: 0, code: "UNKNOWN_ERROR" },
    { name: "abort is not proof of timeout", error: Object.assign(new Error(secret), { name: "AbortError" }), status: 0, code: "UNKNOWN_ERROR" },
    { name: "http block", body: { message: secret }, status: 429, code: "PROVIDER_BLOCKED" },
    { name: "http200 throttle", body: { errors: [{ message: secret, extensions: { code: "BookingAPITooManyRequests" } }] }, status: 200, code: "PROVIDER_BLOCKED" },
  ];
  for (const fixture of cases) {
    let requests = 0;
    const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_SCHEDULE_DELAY_MS: "0" }, fetchImpl: async () => {
      requests++;
      if (fixture.error) throw fixture.error;
      return new Response(JSON.stringify(fixture.body), { status: fixture.status });
    } });
    const [row] = await crawler.collectNaverSchedulesForItems("fixture-business", [{ bizItemId: "fixture-product", name: "객실", bizItemSubType: "ACCOMMODATION_NIGHT" }], 40);
    const detail = crawler.compactNaverScheduleDetail(row, "객실 종류별 리스트", "2026-09-22");
    assert.equal(requests, fixture.requests || 1, fixture.name);
    assert.equal(detail.collectionErrorCode, fixture.code, fixture.name);
    assert.equal(detail.responseStatus, fixture.status, fixture.name);
    assert.equal(detail.collectionPhase, "booking_schedule", fixture.name);
    assert.equal(detail.collectionFailed, fixture.failed !== false, fixture.name);
    assert.equal(row.queryAttempted, true, fixture.name);
    assert.doesNotMatch(JSON.stringify(detail), /private-token|access_token|do-not-persist|fixture\.invalid|INTERNAL_SERVER_ERROR/, fixture.name);
  }
});

test("one guarded GraphQL recovery retains logical counts, actual gate attempts and safe retry evidence", async () => {
  const secret = "private-response-token-do-not-save";
  for (const code of ["INTERNAL_SERVER_ERROR", "SERVICE_UNAVAILABLE", "INTERNAL_ERROR"]) {
    let requests = 0;
    const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_SCHEDULE_DELAY_MS: "0" }, fetchImpl: async () => {
      requests++;
      return new Response(JSON.stringify(requests === 1
        ? { errors: [{ message: secret, extensions: { code } }] }
        : { data: { schedule: { bizItemSchedule: { daily: { date: { "2026-09-22": { stock: 0, bookingCount: 0 } } } } } } }));
    } });
    const [row] = await crawler.collectNaverSchedulesForItems("biz", [{ bizItemId: "p", name: "객실" }]);
    assert.equal(row.collectionFailed, false, code);
    assert.equal(row.stock, 0, code);
    const manifest = manifestFixture(); crawler.addCollectionDiagnostics(manifest);
    assert.equal(requests, 2, code);
    assert.equal(manifest.counts.naverScheduleRequested, 1, code);
    assert.equal(manifest.counts.naverScheduleSucceeded, 1, code);
    assert.equal(manifest.counts.naverScheduleFailed, 0, code);
    assert.equal(manifest.requestPacing.requestCount, 2, code);
    const retry = manifest.requestPacing.scheduleRetry;
    assert.equal(retry.naverScheduleRetryReserved, 1);
    assert.equal(retry.naverScheduleRetryAttempted, 1);
    assert.equal(retry.naverScheduleRetryRecovered, 1);
    assert.equal(retry.naverScheduleRetryExhausted, 0);
    assert.equal(retry.codes[code], 1);
    assert.equal(retry.maxAdditionalAttemptsPerSchedule, 1);
    assert.deepEqual(Array.from(crawler.concurrency), [2, 4, 2]);
    assert.doesNotMatch(JSON.stringify(manifest.requestPacing), /private-response-token-do-not-save/);
  }
});

test("repeat GraphQL error stays failed and unknown or mixed errors are never retried", async () => {
  for (const codes of [["INTERNAL_SERVER_ERROR"], ["UNRECOGNIZED"], [null], ["INTERNAL_SERVER_ERROR", "BAD_USER_INPUT"]]) {
    let requests = 0;
    const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_SCHEDULE_DELAY_MS: "0" }, fetchImpl: async () => {
      requests++;
      return new Response(JSON.stringify({ errors: codes.map(code => ({ extensions: { code } })) }));
    } });
    const [row] = await crawler.collectNaverSchedulesForItems("biz", [{ bizItemId: "p", name: "객실" }]);
    assert.equal(row.collectionFailed, true);
    assert.equal(row.collectionErrorCode, "GRAPHQL_ERROR");
    const manifest = manifestFixture(); crawler.addCollectionDiagnostics(manifest);
    const retried = codes.length === 1 && codes[0] === "INTERNAL_SERVER_ERROR";
    assert.equal(requests, retried ? 2 : 1);
    assert.equal(manifest.counts.naverScheduleRequested, 1);
    assert.equal(manifest.counts.naverScheduleFailed, 1);
    assert.equal(manifest.counts.naverScheduleSucceeded, 0);
    assert.equal(manifest.requestPacing.scheduleRetry.naverScheduleRetryExhausted, retried ? 1 : 0);
  }
});

test("GraphQL recovery uses the existing paced gate and never expands its concurrency profile", async () => {
  const attempts = new Map();
  const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_REQUEST_PACING_ENABLED: "1",
    NAVER_REQUEST_MIN_INTERVAL_MS: "25", NAVER_REQUEST_MAX_CONCURRENCY: "2", NAVER_SCHEDULE_DELAY_MS: "0" }, fetchImpl: async (_url, init) => {
    const params = JSON.parse(init.body).variables.scheduleParams;
    const attempt = (attempts.get(params.bizItemId) || 0) + 1;
    attempts.set(params.bizItemId, attempt);
    return new Response(JSON.stringify(attempt === 1
      ? { errors: [{ extensions: { code: "SERVICE_UNAVAILABLE" } }] }
      : { data: { schedule: { bizItemSchedule: { daily: { date: { "2026-09-22": { stock: 2 } } } } } } }));
  } });
  const rows = await crawler.collectNaverSchedulesForItems("biz", [{ bizItemId: "p1", name: "객실" }, { bizItemId: "p2", name: "객실" }]);
  const manifest = manifestFixture(); crawler.addCollectionDiagnostics(manifest);
  assert.equal(rows.every(row => !row.collectionFailed), true);
  assert.equal(manifest.requestPacing.requestCount, 4);
  assert.equal(manifest.requestPacing.pacingEnabled, true);
  assert.equal(manifest.requestPacing.minIntervalMs, 25);
  assert.equal(manifest.requestPacing.maxConcurrentRequests, 2);
  assert.ok(manifest.requestPacing.maxInFlight <= 2);
  assert.ok(manifest.requestPacing.minObservedStartIntervalMs >= 24);
  assert.deepEqual(Array.from(crawler.concurrency), [1, 2, 1]);
});

test("GraphQL retry budget is shared synchronously across concurrent schedule workers", async () => {
  let requests = 0, active = 0, maxActive = 0;
  const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_SCHEDULE_DELAY_MS: "0" }, fetchImpl: async () => {
    requests++; active++; maxActive = Math.max(maxActive, active);
    await new Promise(resolve => setTimeout(resolve, 2));
    active--;
    return new Response(JSON.stringify({ errors: [{ extensions: { code: "INTERNAL_ERROR" } }] }));
  } });
  const rows = await crawler.collectNaverSchedulesForItems("biz", Array.from({ length: 13 }, (_, i) => ({ bizItemId: String(i), name: "객실" })));
  const manifest = manifestFixture(); crawler.addCollectionDiagnostics(manifest);
  assert.equal(rows.filter(row => row.collectionFailed).length, 13);
  assert.equal(requests, 13 + 8);
  assert.equal(manifest.counts.naverScheduleRequested, 13);
  assert.equal(manifest.counts.naverScheduleFailed, 13);
  assert.equal(manifest.requestPacing.requestCount, 21);
  assert.ok(maxActive <= 4, `schedule stage concurrency changed: ${maxActive}`);
  const retry = manifest.requestPacing.scheduleRetry;
  assert.equal(retry.naverScheduleRetryReserved, 8);
  assert.equal(retry.naverScheduleRetryAttempted, 8);
  assert.equal(retry.naverScheduleRetryExhausted, 8);
  assert.equal(retry.naverScheduleRetryBudgetSkipped, 5);
});

test("HTTP blocks, body limits and CAPTCHA never retry and a block during retry delay cancels recovery", async () => {
  for (const fixture of [
    { status: 403, body: JSON.stringify({ errors: [{ extensions: { code: "INTERNAL_ERROR" } }] }) },
    { status: 429, body: JSON.stringify({ errors: [{ extensions: { code: "INTERNAL_ERROR" } }] }) },
    { status: 200, body: JSON.stringify({ errors: [{ extensions: { code: "BookingAPITooManyRequests" } }] }) },
    { status: 200, body: "<title>자동입력 방지</title><form id='captcha'></form>" },
  ]) {
    let requests = 0;
    const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_SCHEDULE_DELAY_MS: "0" }, fetchImpl: async () => {
      requests++; return new Response(fixture.body, { status: fixture.status });
    } });
    const [row] = await crawler.collectNaverSchedulesForItems("biz", [{ bizItemId: "p", name: "객실" }]);
    assert.equal(row.collectionFailed, true);
    assert.equal(requests, 1);
    const manifest = manifestFixture(); crawler.addCollectionDiagnostics(manifest);
    assert.equal(manifest.requestPacing.scheduleRetry.naverScheduleRetryReserved, 0);
    assert.equal(manifest.requestPacing.stopped, true);
  }
  let requests = 0;
  const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_SCHEDULE_DELAY_MS: "0" }, fetchImpl: async (_url, init) => {
    requests++;
    const id = JSON.parse(init.body).variables.scheduleParams.bizItemId;
    if (id === "retry") return new Response(JSON.stringify({ errors: [{ extensions: { code: "INTERNAL_ERROR" } }] }));
    await new Promise(resolve => setTimeout(resolve, 30));
    return new Response("{}", { status: 429 });
  } });
  await crawler.collectNaverSchedulesForItems("biz", [{ bizItemId: "retry", name: "객실" }, { bizItemId: "block", name: "객실" }]);
  const manifest = manifestFixture(); crawler.addCollectionDiagnostics(manifest);
  assert.equal(requests, 2, "guard must prevent retry from starting after another request detects a block");
  assert.equal(manifest.requestPacing.scheduleRetry.naverScheduleRetryReserved, 1);
  assert.equal(manifest.requestPacing.scheduleRetry.naverScheduleRetryAttempted, 0, "reservation is not an actual HTTP start");
  assert.equal(manifest.requestPacing.scheduleRetry.naverScheduleRetryExhausted, 1);
  assert.equal(manifest.requestPacing.stopped, true);
});

test("compact schedule diagnostics accept only the diagnostic vocabulary and real HTTP statuses", () => {
  const crawler = harness();
  const input = { bizItemId: "p", name: "객실", stock: null, collectionFailed: true,
    collectionErrorCode: "https://fixture.invalid/?token=secret", responseStatus: 999,
    collectionPhase: "private-query", error: "secret", errors: [{ message: "private-response" }] };
  const detail = crawler.compactNaverScheduleDetail(input, "객실 종류별 리스트", "2026-09-22");
  assert.equal(detail.collectionErrorCode, "");
  assert.equal(detail.responseStatus, 0);
  assert.equal(detail.collectionPhase, "booking_schedule");
  assert.doesNotMatch(JSON.stringify(detail), /fixture\.invalid|secret|private-query|private-response/);
  const legacy = crawler.compactNaverScheduleDetail({ bizItemId: "p", collectionFailed: true });
  assert.equal(legacy.collectionErrorCode, "", "old unrecorded failures must not acquire a guessed cause");
});

test("all runtimes including scheduled web retain all lodging and day-use products beyond former limits on every date", async () => {
  const products = [
    ...Array.from({ length: 68 }, (_, i) => ({ bizItemId: `night-${i}`, name: `숙박 ${i}`, bizItemSubType: "ACCOMMODATION_NIGHT" })),
    ...Array.from({ length: 85 }, (_, i) => ({ bizItemId: `day-${i}`, name: `데이유즈 ${i}`, bizItemSubType: "ACCOMMODATION_DAY_USE" })),
  ];
  const dates = ["2026-09-22", "2026-09-23", "2026-09-24"];
  for (const runtime of [
    { COLLECTOR_WEB_RUNTIME: "1", COLLECTOR_WORKER_KEY: "web" },
    { COLLECTOR_WEB_RUNTIME: "1", COLLECTOR_WORKER_KEY: "web", COLLECTOR_TRIGGER: "scheduled", SCHEDULED_COLLECTION: "1" },
    { COLLECTOR_WORKER_RUNTIME: "1", COLLECTOR_WORKER_KEY: "manual" },
    { COLLECTOR_WORKER_RUNTIME: "1", COLLECTOR_WORKER_KEY: "scheduled", COLLECTOR_TRIGGER: "scheduled", SCHEDULED_COLLECTION: "1" },
  ]) {
    const called = [];
    const crawler = harness({ env: { ...runtime, DAY_USE_MODE: "detail", BOOKING_RANGE_DAYS: "3",
      NAVER_SCHEDULE_DELAY_MS: "0", NAVER_COUPON_PAGE_FALLBACK: "0" },
      setup: 'getNaverBookingBusiness = async () => ({bookingBusinessId:"123",bookingUrl:"fixture"});',
      fetchImpl: async (_url, init) => {
        const query = JSON.parse(init.body);
        if (query.operationName === "searchBizItem") return new Response(JSON.stringify({ data: {
          searchBizItem: { bizItems: [...products, { ...products[0] }, { ...products.at(-1) }] },
        } }));
        assert.equal(query.operationName, "dailySchedule");
        const params = query.variables.scheduleParams, date = params.startDateTime.slice(0, 10);
        called.push({ date, id: params.bizItemId });
        return new Response(JSON.stringify({ data: { schedule: { bizItemSchedule: { daily: { date: {
          [date]: { stock: 1, bookingCount: 0, occupiedBookingCount: 0, price: 100000 },
        } } } } } }));
      },
    });
    const result = await crawler.collectNaverBookingAvailability("456", new Map(), { collectRange: true });
    assert.equal(called.length, 153 * 3, runtime.COLLECTOR_WORKER_KEY);
    assert.equal(result.itemDetails.length, 153);
    assert.equal(result.weekly.productDetails.length, 68 * 3);
    assert.equal(result.dayUseWeekly.productDetails.length, 85 * 3);
    for (const date of dates) {
      assert.deepEqual(called.filter(row => row.date === date).map(row => row.id).sort(), products.map(row => row.bizItemId).sort());
      assert.equal(result.weekly.dates.find(row => row.date === date).productDetails.length, 68);
      assert.equal(result.dayUseWeekly.dates.find(row => row.date === date).productDetails.length, 85);
    }
    const coverage = crawler.productCoverage.snapshot();
    assert.equal(coverage.queried, 153);
    assert.equal(coverage.truncated, 0);
    for (const day of coverage.targets[0].days) {
      assert.equal(day.queried, 153); assert.equal(day.succeeded, 153);
      assert.equal(day.truncated, 0); assert.equal(day.failed, 0);
    }
    assert.ok(result.inventoryEvidence.capacityReview.codes.includes("glamping_observed_over_40"), "large capacity remains a warning, not a collection cap");
    const manifest = manifestFixture();
    manifest.counts.naverBookingStockEligible = manifest.counts.naverBookingStockChecked = manifest.counts.naverBookingStockSucceeded = 1;
    crawler.addCollectionDiagnostics(manifest);
    assert.equal(manifest.collectionQuality.status, "complete", JSON.stringify(manifest.collectionQuality));
  }
});

test("paced captcha cancellation counts only schedules that reached the network", async () => {
  const items = Array.from({ length: 68 }, (_, index) => ({ bizItemId: String(index), name: `객실 ${index}` }));
  let calls = 0;
  const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_REQUEST_PACING_ENABLED: "1",
    NAVER_REQUEST_MIN_INTERVAL_MS: "0", NAVER_REQUEST_MAX_CONCURRENCY: "1", NAVER_SCHEDULE_CONCURRENCY: "4", NAVER_SCHEDULE_DELAY_MS: "0" },
    fetchImpl: async () => { calls++; return new Response('<title>자동입력 방지</title>'); } });
  crawler.productCoverage.discover("biz", items, items, ["2026-09-22"]);
  const schedules = await crawler.collectNaverSchedulesForItems("biz", items);
  assert.equal(calls, 1);
  assert.equal(schedules.length, 68);
  assert.equal(schedules.filter(row => row.queryAttempted === false).length, 67);
  const coverage = crawler.productCoverage.snapshot();
  assert.equal(coverage.eligible, 68);
  assert.equal(coverage.queried, 1);
  assert.equal(coverage.truncated, 0, "guard cancellation is not a product count limit");
  assert.equal(coverage.targets[0].days[0].queried, 1);
  assert.equal(coverage.targets[0].days[0].failed, 1);
  assert.equal(coverage.targets[0].days[0].succeeded, 0);
  const manifest = manifestFixture();
  crawler.addCollectionDiagnostics(manifest);
  assert.equal(manifest.collectionQuality.status, "blocked");
  assert.equal(allowsDerivedUpdates(manifest), false);
  assert.equal(crawler.logs.filter(line => line === "COLLECTOR_PROVIDER_BLOCKED").length, 1);
});

test("unlimited default-speed lodging stops new requests after a block and later dates remain unqueried", async () => {
  const items = Array.from({ length: 68 }, (_, index) => ({ bizItemId: String(index), name: `객실 ${index}` }));
  let calls = 0;
  const crawler = harness({
    env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_SCHEDULE_DELAY_MS: "0" },
    fetchImpl: async () => { calls++; return new Response("{}", { status: 429 }); },
  });
  crawler.productCoverage.discover("biz", items, items, ["2026-09-22", "2026-09-23", "2026-09-24"]);
  const first = await crawler.collectNaverSchedulesForItems("biz", items);
  const startedBeforeStop = calls;
  assert.ok(startedBeforeStop > 0 && startedBeforeStop <= crawler.concurrency[1]);
  await crawler.collectWeeklyNaverAvailability("biz", items, first, 3);
  assert.equal(calls, startedBeforeStop, "later dates must not restart blocked requests");
  const coverage = crawler.productCoverage.snapshot();
  assert.equal(coverage.truncated, 0);
  assert.equal(coverage.targets[0].days[0].queried, startedBeforeStop);
  assert.equal(coverage.targets[0].days[0].succeeded, 0);
  for (const day of coverage.targets[0].days.slice(1)) {
    assert.equal(day.queried, 0);
    assert.equal(day.succeeded, 0);
    assert.equal(day.failed, 0, "unstarted requests are not failed network responses");
  }
  const manifest = manifestFixture();
  crawler.addCollectionDiagnostics(manifest);
  assert.equal(manifest.collectionQuality.status, "blocked");
  assert.equal(allowsDerivedUpdates(manifest), false);
});

test("0923 entry selects the maintained archive engine and preserves the authorized trigger", () => {
  const wrapper = fs.readFileSync(path.join(__dirname, "archive_keyword_collector.cjs"), "utf8");
  for (const trigger of ["manual", "scheduled"]) {
    const env = { COLLECTOR_WORKER_KEY: "scheduled", COLLECTOR_TRIGGER: trigger };
    const loaded = [];
    vm.runInNewContext(wrapper, { process: { env }, require: name => loaded.push(name) });
    assert.equal(env.COLLECTOR_ENGINE, "archive-keyword-adapted-v2");
    assert.equal(env.SCHEDULED_COLLECTION, trigger === "scheduled" ? "1" : "0");
    assert.deepEqual(loaded, ["./gyeongnam_glamping_crawl.cjs"]);
  }
  assert.throws(() => vm.runInNewContext(wrapper, { process: { env: { COLLECTOR_WORKER_KEY: "manual", COLLECTOR_TRIGGER: "manual" } }, require: () => assert.fail("must not start") }), /COLLECTOR_ROLE_MISMATCH/);
});

test("manual worker HTTP 200 throttling stops subsequent schedules and prevents derived updates", async () => {
  let calls = 0;
  const crawler = harness({ env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_REQUEST_MIN_INTERVAL_MS: "0" }, fetchImpl: async () => {
    calls++;
    return new Response(JSON.stringify({ errors: [{ message: "fixture-sensitive-body", extensions: { code: "BookingAPITooManyRequests" } }] }));
  } });
  await assert.rejects(crawler.getNaverDailySchedule("123", "456"), /NAVER_SCHEDULE_BLOCKED/);
  await assert.rejects(crawler.getNaverDailySchedule("123", "456"), /NAVER_SCHEDULE_BLOCKED/);
  assert.equal(calls, 1);
  const manifest = manifestFixture();
  crawler.addCollectionDiagnostics(manifest);
  assert.equal(manifest.counts.naverScheduleRequested, 1);
  assert.equal(manifest.counts.naverScheduleFailed, 1);
  assert.equal(manifest.counts.naverScheduleBlocked, 1);
  assert.equal(manifest.requestPacing.blockedStatus, 200);
  assert.equal(manifest.requestPacing.blockedCode, "BookingAPITooManyRequests");
  assertRequestTimeline(manifest, 1, { code: "BookingAPITooManyRequests", httpStatus: 200 });
  assert.equal(manifest.collectionQuality.status, "blocked");
  assert.equal(allowsDerivedUpdates(manifest), false);
  assert.doesNotMatch(JSON.stringify(manifest), /fixture-sensitive-body/);
});

test("partial worker and web collection retain measured requests without adding retries or changing stage pools", async () => {
  for (const env of [{ COLLECTOR_WORKER_RUNTIME: "1" }, { COLLECTOR_WEB_RUNTIME: "1" }]) {
    let calls = 0;
    const crawler = harness({ env, fetchImpl: async () => {
      if (++calls === 2) throw new Error("fixture-sensitive-body");
      return new Response(JSON.stringify({ data: { schedule: { bizItemSchedule: { daily: { date: { "2026-09-22": { stock: 3 } } } } } } }));
    } });
    await crawler.getNaverDailySchedule("123", "456");
    await assert.rejects(crawler.getNaverDailySchedule("123", "789"), /fixture-sensitive-body/);
    crawler.productCoverage.discover("123", [{ bizItemId: "456" }, { bizItemId: "789" }], [{ bizItemId: "456" }, { bizItemId: "789" }], ["2026-09-22"]);
    crawler.productCoverage.record("123", [{ bizItemId: "456" }, { bizItemId: "789" }], 40, "2026-09-22", [{ bizItemId: "456", stock: 3 }, { bizItemId: "789", collectionFailed: true }]);
    const manifest = manifestFixture();
    Object.assign(manifest.counts, { naverBookingStockEligible: 1, naverBookingStockChecked: 1, naverBookingStockSucceeded: 1 });
    crawler.addCollectionDiagnostics(manifest);
    assert.equal(manifest.collectionQuality.status, "partial");
    assert.equal(manifest.requestPacing.failedRequests, 1);
    assert.equal(manifest.requestPacing.stopped, false);
    assert.equal(manifest.requestPacing.minIntervalMs, 0);
    assert.equal(manifest.requestPacing.maxConcurrentRequests, null);
    assert.deepEqual(Array.from(crawler.concurrency), [2, 4, 2]);
    assertRequestTimeline(manifest, 2);
    assert.equal(calls, 2, "telemetry must not make provider requests or retry failed ones");
    const firstSnapshot = JSON.stringify(manifest.requestPacing.requestTimeline.minuteBuckets);
    manifest.requestPacing.requestTimeline.minuteBuckets[0].requestCount = 999;
    const second = manifestFixture(); crawler.addCollectionDiagnostics(second);
    assert.equal(JSON.stringify(second.requestPacing.requestTimeline.minuteBuckets), firstSnapshot);
  }
});

test("worker quality accepts intentional fast/basic zero targets but rejects missing or partial detail evidence", () => {
  for (const purpose of ["fast", "basic_db"]) {
    const manifest = manifestFixture();
    manifest.collectionMode = purpose === "fast" ? "fast" : "precision";
    manifest.collectionPurpose = purpose === "fast" ? "revenue_detail" : purpose;
    manifest.collectionProfileFlags = { collectBookingStock: purpose !== "fast", collectWeeklyRange: false };
    Object.assign(manifest.counts, { naverBookingStockEligible: 0, naverBookingStockChecked: 0, naverBookingStockSucceeded: 0, naverScheduleRequested: 0, naverScheduleSucceeded: 0 });
    assert.equal(inspectManifest(manifest).status, "complete");
    assert.equal(allowsDerivedUpdates(manifest), true);
    if (purpose === "basic_db") {
      manifest.counts.naverBookingStockEligible = 2;
      assert.equal(inspectManifest(manifest).status, "failed");
      assert.equal(allowsDerivedUpdates(manifest), false);
    }
  }
  const partial = manifestFixture();
  partial.counts.naverScheduleSucceeded = 1;
  partial.counts.naverScheduleFailed = 1;
  partial.collectionQuality = { status: "complete" };
  assert.equal(inspectManifest(partial).status, "partial");
  assert.equal(allowsDerivedUpdates(partial), false);
  const missing = manifestFixture(); delete missing.collectionProfileFlags;
  assert.equal(inspectManifest(missing).reason, "collection_profile_missing");
  const missingCounters = manifestFixture(); delete missingCounters.counts.naverScheduleRequested;
  assert.equal(inspectManifest(missingCounters).status, "partial");
  const scheduled = manifestFixture(); scheduled.scheduledCollection = true;
  scheduled.counts.naverBookingStockChecked = 0;
  assert.equal(inspectManifest(scheduled).status, "failed");
});

test("main-stage block writes a safe failure manifest before worker exit", async () => {
  const crawler = harness({ runFailure: true, env: { COLLECTOR_WORKER_RUNTIME: "1", NAVER_REQUEST_MIN_INTERVAL_MS: "0" },
    readdir: async () => [],
    fetchImpl: async () => new Response(JSON.stringify({ errors: [{ extensions: { code: "BookingAPITooManyRequests" }, message: "fixture-sensitive-body" }] })),
  });
  await crawler.completion;
  assert.equal(crawler.process.exitCode, 1);
  const saved = Array.from(crawler.writes.values());
  assert.equal(saved.length, 1);
  const manifest = JSON.parse(saved[0]);
  assert.equal(manifest.workerCollection, true);
  assert.equal(manifest.collectionQuality.status, "blocked");
  assert.equal(manifest.collectionFailed, true);
  assert.equal(manifest.checkIn, "2026-09-22");
  assert.ok(Array.isArray(manifest.files));
  assert.equal(manifest.sourceRole, "admin");
  assert.equal(manifest.requestPacing.blockedCode, "BookingAPITooManyRequests");
  assertRequestTimeline(manifest, 1, { code: "BookingAPITooManyRequests", httpStatus: 200 });
  assert.doesNotMatch(saved[0] + crawler.logs.join(" "), /fixture-sensitive-body/);
});

test("explicit empty regions remain empty in every collector while legacy CLI inference is preserved", () => {
  for (const runtime of [{COLLECTOR_WEB_RUNTIME:"1"}, {COLLECTOR_WEB_RUNTIME:"1",COLLECTOR_TRIGGER:"scheduled",SCHEDULED_COLLECTION:"1"}, {COLLECTOR_WORKER_RUNTIME:"1"}, {COLLECTOR_WORKER_RUNTIME:"1",COLLECTOR_WORKER_KEY:"scheduled",SCHEDULED_COLLECTION:"1"}]) {
    for (const keyword of ["조천 숙소", "함덕펜션", "제주바블"]) {
      const crawler = harness({ keyword, env: {...runtime, SEARCH_MODE:"keyword",SEARCH_REGION:""} });
      assert.equal(crawler.searchRegion, "", keyword);
    }
    assert.equal(harness({ keyword:"조천 숙소", env:{...runtime, SEARCH_REGION:"조천"} }).searchRegion,"조천");
  }
  assert.equal(harness({ keyword:"조천 숙소" }).searchRegion,"조천");
});

test("company search reads a placeList response and excludes unrelated companies", async () => {
  const key = 'placeList({"input":{"query":"제주바블","display":50}})';
  const state = { ROOT_QUERY: { [key]: { businesses: { total:2,items:[{__ref:"a"},{__ref:"b"}] } } }, a:{id:"123",name:"제주바블",category:"펜션"}, b:{id:"456",name:"다른 펜션",category:"펜션"} };
  let calls=0;
  const crawler=harness({keyword:"제주바블",env:{COLLECTOR_WORKER_RUNTIME:"1",SEARCH_MODE:"company",SEARCH_REGION:""},fetchImpl:async()=>{calls++;return new Response(`window.__APOLLO_STATE__ = ${JSON.stringify(state)};`);}});
  const result=await crawler.collectNaverMain();
  assert.equal(calls,1); assert.equal(result.overall.length,1); assert.equal(result.overall[0].업체명,"제주바블");
  assert.equal(result.attemptedQueries[0].searchType,"placeList"); assert.equal(result.attemptedQueries[0].filteredOut,1);
});

test("keyword placeList includes camping and other lodging but not retail or ads", async () => {
  const items=["캠핑용품","캠핑","기타숙박업","캠핑","펜션"].map((category,i)=>({
    name:"숙소"+i,id:String(100+i),category,isAd:i===3,hasBooking:true
  }));
  const crawler=harness({env:{SEARCH_MODE:"keyword",DETAIL_RANK_RANGES:"1-2",COLLECTION_MODE:"precision"},
    setup:'process.calls=[];collectNaverBookingAvailability=async id=>{process.calls.push(id);return {status:"미확보"}};'+
      'getNaverState=async query=>({status:200,state:{ROOT_QUERY:{["placeList("+JSON.stringify({input:{query,display:50}})+")"]:{businesses:{items:'+JSON.stringify(items)+'}}}}});'});
  const result=await crawler.collectNaverMain();
  assert.deepEqual(Array.from(result.overall,r=>[r.overall_rank,r.provider_rank,r.place_id]),[[1,2,"101"],[2,3,"102"],[3,5,"104"]]);
  await crawler.enrichNaverRowsWithBookingAvailability([...result.overall,...result.ads]);
  assert.deepEqual(Array.from(crawler.process.calls),["101","102"]);
});

test("keyword search assigns consecutive lodging ranks and retains the original list positions", async () => {
  const query = "가평글램핑";
  const listKey = (input) => `placeList(${JSON.stringify({ input })})`;
  const refs = ["cafe", "camp", "duplicate", "retail", "broken", "advertisement", "pension", "badId", "unknown"].map(__ref => ({ __ref }));
  const state = { ROOT_QUERY: {
    [listKey({ query, display:50, filterOpening:true })]: { businesses:{ items:[{ __ref:"cafe" }] } },
    [listKey({ query, display:5 })]: { businesses:{ items:[{ __ref:"camp" }] } },
    [listKey({ query:"포천 글램핑", display:50 })]: { businesses:{ items:[{ __ref:"camp" }] } },
    [listKey({ query, display:50, channel:"openingPlace" })]: { businesses:{ items:[{ __ref:"camp" }] } },
    [listKey({ query, display:50 })]: { businesses:{ items:refs, total:419 } },
  },
    cafe:{ id:"100", name:"가평 글램핑 카페", category:"숙박 > 카페" },
    camp:{ id:"101", name:"가평 야영장", category:"캠핑,야영장", roomImages:"invalid", hasBooking:true },
    duplicate:{ id:101, name:"가평 야영장 별칭", category:"캠핑장" },
    retail:{ id:"103", name:"글램핑용품", category:"캠핑,용품점" },
    advertisement:{ id:"104", name:"가평 광고 캠핑장", category:"캠핑장", isAd:true },
    pension:{ id:"105", name:"가평 펜션", categoryName:"숙박 > 펜션", roomImages:[null], hasBooking:"false" },
    badId:{ id:"not-a-place", name:"가평 캠핑장", category:"캠핑장" },
    unknown:{ id:"106", name:"가평 글램핑" },
  };
  let calls = 0;
  const crawler = harness({ keyword:"가평글램핑", env:{ COLLECTOR_WEB_RUNTIME:"1", SEARCH_MODE:"keyword", DETAIL_RANK_RANGES:"1-1" },
    setup:'collectNaverBookingAvailability = async placeId => ({ status:"성공", bookingBusinessId:placeId });',
    fetchImpl:async()=>{ calls++; return new Response(`window.__APOLLO_STATE__ = ${JSON.stringify(state)};`); } });
  const result = await crawler.collectNaverMain();
  const [attempt] = result.attemptedQueries;
  assert.equal(result.total, 419);
  assert.equal(result.scannedPlaceListRows, 9);
  assert.deepEqual(Array.from(result.overall, row => [row.place_id, row.overall_rank, row.provider_rank, row.예약]), [["101",1,2,"Y"],["105",2,7,"N"]]);
  assert.equal(attempt.searchType, "placeList");
  assert.equal(attempt.matched, 2);
  assert.equal(attempt.filteredOut, 7);
  const receipt = { counts:{} };
  crawler.addCollectionDiagnostics(receipt);
  assert.deepEqual(Array.from(receipt.naverSearchAudit.entries,r=>r.exclusion),[
    "category_unmatched",null,"duplicate","category_unmatched","missing_item","ad",null,"invalid_id","missing_category"
  ]);
  assert.equal(attempt.requestedRankMatches, 1);
  assert.equal(attempt.responseShape.families.placeList.selected.businessesItems.count, 9);
  assert.equal((await crawler.enrichNaverRowsWithBookingAvailability(result.overall)).collected, 1);
  assert.equal(result.overall[0].네이버예약사업자ID, "101");
  assert.equal(calls, 1);
});

test("fast keyword receipt preserves all 50 search positions and separate ad occurrences in one request", async () => {
  for (const query of ["경남글램핑","경남 글램핑"]) {
    const items = Array.from({length:50},(_,i)=>({id:String(100+i),name:"숙소"+i,category:"펜션",
      hasBooking:true, tracking:"private-example-trace"}));
    items[0].isAd=true;
    items[1].category="마트";
    items[2]={__ref:"no-item"};
    items[3].name="";
    items[49]=items[4];
    const key=(type,input)=>type+"("+JSON.stringify({input})+")";
    const state={ROOT_QUERY:{
      [key("placeList",{query,display:50})]:{businesses:{items,total:800}},
      [key("adBusinesses",{query,businessType:"place"})]:{items:[items[4],items[4]]}
    }};
    const urls=[];
    const crawler=harness({keyword:query,runMainFailure:true, readdir:async()=>[],
      env:{COLLECTOR_WEB_RUNTIME:"1",SEARCH_MODE:"keyword",COLLECTION_MODE:"fast",COLLECTION_PURPOSE:"basic_db"},
      fetchImpl:async url=>{urls.push(String(url)); return new Response("window.__APOLLO_STATE__ = "+JSON.stringify(state)+";");}});
    await crawler.completion;
    assert.deepEqual(urls.map(url=>new URL(url).searchParams.get("query")),[query]);
    const receipt=JSON.parse([...crawler.writes].find(([f])=>path.basename(f)==="manifest.json")[1]);
    assert.ok(!receipt.collectionFailed,JSON.stringify(receipt.collectionFailure));
    assert.equal(receipt.naverKeyword,query);
    const audit=receipt.naverSearchAudit;
    assert.equal(audit.entries.length,52);
    assert.equal(audit.organicCount,45);
    assert.equal(audit.excludedCount,5);
    assert.equal(audit.adListCount,2);
    const main=audit.entries.filter(e=>e.source==="main");
    assert.deepEqual(main.map(e=>e.position),Array.from({length:50},(_,i)=>i+1));
    assert.equal(main[4].alsoAdvertised,true);
    assert.equal(main[4].organicRank,1);
    assert.equal(main[49].exclusion,"duplicate");
    assert.doesNotMatch(JSON.stringify(audit),/private-example-trace|no-item/);
    assert.equal(receipt.counts.naverBookingStockChecked,0);
  }
});

test("keyword detail uses only eligible organic positions even with inline and separate ads", async () => {
  for (const family of ["accommodationSearch", "placeList"]) {
    const query = harness({ env:{ SEARCH_MODE:"keyword" } }).query;
    const makeKey = (type, input) => type + "(" + JSON.stringify({ input }) + ")";
    const places = Array.from({ length: 11 }, (_, i) => ({
      name: "테스트 숙소 " + i, id: String(100 + i), category: "펜션", hasBooking: i !== 4
    }));
    const ads = [{ ...places[2], isAd: true }, { ...places[10], adId:"ad" }, { ...places[0], id:"900", isAdvertisement:true }];
    const list = { items: [...ads, ...places] };
    const state = { ROOT_QUERY: {
      [makeKey(family, { query, display:50 })]: family === "placeList" ? { businesses:list } : { business:list },
      [makeKey("adBusinesses", { query, businessType:"accommodation" })]: { items:[] },
      [makeKey("adBusinesses", { query, businessType:"place" })]: { items:[places[2],places[6]] },
      [makeKey("adBusinesses", { query:"경기 글램핑", businessType:"place" })]: { items:[places[1]] }
    } };
    const crawler = harness({
      env: { SEARCH_MODE:"keyword", DETAIL_RANK_RANGES:"1-10", COLLECTOR_WEB_RUNTIME:"1" },
      setup:'collectNaverBookingAvailability = async placeId => ({ status:"성공", bookingBusinessId:placeId });',
      fetchImpl: async () => new Response(`window.__APOLLO_STATE__ = ${JSON.stringify(state)};`)
    });
    const { overall, ads:advertised } = await crawler.collectNaverMain();
    assert.deepEqual(Array.from(overall, r => [r.overall_rank,r.provider_rank]), places.map((_,i)=>[i+1,i+4]));
    assert.deepEqual(Array.from(advertised, r => r.place_id), ["102","106","110","900"]);
    const result = await crawler.enrichNaverRowsWithBookingAvailability([...overall,...advertised]);
    assert.equal(result.collected, 9);
    assert.deepEqual(overall.filter(r => r.네이버예약사업자ID).map(r => r.place_id).join(","), "100,101,102,103,105,106,107,108,109");
    assert.equal(overall[4].네이버예약재고수집상태, "네이버예약 미노출");
    assert.ok(!advertised.some(row => row.place_id === "900" && row.네이버예약사업자ID));
  }
});

test("keyword search keeps the dedicated accommodation list even when the generic list has lodging", async () => {
  const query = "가평글램핑";
  const input = JSON.stringify({ input:{ query, display:50 } });
  const state = { ROOT_QUERY: {
    [`placeList(${input})`]: { businesses:{ items:[{ __ref:"camp" }], total:1 } },
    [`accommodationSearch(${input})`]: { business:{ items:[], total:0 } },
  }, camp:{ id:"101", name:"가평 캠핑장", category:"캠핑장" } };
  const crawler = harness({ keyword:"가평글램핑", env:{ COLLECTOR_WEB_RUNTIME:"1", SEARCH_MODE:"keyword" },
    fetchImpl:async()=>new Response(`window.__APOLLO_STATE__ = ${JSON.stringify(state)};`) });
  const result = await crawler.collectNaverMain();
  assert.equal(result.attemptedQueries[0].searchType, "accommodationSearch");
  assert.equal(result.total, 0);
  assert.equal(result.overall.length, 0);
});

test("actual first-search failures retain safe codes, stage, HTTP status and region without raw bodies", async () => {
  for (const [body,status,code] of [
    ["private-response-body",200,"NAVER_SEARCH_STATE_MISSING"],
    ['window.__APOLLO_STATE__ = {broken}',200,"NAVER_SEARCH_STATE_INVALID"],
    ['window.__APOLLO_STATE__ = {"ROOT_QUERY":{}};',200,"NAVER_SEARCH_RESULT_UNSUPPORTED"],
    ["private-response-body",503,"NAVER_SEARCH_HTTP_ERROR"]
  ]) {
    let calls=0;
    const crawler=harness({keyword:"제주바블",runMainFailure:true,readdir:async()=>[],env:{COLLECTOR_WEB_RUNTIME:"1",SEARCH_MODE:"keyword",SEARCH_REGION:""},fetchImpl:async()=>{calls++; return new Response(body,{status});}});
    await crawler.completion;
    const json=[...crawler.writes.entries()].find(([file])=>path.basename(file)==="manifest.json")?.[1];
    assert.ok(json); const manifest=JSON.parse(json);
    assert.equal(calls,1); assert.equal(manifest.searchRegion,""); assert.equal(manifest.collectionQuality.status,"failed");
    assert.deepEqual(manifest.collectionQuality.failure,{code,phase:"naver_main",httpStatus:status});
    assert.equal(manifest.naverAttemptedQueries.length,1); assert.equal(manifest.naverAttemptedQueries[0].status,status);
    assert.equal(manifest.requestPacing.stopped,false); assert.equal(allowsDerivedUpdates(manifest),false);
    assert.doesNotMatch(json,/private-response-body|broken|stack/);
  }
});

test("search response shape distinguishes empty, populated and alternate organic item paths", async () => {
  const organicKey = 'accommodationSearch({"input":{"query":"가평글램핑","display":50}})';
  const adsKey = 'adBusinesses({"input":{"query":"가평글램핑","businessType":"accommodation"}})';
  const ad = { id:"2", name:"fixture-private-ad" };
  const organic = { id:"1", name:"fixture-private-organic" };
  for (const [business, businesses, expectedState, expectedCount] of [
    [{ items: [], total:0 }, undefined, "empty", 0],
    [{ items: [{ __ref:"o" }], total:7 }, undefined, "nonempty", 1],
    [{ items: null, total:"fixture-private" }, { items: [{ __ref:"o" }] }, "items_invalid", null],
  ]) {
    let calls = 0;
    const state = { ROOT_QUERY: { [organicKey]: { business, businesses }, [adsKey]: { items:[{ __ref:"a" }] } }, o:organic, a:ad };
    const crawler = harness({ keyword:"가평글램핑", env:{COLLECTOR_WEB_RUNTIME:"1",SEARCH_MODE:"keyword"},
      fetchImpl:async()=>{ calls++; return new Response(`window.__APOLLO_STATE__ = ${JSON.stringify(state)};`); } });
    const result = await crawler.collectNaverMain();
    const { responseShape } = result.attemptedQueries[0];
    const { accommodationSearch, adBusinesses } = responseShape.families;
    assert.equal(calls, 1);
    assert.equal(result.overall.length, expectedCount || 0);
    assert.equal(accommodationSearch.selected.businessItems.state, expectedState);
    assert.equal(accommodationSearch.selected.businessItems.count, expectedCount);
    assert.equal(accommodationSearch.selected.businessItems.total, Number.isSafeInteger(business.total) ? business.total : null);
    assert.equal(accommodationSearch.selected.businessesItems.count, businesses ? 1 : null);
    assert.equal(adBusinesses.selected.directItems.count, 1);
    assert.doesNotMatch(JSON.stringify(responseShape), /fixture-private|__ref|가평/);
  }
});

test("failed keyword search records other list structures without persisting unknown keys or item data", async () => {
  const query = "가평글램핑";
  const listKey = (name, input) => `${name}(${JSON.stringify({ input })})`;
  const rows = { items: [{ __ref:"fixture-private-reference" }] };
  const state = { ROOT_QUERY: {
    [listKey("accommodationSearch", { query, display:20 })]: { business:rows },
    [listKey("accommodationSearch", { query:"fixture-private-other-query", display:50 })]: { business:{ items:[] } },
    [listKey("placeList", { query, display:50 })]: { businesses:rows },
    [listKey("fixture-private-unknown-list-key", { query })]: { businesses:rows },
    [listKey("adBusinesses", { query, businessType:"accommodation" })]: { items:[] },
  } };
  let calls = 0;
  const crawler = harness({ keyword:"가평글램핑", runMainFailure:true, readdir:async()=>[],
    env:{COLLECTOR_WEB_RUNTIME:"1",SEARCH_MODE:"keyword"},
    fetchImpl:async()=>{ calls++; return new Response(`window.__APOLLO_STATE__ = ${JSON.stringify(state)};`); } });
  await crawler.completion;
  const json = [...crawler.writes.entries()].find(([file]) => path.basename(file) === "manifest.json")?.[1];
  const manifest = JSON.parse(json);
  const [attempt] = manifest.naverAttemptedQueries;
  const { accommodationSearch, placeList, adBusinesses, otherSameQueryBusinessLists } = attempt.responseShape.families;
  assert.equal(calls, 1);
  assert.equal(manifest.collectionFailure.code, "NAVER_SEARCH_RESULT_UNSUPPORTED");
  assert.equal(attempt.searchKey, true);
  assert.equal(attempt.searchType, "placeList");
  assert.equal(attempt.matched, 0);
  assert.equal(attempt.filteredOut, 1);
  assert.equal(attempt.adKey, true);
  assert.equal(accommodationSearch.selected, null);
  assert.equal(accommodationSearch.keys, 2);
  assert.equal(accommodationSearch.sameQueryKeys, 1);
  assert.equal(accommodationSearch.candidates[0].display50, false);
  assert.equal(accommodationSearch.candidates[0].businessItems.count, 1);
  assert.equal(accommodationSearch.candidates[1].query, "different");
  assert.equal(placeList.selected.businessesItems.count, 1);
  assert.equal(otherSameQueryBusinessLists.candidates[0].businessesItems.count, 1);
  assert.equal(adBusinesses.selected.directItems.state, "empty");
  assert.doesNotMatch(json + crawler.logs.join(" "), /fixture-private|__ref/);
});

test("20-day scheduled search keeps 50 audit rows with ads, manages organic 20 and details 10 only", async () => {
  const items=Array.from({length:50},(_,i)=>({name:"숙소"+i,id:String(100+i),category:"캠핑",isAd:i<3,hasBooking:true}));
  for (const scheduled of ["1","0"]) {
    const crawler=harness({env:{SEARCH_MODE:"keyword",SCHEDULED_COLLECTION:scheduled,BOOKING_RANGE_DAYS:"20",
      CHECK_OUT:"2026-10-11",DETAIL_RANK_RANGES:"1-10",COLLECTION_PURPOSE:"revenue_detail",COLLECTION_MODE:"precision"},
      setup:'process.calls=[];collectNaverBookingAvailability=async id=>{process.calls.push(id);return {status:"미확보"}};'+
        'getNaverState=async query=>({status:200,state:{ROOT_QUERY:{["placeList("+JSON.stringify({input:{query,display:50}})+")"]:{businesses:{items:'+JSON.stringify(items)+'}}}}});'});
    const n=await crawler.collectNaverMain();
    const m=manifestFixture(); crawler.addCollectionDiagnostics(m);
    assert.equal(n.overall.length,scheduled==="1"?20:47); assert.equal(n.ads.length,3);
    assert.equal(m.naverSearchAudit.entries.length,50); assert.equal(m.naverSearchAudit.organicCount,47);
    assert.equal(m.naverSearchAudit.managedCount,scheduled==="1"?20:undefined);
    await crawler.enrichNaverRowsWithBookingAvailability([...n.overall,...n.ads]);
    assert.deepEqual(Array.from(crawler.process.calls),Array.from({length:10},(_,i)=>String(i+103)));
  }
});
