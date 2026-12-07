"use strict";

const { spawn } = require("node:child_process");
const path = require("node:path");
const { readCompletedKeywordEvidence, readStoredCollectionAdmission } = require("./keyword_monthly_refresh_integration.cjs");
const { createAnalyticalMemorySampler } = require("./analytical_memory.cjs");
const { readVerifiedDecemberState, publishVerifiedDecemberRow } = require("./keyword_monthly_verified_december_store.cjs");

const WORKERS = Object.freeze({
  가평글램핑: "web", 포천글램핑: "manual", 경남글램핑: "web", 사천글램핑: "manual",
  서울근교글램핑: "web", 대전글램핑: "manual"
});
const START = "2026-12-08", END = "2026-12-31", LAST_CHECK = "2027-01-01";
const DAY_MS = 86400000, KST_OFFSET = 9 * 3600000, TICK_MS = 45000;
const RUN_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,239}$/, SHA = /^[a-f0-9]{64}$/;
const CODE = /^KEYWORD_[A-Z0-9_]{1,120}$/;
const fault = code => Object.assign(new Error(code), { code });
const millis = value => typeof value === "string" && /^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?Z$/.test(value) ? Date.parse(value) : NaN;
const kst = ms => new Date(ms + KST_OFFSET).toISOString().slice(0, 10);
const addDays = (value, days) => new Date(Date.parse(value + "T00:00:00Z") + days * DAY_MS).toISOString().slice(0, 10);

function isRegularSource(slot, from, to, now) {
  const started = millis(slot?.startedAt), finished = millis(slot?.finishedAt);
  return slot && typeof slot.day === "string" && slot.day >= from && slot.day <= to && /^2026-12-\d\d$/.test(slot.day)
    && slot.projected === false && slot.planKind === "regular"
    && Object.hasOwn(WORKERS, slot.keyword) && WORKERS[slot.keyword] === slot.workerKey
    && /^rotation_2026-12-\d\d_[1-6]$/.test(slot.id || "") && slot.id.startsWith("rotation_" + slot.day + "_")
    && slot.status === "complete" && slot.collectionQuality?.status === "complete" && RUN_ID.test(slot.runId || "")
    && started <= finished && finished <= now && kst(started) === slot.day;
}

function runIsolated({ dataDir, codeRoot, request, signal }) {
  if (process.platform !== "linux" || signal.aborted) return Promise.reject(fault("KEYWORD_VERIFIED_DECEMBER_WORKER_NOT_ADMITTED"));
  const script = path.join(codeRoot, "scripts", "launch_december_verified_replay.py");
  return new Promise((resolve, reject) => {
    const child = spawn("/usr/bin/python3", [script, dataDir, codeRoot, JSON.stringify(request)], {
      cwd: codeRoot, detached: true, stdio: ["ignore", "pipe", "pipe"],
      env: { PATH: path.dirname(process.execPath) + ":/usr/bin:/bin", LANG: "C.UTF-8" }
    });
    let bytes = 0, stderr = "", output = [], stopped = null, hardKill;
    function kill(sig) {
      if (child.pid) { try { process.kill(-child.pid, sig); } catch { /* Child already stopped. */ } }
    }
    function stop(code) {
      if (stopped) return;
      stopped = code;
      kill("SIGTERM");
      hardKill = setTimeout(() => kill("SIGKILL"), 4000);
      hardKill.unref();
    }
    const abort = () => stop("KEYWORD_VERIFIED_DECEMBER_ADMISSION_CHANGED");
    const timeout = setTimeout(() => stop("KEYWORD_VERIFIED_DECEMBER_WORKER_TIMEOUT"), 160000);
    timeout.unref();
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) abort();
    child.stdout.on("data", chunk => {
      bytes += chunk.length;
      if (bytes > 32768) stop("KEYWORD_VERIFIED_DECEMBER_RESULT_BOUND");
      else output.push(chunk);
    });
    child.stderr.on("data", chunk => {
      if (stderr.length < 4096) stderr += chunk.toString("utf8").slice(0, 4096 - stderr.length);
    });
    child.once("error", () => stop("KEYWORD_VERIFIED_DECEMBER_WORKER_UNAVAILABLE"));
    child.once("close", code => {
      clearTimeout(timeout);
      clearTimeout(hardKill);
      signal.removeEventListener("abort", abort);
      const cause = stderr.match(/\bKEYWORD_[A-Z0-9_]{1,120}\b/)?.[0];
      if (stopped || code !== 0) return reject(fault(stopped || cause || "KEYWORD_VERIFIED_DECEMBER_WORKER_FAILED"));
      try { resolve(JSON.parse(Buffer.concat(output).toString("utf8"))); }
      catch { reject(fault("KEYWORD_VERIFIED_DECEMBER_RESULT_INVALID")); }
    });
  });
}

