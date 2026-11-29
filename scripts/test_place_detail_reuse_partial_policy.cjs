"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { inspectManifest, allowsDerivedUpdates } = require("./daily_collection_quality.cjs");
const { partialContinuationEvidence, sanitizePartialContinuation } = require("./lib/rotation_partial_policy.cjs");

function target(businessId, failed = 0) {
  return {
    businessId, discovered: 1, eligible: 1, excluded: 0, queried: 1, truncated: 0,
    productListComplete: true, dayUseMode: "inspect", dayUsePresence: "absent", dayUseExcludedByMode: 0,
    dayUseSchedulesRequested: false, expectedDays: 30,
    days: Array.from({ length: 30 }, (_, index) => ({
      date: new Date(Date.UTC(2026, 10, 29 + index)).toISOString().slice(0, 10),
      eligible: 1, queried: 1, succeeded: index < failed ? 0 : 1, failed: index < failed ? 1 : 0, truncated: 0
    }))
  };
}

function fixture({ mixed = false, failedSchedules = 0, failedOta = 1 } = {}) {
  const output = {
    schemaVersion: 2, outputDir: "/tmp/test_reuse_run", scheduledCollection: true,
    workerKey: "web", trigger: "scheduled", startedAt: "2026-11-29T02:00:00.000Z",
    keyword: "가평글램핑", collectionMode: "precision", collectionPurpose: "revenue_detail", productMode: "all",
    dayUseMode: "inspect", detailRankRanges: "1-20", adults: 2,
    checkIn: "2026-11-29", checkOut: "2026-12-28", bookingRangeDays: 30,
    naverAttemptedQueries: [{ status: 200 }],
    counts: {
      naverOverall: mixed ? 2 : 1, naverBookingStockChecked: mixed ? 2 : 1, naverBookingStockSucceeded: mixed ? 2 : 1,
      naverOtaObservationChecked: mixed ? 2 : 1, naverOtaBlocked: 0, naverOtaFailed: failedOta,
      naverScheduleRequested: mixed ? 30 : 0, naverScheduleSucceeded: mixed ? 30 - failedSchedules : 0,
      naverScheduleFailed: failedSchedules, naverScheduleBlocked: 0
    },
    requestPacing: { guardEnabled: true, stopped: false, blockedCode: null, blockedStatus: null, inFlight: 0, queued: 0,
      requestTimeline: { complete: true, snapshotInFlight: 0, snapshotQueued: 0, restrictionEvents: [], restrictionEventsTruncated: false } },
    productCoverage: { version: 1, targets: mixed ? [target("222", failedSchedules)] : [],
      discovered: mixed ? 1 : 0, eligible: mixed ? 1 : 0, excluded: 0, queried: mixed ? 1 : 0, truncated: 0 },
    naverPlaceDetailReuse: { version: 1, freshBookingChecked: mixed ? 1 : 0, freshBookingSucceeded: mixed ? 1 : 0,
      reused: [{ placeId: "123", observedAt: "2026-11-29T00:04:00.000Z", sourceRunId: "source_20261129_090000",
        workerKey: "web", businessId: "111", coverage: target("111") }] }
  };
  const value = { runId: "test_reuse_run", output };
  return { value, output, inspect: () => partialContinuationEvidence(value, inspectManifest(output), {}) };
}

test("all-reused detail with a fresh ordinary OTA error continues only scheduling with zero actual schedule requests", () => {
  const f = fixture(), original = structuredClone(f.output), quality = inspectManifest(f.output);
  assert.equal(quality.status, "partial");
  assert.equal(quality.reason, "auxiliary_ota_incomplete");
  const decision = f.inspect();
  assert.equal(decision.decision, "continue");
  assert.equal(decision.requestedSchedules, 0);
  assert.equal(decision.failedSchedules, 0);
  assert.equal(decision.affectedCompanies, 0);
  assert.equal(decision.missingBookingResults, 0);
  assert.equal(decision.failedOtaRequests, 1);
  assert.deepEqual(sanitizePartialContinuation(decision), decision);
  assert.equal(allowsDerivedUpdates(f.output), false);
  assert.deepEqual(f.output, original);
  delete f.output.naverPlaceDetailReuse;
  assert.equal(f.inspect().decision, "pause", "unknown zero-request scope cannot inherit reuse permission");
});

