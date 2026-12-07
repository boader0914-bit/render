"use strict";

const { spawn } = require("node:child_process");
const { createHash, randomBytes } = require("node:crypto");
const { constants } = require("node:fs");
const fs = require("node:fs/promises");
const path = require("node:path");
const { isDeepStrictEqual } = require("node:util");
const { parseVerifiedDecember } = require("./keyword_monthly_verified_december.cjs");
const { readVerifiedMonthlySnapshot } = require("./keyword_monthly_verified_periods.cjs");

const DIRECTORY = "keyword-monthly-verified-december-v1";
const MAX_BYTES = 256 * 1024;
const ACTIVE_KEYWORDS = new Set([
  "가평글램핑", "포천글램핑", "경남글램핑", "사천글램핑", "서울근교글램핑", "대전글램핑"
]);
const HEX_SHA = /^[a-f0-9]{64}$/;
const RUN_ID = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,199}$/;
const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z$/;
const ERROR_CODE = "KEYWORD_MONTHLY_VERIFIED_DECEMBER_STORE_INVALID";

function need(valid, code = ERROR_CODE) {
  if (!valid) throw Object.assign(new Error(code), { code });
}

function hash(input) {
  return createHash("sha256").update(input).digest("hex");
}

function timestamp(value) {
  need(typeof value === "string" && TIMESTAMP.test(value));
  const ms = Date.parse(value);
  need(Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 19) === value.slice(0, 19));
  return ms;
}

function runIdValid(value) {
  return typeof value === "string" && RUN_ID.test(value) && !value.includes("..");
}