function createKeywordMonthlyVerifiedDecemberAutoRefresh({
  dataDir, codeRoot, readRotation, readPostprocess, allowsDerivedUpdates, isCollectionIdle, runWork,
  withSavedReadWindow, logger = console, now = Date.now, compute = runIsolated,
  load = readVerifiedDecemberState, publish = publishVerifiedDecemberRow,
  validateEvidence = readCompletedKeywordEvidence, storedGate = readStoredCollectionAdmission,
  sampleMemory = createAnalyticalMemorySampler().sample
} = {}) {
  if (!path.isAbsolute(dataDir || "") || !path.isAbsolute(codeRoot || "")
      || [readRotation, readPostprocess, allowsDerivedUpdates, isCollectionIdle, runWork, withSavedReadWindow].some(f => typeof f !== "function"))
    throw new TypeError("Verified December refresh needs explicit read-only sources and admission callbacks");

  let timer = null, work = null, activeChild = null, closed = false, lastFailure = null;
  const retryAfter = new Map();
  function reportFailure(error) {
    const code = CODE.test(error?.code || "") ? error.code : "KEYWORD_VERIFIED_DECEMBER_UNAVAILABLE";
    if (lastFailure !== code) logger.error?.("keyword_monthly_verified_december_refresh_deferred", code);
    lastFailure = code;
  }
  async function admitted() {
    if (closed || !await isCollectionIdle()) return false;
    const memory = sampleMemory();
    return Number.isFinite(memory?.ratio) && memory.ratio < 0.65
      && (await storedGate(dataDir, new Date(now()).toISOString())).allowed === true;
  }
  async function completion(slot, initial, at) {
    const receipt = await readPostprocess(slot.runId);
    const finished = millis(receipt?.finishedAt);
    const manifestSha256 = receipt?.result?.sourceManifestSha256;
    if (receipt?.status !== "complete" || receipt.runId !== slot.runId || receipt.scheduleOccurrenceId !== slot.id
        || !SHA.test(manifestSha256 || "") || !(finished > initial && finished <= at && finished >= millis(slot.finishedAt))) return null;
    const evidence = await validateEvidence({ dataDir,
      intent: { runId: slot.runId, keyword: slot.keyword, scheduleOccurrenceId: slot.id, manifestSha256 },
      readPostprocess, allowsDerivedUpdates });
    if (evidence?.status !== "complete" || evidence.quality !== "complete" || evidence.postprocessStatus !== "complete"
        || evidence.runId !== slot.runId || evidence.keyword !== slot.keyword || evidence.scheduleOccurrenceId !== slot.id
        || evidence.finishedAt !== receipt.finishedAt || evidence.manifestSha256 !== manifestSha256) return null;
    return { slot, dbCompletedAt: receipt.finishedAt, finished, manifestSha256 };
  }
  async function rotaCandidates(at, initial, watermarks) {
    const lastDay = kst(at) > END ? END : kst(at);
    const startDay = kst(initial) > START ? kst(initial) : START;
    const slots = [];
    for (let day = startDay; day <= lastDay; day = addDays(day, 7)) {
      const last = addDays(day, 6) < lastDay ? addDays(day, 6) : lastDay;
      const state = await readRotation({ from: day, to: last });
      if (state?.available !== true || state.enabled !== true || !Array.isArray(state.items) || state.items.length > 42)
        throw fault("KEYWORD_VERIFIED_DECEMBER_ROTATION_UNVERIFIED");
      slots.push(...state.items.filter(slot => isRegularSource(slot, day, last, at)));
    }
    const ids = new Set(slots.map(slot => slot.runId));
    if (ids.size !== slots.length) throw fault("KEYWORD_VERIFIED_DECEMBER_ROTATION_DUPLICATE_RUN");
    const pending = new Set(slots.filter(slot => {
      const watermark = watermarks[slot.keyword];
      return (retryAfter.get(slot.keyword) || 0) <= at && (!watermark
        || slot.runId !== watermark.runId && millis(slot.finishedAt) > millis(watermark.dbCompletedAt));
    }).map(slot => slot.keyword));
    const candidates = [];
    for (const slot of slots) {
      if (!pending.has(slot.keyword)) continue;
      try {
        const item = await completion(slot, initial, at);
        if (item) candidates.push(item);
      } catch (error) { reportFailure(error); }
    }
    return candidates.sort((a, b) => a.finished - b.finished || a.slot.id.localeCompare(b.slot.id));
  }
  async function background(current, candidate, allowedRunIds, initial) {
    const controller = new AbortController();
    activeChild = controller;
    try {
      return await runWork(async () => {
        if (!await admitted() || controller.signal.aborted) return;
        let checking = false;
        const watch = setInterval(async () => {
          if (checking || controller.signal.aborted) return;
          checking = true;
          try { if (!await admitted()) controller.abort(); }
          catch { controller.abort(); }
          finally { checking = false; }
        }, 3000);
        watch.unref();
        try {
          const request = { keyword: candidate.slot.keyword, runId: candidate.slot.runId,
            dbCompletedAt: candidate.dbCompletedAt, initialCapturedAt: current.initialCapturedAt, allowedRunIds };
          const computed = await withSavedReadWindow(() => compute({ dataDir, codeRoot, request, signal: controller.signal }));
          if (!computed || computed.keyword !== request.keyword || computed.runId !== request.runId
              || computed.dbCompletedAt !== request.dbCompletedAt || typeof computed.adopted !== "boolean"
              || !SHA.test(computed.sourceSha256 || "") || !Number.isSafeInteger(computed.indexedRows)
              || computed.indexedRows <= 0 || !(millis(computed.capturedAt) >= candidate.finished))
            throw fault("KEYWORD_VERIFIED_DECEMBER_RESULT_INVALID");
          if (controller.signal.aborted || !await admitted()) return;
          const after = await completion(candidate.slot, initial, Number(now()));
          if (!after || after.dbCompletedAt !== candidate.dbCompletedAt || after.manifestSha256 !== candidate.manifestSha256
              || controller.signal.aborted) return;
          const outcome = await publish({ ...computed, dataDir, expectedSha256: current.sha256,
            canPublish: async () => !controller.signal.aborted && await admitted() && !controller.signal.aborted });
          logger.info?.("keyword_monthly_verified_december_refresh", JSON.stringify({
            keyword: request.keyword, runId: request.runId, adopted: computed.adopted, status: outcome?.status
          }));
          lastFailure = null;
          return outcome;
        } finally { clearInterval(watch); }
      }, { priority: "background", kind: "keyword_monthly_verified_december", signal: controller.signal });
    } finally { activeChild = null; }
  }
  async function runOne() {
    const at = Number(now());
    if (closed || !Number.isFinite(at) || kst(at) < START || kst(at) > LAST_CHECK || !await admitted()) return;
    const current = await load({ dataDir });
    if (!current) return;
    const initial = millis(current.initialCapturedAt);
    if (!(initial < at) || kst(initial).slice(0, 7) !== "2026-12" || !SHA.test(current.sha256 || ""))
      throw fault("KEYWORD_VERIFIED_DECEMBER_BASELINE_INVALID");
    const all = await rotaCandidates(at, initial, current.watermarks || {});
    for (const candidate of all) {
      const previous = current.watermarks?.[candidate.slot.keyword];
      if (candidate.finished <= Math.max(initial, millis(previous?.dbCompletedAt) || 0)) continue;
      const allowedRunIds = all.filter(item => item.slot.keyword === candidate.slot.keyword && item.finished <= candidate.finished)
        .map(item => item.slot.runId);
      if (previous && !allowedRunIds.includes(previous.runId)) {
        reportFailure(fault("KEYWORD_VERIFIED_DECEMBER_PRIOR_RECEIPT_UNVERIFIED"));
        continue;
      }
      try {
        const outcome = await background(current, candidate, allowedRunIds, initial);
        retryAfter.delete(candidate.slot.keyword);
        return outcome;
      } catch (error) {
        retryAfter.set(candidate.slot.keyword, Number(now()) + 180000);
        reportFailure(error);
        return;
      }
    }
  }
  function tick() {
    if (closed || work) return work;
    work = runOne().catch(error => reportFailure(error)).finally(() => { work = null; });
    return work;
  }
  function start() {
    if (closed || timer) return;
    timer = setInterval(() => void tick(), TICK_MS);
    timer.unref();
    void tick();
  }
  async function close() {
    closed = true;
    clearInterval(timer);
    timer = null;
    activeChild?.abort();
    await work;
  }
  return { start, close, runOnce: tick };
}

module.exports = { createKeywordMonthlyVerifiedDecemberAutoRefresh, isRegularSource };
