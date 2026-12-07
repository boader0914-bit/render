"use strict";

const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const sourceBindings = require("./lib/december_verified_source_bindings.cjs");
const { auditMonthlySnapshot } = require("./lib/december_verified_arithmetic_audit.cjs");

const MONTH = "2026-12";
const PRODUCTS = ["lodging", "dayuse"];
const FIELDS = [
  "supply", "publicBookings", "phoneBookings", "sold", "reservationRate", "coveredCompanyDays",
  "expectedCompanyDays", "coverageRate", "estimatedRevenue", "revenueCoveredCompanyDays"
];
const sha = value => crypto.createHash("sha256").update(value).digest("hex");
const maximum = values => values.filter(Boolean).sort().at(-1) || null;

function need(condition, code) {
  if (!condition) throw new Error(code);
}

function isoTime(value) {
  return typeof value === "string" && /(?:Z|[+-]\d\d:\d\d)$/.test(value) ? Date.parse(value) : NaN;
}

function kstDay(value) {
  const at = isoTime(value);
  return Number.isFinite(at) ? new Date(at + 32400000).toISOString().slice(0, 10) : null;
}

function denyProviders() {
  const deny = () => { throw new Error("DECEMBER_REPLAY_PROVIDER_DENIED"); };
  global.fetch = deny;
  for (const library of ["node:http", "node:https"]) Object.assign(require(library), { request: deny, get: deny });
  Object.assign(require("node:net"), { connect: deny, createConnection: deny });
  Object.assign(require("node:child_process"), {
    spawn: deny, spawnSync: deny, exec: deny, execSync: deny,
    execFile: deny, execFileSync: deny, fork: deny
  });
}

function snapshotCore(snapshot) {
  return [snapshot.summary, snapshot.daily, snapshot.companies.map(row => [row.companyId, row.summary, row.daily]),
    snapshot.sources.digest, snapshot.sources.targetMembership, snapshot.sources.partialEvidence];
}

function products(snapshot) {
  return Object.fromEntries(PRODUCTS.map(productType => {
    const summary = snapshot.summary[productType];
    const rows = snapshot.sources.observations.filter(row => row.productType === productType);
    const partial = snapshot.sources.partialEvidence.filter(row => row.productType === productType && row.includedInPartialSubtotal);
    return [productType, {
      latestAdoptedDay: maximum(rows.map(row => kstDay(row.collectedAt))),
      latestObservedStayDay: maximum(rows.map(row => row.date)),
      observedRows: rows.length,
      partialRows: partial.length,
      ...Object.fromEntries(FIELDS.map(key => [key, summary?.[key] ?? null]))
    }];
  }));
}