test("mixed reuse reconciles fresh schedules alone and retains ordinary schedule/OTA missing behavior", () => {
  for (const settings of [{ mixed: true, failedSchedules: 1, failedOta: 0 }, { mixed: true, failedOta: 1 }]) {
    const f = fixture(settings), decision = f.inspect();
    assert.equal(decision.decision, "continue");
    assert.equal(decision.requestedSchedules, 30);
    assert.equal(decision.failedSchedules, settings.failedSchedules || 0);
    assert.equal(decision.affectedCompanies, settings.failedSchedules ? 1 : 0);
    assert.equal(decision.failedOtaRequests, settings.failedOta || 0);
    assert.equal(allowsDerivedUpdates(f.output), false);
  }
});

test("reuse cannot hide forged origin, stale quality, merged coverage or missing terminal request evidence", () => {
  const mutations = [
    f => { f.output.naverPlaceDetailReuse.reused[0].sourceRunId = "../unsafe"; },
    f => { f.output.naverPlaceDetailReuse.reused[0].observedAt = "2026-11-28T00:04:00.000Z"; },
    f => { f.output.naverPlaceDetailReuse.freshBookingSucceeded = 1; },
    f => { f.output.naverPlaceDetailReuse.reused[0].coverage.days[0].failed = 1;
      f.output.naverPlaceDetailReuse.reused[0].coverage.days[0].succeeded = 0; },
    f => { f.output.productCoverage.targets.push(target("111"));
      Object.assign(f.output.productCoverage, { discovered: 1, eligible: 1, queried: 1 }); },
    f => { f.output.counts.naverScheduleRequested = 1; f.output.counts.naverScheduleSucceeded = 1; },
    f => { f.output.collectionQuality = { ...inspectManifest(f.output), counts: { ...inspectManifest(f.output).counts, naverOtaFailed: 0 } }; },
    f => { f.output.requestPacing.requestTimeline.complete = false; },
    f => { f.output.requestPacing.requestTimeline.restrictionEventsTruncated = true; },
    f => { f.output.requestPacing.requestTimeline.snapshotInFlight = 1; },
    f => { f.output.requestPacing.requestTimeline.restrictionEvents.push({ code: "NAVER_CAPTCHA", httpStatus: 200 }); },
    f => { f.output.requestPacing.queued = 1; },
    f => { f.output.requestPacing.stopped = true; },
    f => { f.value.reused = true; },
    f => { f.value.postprocess = { state: "failed" }; }
  ];
  for (const [index, mutate] of mutations.entries()) {
    const f = fixture(), beforeQuality = inspectManifest(f.output); mutate(f);
    assert.equal(f.inspect().decision, "pause", `mutation ${index}`);
    assert.equal(partialContinuationEvidence(f.value, beforeQuality, {}).decision, "pause", `stale quality ${index}`);
  }
  const f = fixture(), quality = inspectManifest(f.output);
  quality.counts.naverOtaFailed = 0;
  assert.equal(partialContinuationEvidence(f.value, quality, {}).decision, "pause");
});

test("429, HTTP 200 captcha/rate limit, storage and unknown execution remain protected with reuse", () => {
  for (const [blockedStatus, blockedCode] of [[429, null], [403, null], [200, "NAVER_CAPTCHA"], [200, "BookingAPITooManyRequests"]]) {
    const f = fixture(); Object.assign(f.output.requestPacing, { blockedStatus, blockedCode });
    assert.equal(f.inspect().decision, "pause");
    assert.equal(allowsDerivedUpdates(f.output), false);
  }
  for (const key of ["protected", "halted", "errorCode", "failure"]) {
    const f = fixture(); f.value[key] = true;
    assert.equal(f.inspect().decision, "pause", key);
  }
  const storage = fixture(); storage.value.postprocess = { state: "failed" };
  assert.equal(storage.inspect().reasonCode, "ROTATION_PARTIAL_STORAGE_UNVERIFIED");
  const execution = fixture(); execution.output.collectionFailed = true;
  assert.equal(execution.inspect().decision, "pause");
  const unknown = fixture(); delete unknown.output.counts.naverOtaFailed;
  assert.equal(unknown.inspect().decision, "pause");
});
