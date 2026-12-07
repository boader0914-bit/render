"use strict";

const path = require("node:path");
const { readVerifiedMonthlySnapshot } = require("./keyword_monthly_verified_periods.cjs");

const PATH = "/api/keyword-monthly/verified-december";
const DIRECTORY = "keyword-monthly-verified-december-v1";
const MONTH = "2026-12";
const START = "2026-12-01";
const END = "2026-12-31";
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const PRIVATE_HEADERS = { "Cache-Control": "private, no-store", Vary: "Cookie" };
const FILE_ERROR = "KEYWORD_MONTHLY_VERIFIED_DECEMBER_INVALID";
const KEYWORDS = new Set([
  "가평글램핑", "경남글램핑", "경북글램핑", "경주글램핑", "대구글램핑", "대전글램핑", "부산글램핑",
  "사천글램핑", "서울근교글램핑", "여수글램핑", "전남글램핑", "전북글램핑", "충남글램핑", "포천글램핑"
]);

function check(condition) {
  if (!condition) throw Object.assign(new Error(FILE_ERROR), { code: FILE_ERROR });
}

function object(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

function count(value, nullable = false) {
  check((nullable && value === null) || (Number.isSafeInteger(value) && value >= 0));
  return value;
}

function date(value) {
  check(typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value));
  const milliseconds = Date.parse(value);
  check(Number.isFinite(milliseconds) && new Date(milliseconds).toISOString().slice(0, 10) === value);
  return value;
}

function captureDay(value) {
  check(typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z$/.test(value));
  date(value.slice(0, 10));
  const milliseconds = Date.parse(value);
  check(Number.isFinite(milliseconds) && new Date(milliseconds).toISOString().slice(0, 19) === value.slice(0, 19));
  return new Date(milliseconds + KST_OFFSET_MS).toISOString().slice(0, 10);
}

function rateMatches(value, expected) {
  return Number.isFinite(value) && value >= 0 && value <= 1 && Math.abs(value - expected) <= 0.0000005 + Number.EPSILON;
}

function product(value, capturedDay) {
  check(object(value));
  const result = {
    latestAdoptedDay: value.latestAdoptedDay,
    latestObservedStayDay: value.latestObservedStayDay,
    observedRows: count(value.observedRows),
    partialRows: count(value.partialRows),
    supply: count(value.supply, true),
    publicBookings: count(value.publicBookings, true),
    phoneBookings: count(value.phoneBookings, true),
    sold: count(value.sold, true),
    reservationRate: value.reservationRate,
    coveredCompanyDays: count(value.coveredCompanyDays),
    expectedCompanyDays: count(value.expectedCompanyDays),
    coverageRate: value.coverageRate,
    estimatedRevenue: count(value.estimatedRevenue, true),
    revenueCoveredCompanyDays: count(value.revenueCoveredCompanyDays)
  };
  const { latestAdoptedDay, latestObservedStayDay, observedRows, partialRows, supply, publicBookings,
    phoneBookings, sold, reservationRate, coveredCompanyDays, expectedCompanyDays, coverageRate,
    estimatedRevenue, revenueCoveredCompanyDays } = result;
  check(expectedCompanyDays > 0 && expectedCompanyDays % 31 === 0 && observedRows === coveredCompanyDays
    && observedRows <= expectedCompanyDays && partialRows <= expectedCompanyDays - observedRows
    && rateMatches(coverageRate, coveredCompanyDays / expectedCompanyDays)
    && revenueCoveredCompanyDays <= observedRows && (revenueCoveredCompanyDays === 0) === (estimatedRevenue === null));

  if (observedRows === 0) {
    check([latestAdoptedDay, latestObservedStayDay, supply, publicBookings, phoneBookings, sold, reservationRate]
      .every(item => item === null));
  } else {
    check(date(latestAdoptedDay) <= capturedDay);
    // A saved observation can cover a future stay date, including before December began.
    const stayDay = date(latestObservedStayDay);
    check(stayDay >= START && stayDay <= END);
    check(supply !== null && publicBookings !== null && phoneBookings !== null && sold !== null
      && sold <= supply && publicBookings + phoneBookings === sold
      && (supply === 0 ? reservationRate === null : rateMatches(reservationRate, sold / supply)));
  }
  return result;
}

function parseVerifiedDecember(input) {
  const value = JSON.parse(input);
  check(object(value) && value.schemaVersion === 1 && value.month === MONTH && value.reportStart === START
    && value.reportEnd === END && typeof value.sourceSha256 === "string" && /^[a-f0-9]{64}$/.test(value.sourceSha256)
    && Array.isArray(value.reports) && value.reports.length === KEYWORDS.size);
  const capturedDay = captureDay(value.capturedAt);
  const indexedRows = count(value.indexedRows);
  const auditChecks = count(value.auditChecks);
  check(indexedRows > 0 && auditChecks > 0);
  const keys = new Set();
  const reports = value.reports.map(row => {
    check(object(row) && KEYWORDS.has(row.keyword) && !keys.has(row.keyword) && object(row.products));
    keys.add(row.keyword);
    const lodging = product(row.products.lodging, capturedDay);
    const dayuse = product(row.products.dayuse, capturedDay);
    check(lodging.expectedCompanyDays === dayuse.expectedCompanyDays);
    return { keyword: row.keyword, products: { lodging, dayuse } };
  });
  return { schemaVersion: 1, status: "available", month: MONTH, capturedAt: value.capturedAt,
    reportStart: START, reportEnd: END, sourceSha256: value.sourceSha256, indexedRows, auditChecks, reports };
}

function createKeywordMonthlyVerifiedDecemberHandler({ dataDir, requireAdmin, send }) {
  check(path.isAbsolute(dataDir) && typeof requireAdmin === "function" && typeof send === "function");
  return async function handleKeywordMonthlyVerifiedDecember(req, res, url, session) {
    if (url.pathname !== PATH) return false;
    res.setHeader("Vary", PRIVATE_HEADERS.Vary);
    res.setHeader("Cache-Control", PRIVATE_HEADERS["Cache-Control"]);
    if (!requireAdmin(session, req, res)) return true;
    const reply = (status, body, headers = PRIVATE_HEADERS) => send(res, status, body, "application/json; charset=utf-8", headers);
    if (req.method !== "GET") {
      reply(405, { code: "KEYWORD_MONTHLY_METHOD_NOT_ALLOWED", error: "검증 저장분 조회만 지원합니다." }, { ...PRIVATE_HEADERS, Allow: "GET" });
      return true;
    }
    if (url.searchParams.size) {
      reply(400, { code: "KEYWORD_MONTHLY_INVALID_REQUEST", error: "지원하지 않는 조회 조건입니다." });
      return true;
    }
    let result;
    try {
      const input = await readVerifiedMonthlySnapshot(dataDir, DIRECTORY);
      result = input === null ? { schemaVersion: 1, status: "empty", reports: [] } : parseVerifiedDecember(input);
    } catch {
      reply(503, { schemaVersion: 1, status: "needs_verification", code: FILE_ERROR,
        error: "12월 검증 저장분을 읽거나 확인하지 못했습니다.", reports: [] });
      return true;
    }
    reply(200, result);
    return true;
  };
}

module.exports = { createKeywordMonthlyVerifiedDecemberHandler, parseVerifiedDecember };
