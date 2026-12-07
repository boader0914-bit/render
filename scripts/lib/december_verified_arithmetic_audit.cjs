"use strict";

const crypto = require("node:crypto");
const PRODUCTS = ["lodging", "dayuse"];
const COUNT_FIELDS = [
  "supply", "sold", "publicBookings", "phoneBookings", "sharedDayUseExcluded",
  "explicitBlockedBookings", "phoneMissingPriceBookings"
];
const REVENUE_FIELDS = [
  "estimatedRevenue", "publicRevenue", "phoneRevenue", "phoneFallbackRevenue",
  "phoneFallbackBookings", "phoneAllocatedBookings", "phoneAllocatedRevenue",
  "phoneRevenueLow", "phoneRevenueHigh"
];
const PARTIAL_FIELDS = ["knownPartialRevenue", "knownPartialPublicRevenue", "knownPartialBlockedRevenue"];
const PCT_FIELDS = ["reservationRate", "coverageRate", "revenueCoverageRate"];
const CHANGE_FIELDS = [
  "supply", "sold", "publicBookings", "phoneBookings", "reservationRate", "expectedCompanyDays", "coveredCompanyDays",
  "missingCompanyDays", "coverageRate", "estimatedRevenue", "publicRevenue", "phoneRevenue",
  "revenueCoveredCompanyDays", "revenueCoverageRate", "knownPartialRevenue", "knownPartialCompanyDays"
];
const ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,239}$/;
const MONTH = /^20\d\d-(?:0[1-9]|1[0-2])$/;
const DAY = /^\d{4}-\d\d-\d\d$/;
const NUMBER = value => typeof value === "number" && Number.isFinite(value);
const KST = value => {
  if (typeof value !== "string" || !/(?:Z|[+-]\d\d:\d\d)$/.test(value)) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? new Date(time + 9 * 3600000).toISOString().slice(0, 10) : null;
};
const isDay = value => typeof value === "string" && DAY.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(Date.parse(value)).toISOString().slice(0, 10) === value;
const fraction = (numerator, denominator) => NUMBER(numerator) && NUMBER(denominator) && denominator > 0
  ? Number((numerator / denominator).toFixed(6)) : null;
const keyOf = row => JSON.stringify([row.companyId, row.date, row.productType]);
const digest = values => crypto.createHash("sha256").update(JSON.stringify([...values].sort()), "utf8").digest("hex");

