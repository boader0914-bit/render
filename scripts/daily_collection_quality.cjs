const fs = require("node:fs/promises");
const path = require("node:path");
const { sanitizeCollectionFailure } = require("./lib/collection_failure.cjs");
const { placeDetailScope, validSource, validatePlaceDetailCoverage, MAX_PLACE_DETAIL_ENTRIES, kstDay } = require("./lib/collection_place_detail_reuse.cjs");

// Acceptance receipt for collection counts, not a guarantee of every date/product value.
// This module only reads artifacts; the crawler writes its immutable receipt once.
function count(value) {
  return ["number", "string"].includes(typeof value) && String(value).trim() !== ""
    && Number.isInteger(Number(value)) && Number(value) >= 0 ? Number(value) : null;
}

function receipt(status, reason, counts = {}, extra = {}) {
  return { status, reason, counts, ...extra };
}

function inspectProductCoverage(coverage, bookingExpected, { allowFailedDays = false } = {}) {
  if (!coverage || coverage.version !== 1 || !Array.isArray(coverage.targets)) return "product_coverage_missing";
  if (bookingExpected && !coverage.targets.length) return "product_coverage_missing";
  const keys = ["discovered", "eligible", "excluded", "queried", "truncated"];
  if (keys.some(key => count(coverage[key]) === null)) return "product_coverage_invalid";
  for (const target of coverage.targets) {
    if (target.productListComplete === false) return "product_list_incomplete";
    if (target.dayUseMode !== undefined && (!["inspect", "lodging_only", "detail"].includes(target.dayUseMode)
      || !["present", "absent", "unknown"].includes(target.dayUsePresence)
      || count(target.dayUseExcludedByMode) === null || target.dayUseExcludedByMode > target.excluded
      || (target.dayUseMode !== "detail" && target.dayUseSchedulesRequested !== false))) return "product_coverage_invalid";
    if (keys.some(key => count(target[key]) === null) || target.discovered !== target.eligible + target.excluded
      || target.queried > target.eligible || target.truncated > target.eligible
      || !Array.isArray(target.days) || !target.days.length || count(target.expectedDays) !== target.days.length
      || new Set(target.days.map(day => day.date)).size !== target.days.length) return "product_coverage_invalid";
    if (target.truncated > 0) return "product_targets_truncated";
    if (target.queried < target.eligible) return "product_targets_incomplete";
    for (const day of target.days) {
      if (["eligible", "queried", "succeeded", "failed", "truncated"].some(key => count(day[key]) === null)
        || day.eligible !== target.eligible || day.succeeded + day.failed !== day.queried
        || day.queried + day.truncated > day.eligible) return "product_coverage_invalid";
      if (day.truncated) return "product_targets_truncated";
      if (day.queried < day.eligible || (!allowFailedDays && day.failed)) return "product_day_targets_incomplete";
    }
  }
  if (keys.some(key => coverage.targets.reduce((sum, target) => sum + target[key], 0) !== coverage[key])) return "product_coverage_invalid";
  return null;
}

// Reused detail is processed successfully, but is not a new HTTP observation.
// Accept that distinction only with complete, same-day, original per-place
// coverage. Never merge these targets into the fresh request coverage totals.
function inspectPlaceDetailReuse(manifest) {
  if (!Object.hasOwn(manifest, "naverPlaceDetailReuse")) return { present: false, valid: true, reusedCount: 0 };
  const invalid = reason => ({ present: true, valid: false, reason });
  const value = manifest.naverPlaceDetailReuse;
  const scope = placeDetailScope(manifest);
  if (!value || typeof value !== "object" || Array.isArray(value) || value.version !== 1
    || !Array.isArray(value.reused) || !value.reused.length || value.reused.length > MAX_PLACE_DETAIL_ENTRIES
    || !(manifest.schemaVersion >= 2) || !scope
    || !(manifest.scheduledCollection || manifest.workerCollection || manifest.webCollection)) return invalid("metadata_invalid");
  const checked = count(manifest.counts?.naverBookingStockChecked), succeeded = count(manifest.counts?.naverBookingStockSucceeded);
  const freshChecked = count(value.freshBookingChecked), freshSucceeded = count(value.freshBookingSucceeded);
  if ([checked, succeeded, freshChecked, freshSucceeded].some(number => number === null)
    || !Number.isSafeInteger(value.freshBookingChecked) || !Number.isSafeInteger(value.freshBookingSucceeded)
    || freshSucceeded > freshChecked || freshChecked + value.reused.length !== checked
    || freshSucceeded + value.reused.length !== succeeded) return invalid("counts_inconsistent");
  if (Array.isArray(manifest.productCoverage?.targets) && manifest.productCoverage.targets.length > freshChecked)
    return invalid("fresh_coverage_inconsistent");
  const startedAt = Date.parse(manifest.startedAt || "");
  if (!Number.isFinite(startedAt) || kstDay(manifest.startedAt) !== scope.checkIn) return invalid("dates_invalid");
  const places = new Set();
  for (const item of value.reused) {
    if (!item || typeof item !== "object" || Array.isArray(item)
      || !validSource(item, scope) || places.has(item.placeId)) return invalid("origin_invalid");
    places.add(item.placeId);
    const observedAt = Date.parse(item.observedAt || "");
    if (!Number.isFinite(observedAt) || observedAt > startedAt) return invalid("observation_time_invalid");
    if (!validatePlaceDetailCoverage(item.coverage, scope, item.businessId)) return invalid("coverage_incomplete");
  }
  return { present: true, valid: true, reusedCount: value.reused.length,
    freshBookingChecked: freshChecked, freshBookingSucceeded: freshSucceeded, allBookingReused: freshChecked === 0 };
}

