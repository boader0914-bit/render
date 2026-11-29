"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");
const { serialExecutor } = require("./collection_reuse.cjs");
const { collectionEnv } = require("./collector_dispatch.cjs");
const { inspectResult } = require("./daily_collection_quality.cjs");
const { parseCollectionProgressLine, COLLECTOR_PROGRESS_PREFIX } = require("./collection_progress.cjs");
const { StringDecoder } = require("node:string_decoder");

const RUNTIME_KEYS = new Set(["PATH", "PATHEXT", "SYSTEMROOT", "WINDIR", "COMSPEC", "LANG", "LC_ALL", "TZ", "NODE_PATH"]);
const SPEED_KEYS = /^(?:NAVER_REQUEST_|NAVER_BOOKING_DETAIL_CONCURRENCY$|NAVER_SCHEDULE_CONCURRENCY$|NAVER_SCHEDULE_DELAY_MS$|NAVER_OTA_OBSERVATION_CONCURRENCY$|REGIONAL_SEARCH_CONCURRENCY$)/;
const PROGRESS = /^(?:Collecting Naver main\.\.\.|Collecting Naver regional clusters\.\.\.|Collecting NOL\.\.\.|Checking Yeogi\.\.\.|Collecting DDNayo\.\.\.|Observing external reservation links on Naver Place\.\.\.|Checking Naver booking stock\.\.\.|Writing outputs\.\.\.)$/;
const ID = /^[a-zA-Z0-9_-]{1,160}$/;
const SAFE_CODE = /^[A-Z][A-Z0-9_]{1,100}$/;
const STARTUP_FAILURE_CODES = new Set(["COLLECTOR_ROLE_MISMATCH", "COLLECTOR_RUN_TOKEN_INVALID"]);
function fault(code, statusCode = 409) { return Object.assign(new Error(code), { code, statusCode, cancelled: code === "CRAWL_CANCELLED" }); }
function safeCode(value, fallback = "COLLECTOR_WEB_FAILED") { return SAFE_CODE.test(value || "") ? value : fallback; }
function compact(value) { return String(value ?? "").normalize("NFKC").replace(/\s+/g, "").toLowerCase(); }

function startupFailureReader() {
  const decoder = new StringDecoder("utf8");
  let line = "", oversized = false, code = null, ambiguous = false;
  const finishLine = () => {
    if (!oversized) {
      const match = /^Error: ([A-Z][A-Z0-9_]+)\r?$/.exec(line);
      if (match && STARTUP_FAILURE_CODES.has(match[1])) {
        if (code && code !== match[1]) ambiguous = true;
        code = match[1];
      }
    }
    line = ""; oversized = false;
  };
  const consume = value => {
    for (const character of value) {
      if (character === "\n") finishLine();
      else if (!oversized) {
        if (line.length >= 128) { line = ""; oversized = true; }
        else line += character;
      }
    }
  };
  return {
    write(chunk) {
      // Never retain or forward stderr text. Decode bounded pieces and discard
      // oversized lines entirely, so a truncated secret/body cannot become code.
      for (let offset = 0; offset < chunk.length; offset += 1024) {
        consume(typeof chunk === "string" ? chunk.slice(offset, offset + 1024) : decoder.write(chunk.subarray(offset, offset + 1024)));
      }
    },
    finish() { consume(decoder.end()); finishLine(); return ambiguous ? null : code; }
  };
}