function summarize(normal, partial, denominator) {
  const knownSum = (rows, field) => rows.length && rows.every(row => NUMBER(row[field]))
    ? rows.reduce((total, row) => total + row[field], 0) : null;
  const valued = normal.filter(row => row.revenueEligible === true);
  const counts = Object.fromEntries(COUNT_FIELDS.map(field => [field, knownSum(normal, field)]));
  const revenue = Object.fromEntries(REVENUE_FIELDS.map(field => [field, knownSum(valued, field)]));
  const partialTotals = Object.fromEntries(PARTIAL_FIELDS.map(field => [field, knownSum(partial, field)]));
  const stale = normal.filter(row => row.observationLeadTimeDays > 0).length;
  const sameDay = normal.filter(row => row.observationLeadTimeDays === 0).length;
  const leads = normal.map(row => row.observationLeadTimeDays).filter(NUMBER).sort((a, b) => a-b);
  const mid = Math.floor(leads.length / 2);
  return {
    ...counts, ...revenue, ...partialTotals, actualRevenue: null,
    coveredSupply: counts.supply, coveredCompanyDays: normal.length, expectedCompanyDays: denominator,
    missingCompanyDays: Math.max(0, denominator - normal.length), coverageRate: fraction(normal.length, denominator),
    reservationRate: fraction(counts.sold, counts.supply), rateDenominator: "covered_supply",
    revenueCoveredCompanyDays: valued.length, revenueCoverageRate: fraction(valued.length, denominator),
    sameDayObservedCompanyDays: sameDay, staleDays: stale, minObservationLeadTimeDays: leads[0] ?? null,
    maxObservationLeadTimeDays: leads.at(-1) ?? null, medianObservationLeadTimeDays: !leads.length ? null
      : leads.length % 2 ? leads[mid] : (leads[mid - 1] + leads[mid]) / 2,
    containsPartialRun: normal.some(row => row.runQuality === "partial"),
    partial: normal.length < denominator || stale > 0 || normal.some(row => row.runQuality === "partial"),
    revenuePartial: valued.length < denominator || valued.some(row => row.revenuePartial || row.runQuality === "partial") || partial.length > 0,
    knownPartialCompanyDays: partial.length,
    runIds: [...new Set([...normal, ...partial].map(row => row.runId))].sort()
  };
}
function alwaysEqual(left, right) {
  return Array.isArray(left) && Array.isArray(right)
    ? left.length === right.length && left.every((item, i) => item === right[i])
    : left === right;
}
function auditMonthlySnapshot(snapshot, { targetRunIds = [] } = {}) {
  const request = snapshot?.request;
  const { sources, companies, daily } = snapshot || {};
  if (!request || request.type !== "keyword" || typeof request.targetId !== "string" || !MONTH.test(request.month)
    || !isDay(request.cutoffDate) || !Array.isArray(companies) || companies.length > 1000 || !Array.isArray(daily) || daily.length > 31
    || !Array.isArray(sources?.observations) || sources.observations.length > 50000 || !Array.isArray(sources?.partialEvidence) || sources.partialEvidence.length > 50000
    || !Array.isArray(sources?.runs) || sources.runs.length > 10000 || !Array.isArray(targetRunIds) || targetRunIds.length > 512
    || targetRunIds.some(id => typeof id !== "string" || !ID.test(id)) || new Set(targetRunIds).size !== targetRunIds.length) {
    throw Object.assign(new Error("MONTHLY_SCALAR_AUDIT_INPUT"), { code: "MONTHLY_SCALAR_AUDIT_INPUT" });
  }
  const target = new Map(targetRunIds.map(id => [id, Object.fromEntries(PRODUCTS.map(product => [product, { normal: 0, partial: 0 }]))]));
  const companyIds = new Set(companies.map(row => row.companyId));
  const [year, month] = request.month.split("-").map(Number);
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const dates = Array.from({ length: days }, (_, i) => request.month + "-" + String(i + 1).padStart(2, "0"));
  const normalKeys = new Set(), partialKeys = new Set(), productCells = new Map();
  const adoptedByRun = new Map();
  const discrepancies = [];
  let discrepancyCount = 0, checks = 0;
  const verify = (ok, location, field) => {
    checks++;
    if (!ok) {
      discrepancyCount++;
      if (discrepancies.length < 64) discrepancies.push({ location, field });
    }
  };
  verify(companies.length === companyIds.size, "scope", "uniqueCompanyIds");
  verify(snapshot.quality?.companyCount === companyIds.size, "scope", "qualityCompanyCount");
  verify(snapshot.period?.days === days && snapshot.period?.start === dates[0] && snapshot.period?.end === dates.at(-1), "scope", "calendar");
  verify(alwaysEqual(sources.targetMembership?.companyIds, [...companyIds].sort()), "scope", "membershipCompanies");
  verify(sources.selectedObservationCount === sources.observations.length, "scope", "selectedObservationCount");
  const get = (...parts) => {
    const key = JSON.stringify(parts);
    if (!productCells.has(key)) productCells.set(key, { normal: [], partial: [] });
    return productCells.get(key);
  };
  function index(rows, kind) {
    const keys = kind === "normal" ? normalKeys : partialKeys;
    for (const row of rows) {
      const product = row?.productType, collectedDay = KST(row?.collectedAt);
      const valid = PRODUCTS.includes(product) && companyIds.has(row?.companyId) && isDay(row?.date)
        && row.date.startsWith(request.month + "-") && collectedDay && collectedDay <= request.cutoffDate && collectedDay <= row.date
        && typeof row.runId === "string" && row.runId.length > 0;
      verify(Boolean(valid), "selected_" + kind, "rowIdentityAndCutoff");
      if (!valid) continue;
      const key = keyOf(row);
      verify(!keys.has(key), "selected_" + kind, "duplicateKey");
      keys.add(key);
      if (kind === "normal") {
        verify(COUNT_FIELDS.every(field => NUMBER(row[field]) && row[field] >= 0) && COUNT_FIELDS.slice(0, 6).every(field => Number.isInteger(row[field])) && row.sold <= row.supply
          && row.sold === row.publicBookings + row.phoneBookings, "selected_normal", "quantity");
        const lead = (Date.parse(row.date) - Date.parse(collectedDay)) / 86400000;
        verify(row.observationLeadTimeDays === lead && row.collectedDate === collectedDay, "selected_normal", "leadTime");
        verify(typeof row.revenueEligible === "boolean", "selected_normal", "revenueEligible");
      } else {
        verify(typeof row.includedInPartialSubtotal === "boolean" && row.includedInPartialSubtotal === !normalKeys.has(key),
          "selected_partial", "normalKeySuppressesPartial");
        verify(PARTIAL_FIELDS.every(field => NUMBER(row[field]) && row[field] >= 0)
          && row.knownPartialRevenue === row.knownPartialPublicRevenue + row.knownPartialBlockedRevenue,
          "selected_partial", "partialRevenue");
        if (row.includedInPartialSubtotal !== true) continue;
      }
      if (target.has(row.runId)) target.get(row.runId)[product][kind]++;
      adoptedByRun.set(row.runId, (adoptedByRun.get(row.runId) || 0) + 1);
      get(product)[kind].push(row);
      get(product, "day", row.date)[kind].push(row);
      get(product, "company", row.companyId)[kind].push(row);
      get(product, "company_day", row.companyId, row.date)[kind].push(row);
    }
  }
  index(sources.observations, "normal");
  index(sources.partialEvidence, "partial");
  const runSeen = new Set();
  for (const run of sources.runs) {
    verify(typeof run?.id === "string" && run.id.length > 0 && !runSeen.has(run.id), "scope", "uniqueRunIds");
    runSeen.add(run?.id);
    verify(run?.selectedObservationCount === (adoptedByRun.get(run?.id) || 0), "scope", "perRunSelectedNormalPlusPartial");
  }
  verify([...adoptedByRun.keys()].every(id => runSeen.has(id)), "scope", "allSelectedRunsListed");
  const verifyCells = (location, denominator, getter, metrics) => {
    const result = {};
    for (const product of PRODUCTS) {
      const { normal, partial } = getter(product);
      const expected = summarize(normal, partial, denominator);
      for (const [field, value] of Object.entries(expected)) verify(alwaysEqual(metrics?.[product]?.[field], value), location + "_" + product, field);
      result[product] = expected;
    }
    return result;
  };
  const products = verifyCells("summary", companyIds.size * days, product => get(product), snapshot.summary);
  verify(Array.isArray(daily) && alwaysEqual(daily.map(row => row.date), dates), "scope", "dailyCalendar");
  for (const row of daily) verifyCells("daily", companyIds.size, product => get(product, "day", row.date), row);
  for (const company of companies) {
    verifyCells("company", days, product => get(product, "company", company.companyId), company.summary);
    verify(Array.isArray(company.daily) && alwaysEqual(company.daily.map(row => row.date), dates), "company", "dailyCalendar");
    if (Array.isArray(company.daily)) for (const row of company.daily) {
      verifyCells("company_daily", 1, product => get(product, "company_day", company.companyId, row.date), row);
    }
  }
  return {
    status: discrepancyCount ? "needs_verification" : "verified",
    request: { keyword: request.targetId, month: request.month, cutoffDate: request.cutoffDate },
    companyCount: companyIds.size, daysInMonth: days,
    products: Object.fromEntries(PRODUCTS.map(product => [product, {
      ...Object.fromEntries(CHANGE_FIELDS.map(field => [field, products[product][field]])),
      partial: products[product].partial, revenuePartial: products[product].revenuePartial,
      normalKeySha256: digest(get(product).normal.map(keyOf)), includedPartialKeySha256: digest(get(product).partial.map(keyOf))
    }])),
    targetAdoption: [...target].map(([runId, perProduct]) => ({ runId, ...perProduct })),
    checks, discrepancyCount, discrepancies
  };
}

function compareMonthlyScalars(beforeAudit, afterAudit) {
  if ((beforeAudit !== null && beforeAudit?.status !== "verified") || afterAudit?.status !== "verified"
    || (beforeAudit && (beforeAudit.request.keyword !== afterAudit.request.keyword || beforeAudit.request.month !== afterAudit.request.month))) {
    throw Object.assign(new Error("MONTHLY_SCALAR_COMPARISON_INPUT"), { code: "MONTHLY_SCALAR_COMPARISON_INPUT" });
  }
  const products = Object.fromEntries(PRODUCTS.map(product => [product, Object.fromEntries(CHANGE_FIELDS.map(field => {
    const before = beforeAudit?.products[product][field] ?? null;
    const after = afterAudit.products[product][field];
    const percentPoints = PCT_FIELDS.includes(field);
    const change = !NUMBER(before) || !NUMBER(after) ? null : percentPoints ? Number(((after - before) * 100).toFixed(4)) : after - before;
    return [field, { before, after, change, ...(percentPoints ? { changeUnit: "percentage_points" } : {}) }];
  }))]));
  return { beforeRequest: beforeAudit?.request ?? null, afterRequest: afterAudit.request, products };
}
module.exports = { auditMonthlySnapshot, compareMonthlyScalars };
