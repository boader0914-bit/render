"use strict";

const PLACE_DETAIL_ARTIFACT = "naver_place_details_v1.json.gz";
const PLACE_DETAIL_VERSION = 1;
const MAX_PLACE_DETAIL_BYTES = 24 * 1024 * 1024;
const MAX_PLACE_DETAIL_FILE_BYTES = 8 * 1024 * 1024;
const MAX_PLACE_DETAIL_ENTRIES = 60;
const KEYWORDS = new Set(["서울근교글램핑", "가평글램핑", "포천글램핑"]);
const WORKERS = new Set(["web", "manual"]);
function supportedWindow(scope) {
  return (scope?.bookingRangeDays === 30 && scope.detailRankRanges === "1-20")
    || (scope?.bookingRangeDays === 20 && scope.detailRankRanges === "1-10");
}
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[1-9]\d{0,19}$/;
const RUN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,159}$/;
const SCOPE_KEYS = ["version", "checkIn", "checkOut", "adults", "bookingRangeDays", "productMode", "dayUseMode", "collectionMode", "collectionPurpose", "detailRankRanges"];
const ENTRY_KEYS = ["placeId", "observedAt", "sourceRunId", "workerKey", "bookingResult"];
const object = value => Boolean(value && typeof value === "object" && !Array.isArray(value));
const exactKeys = (value, keys) => object(value) && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
const integer = value => Number.isSafeInteger(value) && value >= 0;
const keywordKey = value => typeof value === "string" ? value.normalize("NFKC").replace(/\s+/g, "") : "";
const isPlaceDetailKeyword = keyword => KEYWORDS.has(keywordKey(keyword));

function timestamp(value) {
  if (typeof value !== "string") return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) && new Date(ms).toISOString() === value ? ms : null;
}

function kstDay(value) {
  const time = timestamp(value);
  if (time === null) return null;
  const local = new Date(time + 9 * 3600000);
  return Number.isFinite(local.getTime()) ? local.toISOString().slice(0, 10) : null;
}

function dateAt(date, day) {
  if (typeof date !== "string" || !DATE.test(date)) return null;
  const time = Date.parse(`${date}T00:00:00.000Z`);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== date) return null;
  return new Date(time + day * 86400000).toISOString().slice(0, 10);
}

function canonicalScope(value) {
  if (!exactKeys(value, SCOPE_KEYS) || value.version !== PLACE_DETAIL_VERSION || !supportedWindow(value)
      || !dateAt(value.checkIn, 0) || dateAt(value.checkIn, value.bookingRangeDays - 1) !== value.checkOut
      || !Number.isSafeInteger(value.adults) || value.adults < 1 || value.adults > 50
      || value.productMode !== "all" || !["inspect", "lodging_only", "detail"].includes(value.dayUseMode)
      || value.collectionMode !== "precision" || value.collectionPurpose !== "revenue_detail") return null;
  return Object.fromEntries(SCOPE_KEYS.map(key => [key, value[key]]));
}

function placeDetailScope(input = {}) {
  if (!isPlaceDetailKeyword(input.keyword) || input.trigger !== "scheduled" || !WORKERS.has(input.workerKey)
      || input.targetPlaceId || (input.resolvedSearchMode || input.searchMode || "keyword") !== "keyword") return null;
  const scope = Object.fromEntries(SCOPE_KEYS.filter(key => key !== "version").map(key => [key, input[key]]));
  scope.version = PLACE_DETAIL_VERSION;
  for (const key of ["adults", "bookingRangeDays"]) {
    if (typeof scope[key] === "string" && /^\d{1,2}$/.test(scope[key])) scope[key] = Number(scope[key]);
  }
  if (typeof scope.detailRankRanges === "string") scope.detailRankRanges = scope.detailRankRanges.replace(/[~–]/g, "-").replace(/\s/g, "");
  return canonicalScope(scope);
}

function placeDetailScopeForJob({ keyword, workerKey, trigger, env = {}, payload = {} }) {
  return placeDetailScope({
    keyword, workerKey: workerKey || payload.workerKey, trigger: trigger || payload.trigger,
    searchMode: env.SEARCH_MODE ?? payload.searchMode, targetPlaceId: env.NAVER_TARGET_PLACE_ID ?? payload.targetPlaceId,
    checkIn: env.CHECK_IN ?? payload.checkIn, checkOut: env.CHECK_OUT ?? payload.checkOut,
    adults: env.ADULTS ?? payload.adults, bookingRangeDays: env.BOOKING_RANGE_DAYS ?? payload.bookingRangeDays,
    productMode: env.PRODUCT_MODE ?? payload.productMode, dayUseMode: env.DAY_USE_MODE ?? payload.dayUseMode,
    collectionMode: env.COLLECTION_MODE ?? payload.collectionMode, collectionPurpose: env.COLLECTION_PURPOSE ?? payload.collectionPurpose,
    detailRankRanges: env.DETAIL_RANK_RANGES ?? payload.detailRankRanges
  });
}