function createOperatingWebCollector({ dataDir, outputsDir, root, spawnImpl = spawn, onProviderBlocked = async () => {}, onProgress = () => {}, now = Date.now }) {
  const base = path.resolve(dataDir, "collector-web"), stateFile = path.join(base, "state.json");
  const destinationRoot = path.resolve(outputsDir), lock = serialExecutor();
  let ready, state = { version: 1, halted: null, active: null }, active = null;
  const reviewHoldActive = () => Boolean(state.reviewHold?.holdThrough && new Date(now() + 9 * 3600000).toISOString().slice(0, 10) <= state.reviewHold.holdThrough);

  async function persist() {
    const temporary = `${stateFile}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(temporary, JSON.stringify(state), { flag: "wx", mode: 0o600 });
    await fs.rename(temporary, stateFile);
  }
  async function initialize() {
    ready ||= lock(async () => {
      await fs.mkdir(base, { recursive: true, mode: 0o700 });
      try {
        const stored = JSON.parse(await fs.readFile(stateFile, "utf8"));
        if (stored?.version !== 1 || (stored.active && !ID.test(stored.active.jobId || ""))
          || (stored.halted && !SAFE_CODE.test(stored.halted.code || ""))) throw fault("COLLECTOR_WEB_STATE_INVALID");
        state = stored;
      } catch (error) { if (error.code !== "ENOENT") throw fault("COLLECTOR_WEB_STATE_UNREADABLE"); }
      if (state.active) {
        state.lastInterruptedJobId = state.active.jobId;
        state.active = null;
        state.halted = { code: state.halted?.code || "COLLECTOR_WEB_RESTART_INTERRUPTED", at: new Date().toISOString() };
      }
      await persist();
    });
    return ready;
  }
  async function status() {
    await initialize();
    return { configured: true, connected: true, workerKey: "web", halted: Boolean(state.halted), errorCode: state.halted?.code || "",
      activeJobId: state.active?.jobId || null, queued: 0, workerLastSeenAt: new Date().toISOString(),
      ...(state.reviewHold ? {holdThrough:state.reviewHold.holdThrough,holdActive:reviewHoldActive()} : {}) };
  }
  async function halt(code, { cancelActive = false } = {}) {
    await initialize();
    if (cancelActive && active) active.stop(safeCode(code));
    await lock(async () => { state.halted = { code: safeCode(code), at: new Date().toISOString() }; await persist(); });
    return status();
  }
  async function resetHalt() {
    await initialize();
    return lock(async () => {
      if (active || state.active) throw fault("COLLECTOR_WEB_BUSY");
      if (reviewHoldActive()) throw fault("COLLECTOR_REVIEW_HOLD");
      state.halted = null; await persist(); return status();
    });
  }
  async function reviewHold(holdThrough) {
    await initialize();
    return lock(async () => {
      const today = new Date(now() + 9 * 3600000).toISOString().slice(0, 10);
      if (holdThrough !== today) throw fault("COLLECTOR_REVIEW_DATE_INVALID", 400);
      if (active || state.active) throw fault("COLLECTOR_WEB_BUSY");
      if (!["COLLECTOR_PROVIDER_BLOCKED", "COLLECTOR_REVIEW_HOLD"].includes(state.halted?.code)) throw fault("COLLECTOR_REVIEW_BLOCK_REQUIRED");
      if (state.halted.code === "COLLECTOR_REVIEW_HOLD" && state.reviewHold?.holdThrough === holdThrough) return status();
      const sourceBlock = state.halted.code === "COLLECTOR_PROVIDER_BLOCKED" ? {...state.halted} : state.reviewHold?.sourceBlock;
      if (!sourceBlock) throw fault("COLLECTOR_REVIEW_BLOCK_REQUIRED");
      state.reviewHold = {holdThrough,reviewedAt:new Date(now()).toISOString(),sourceBlock};
      state.halted = {code:"COLLECTOR_REVIEW_HOLD",at:new Date(now()).toISOString()};
      await persist(); return status();
    });
  }
  async function checkedTree(directory, prefix = "", files = []) {
    const stat = await fs.lstat(directory);
    if (!stat.isDirectory() || stat.isSymbolicLink()) throw fault("COLLECTOR_ARTIFACT_INVALID");
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      const relative = prefix + entry.name, file = path.join(directory, entry.name), info = await fs.lstat(file);
      if (info.isSymbolicLink()) throw fault("COLLECTOR_ARTIFACT_INVALID");
      if (info.isDirectory()) await checkedTree(file, `${relative}/`, files);
      else if (info.isFile()) {
        if (info.size > 64 * 1024 * 1024 || files.length >= 2048) throw fault("COLLECTOR_ARTIFACT_TOO_LARGE");
        if (relative === "naver_place_details_v1.json.gz"
          && info.size > require("./lib/collection_place_detail_reuse.cjs").MAX_PLACE_DETAIL_FILE_BYTES) throw fault("COLLECTOR_ARTIFACT_TOO_LARGE");
        files.push({ name: relative, size: info.size });
      } else throw fault("COLLECTOR_ARTIFACT_INVALID");
    }
    if (files.reduce((sum, file) => sum + file.size, 0) > 256 * 1024 * 1024) throw fault("COLLECTOR_ARTIFACT_TOO_LARGE");
    return files;
  }
  function relativeFile(value) {
    if (typeof value !== "string" || !value || path.isAbsolute(value) || value.includes("\\")
      || value.split("/").some(part => !part || part === "." || part === "..") || /[:\x00-\x1f]/.test(value)) throw fault("COLLECTOR_ARTIFACT_INVALID");
    return value;
  }
  async function validateOutputs(stagingOutputs, keyword, env, payload, jobId, token, exitCode, reviewedEmptyRegion = false) {
    const entries = await fs.readdir(stagingOutputs, { withFileTypes: true });
    if (entries.length !== 1 || !entries[0].isDirectory()) throw fault("COLLECTOR_ARTIFACT_INVALID");
    const runId = entries[0].name, directory = path.join(stagingOutputs, runId);
    if (!/^[a-z0-9][a-z0-9_-]*_glamping_\d{8}_\d{6}$/.test(runId)
      || !runId.endsWith(`_web_${token}_glamping_${env.RUN_STAMP}`)) throw fault("COLLECTOR_RUN_ID_MISMATCH");
    const files = await checkedTree(directory), manifestFile = files.find(file => file.name === "manifest.json");
    if (!manifestFile || manifestFile.size > 1024 * 1024) throw fault("COLLECTOR_INVALID_MANIFEST");
    let manifest;
    try { manifest = JSON.parse(await fs.readFile(path.join(directory, "manifest.json"), "utf8")); } catch { throw fault("COLLECTOR_INVALID_MANIFEST"); }
    if (!manifest || manifest.schemaVersion !== 2 || manifest.webCollection !== true || manifest.workerCollection === true
      || Boolean(manifest.scheduledCollection) !== (env.COLLECTOR_TRIGGER === "scheduled")
      || manifest.workerKey !== "web" || manifest.trigger !== env.COLLECTOR_TRIGGER || manifest.jobId !== jobId || manifest.collectorEngine !== "operating-web-v2"
      || manifest.collectorRunToken !== token || manifest.executionHost?.role !== "operating_web"
      || compact(manifest.keyword) !== compact(keyword) || path.resolve(manifest.outputDir || "") !== directory) throw fault("COLLECTOR_SCOPE_MISMATCH");
    const fields = { CHECK_IN: "checkIn", CHECK_OUT: "checkOut", ADULTS: "adults", SEARCH_MODE: "searchMode", SEARCH_INTENT: "searchIntent",
      SEARCH_REGION: "searchRegion", SEARCH_SCOPE: "searchScope", COLLECTION_MODE: "collectionMode", COLLECTION_PURPOSE: "collectionPurpose",
      PRODUCT_MODE: "productMode", DAY_USE_MODE: "dayUseMode", BOOKING_RANGE_DAYS: "bookingRangeDays", BOOKING_RANGE_PLACE_LIMIT: "bookingRangePlaceLimit",
      SOURCE_ROLE: "sourceRole", COLLECTION_SOURCE: "collectionSource" };
    for (const [key, field] of Object.entries(fields)) {
      const expected = env[key] ?? payload[field];
      // Recovery alone may reconcile the verified empty-region fallback bug.
      // Normal collection acceptance remains strict.
      if (reviewedEmptyRegion && key === "SEARCH_REGION" && expected === "") continue;
      if (expected !== undefined && String(expected) !== String(manifest[field] ?? (field === "dayUseMode" ? "detail" : ""))) throw fault("COLLECTOR_SCOPE_MISMATCH");
    }
    if (compact(env.DETAIL_RANK_RANGES).replace(/[~–]/g, "-") !== compact(manifest.detailRankRanges).replace(/[~–]/g, "-")) throw fault("COLLECTOR_SCOPE_MISMATCH");
    if (manifest.requestPacing?.guardEnabled !== true || manifest.requestPacing?.enabled !== false
      || manifest.requestPacing?.pacingEnabled !== false || manifest.requestPacing?.minIntervalMs !== 0
      || manifest.requestPacing?.maxConcurrentRequests !== null) throw fault("COLLECTOR_GUARD_RECEIPT_REQUIRED");
    if (!Array.isArray(manifest.files) || !Array.isArray(manifest.detailJsonFiles || []) || (!manifest.files.length && !manifest.collectionFailed)) throw fault("COLLECTOR_FILE_SET_MISMATCH");
    const referenced = ["manifest.json", ...manifest.files, ...(manifest.detailJsonFiles || []).map(item => item?.file)].map(relativeFile);
    const unique = new Set(referenced.map(name => name.toLowerCase()));
    if (unique.size !== referenced.length || files.length !== referenced.length || files.some(file => !referenced.includes(file.name))) throw fault("COLLECTOR_FILE_SET_MISMATCH");
    if (Object.values(manifest.fileRoles || {}).some(name => !manifest.files.includes(relativeFile(name)))) throw fault("COLLECTOR_FILE_SET_MISMATCH");
    if (exitCode !== 0 && manifest.collectionFailed !== true) throw fault("COLLECTOR_CRAWL_FAILED");
    const quality = await inspectResult({ output: manifest, runId }, { ...payload, keyword });
    return {manifest, runId, directory, files, quality};
  }
  async function verify(stagingOutputs, keyword, env, payload, jobId, token, exitCode, assertCanFinish, placeDetailInput) {
    const {manifest, runId, directory, quality, files} = await validateOutputs(stagingOutputs, keyword, env, payload, jobId, token, exitCode);
    if (quality.status !== "blocked") {
      require("./lib/collection_place_detail_sources.cjs").assertConsumedPlaceDetails(manifest, placeDetailInput, runId);
      if (placeDetailInput && ["complete", "partial"].includes(quality.status)) {
        const { PLACE_DETAIL_ARTIFACT, MAX_PLACE_DETAIL_FILE_BYTES } = require("./lib/collection_place_detail_reuse.cjs");
        const artifact = manifest.naverPlaceDetailArtifact, file = files.find(item => item.name === PLACE_DETAIL_ARTIFACT);
        if (artifact?.version !== 1 || !Number.isSafeInteger(artifact.count) || artifact.count < 0 || artifact.count > 20
          || !Number.isSafeInteger(artifact.bytes) || artifact.bytes < 1 || artifact.bytes > MAX_PLACE_DETAIL_FILE_BYTES
          || !/^[a-f0-9]{64}$/.test(artifact.sha256 || "") || !file || file.size !== artifact.bytes
          || crypto.createHash("sha256").update(await fs.readFile(path.join(directory, PLACE_DETAIL_ARTIFACT))).digest("hex") !== artifact.sha256
          || manifest.fileRoles?.naverPlaceDetails !== PLACE_DETAIL_ARTIFACT || !manifest.files?.includes(PLACE_DETAIL_ARTIFACT)) {
          throw fault("COLLECTION_PLACE_DETAIL_EVIDENCE_INVALID");
        }
      }
    }
    // Reserve the final directory exclusively. Publish the manifest last so a
    // partially transferred directory cannot appear as an accepted result.
    assertCanFinish();
    await fs.mkdir(destinationRoot, { recursive: true });
    const outputDir = path.join(destinationRoot, runId);
    try { await fs.mkdir(outputDir, { mode: 0o700 }); } catch (error) { if (error.code === "EEXIST") throw fault("COLLECTOR_RUN_ALREADY_EXISTS"); throw error; }
    for (const entry of await fs.readdir(directory)) if (entry !== "manifest.json") await fs.rename(path.join(directory, entry), path.join(outputDir, entry));
    manifest.outputDir = outputDir;
    manifest.collectionQuality = quality;
    assertCanFinish();
    await fs.writeFile(path.join(outputDir, "manifest.json"), JSON.stringify(manifest, null, 2), { flag: "wx", mode: 0o600 });
    assertCanFinish();
    return { manifest, runId, collectionQuality: quality };
  }

  async function run({ keyword, env: suppliedEnv = {}, payload = {}, jobId = crypto.randomUUID(), onChild = () => {}, isCancelled = () => false, context = {} }) {
    await initialize();
    if (!ID.test(jobId) || typeof keyword !== "string" || !keyword.trim() || keyword.length > 160 || /[\x00-\x1f]/.test(keyword)
      || !/^\d{4}-\d{2}-\d{2}$/.test(suppliedEnv.CHECK_IN || "")) throw fault("COLLECTOR_JOB_INVALID", 400);
    const trigger = payload.trigger || (suppliedEnv.SCHEDULED_COLLECTION === "1" || payload.scheduledCollection === true ? "scheduled" : "manual");
    if (!["manual", "scheduled"].includes(trigger) || (payload.workerKey !== undefined && payload.workerKey !== "web")
      || (suppliedEnv.SCHEDULED_COLLECTION !== undefined && (suppliedEnv.SCHEDULED_COLLECTION === "1") !== (trigger === "scheduled"))
      || (payload.scheduledCollection !== undefined && payload.scheduledCollection !== (trigger === "scheduled"))
      || (suppliedEnv.DAY_USE_MODE !== undefined && !["inspect", "lodging_only", "detail"].includes(suppliedEnv.DAY_USE_MODE))) throw fault("COLLECTOR_JOB_INVALID", 400);
    const queueDeadline = payload.queueDeadline;
    if (queueDeadline != null && (trigger !== "scheduled" || !Number.isSafeInteger(queueDeadline) || queueDeadline <= 0)) throw fault("COLLECTOR_QUEUE_DEADLINE_INVALID", 400);
    const assertWithinSchedule = () => { if (queueDeadline != null && now() >= queueDeadline) throw fault("COLLECTOR_QUEUE_DEADLINE"); };
    assertWithinSchedule();
    const runtime = { stopCode: null, child: null, closed: false, killTimer: null, stop(code) {
      this.stopCode = code === "COLLECTOR_PROVIDER_BLOCKED" ? code : (this.stopCode || code);
      if (this.child && !this.closed) {
        try { this.child.kill("SIGTERM"); } catch {}
        this.killTimer ||= setTimeout(() => { if (!this.closed) { try { this.child.kill("SIGKILL"); } catch {} } }, 2500);
        this.killTimer.unref?.();
      }
    } };
    await lock(async () => {
      if (state.halted) throw fault(state.halted.code);
      if (active || state.active) throw fault("COLLECTOR_WEB_BUSY");
      state.active = { jobId, startedAt: new Date().toISOString() }; active = runtime;
      try { await persist(); } catch { active = null; throw fault("COLLECTOR_WEB_STATE_WRITE_FAILED"); }
    });
    let cancellationTimer, timeoutTimer, childDone, blocked = false, blockedWork = Promise.resolve(), retainedDirectory;
    try {
      if (isCancelled()) throw fault("CRAWL_CANCELLED", 499);
      const disk = await fs.statfs(base);
      if (Number(disk.bavail) * Number(disk.bsize) <= 200 * 1024 * 1024) throw fault("COLLECTOR_DISK_LOW");
      retainedDirectory = await fs.mkdtemp(path.join(base, "job-"));
      const locations = Object.fromEntries(["data", "outputs", "config", "tmp"].map(name => [name, path.join(retainedDirectory, name)]));
      await Promise.all(Object.values(locations).map(dir => fs.mkdir(dir, { mode: 0o700 })));
      const historical = context.historicalBookingBusinesses || [];
      if (!Array.isArray(historical) || historical.some(item => !item || Object.keys(item).length !== 2
        || typeof item.placeId !== "string" || typeof item.businessId !== "string"
        || !/^[1-9]\d{0,19}$/.test(item.placeId) || !/^[1-9]\d{0,19}$/.test(item.businessId))
        || Buffer.byteLength(JSON.stringify(historical)) > 900000) throw fault("COLLECTOR_CONTEXT_INVALID");
      const contextFile = path.join(locations.config, "historical-booking-businesses.json");
      await fs.writeFile(contextFile, JSON.stringify(historical), { flag: "wx", mode: 0o600 });
      let placeDetailInputFile = null, placeDetailInput = null;
      if (Object.hasOwn(context, "placeDetailReuse")) {
        try {
          const { placeDetailScopeForJob, validatePlaceDetailInput, MAX_PLACE_DETAIL_BYTES } = require("./lib/collection_place_detail_reuse.cjs");
          const scope = placeDetailScopeForJob({ keyword, workerKey: "web", trigger, env: suppliedEnv, payload });
          const input = scope && validatePlaceDetailInput(context.placeDetailReuse, scope);
          if (!input) throw new Error();
          const bytes = Buffer.from(JSON.stringify(input));
          if (bytes.length > MAX_PLACE_DETAIL_BYTES) throw new Error();
          const storage = await fs.statfs(locations.config);
          if (Number(storage.bavail) * Number(storage.bsize) < 200 * 1024 * 1024 + bytes.length) throw fault("COLLECTOR_DISK_LOW");
          placeDetailInputFile = path.join(locations.config, "place-detail-reuse-input-v1.json");
          await fs.writeFile(placeDetailInputFile, bytes, { flag: "wx", mode: 0o600 });
          placeDetailInput = JSON.parse(bytes.toString("utf8"));
        } catch (error) {
          if (error.code === "COLLECTOR_DISK_LOW") throw error;
          throw fault("COLLECTOR_PLACE_DETAIL_INPUT_FAILED");
        }
      }
      const token = crypto.randomBytes(12).toString("hex").replace(/[0-9a-f]/g, value => String.fromCharCode(97 + parseInt(value, 16)));
      const observed = new Date(Date.now() + 9 * 3600000).toISOString();
      const stamp = observed.slice(0, 10).replaceAll("-", "") + "_" + observed.slice(11, 19).replaceAll(":", "");
      const env = Object.fromEntries(Object.entries(suppliedEnv).filter(([key, value]) => RUNTIME_KEYS.has(key.toUpperCase()) && typeof value === "string"));
      if (/^srv-[a-z0-9]+$/.test(suppliedEnv.RENDER_SERVICE_ID || "")) env.RENDER_SERVICE_ID = suppliedEnv.RENDER_SERVICE_ID;
      Object.assign(env, collectionEnv(suppliedEnv));
      for (const key of Object.keys(env)) if (SPEED_KEYS.test(key)) delete env[key];
      Object.assign(env, { DATA_DIR: locations.data, OUTPUTS_DIR: locations.outputs, CONFIG_DIR: locations.config, TMPDIR: locations.tmp, TMP: locations.tmp, TEMP: locations.tmp,
        HISTORY_BOOKING_BUSINESS_CONTEXT_FILE: contextFile, COLLECTOR_WEB_RUNTIME: "1", COLLECTOR_WORKER_RUNTIME: "0", COLLECTOR_WORKER_KEY: "web",
        COLLECTOR_TRIGGER: trigger, COLLECTOR_ENGINE: "operating-web-v2", COLLECTOR_JOB_ID: jobId, COLLECTOR_RUN_TOKEN: token,
        SCHEDULED_COLLECTION: trigger === "scheduled" ? "1" : "0", NAVER_REQUEST_PACING_ENABLED: "0", RUN_STAMP: stamp });
      if (placeDetailInputFile) env.COLLECTOR_PLACE_DETAIL_REUSE_FILE = placeDetailInputFile;
      if (runtime.stopCode || isCancelled()) throw fault(runtime.stopCode || "CRAWL_CANCELLED");
      assertWithinSchedule();
      const child = spawnImpl(process.execPath, [path.join(root, "scripts", "gyeongnam_glamping_crawl.cjs"), keyword],
        { cwd: root, env, stdio: ["ignore", "pipe", "pipe"], windowsHide: true, shell: false });
      runtime.child = child;
      const finished = childDone = new Promise((resolve, reject) => {
        child.once("error", () => { runtime.closed = true; reject(fault("COLLECTOR_CRAWL_FAILED")); });
        child.once("close", (code, signal) => { runtime.closed = true; resolve({ code, signal }); });
      });
      finished.catch(() => {});
      let tail = "";
      const decoder = new StringDecoder("utf8");
      child.stdout?.on("data", chunk => {
        tail += typeof chunk === "string" ? chunk : decoder.write(chunk);
        const lines = tail.split(/\r?\n/); tail = lines.pop().slice(-4096);
        for (const line of lines) {
          if (line === "COLLECTOR_PROVIDER_BLOCKED" && !blocked) {
            blocked = true;
            blockedWork = halt("COLLECTOR_PROVIDER_BLOCKED").then(() => onProviderBlocked());
            blockedWork.catch(() => runtime.stop("COLLECTOR_PROVIDER_BLOCKED"));
          } else if (PROGRESS.test(line)) { try { onProgress(`${line}\n`); } catch {} }
          else {
            const progress = parseCollectionProgressLine(line);
            if (progress) { try { onProgress(`${COLLECTOR_PROGRESS_PREFIX}${JSON.stringify(progress)}\n`); } catch {} }
          }
        }
      });
      const startupFailure = startupFailureReader();
      child.stderr?.on("data", chunk => startupFailure.write(chunk));
      onChild(child);
      cancellationTimer = setInterval(() => { if (isCancelled()) runtime.stop("CRAWL_CANCELLED"); }, 200);
      timeoutTimer = setTimeout(() => runtime.stop("COLLECTOR_WEB_TIMEOUT"), 12 * 60 * 60 * 1000);
      cancellationTimer.unref?.(); timeoutTimer.unref?.();
      const outcome = await finished;
      await blockedWork;
      const assertCanFinish = () => {
        const stopped = runtime.stopCode || (isCancelled() ? "CRAWL_CANCELLED" : null);
        if (stopped) throw fault(stopped, stopped === "CRAWL_CANCELLED" ? 499 : 409);
      };
      assertCanFinish();
      if (outcome.signal) throw fault("COLLECTOR_CRAWL_FAILED");
      const startupCode = startupFailure.finish();
      if (outcome.code !== 0) {
        const outputs = await fs.readdir(locations.outputs).catch(error => {
          if (error.code === "ENOENT") return [];
          throw error;
        });
        // An early process failure has no manifest to validate. Only explicit
        // startup codes may replace the generic failure; stderr never approves
        // a result or overrides a nonempty receipt's strict validation.
        if (!outputs.length) throw fault(startupCode || "COLLECTOR_CRAWL_FAILED");
      }
      try { onProgress("Verifying collected outputs...\n"); } catch {}
      const result = await verify(locations.outputs, keyword, env, payload, jobId, token, outcome.code, assertCanFinish, placeDetailInput);
      assertCanFinish();
      if (result.collectionQuality.status === "blocked" && !blocked) {
        blocked = true; await halt("COLLECTOR_PROVIDER_BLOCKED"); await onProviderBlocked();
      }
      if (blocked && result.collectionQuality.status !== "blocked") throw fault("COLLECTOR_PROVIDER_BLOCKED");
      return result;
    } catch (error) {
      if (runtime.child && !runtime.closed) runtime.stop(blocked ? "COLLECTOR_PROVIDER_BLOCKED" : "COLLECTOR_WEB_FAILED");
      throw fault(blocked ? "COLLECTOR_PROVIDER_BLOCKED" : safeCode(error?.code), error?.statusCode || 503);
    } finally {
      clearInterval(cancellationTimer); clearTimeout(timeoutTimer);
      // Keep ownership until the child actually exits; a kill request alone
      // must not allow a second web collection to start.
      if (childDone && !runtime.closed) await childDone.catch(() => {});
      if (runtime.closed) clearTimeout(runtime.killTimer);
      try { onChild(null); } catch {}
      await lock(async () => {
        state.active = null;
        state.lastFinishedAt = new Date().toISOString();
        if (runtime.stopCode && runtime.stopCode !== "CRAWL_CANCELLED") state.halted ||= { code: safeCode(runtime.stopCode), at: state.lastFinishedAt };
        try { await persist(); } catch { state.halted = { code: "COLLECTOR_WEB_STATE_WRITE_FAILED", at: state.lastFinishedAt }; throw fault("COLLECTOR_WEB_STATE_WRITE_FAILED"); }
        finally { active = null; }
      });
    }
  }
  async function recover(input) {
    await initialize();
    return lock(async () => {
      if (active || state.active || state.halted) throw fault("COLLECTOR_RECOVERY_BUSY");
      return require("./operating_web_recovery.cjs").recoverRetainedWebResult({
        ...input, base, destinationRoot, validateOutputs, checkedTree,
        assertIdle: () => { if (active || state.active || state.halted) throw fault("COLLECTOR_RECOVERY_BUSY"); }
      });
    });
  }
  return { initialize, status, halt, resetHalt, reviewHold, run, recover };
}

module.exports = { createOperatingWebCollector };