function object(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

function privateFile(stat) {
  return stat.isFile() && stat.nlink === 1n && (process.platform === "win32"
    || ((stat.mode & 0o777n) === 0o600n && stat.uid === BigInt(process.getuid())));
}

function sameIdentity(left, right) {
  return left.dev === right.dev && left.ino === right.ino;
}

async function openDirectory(dataDir) {
  need(path.isAbsolute(dataDir));
  const operations = path.join(dataDir, "operations");
  const directory = path.join(operations, DIRECTORY);
  const paths = [dataDir, operations, directory];
  const stats = await Promise.all(paths.map(file => fs.lstat(file, { bigint: true })));
  need(stats.every(stat => stat.isDirectory()));
  need(process.platform === "win32" || ((stats[2].mode & 0o077n) === 0n && stats[2].uid === BigInt(process.getuid())));
  const verify = async () => {
    const next = await Promise.all(paths.map(file => fs.lstat(file, { bigint: true })));
    need(next.every((stat, index) => stat.isDirectory() && sameIdentity(stat, stats[index])));
  };
  return { directory, verify };
}

function parseState(text) {
  const report = parseVerifiedDecember(text);
  const raw = JSON.parse(text);
  const refresh = Object.hasOwn(raw, "refreshState") ? raw.refreshState : { initialCapturedAt: report.capturedAt, watermarks: {} };
  need(object(refresh) && object(refresh.watermarks));
  const initial = timestamp(refresh.initialCapturedAt);
  need(initial <= timestamp(report.capturedAt));
  const watermarks = Object.fromEntries(Object.entries(refresh.watermarks).map(([keyword, watermark]) => {
    need(ACTIVE_KEYWORDS.has(keyword) && object(watermark) && runIdValid(watermark.runId)
      && timestamp(watermark.dbCompletedAt) > initial && (!Object.hasOwn(watermark, "adopted") || typeof watermark.adopted === "boolean"));
    return [keyword, { dbCompletedAt: watermark.dbCompletedAt, runId: watermark.runId, ...(typeof watermark.adopted === "boolean" ? { adopted: watermark.adopted } : {}) }];
  }));
  return { sha256: hash(text), initialCapturedAt: refresh.initialCapturedAt, watermarks, reports: report.reports, raw };
}

async function readState(dataDir, location) {
  await location.verify();
  const report = path.join(location.directory, "report.json");
  const first = await fs.lstat(report, { bigint: true });
  need(privateFile(first));
  const text = await readVerifiedMonthlySnapshot(dataDir, DIRECTORY);
  need(typeof text === "string");
  const after = await fs.lstat(report, { bigint: true });
  need(privateFile(after) && sameIdentity(first, after) && first.size === after.size
    && first.mtimeNs === after.mtimeNs && first.ctimeNs === after.ctimeNs);
  await location.verify();
  return parseState(text);
}

async function readVerifiedDecemberState({ dataDir }) {
  try {
    const { raw, ...state } = await readState(dataDir, await openDirectory(dataDir));
    return state;
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

function flock(handle) {
  return new Promise((resolve, reject) => {
    const child = spawn("/usr/bin/flock", ["-n", "-E", "75", "3"], {
      stdio: ["ignore", "ignore", "ignore", handle.fd],
      timeout: 2_000
    });
    const failed = () => reject(Object.assign(new Error("KEYWORD_MONTHLY_VERIFIED_DECEMBER_FLOCK_UNAVAILABLE"), {
      code: "KEYWORD_MONTHLY_VERIFIED_DECEMBER_FLOCK_UNAVAILABLE"
    }));
    child.once("error", failed);
    child.once("close", code => {
      if (code === 0 || code === 75) resolve(code === 0);
      else failed();
    });
  });
}

async function withExclusiveWriter(location, write) {
  await location.verify();
  const file = path.join(location.directory, "report-write.lock");
  // flock locks an open file description. The inherited child fd and our fd
  // share it, so the lock lasts until we close and survives no process exit.
  if (process.platform === "linux") {
    const handle = await fs.open(file,
      constants.O_CREAT | constants.O_RDWR | (constants.O_NOFOLLOW || 0) | (constants.O_NONBLOCK || 0), 0o600);
    try {
      const before = await handle.stat({ bigint: true });
      need(privateFile(before) && before.size === 0n);
      if (!await flock(handle)) return { status: "busy" };
      const present = await fs.lstat(file, { bigint: true });
      need(privateFile(present) && sameIdentity(before, present));
      await location.verify();
      return await write();
    } finally {
      await handle.close();
    }
  }
  // Windows is used for local validation. Linux production uses the
  // kernel-released lock above and never removes its lock inode.
  need(process.platform === "win32", "KEYWORD_MONTHLY_VERIFIED_DECEMBER_FLOCK_UNAVAILABLE");
  let handle;
  try {
    handle = await fs.open(file, "wx", 0o600);
  } catch (error) {
    if (error.code === "EEXIST") return { status: "busy" };
    throw error;
  }
  try {
    await location.verify();
    return await write();
  } finally {
    await handle.close();
    await fs.unlink(file);
  }
}

function adoptProducts(candidate, options, previous, completed, initial) {
  const { keyword, products, runId, dbCompletedAt, capturedAt, sourceSha256, indexedRows, auditChecks } = options;
  const captured = timestamp(capturedAt);
  need(captured >= completed && captured > initial && typeof sourceSha256 === "string" && HEX_SHA.test(sourceSha256)
    && Number.isSafeInteger(indexedRows) && indexedRows >= previous.indexedRows
    && Number.isSafeInteger(auditChecks) && auditChecks > 0
    && Number.isSafeInteger(previous.auditChecks + auditChecks));
  if (captured > timestamp(previous.capturedAt)) candidate.capturedAt = capturedAt;
  candidate.indexedRows = indexedRows;
  candidate.auditChecks = previous.auditChecks + auditChecks;
  candidate.sourceSha256 = hash(JSON.stringify([previous.sourceSha256, keyword, runId, dbCompletedAt, sourceSha256]));
  const row = candidate.reports.findIndex(item => item.keyword === keyword);
  need(row >= 0);
  candidate.reports[row] = { keyword, products };
  const verified = parseVerifiedDecember(JSON.stringify(candidate)).reports[row];
  const capturedDay = new Date(captured + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  for (const kind of ["lodging", "dayuse"]) {
    const previousDay = previous.reports[row].products[kind].latestAdoptedDay;
    const updatedDay = verified.products[kind].latestAdoptedDay;
    need(updatedDay === null || updatedDay <= capturedDay);
    need(previousDay === null || updatedDay !== null && updatedDay >= previousDay);
  }
  // Only the allowed product fields are written for this keyword.
  candidate.reports[row] = verified;
  return row;
}

async function writeCandidate(dataDir, location, candidate, previousSha, canPublish) {
  const bytes = Buffer.from(JSON.stringify(candidate));
  need(bytes.length <= MAX_BYTES);
  const expected = hash(bytes);
  parseState(bytes.toString("utf8"));
  const temporary = path.join(location.directory, ".report-" + randomBytes(16).toString("hex") + ".tmp");
  const temp = await fs.open(temporary, "wx", 0o600);
  try {
    try {
      await temp.writeFile(bytes);
      await temp.sync();
      need(privateFile(await temp.stat({ bigint: true })));
    } finally {
      await temp.close();
    }
    // Verify the expected report again in the exclusive promotion section.
    if ((await readState(dataDir, location)).sha256 !== previousSha) return { status: "stale" };
    await location.verify();
    if (await canPublish() !== true) return { status: "deferred" };
    await fs.rename(temporary, path.join(location.directory, "report.json"));
    if (process.platform !== "win32") {
      const parent = await fs.open(location.directory, constants.O_RDONLY | (constants.O_DIRECTORY || 0));
      try { await parent.sync(); } finally { await parent.close(); }
    }
    need((await readState(dataDir, location)).sha256 === expected,
      "KEYWORD_MONTHLY_VERIFIED_DECEMBER_WRITE_READBACK_FAILED");
    return { sha256: expected };
  } finally {
    await fs.unlink(temporary).catch(error => { if (error.code !== "ENOENT") throw error; });
  }
}

async function publishVerifiedDecemberRow(options) {
  const { dataDir, expectedSha256, keyword, runId, dbCompletedAt, adopted, canPublish = async () => true } = options;
  need(typeof expectedSha256 === "string" && HEX_SHA.test(expectedSha256)
    && ACTIVE_KEYWORDS.has(keyword) && runIdValid(runId) && typeof adopted === "boolean" && typeof canPublish === "function");
  const completed = timestamp(dbCompletedAt);
  const location = await openDirectory(dataDir);
  return withExclusiveWriter(location, async () => {
    const state = await readState(dataDir, location);
    if (state.sha256 !== expectedSha256) return { status: "stale", sha256: state.sha256 };
    const initial = timestamp(state.initialCapturedAt);
    const previousMark = state.watermarks[keyword];
    if (completed <= initial || previousMark && (runId === previousMark.runId
      || completed <= timestamp(previousMark.dbCompletedAt))) {
      return { status: "ignored", sha256: state.sha256 };
    }
    const candidate = {
      ...state.raw,
      reports: [...state.raw.reports],
      refreshState: { initialCapturedAt: state.initialCapturedAt, watermarks: {
        ...state.watermarks,
        [keyword]: { dbCompletedAt, runId, adopted }
      } }
    };
    const index = adopted ? adoptProducts(candidate, options, state.raw, completed, initial) : -1;
    need(candidate.reports.every((row, position) => position === index || isDeepStrictEqual(row, state.raw.reports[position])));
    const written = await writeCandidate(dataDir, location, candidate, state.sha256, canPublish);
    return written.status ? written : { status: adopted ? "published" : "watermarked", ...written };
  });
}

module.exports = { readVerifiedDecemberState, publishVerifiedDecemberRow };
