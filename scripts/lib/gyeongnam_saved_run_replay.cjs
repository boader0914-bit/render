"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");
const { createHash } = require("node:crypto");

const runId = "gyeongnam_web_nalebceadkbalgfgnmhpooon_glamping_20261220_133526";
const manifestSha256 = "f27150df03b4c93a47d144b0d011e4d83818f7976f3a708c3f2da5ff6aca0717";
const failedReceiptSha256 = "5193be07fe5a2e311821416df89caedf137ccbcd1c4602de74c3ff5b83f5366d";
const archiveSha256 = "1ab0d9f8b654d706936d17c6b7cb556a00f6ea7c2eb191d51a12924b94afad0c";
const plan = Object.freeze({ keyword: "경남글램핑", searchMode: "keyword", checkIn: "2026-12-20", checkOut: "2027-01-03",
  bookingRangeDays: 15, detailRankRanges: "1-10", collectionMode: "precision", collectionPurpose: "revenue_detail",
  dayUseMode: "inspect", productMode: "all" });
const intentName = "gyeongnam-20261220-133526-db-replay.json";
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
const fault = code => Object.assign(new Error(code), { code, retryable: false });

async function readVerified(file, maximum) {
  const a = await fs.lstat(file, { bigint: true });
  if (!a.isFile() || a.nlink !== 1n || a.size > BigInt(maximum) || await fs.realpath(file) !== file) {
    throw fault("COLLECTION_REVIEWED_REPLAY_FILE_INVALID");
  }
  const bytes = await fs.readFile(file);
  const b = await fs.lstat(file, { bigint: true });
  if (bytes.length > maximum || BigInt(bytes.length) !== a.size ||
      !["size", "mtimeNs", "ctimeNs", "dev", "ino"].every(key => a[key] === b[key])) {
    throw fault("COLLECTION_REVIEWED_REPLAY_FILE_CHANGED");
  }
  return bytes;
}

async function readIntent(dataDir) {
  const file = path.resolve(dataDir, "operations", "collection-postprocess-recovery", intentName);
  let bytes;
  try { bytes = await readVerified(file, 2048); }
  catch (error) { if (error.code === "ENOENT") return false; throw error; }
  const v = JSON.parse(bytes);
  if (!v || Object.keys(v).length !== 4 || v.runId !== runId || v.manifestSha256 !== manifestSha256 ||
      v.failedReceiptSha256 !== failedReceiptSha256 || v.archiveSha256 !== archiveSha256) {
    throw fault("COLLECTION_REVIEWED_REPLAY_INTENT_INVALID");
  }
  return true;
}

async function verifyFailedReceipt(historyDir) {
  const file = path.join(historyDir, "collection_postprocess", "runs", `${sha256(runId)}.json`);
  if (sha256(await readVerified(file, 64 * 1024)) !== failedReceiptSha256) {
    throw fault("COLLECTION_REVIEWED_REPLAY_RECEIPT_CHANGED");
  }
}

async function verifyArchive(runDir) {
  if (!runDir || path.basename(runDir) !== runId || await fs.realpath(runDir) !== runDir) {
    throw fault("COLLECTION_REVIEWED_REPLAY_RUN_INVALID");
  }
  const manifestBytes = await readVerified(path.join(runDir, "manifest.json"), 1024 * 1024);
  if (sha256(manifestBytes) !== manifestSha256) throw fault("COLLECTION_REVIEWED_REPLAY_MANIFEST_CHANGED");
  const manifest = JSON.parse(manifestBytes.toString("utf8").replace(/^\uFEFF/, ""));
  if (!Object.entries(plan).every(([key, value]) => manifest[key] === value) || manifest.webCollection !== true ||
      manifest.scheduledCollection === true || manifest.collectionQuality?.status !== "complete" ||
      manifest.requestPacing?.guardEnabled !== true || !Number.isFinite(Date.parse(manifest.collectedAt))) {
    throw fault("COLLECTION_REVIEWED_REPLAY_SCOPE_CHANGED");
  }
  const files = [...new Set([...manifest.files, ...manifest.detailJsonFiles.map(row => row.file)])].sort();
  const fingerprints = [];
  if (files.length !== 11) throw fault("COLLECTION_REVIEWED_REPLAY_ARTIFACTS_CHANGED");
  for (const file of files) {
    if (typeof file !== "string" || file.length > 220 || /[\\:\x00-\x1f]/u.test(file) ||
        file.split("/").some(part => !part || part === "." || part === "..")) {
      throw fault("COLLECTION_REVIEWED_REPLAY_FILE_INVALID");
    }
    const bytes = await readVerified(path.join(runDir, file), 16 * 1024 * 1024);
    fingerprints.push([file, bytes.length, sha256(bytes)]);
  }
  if (sha256(JSON.stringify(fingerprints)) !== archiveSha256) throw fault("COLLECTION_REVIEWED_REPLAY_ARTIFACTS_CHANGED");
  return manifest;
}

module.exports = { runId, manifestSha256, failedReceiptSha256, plan, readIntent, verifyFailedReceipt, verifyArchive };
