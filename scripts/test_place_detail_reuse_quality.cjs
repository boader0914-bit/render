"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { inspectManifest, allowsDerivedUpdates, inspectPlaceDetailReuse } = require("./daily_collection_quality.cjs");

function target(businessId = "111") {
  return {
    businessId, discovered: 1, eligible: 1, excluded: 0, queried: 1, truncated: 0,
    productListComplete: true, dayUseMode: "inspect", dayUsePresence: "absent",
    dayUseExcludedByMode: 0, dayUseSchedulesRequested: false, expectedDays: 30,
    days: Array.from({ length: 30 }, (_, index) => ({
      date: new Date(Date.UTC(2026, 10, 29 + index)).toISOString().slice(0, 10),
      eligible: 1, queried: 1, succeeded: 1, failed: 0, truncated: 0
    }))
  };
}

function fixture(mixed = false) {
  const freshCoverage = mixed ? [target("222")] : [];
  return {
    schemaVersion: 2, webCollection: true, workerKey: "web", trigger: "scheduled",
    keyword: "가평글램핑", collectionMode: "precision", collectionPurpose: "revenue_detail",
    productMode: "all", dayUseMode: "inspect", detailRankRanges: "1-20", adults: 2,
    checkIn: "2026-11-29", checkOut: "2026-12-28", bookingRangeDays: 30,
    startedAt: "2026-11-29T02:00:00.000Z", collectionProfileFlags: { collectBookingStock: true },
    naverAttemptedQueries: [{ status: 200 }],
    counts: {
      naverOverall: mixed ? 2 : 1, naverBookingStockEligible: mixed ? 2 : 1,
      naverBookingStockChecked: mixed ? 2 : 1, naverBookingStockSucceeded: mixed ? 2 : 1,
      naverOtaObservationChecked: mixed ? 2 : 1, naverOtaBlocked: 0, naverOtaFailed: 0,
      naverScheduleRequested: mixed ? 30 : 0, naverScheduleSucceeded: mixed ? 30 : 0,
      naverScheduleFailed: 0, naverScheduleBlocked: 0
    },
    productCoverage: { version: 1, targets: freshCoverage,
      discovered: mixed ? 1 : 0, eligible: mixed ? 1 : 0, excluded: 0, queried: mixed ? 1 : 0, truncated: 0 },
    naverPlaceDetailReuse: { version: 1, freshBookingChecked: mixed ? 1 : 0, freshBookingSucceeded: mixed ? 1 : 0,
      reused: [{ placeId: "123", observedAt: "2026-11-29T00:04:00.000Z",
        sourceRunId: "gapyeong_web_fixture_20261129_090000", workerKey: "web", businessId: "111", coverage: target() }] }
  };
}

test("all-reused bookings accept zero fresh schedule HTTP requests while retaining original provenance", () => {
  const manifest = fixture(), original = JSON.stringify(manifest);
  assert.equal(inspectManifest(manifest).status, "complete");
  assert.equal(allowsDerivedUpdates(manifest), true);
  assert.equal(inspectPlaceDetailReuse(manifest).allBookingReused, true);
  assert.equal(manifest.counts.naverScheduleRequested, 0);
  assert.equal(manifest.productCoverage.targets.length, 0);
  assert.equal(JSON.stringify(manifest), original);
  delete manifest.naverPlaceDetailReuse;
  assert.equal(inspectManifest(manifest).reason, "no_booking_schedule_requests");
});

test("mixed reuse reconciles processed counts and validates fresh coverage independently", () => {
  assert.equal(inspectManifest(fixture(true)).status, "complete");
  const failedFresh = fixture(true);
  failedFresh.productCoverage.targets[0].days[8].succeeded = 0;
  failedFresh.productCoverage.targets[0].days[8].failed = 1;
  assert.equal(inspectManifest(failedFresh).reason, "product_day_targets_incomplete");
  const missingFresh = fixture(true);
  missingFresh.productCoverage.targets = [];
  Object.assign(missingFresh.productCoverage, { discovered: 0, eligible: 0, queried: 0 });
  assert.equal(inspectManifest(missingFresh).reason, "product_coverage_missing");
  const zeroHttp = fixture(true);
  zeroHttp.counts.naverScheduleRequested = zeroHttp.counts.naverScheduleSucceeded = 0;
  assert.equal(inspectManifest(zeroHttp).reason, "no_booking_schedule_requests");
});