function inspectManifest(manifest, options = {}) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) return receipt("failed", "manifest_missing");
  const expected = options.expected || options.payload || options;
  const guardedCollection = manifest.scheduledCollection || manifest.workerCollection || manifest.webCollection;
  const manualWorker = (manifest.workerCollection || manifest.webCollection) && !manifest.scheduledCollection;
  const counts = {};
  for (const key of ["naverOverall", "naverBookingStockChecked", "naverBookingStockSucceeded", "naverOtaObservationChecked", "naverOtaBlocked", "naverOtaFailed"]) {
    counts[key] = count(manifest.counts?.[key]);
  }
  if (guardedCollection) {
    for (const key of ["naverScheduleRequested", "naverScheduleSucceeded", "naverScheduleFailed", "naverScheduleBlocked"]) {
      counts[key] = count(manifest.counts?.[key]);
    }
  }
  const attempts = Array.isArray(manifest.naverAttemptedQueries) ? manifest.naverAttemptedQueries : [];
  const requestBlockedStatus = count(manifest.requestPacing?.blockedStatus);
  // Legacy paced manifests used enabled for both throttling and the block latch.
  // New worker manifests can retain the latch while request pacing is disabled.
  const requestGuardEnabled = manifest.requestPacing?.guardEnabled === true || manifest.requestPacing?.enabled === true;
  if (guardedCollection && manifest.requestPacing?.blockedCode === "BookingAPITooManyRequests") {
    return receipt("blocked", "naver_request_blocked", counts, { blockedReason: "naver_booking_api_too_many_requests" });
  }
  if (guardedCollection && requestGuardEnabled && [403, 429].includes(requestBlockedStatus)) {
    return receipt("blocked", "naver_request_blocked", counts, { blockedReason: `naver_request_http_${requestBlockedStatus}` });
  }
  if (guardedCollection && manifest.requestPacing?.blockedCode === "NAVER_CAPTCHA") {
    return receipt("blocked", "naver_request_blocked", counts, { blockedReason: "naver_captcha" });
  }
  const blockedAttempt = attempts.find((attempt) => [403, 429].includes(count(attempt?.status)));
  if (blockedAttempt) {
    const status = Number(blockedAttempt.status);
    return receipt("blocked", status === 429 ? "naver_main_rate_limited" : "naver_main_access_blocked", counts, { blockedReason: `naver_main_http_${status}` });
  }
  const bookingBlockedStatus = count(manifest.naverBookingBlockedStatus);
  if (guardedCollection && [403, 429].includes(bookingBlockedStatus)) {
    return receipt("blocked", "naver_booking_blocked", counts, { blockedReason: `naver_booking_http_${bookingBlockedStatus}` });
  }
  if (counts.naverScheduleBlocked > 0) {
    return receipt("blocked", "naver_schedule_blocked", counts, { blockedReason: "naver_schedule_http_403_or_429" });
  }
  if (manifest.collectionFailed) {
    const failure = sanitizeCollectionFailure(manifest.collectionFailure);
    return receipt("failed", "collection_execution_failed", counts, failure ? { failure } : {});
  }
  if (attempts.some((attempt) => count(attempt?.status) !== null && (Number(attempt.status) < 200 || Number(attempt.status) >= 300))) {
    return receipt("failed", "naver_main_request_failed", counts);
  }
  const compact = (value) => String(value || "").replace(/\s+/g, "").toLowerCase();
  if (expected.keyword && compact(expected.keyword) !== compact(manifest.keyword)) return receipt("failed", "keyword_mismatch", counts);
  if(expected.targetPlaceId&&String(expected.targetPlaceId)!==manifest.targetPlaceId)return receipt('failed','target_place_mismatch',counts);
  for (const key of ["collectionMode", "collectionPurpose", "productMode", "checkIn", "checkOut"]) {
    if (expected[key] !== undefined && String(expected[key]) !== String(manifest[key] ?? "")) return receipt("failed", `${key}_mismatch`, counts);
  }
  if (expected.dayUseMode !== undefined && expected.dayUseMode !== (manifest.dayUseMode || "detail")) return receipt("failed", "dayUseMode_mismatch", counts);
  if (manifest.dayUseMode !== undefined && !["inspect", "lodging_only", "detail"].includes(manifest.dayUseMode)) return receipt("failed", "dayUseMode_invalid", counts);
  if (manifest.productCoverage?.targets?.some(target => target.dayUseMode !== undefined && target.dayUseMode !== manifest.dayUseMode)) return receipt("failed", "dayUseMode_coverage_mismatch", counts);
  if (expected.detailRankRanges && compact(expected.detailRankRanges) !== compact(manifest.detailRankRanges)) return receipt("failed", "detail_rank_range_mismatch", counts);
  const expectedDays = count(expected.bookingRangeDays ?? expected.bookingDays);
  if (expectedDays !== null && count(manifest.bookingRangeDays) !== expectedDays) return receipt("failed", "booking_days_mismatch", counts);
  const detailReuse = inspectPlaceDetailReuse(manifest);
  if (!detailReuse.valid) return receipt("failed", "place_detail_reuse_invalid", counts, { placeDetailReuseReason: detailReuse.reason });
  const hasTargetAd=/^[1-9]\d{0,29}$/.test(manifest.targetPlaceId||'') && count(manifest.counts?.naverAds)>0;
  if (counts.naverOverall === 0 && !hasTargetAd) return receipt("failed", "no_main_results", counts);
  let bookingExpected = true;
  if (manualWorker) {
    const enabled = manifest.collectionProfileFlags?.collectBookingStock;
    if (typeof enabled !== "boolean") return receipt("partial", "collection_profile_missing", counts);
    counts.naverBookingStockEligible = count(manifest.counts?.naverBookingStockEligible);
    bookingExpected = enabled && counts.naverBookingStockEligible !== 0;
  }
  if (bookingExpected && (counts.naverBookingStockChecked === 0 || counts.naverBookingStockSucceeded === 0)) return receipt("failed", "no_successful_booking_results", counts);
  const noScheduleTargets = manifest.dayUseMode !== undefined && Array.isArray(manifest.productCoverage?.targets)
    && manifest.productCoverage.targets.length > 0 && manifest.productCoverage.targets.every(target => target.productListComplete === true && target.eligible === 0);
  if (bookingExpected && !noScheduleTargets && !detailReuse.allBookingReused && counts.naverScheduleRequested === 0) return receipt("failed", "no_booking_schedule_requests", counts);
  if (Object.values(counts).some((value) => value === null) || !attempts.length || attempts.some((attempt) => count(attempt?.status) === null)) {
    return receipt("partial", "quality_metadata_missing", counts);
  }
  if (counts.naverBookingStockSucceeded > counts.naverBookingStockChecked) return receipt("failed", "inconsistent_booking_counts", counts);
  if (manualWorker && counts.naverBookingStockChecked !== counts.naverBookingStockEligible) return receipt("partial", "booking_targets_incomplete", counts);
  if (counts.naverOtaBlocked + counts.naverOtaFailed > counts.naverOtaObservationChecked) return receipt("failed", "inconsistent_ota_counts", counts);
  if (guardedCollection) {
    if (counts.naverScheduleSucceeded + counts.naverScheduleFailed !== counts.naverScheduleRequested || counts.naverScheduleBlocked > counts.naverScheduleFailed) {
      return receipt("failed", "inconsistent_schedule_counts", counts);
    }
    if (counts.naverScheduleFailed > 0) return receipt("partial", "booking_schedule_responses_incomplete", counts);
  }
  if (counts.naverBookingStockSucceeded < counts.naverBookingStockChecked) return receipt("partial", "booking_results_incomplete", counts);
  if (counts.naverOtaBlocked || counts.naverOtaFailed) return receipt("partial", "auxiliary_ota_incomplete", counts);
  if (guardedCollection && manifest.schemaVersion >= 2) {
    const coverageReason = inspectProductCoverage(manifest.productCoverage, bookingExpected && !detailReuse.allBookingReused);
    if (coverageReason) return receipt("partial", coverageReason, counts);
  }
  // Requested rank count is an upper bound. Fewer available places is valid.
  return receipt("complete", "manifest_checks_passed", counts);
}

function allowsDerivedUpdates(manifest) {
  return !(manifest?.scheduledCollection || manifest?.workerCollection || manifest?.webCollection
    || (manifest && Object.hasOwn(manifest, "naverPlaceDetailReuse"))) || inspectManifest(manifest).status === "complete";
}

async function inspectResult(result, payload = {}) {
  const output = result?.output;
  if (!output || typeof output !== "object" || !output.outputDir) return receipt("failed", "result_artifacts_missing");
  try {
    const base = await fs.realpath(output.outputDir);
    if (!result.runId || path.basename(base) !== result.runId) return receipt("failed", "run_id_mismatch");
    const manifestPath = await fs.realpath(path.join(base, "manifest.json"));
    if (path.dirname(manifestPath) !== base) return receipt("failed", "manifest_outside_run");
    const manifest = JSON.parse((await fs.readFile(manifestPath, "utf8")).replace(/^\uFEFF/, ""));
    return inspectManifest(manifest, payload);
  } catch {
    // No raw error/path output: acceptance receipts contain no account or file contents.
    return receipt("failed", "manifest_unreadable");
  }
}

module.exports = { inspectManifest, inspectResult, allowsDerivedUpdates, inspectProductCoverage, inspectPlaceDetailReuse };