function samePlaceDetailScope(a, b) {
  const left = canonicalScope(a), right = canonicalScope(b);
  return Boolean(left && right && SCOPE_KEYS.every(key => left[key] === right[key]));
}

function validSource(value, scope) {
  return typeof value?.placeId === "string" && ID.test(value.placeId)
    && typeof value.sourceRunId === "string" && RUN.test(value.sourceRunId)
    && WORKERS.has(value.workerKey) && kstDay(value.observedAt) === scope?.checkIn;
}

function validatePlaceDetailCoverage(target, scope, businessId) {
  if (!supportedWindow(scope)) return false;
  if (!object(target) || typeof businessId !== "string" || !ID.test(businessId) || target.businessId !== businessId
      || target.productListComplete !== true || target.dayUseMode !== scope.dayUseMode
      || !["present", "absent", "unknown"].includes(target.dayUsePresence)
      || target.dayUseSchedulesRequested !== (scope.dayUseMode === "detail")
      || !["discovered", "eligible", "excluded", "queried", "truncated", "dayUseExcludedByMode"].every(key => integer(target[key]))
      || !target.eligible || target.discovered !== target.eligible + target.excluded
      || target.dayUseExcludedByMode > target.excluded || target.queried !== target.eligible || target.truncated !== 0
      || target.expectedDays !== scope.bookingRangeDays || !Array.isArray(target.days) || target.days.length !== scope.bookingRangeDays) return false;
  return target.days.every((day, index) => object(day) && day.date === dateAt(scope.checkIn, index)
    && day.eligible === target.eligible && day.queried === target.eligible && day.succeeded === target.eligible
    && day.failed === 0 && day.truncated === 0);
}

function validWeekly(weekly, scope) {
  return object(weekly) && weekly.requestedDays === scope.bookingRangeDays && weekly.calculationVersion === "booking-observation-v3"
    && Array.isArray(weekly.dates) && weekly.dates.length === scope.bookingRangeDays && Array.isArray(weekly.productDetails)
    && weekly.dates.every((day, index) => day?.date === dateAt(scope.checkIn, index) && day.calculationVersion === "booking-observation-v3"
      && Array.isArray(day.productDetails) && day.productDetails.length > 0);
}

function validateBookingResult(result, scope) {
  if (!object(result) || !scope || !["성공", "성공(URL추출)", "성공(과거ID)", "성공(숙박상품 없음·데이유즈만)"].includes(result.status)
      || result.dayUseMode !== scope.dayUseMode || !Array.isArray(result.itemDetails) || !result.itemDetails.length
      || !integer(result.nightItemCount) || !integer(result.unknownItemCount)
      || !validatePlaceDetailCoverage(result.collectionProductCoverage, scope, result.bookingBusinessId)) return false;
  const coverage = result.collectionProductCoverage;
  if (!integer(result.dayUseItemCount) && !(coverage.dayUsePresence === "unknown" && result.dayUseItemCount === null)) return false;
  const lodging = (result.nightItemCount + result.unknownItemCount) > 0;
  const dayUse = coverage.dayUseSchedulesRequested && result.dayUseItemCount > 0;
  return (lodging || dayUse) && (lodging ? validWeekly(result.weekly, scope) : result.weekly == null)
    && (dayUse ? validWeekly(result.dayUseWeekly, scope) : result.dayUseWeekly == null);
}

function validatePlaceDetailInput(value, expectedScope) {
  if (!exactKeys(value, ["scope", "entries"])) return null;
  const scope = canonicalScope(value.scope);
  if (!scope || (expectedScope !== undefined && !samePlaceDetailScope(scope, expectedScope))
      || !Array.isArray(value.entries) || value.entries.length > MAX_PLACE_DETAIL_ENTRIES) return null;
  const ids = new Set();
  for (const entry of value.entries) {
    if (!exactKeys(entry, ENTRY_KEYS) || !validSource(entry, scope) || ids.has(entry.placeId)
        || !validateBookingResult(entry.bookingResult, scope)) return null;
    ids.add(entry.placeId);
  }
  return { scope, entries: value.entries };
}

module.exports = { PLACE_DETAIL_ARTIFACT, PLACE_DETAIL_VERSION, MAX_PLACE_DETAIL_BYTES, MAX_PLACE_DETAIL_FILE_BYTES,
  MAX_PLACE_DETAIL_ENTRIES, isPlaceDetailKeyword, kstDay, canonicalScope, placeDetailScope, placeDetailScopeForJob, samePlaceDetailScope,
  validSource, validatePlaceDetailCoverage, validateBookingResult, validatePlaceDetailInput };