test("a fresh complete product list with no eligible targets keeps its existing zero-request semantics", () => {
  const manifest = fixture(true), fresh = manifest.productCoverage.targets[0];
  Object.assign(fresh, { eligible: 0, excluded: 1, queried: 0 });
  for (const day of fresh.days) Object.assign(day, { eligible: 0, queried: 0, succeeded: 0 });
  Object.assign(manifest.productCoverage, { eligible: 0, excluded: 1, queried: 0 });
  manifest.counts.naverScheduleRequested = manifest.counts.naverScheduleSucceeded = 0;
  assert.equal(inspectManifest(manifest).status, "complete");
});

test("forged source, stale time, duplicates, partial original coverage and unsupported scope fail closed", () => {
  const mutations = [
    value => { value.naverPlaceDetailReuse = null; },
    value => { value.naverPlaceDetailReuse.version = 2; },
    value => { value.naverPlaceDetailReuse.reused = []; },
    value => { value.naverPlaceDetailReuse.freshBookingChecked = 1; },
    value => { value.naverPlaceDetailReuse.freshBookingSucceeded = 1; },
    value => { value.naverPlaceDetailReuse.freshBookingChecked = "0"; },
    value => { value.naverPlaceDetailReuse.reused[0].sourceRunId = "../other"; },
    value => { value.naverPlaceDetailReuse.reused[0].placeId = 123; },
    value => { value.naverPlaceDetailReuse.reused[0].workerKey = "unknown"; },
    value => { value.naverPlaceDetailReuse.reused[0].observedAt = "2026-11-28T00:04:00.000Z"; },
    value => { value.naverPlaceDetailReuse.reused[0].observedAt = "2026-11-29T03:04:00.000Z"; },
    value => { value.startedAt = undefined; },
    value => { value.naverPlaceDetailReuse.reused[0].businessId = "222"; },
    value => { value.naverPlaceDetailReuse.reused[0].coverage.productListComplete = false; },
    value => { value.naverPlaceDetailReuse.reused[0].coverage.dayUseMode = "detail"; },
    value => { value.naverPlaceDetailReuse.reused[0].coverage.days.pop(); },
    value => { value.naverPlaceDetailReuse.reused[0].coverage.days[1].date = "2026-11-29"; },
    value => { value.naverPlaceDetailReuse.reused[0].coverage.days[1].succeeded = 0;
      value.naverPlaceDetailReuse.reused[0].coverage.days[1].failed = 1; },
    value => { value.naverPlaceDetailReuse.reused[0].coverage.truncated = 1; },
    value => { value.productCoverage.targets = [target()];
      Object.assign(value.productCoverage, { discovered: 1, eligible: 1, queried: 1 }); },
    value => { value.bookingRangeDays = 31; },
    value => { value.checkOut = "2026-12-29"; },
    value => { value.keyword = "경남글램핑"; },
    value => { value.trigger = "manual"; },
    value => { delete value.webCollection; },
    value => { value.naverPlaceDetailReuse.reused.push(structuredClone(value.naverPlaceDetailReuse.reused[0]));
      value.counts.naverBookingStockChecked++; value.counts.naverBookingStockSucceeded++; value.counts.naverBookingStockEligible++; }
  ];
  for (const [index, mutate] of mutations.entries()) {
    const manifest = fixture(); mutate(manifest);
    const quality = inspectManifest(manifest);
    assert.equal(quality.status, "failed", `mutation ${index}`);
    assert.equal(quality.reason, "place_detail_reuse_invalid", `mutation ${index}`);
    assert.equal(allowsDerivedUpdates(manifest), false, `mutation ${index}`);
  }
});

test("reuse never masks explicit blocks, failed execution or incomplete fresh request outcomes", () => {
  for (const [status, code] of [[403, null], [429, null], [200, "NAVER_CAPTCHA"], [200, "BookingAPITooManyRequests"]]) {
    const manifest = fixture();
    manifest.requestPacing = { guardEnabled: true, blockedStatus: status, blockedCode: code };
    assert.equal(inspectManifest(manifest).status, "blocked");
    assert.equal(allowsDerivedUpdates(manifest), false);
  }
  const failure = fixture(); failure.collectionFailed = true;
  assert.equal(inspectManifest(failure).reason, "collection_execution_failed");
  const missing = fixture(true); missing.counts.naverScheduleSucceeded--;
  assert.equal(inspectManifest(missing).reason, "inconsistent_schedule_counts");
  const incomplete = fixture(true); incomplete.counts.naverScheduleSucceeded--; incomplete.counts.naverScheduleFailed++;
  assert.equal(inspectManifest(incomplete).reason, "booking_schedule_responses_incomplete");
});