async function main([root, codeRoot, outputsRoot]) {
  need(typeof root === "string" && /^\/tmp\/sa-december-verify-[A-Za-z0-9_]{8}$/.test(root)
    && fs.realpathSync(root) === root, "INVALID_SCRATCH");
  const info = fs.statSync(root);
  need(info.uid === process.getuid() && !(info.mode & 0o077), "INVALID_SCRATCH_MODE");
  const requestData = JSON.parse(fs.readFileSync(path.join(root, "request.json"), "utf8"));
  const { asOfDay, capturedAt, keyword, runId, initialCapturedAt, dbCompletedAt, allowedRunIds } = requestData;
  const ready = isoTime(dbCompletedAt), initial = isoTime(initialCapturedAt);
  const finishedDay = kstDay(dbCompletedAt), captureDay = kstDay(capturedAt);
  need(/^2026-12-(?:0[1-9]|[12]\d|3[01])$/.test(asOfDay) && finishedDay
    && asOfDay === (finishedDay > "2026-12-31" ? "2026-12-31" : finishedDay)
    && captureDay && captureDay >= finishedDay && captureDay <= "2027-01-01"
    && Number.isFinite(initial) && Array.isArray(allowedRunIds),
  "INVALID_REQUEST_CLOCK");
  const allowed = new Set(allowedRunIds);
  const runIds = new Set();
  const allowTime = (id, value) => {
    const at = isoTime(value);
    return Number.isFinite(at) && (at <= initial || at <= ready && allowed.has(id));
  };
  const filterRuns = runs => runs.filter(run => {
    const id = String(run.id || run.runId || "");
    if (!id || !allowTime(id, run.collectedAt)) return false;
    runIds.add(id);
    return true;
  });
  const dataDir = path.join(root, "data");
  const history = path.join(dataDir, "history", "observations.jsonl");
  const inputDigest = crypto.createHash("sha256");
  for await (const bytes of fs.createReadStream(history)) inputDigest.update(bytes);
  need(inputDigest.digest("hex") === requestData.sourceSha256 && fs.statSync(history).size === requestData.inputBytes,
    "SCOPED_HISTORY_CHANGED");

  denyProviders();
  const lib = name => require(path.join(codeRoot, "scripts/lib", name + ".cjs"));
  const { buildSourceWiring } = lib("keyword_monthly_source_wiring");
  const { parse: parseJavaScript } = require("internal/deps/acorn/acorn/dist/acorn");
  const { buildMonthlyReportSnapshot, monthlyReportKeywordMembership } = lib("monthly_reports");
  const { publicSource } = require(path.join(codeRoot, "scripts/reconstruct_keyword_monthly_source_copy.cjs"));
  const restore = sourceBindings.installDiagnostics({ filterRuns, allowRunId: id => runIds.has(String(id)) });
  let wiring, restoreSync;
  try {
    restoreSync = sourceBindings.installPrivateScratchSync(dataDir);
    wiring = sourceBindings.withPlaceDetailBindings({ codeRoot, workDataDir: dataDir, outputsRoot },
      () => buildSourceWiring({ codeRoot, copyDataDir: dataDir, now: capturedAt, streamHistoryOnly: true, readOnlyOriginalOutputs: outputsRoot, parseJavaScript, privateCatalogRoot: dataDir }));
    const request = { type: "keyword", targetId: keyword, month: MONTH, cutoffDate: asOfDay };
    const full = await wiring.sources.loadSources(request, { includeContext: false, priority: "foreground" });
    const runMap = new Map(full.runs.map(run => [String(run.id || run.runId || ""), run]));
    need(runMap.has(runId) && [...runMap.keys()].every(id => runIds.has(id)), "UNBOUND_SAVED_RUNS");
    const isAdmitted = row => {
      const id = String(row?.runId || ""), run = runMap.get(id);
      return run && allowTime(id, row.collectedAt || run.collectedAt);
    };
    const filtered = {
      ...full,
      observations: full.observations.filter(isAdmitted),
      rankObservations: (full.rankObservations || []).filter(isAdmitted),
      savedProductRecoveries: (full.savedProductRecoveries || []).filter(entry => isAdmitted(entry.row))
    };
    const inScope = row => (row.keyword || runMap.get(String(row.runId || ""))?.keyword) === keyword;
    const bounded = {
      ...filtered,
      observations: filtered.observations.filter(inScope),
      rankObservations: filtered.rankObservations.filter(inScope),
      savedProductRecoveries: filtered.savedProductRecoveries.filter(entry => inScope(entry.row))
    };
    const membership = monthlyReportKeywordMembership(request, bounded);
    bounded.companies = filtered.companies.filter(company => membership.members.has(company.companyId));
    bounded.runs = filtered.runs.filter(run => run.keyword === keyword);
    const expected = (() => sha(JSON.stringify(snapshotCore(buildMonthlyReportSnapshot(request, filtered, capturedAt)))))();
    const snapshot = buildMonthlyReportSnapshot(request, publicSource(bounded, {}), capturedAt);
    need(expected === sha(JSON.stringify(snapshotCore(snapshot))), "SCOPED_NORMALIZATION_PARITY");
    const independent = auditMonthlySnapshot(snapshot);
    need(independent.status === "verified" && independent.discrepancyCount === 0
      && Number.isSafeInteger(independent.checks) && independent.checks > 0, "INDEPENDENT_ARITHMETIC_MISMATCH");
    const isNewRun = row => String(row.runId) === runId;
    const adopted = snapshot.sources.observations.some(isNewRun)
      || snapshot.sources.partialEvidence.some(row => row.includedInPartialSubtotal && isNewRun(row));
    need(sourceBindings.diagnostics.failures === 0, "SOURCE_READ_FAILURE");
    wiring.assertCodeCurrent();
    const metrics = wiring.metrics;
    need(metrics.appEntryExecutions === 0 && metrics.providerFactories === 0
      && metrics.collectorFactories === 0, "UNISOLATED_SOURCE");
    const result = { adopted, auditChecks: independent.checks, products: adopted ? products(snapshot) : null };
    await fsp.writeFile(path.join(root, "result.json"), JSON.stringify(result), { flag: "wx", mode: 0o600 });
  } finally {
    restore();
    try { await wiring?.scheduler?.close?.(); }
    finally { restoreSync?.(); }
  }
}

main(process.argv.slice(2)).catch(error => {
  console.error("DECEMBER_REPLAY", /^[A-Z0-9_]{1,100}$/.test(error.message || "") ? error.message : error.code || error.name);
  process.exitCode = 1;
});
