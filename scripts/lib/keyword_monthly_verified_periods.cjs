"use strict";

const { constants } = require("node:fs");
const fs = require("node:fs/promises");
const path = require("node:path");

const MAX_REPORT_BYTES = 256 * 1024;
const DAY = 24 * 60 * 60 * 1000;
const PATH = "/api/keyword-monthly/verified-periods";
const PRIVATE_HEADERS = { "Cache-Control": "private, no-store", Vary: "Cookie" };
const FILE_ERROR = "KEYWORD_MONTHLY_VERIFIED_PERIODS_INVALID";

function check(value) {
  if (!value) throw Object.assign(new Error(FILE_ERROR), { code: FILE_ERROR });
}

function sameStat(left, right) {
  return left.dev === right.dev && left.ino === right.ino && left.mode === right.mode
    && left.nlink === right.nlink && left.size === right.size && left.mtimeNs === right.mtimeNs && left.ctimeNs === right.ctimeNs;
}

async function checkedDirectory(file) {
  const stat = await fs.lstat(file, { bigint: true });
  check(stat.isDirectory());
  return stat;
}

async function readVerifiedMonthlySnapshot(dataDir, directoryName) {
  check(typeof directoryName === "string" && /^keyword-monthly-verified-[a-z]+-v1$/.test(directoryName));
  const operations = path.join(dataDir, "operations");
  const directory = path.join(operations, directoryName);
  const file = path.join(directory, "report.json");
  let locations;
  let before;
  try {
    locations = [await checkedDirectory(operations), await checkedDirectory(directory)];
    before = await fs.lstat(file, { bigint: true });
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
  check(before.isFile() && before.nlink === 1n && before.size > 0n && before.size <= BigInt(MAX_REPORT_BYTES));
  const fd = await fs.open(file, constants.O_RDONLY | (constants.O_NOFOLLOW || 0) | (constants.O_NONBLOCK || 0));
  try {
    check(sameStat(before, await fd.stat({ bigint: true })));
    // Use the validated size, never an unbounded read of a mutable file.
    const buffer = Buffer.alloc(Number(before.size));
    let offset = 0;
    while (offset < buffer.length) {
      const { bytesRead } = await fd.read(buffer, offset, buffer.length - offset, offset);
      check(bytesRead > 0);
      offset += bytesRead;
    }
    check(sameStat(before, await fd.stat({ bigint: true })) && sameStat(before, await fs.lstat(file, { bigint: true })));
    for (const [index, parent] of [operations, directory].entries()) {
      const current = await checkedDirectory(parent);
      check(current.dev === locations[index].dev && current.ino === locations[index].ino);
    }
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } finally {
    await fd.close();
  }
}

function count(value, optional = false) {
  check((optional && value === null) || (Number.isSafeInteger(value) && value >= 0));
  return value;
}

function day(value) {
  check(typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value));
  const milliseconds = Date.parse(`${value}T00:00:00Z`);
  check(Number.isFinite(milliseconds) && new Date(milliseconds).toISOString().slice(0, 10) === value);
  return milliseconds;
}

function shortText(value, maximum) {
  check(typeof value === "string" && value.trim() === value && value.length > 0 && value.length <= maximum
    && !/[\u0000-\u001f\u007f]/u.test(value));
  return value;
}

function counts(value) {
  check(value && typeof value === "object" && !Array.isArray(value));
  const result = {
    observedCompanyDays: count(value.observedCompanyDays),
    expectedCompanyDays: count(value.expectedCompanyDays),
    confirmedPublicBookings: count(value.confirmedPublicBookings, true),
    partialPublicBookings: count(value.partialPublicBookings, true),
    verifiedSupply: count(value.verifiedSupply, true),
    estimatedReservations: count(value.estimatedReservations, true)
  };
  check(result.observedCompanyDays <= result.expectedCompanyDays);
  check(result.partialPublicBookings === null || result.confirmedPublicBookings !== null
    && result.partialPublicBookings <= result.confirmedPublicBookings);
  check((result.verifiedSupply === null) === (result.estimatedReservations === null)
    && (result.verifiedSupply === null || result.estimatedReservations <= result.verifiedSupply));
  return result;
}

function company(value, days) {
  check(value && typeof value === "object" && !Array.isArray(value));
  const result = {
    id: shortText(value.id, 180), name: shortText(value.name, 200),
    observedDays: count(value.observedDays), confirmedPublicDays: count(value.confirmedPublicDays),
    unresolvedDays: count(value.unresolvedDays), confirmedPublicBookings: count(value.confirmedPublicBookings, true),
    verifiedSupply: count(value.verifiedSupply, true), estimatedReservations: count(value.estimatedReservations, true),
    reason: value.reason === null ? null : shortText(value.reason, 300)
  };
  check(result.observedDays + result.unresolvedDays === days && result.confirmedPublicDays <= days
    && result.observedDays <= result.confirmedPublicDays);
  check((result.verifiedSupply === null) === (result.estimatedReservations === null)
    && (result.verifiedSupply === null || result.estimatedReservations <= result.verifiedSupply));
  if (value.reservationRate !== undefined) {
    const expected = result.verifiedSupply > 0 ? result.estimatedReservations / result.verifiedSupply : null;
    check(expected === null ? value.reservationRate === null : Number.isFinite(value.reservationRate)
      && Math.abs(value.reservationRate - expected) <= 0.000001);
    result.reservationRate = value.reservationRate;
  }
  return result;
}

function sum(rows, key) {
  const values = rows.map(row => row[key]).filter(value => value !== null);
  return values.length ? count(values.reduce((total, value) => total + value, 0)) : null;
}

function report(value) {
  check(value && typeof value === "object" && !Array.isArray(value));
  const { month, productType, startDate, endDate, collectionFrom, collectionThrough } = value;
  const start = day(startDate), end = day(endDate), through = day(collectionThrough);
  const days = (end - start) / DAY + 1;
  check(productType === "lodging" && month === startDate.slice(0, 7) && month === endDate.slice(0, 7)
    && days > 0 && end <= through && (collectionFrom === null || day(collectionFrom) <= through));
  check(value.summary && Array.isArray(value.daily) && value.daily.length === days && Array.isArray(value.companies));
  const summary = { companyCount: count(value.summary.companyCount), ...counts(value.summary) };
  const companies = value.companies.map(row => company(row, days));
  check(companies.length === summary.companyCount && new Set(companies.map(row => row.id)).size === companies.length
    && summary.expectedCompanyDays === days * companies.length);
  const daily = value.daily.map(row => ({ date: row?.date, ...counts(row) }));
  check(new Set(daily.map(row => row.date)).size === days && daily.every(row => day(row.date) >= start
    && day(row.date) <= end && row.expectedCompanyDays === companies.length));
  for (const key of ["observedCompanyDays", "confirmedPublicBookings", "partialPublicBookings", "verifiedSupply", "estimatedReservations"]) {
    check(sum(daily, key) === summary[key]);
  }
  for (const key of ["confirmedPublicBookings", "verifiedSupply", "estimatedReservations"]) {
    check(sum(companies, key) === summary[key]);
  }
  check((sum(companies, "observedDays") ?? 0) === summary.observedCompanyDays);
  return { keyword: shortText(value.keyword, 120), month, productType, startDate, endDate,
    collectionFrom, collectionThrough, summary, daily, companies };
}

function parseVerifiedPeriods(input) {
  const value = JSON.parse(input);
  check(value?.schemaVersion === 1 && Array.isArray(value.reports));
  const reports = value.reports.map(report);
  check(new Set(reports.map(row => JSON.stringify([row.keyword, row.month, row.productType]))).size === reports.length);
  return { schemaVersion: 1, status: reports.length ? "available" : "empty", reports };
}

function createKeywordMonthlyVerifiedPeriodsHandler({ dataDir, requireAdmin, send }) {
  check(path.isAbsolute(dataDir) && typeof requireAdmin === "function" && typeof send === "function");
  return async function handleKeywordMonthlyVerifiedPeriods(req, res, url, session) {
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
      const input = await readVerifiedMonthlySnapshot(dataDir, "keyword-monthly-verified-periods-v1");
      result = input === null ? { schemaVersion: 1, status: "empty", reports: [] } : parseVerifiedPeriods(input);
    } catch {
      reply(503, { schemaVersion: 1, status: "needs_verification", code: FILE_ERROR,
        error: "검증 저장분을 읽거나 확인하지 못했습니다.", reports: [] });
      return true;
    }
    reply(200, result);
    return true;
  };
}

module.exports = { createKeywordMonthlyVerifiedPeriodsHandler, parseVerifiedPeriods, readVerifiedMonthlySnapshot };
