"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");
const { constants } = require("node:fs");
const { createHash } = require("node:crypto");
const { gunzip } = require("node:zlib");
const { promisify } = require("node:util");
const { inspectManifest } = require("../daily_collection_quality.cjs");
const {
  PLACE_DETAIL_ARTIFACT, PLACE_DETAIL_VERSION, MAX_PLACE_DETAIL_BYTES, MAX_PLACE_DETAIL_FILE_BYTES,
  isPlaceDetailKeyword, kstDay, placeDetailScope, samePlaceDetailScope, validatePlaceDetailInput,
  validSource, validatePlaceDetailCoverage,
} = require("./collection_place_detail_reuse.cjs");

const unzip = promisify(gunzip);
const MAX_MANIFEST_BYTES = 1024 * 1024;
const SAFE_RUN_ID = /^[a-z0-9][a-z0-9_-]{0,159}$/i;
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
const cannotReuse = () => Object.assign(new Error("Verified booking detail evidence unavailable"), {
  code: "COLLECTION_PLACE_DETAIL_EVIDENCE_INVALID", statusCode: 503,
});

async function readBoundedFile(file, cap) {
  const before = await fs.lstat(file);
  if (!before.isFile() || before.nlink !== 1 || before.size < 1 || before.size > cap) throw cannotReuse();
  const handle = await fs.open(file, constants.O_RDONLY | (constants.O_NOFOLLOW || 0));
  try {
    const opened = await handle.stat();
    if (!opened.isFile() || opened.nlink !== 1 || opened.ino !== before.ino || opened.dev !== before.dev || opened.size !== before.size) throw cannotReuse();
    const bytes = Buffer.alloc(opened.size);
    let offset = 0;
    while (offset < bytes.length) {
      const { bytesRead } = await handle.read(bytes, offset, bytes.length - offset, offset);
      if (!bytesRead) throw cannotReuse();
      offset += bytesRead;
    }
    const after = await handle.stat();
    if (after.size !== opened.size || after.mtimeMs !== opened.mtimeMs || after.ctimeMs !== opened.ctimeMs) throw cannotReuse();
    return bytes;
  } finally {
    await handle.close();
  }
}

async function sourceCandidates(root, slot, scope, consumerAt) {
  const runDir = path.join(root, slot.runId);
  const ownDirectory = await fs.lstat(runDir);
  if (!ownDirectory.isDirectory() || (await fs.realpath(runDir)) !== runDir) throw cannotReuse();
  const bytes = await readBoundedFile(path.join(runDir, "manifest.json"), MAX_MANIFEST_BYTES);
  const manifest = JSON.parse(bytes.toString("utf8").replace(/^\uFEFF/, ""));
  const sourceScope = placeDetailScope(manifest);
  if (!samePlaceDetailScope(sourceScope, scope)) return [];
  if (!Object.hasOwn(manifest, "naverPlaceDetailArtifact")) return []; // pre-feature or no qualifying source rows
  const artifact = manifest.naverPlaceDetailArtifact;
  const finishedAt = Date.parse(slot.finishedAt), sourceStartedAt = Date.parse(manifest.startedAt);
  if (manifest.trigger !== "scheduled" || !manifest.scheduledCollection || manifest.workerKey !== slot.workerKey
      || manifest.keyword.normalize("NFKC").replace(/\s/g, "") !== slot.keyword.normalize("NFKC").replace(/\s/g, "")
      || !Number.isFinite(finishedAt) || !Number.isFinite(sourceStartedAt) || finishedAt >= consumerAt
      || inspectManifest(manifest, { ...scope, keyword: slot.keyword }).status !== slot.status
      || artifact?.version !== PLACE_DETAIL_VERSION || !Number.isSafeInteger(artifact.count) || artifact.count < 0 || artifact.count > 20
      || !Number.isSafeInteger(artifact.bytes) || artifact.bytes < 1 || artifact.bytes > MAX_PLACE_DETAIL_FILE_BYTES
      || typeof artifact.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(artifact.sha256)
      || manifest.fileRoles?.naverPlaceDetails !== PLACE_DETAIL_ARTIFACT || !manifest.files?.includes(PLACE_DETAIL_ARTIFACT)) throw cannotReuse();
  const packed = await readBoundedFile(path.join(runDir, PLACE_DETAIL_ARTIFACT), MAX_PLACE_DETAIL_FILE_BYTES);
  if (packed.length !== artifact.bytes || sha256(packed) !== artifact.sha256) throw cannotReuse();
  const decoded = await unzip(packed, { maxOutputLength: MAX_PLACE_DETAIL_BYTES });
  const input = validatePlaceDetailInput(JSON.parse(decoded.toString("utf8")), scope);
  if (!input || input.entries.length !== artifact.count) throw cannotReuse();
  const carried = new Set((manifest.naverPlaceDetailReuse?.reused || []).map(entry => entry.placeId));
  for (const entry of input.entries) {
    const observed = Date.parse(entry.observedAt);
    const originalCoverage = manifest.productCoverage?.targets?.filter(target => target.businessId === entry.bookingResult.bookingBusinessId);
    if (entry.sourceRunId !== slot.runId || entry.workerKey !== slot.workerKey || carried.has(entry.placeId)
        || observed < sourceStartedAt || observed > finishedAt || observed >= consumerAt || originalCoverage?.length !== 1
        || JSON.stringify(originalCoverage[0]) !== JSON.stringify(entry.bookingResult.collectionProductCoverage)) throw cannotReuse();
  }
  return input.entries;
}

// The rotation scheduler serializes its slots. Only already committed results
// from that day can be donors. There is no mutable cache file or lifetime job.
async function readCommittedPlaceDetails({ outputsDir, slots, slotId, scope, observedAt }) {
  const consumerAt = Date.parse(observedAt);
  const current = slots.find(slot => slot.id === slotId && slot.status === "running");
  if (!current || !Number.isSafeInteger(current.index) || current.index < 0 || current.index >= 6
      || current.id !== `rotation_${scope.checkIn}_${current.index + 1}`
      || !isPlaceDetailKeyword(current.keyword) || kstDay(observedAt) !== scope.checkIn) throw cannotReuse();
  const byPlace = new Map();
  let bytes = Buffer.byteLength(JSON.stringify({ scope, entries: [] }));
  const earlier = slots.filter(slot => Number.isSafeInteger(slot.index) && slot.index >= 0
    && slot.index < current.index && slot.day === scope.checkIn
    && slot.id === `rotation_${scope.checkIn}_${slot.index + 1}`
    && (slot.status === "complete" || (slot.status === "partial" && slot.continuation?.decision === "continue"))
    && slot.collectionQuality?.status === slot.status && isPlaceDetailKeyword(slot.keyword) && SAFE_RUN_ID.test(slot.runId || ""))
    .sort((a, b) => Date.parse(a.finishedAt) - Date.parse(b.finishedAt));
  try {
    if (earlier.length > 6) throw cannotReuse();
    if (earlier.length) {
      const root = await fs.realpath(outputsDir);
      for (const slot of earlier) {
        for (const entry of await sourceCandidates(root, slot, scope, consumerAt)) {
          if (byPlace.has(entry.placeId)) continue;
          bytes += Buffer.byteLength(JSON.stringify(entry)) + 1;
          if (bytes > MAX_PLACE_DETAIL_BYTES) throw cannotReuse();
          byPlace.set(entry.placeId, entry);
        }
      }
    }
  } catch {
    // Damaged/oversized candidate evidence must never silently become a fresh
    // retry of an already observed provider operation.
    throw cannotReuse();
  }
  const input = validatePlaceDetailInput({ scope, entries: [...byPlace.values()] }, scope);
  if (!input) throw cannotReuse();
  return input;
}

function manifestPlaceDetailOrigins(manifest) {
  const result = new Map();
  if (!Object.hasOwn(manifest || {}, "naverPlaceDetailReuse")) return result;
  const record = manifest.naverPlaceDetailReuse;
  const scope = placeDetailScope(manifest);
  if (!scope || record?.version !== PLACE_DETAIL_VERSION || !Array.isArray(record.reused)
      || !record.reused.length || record.reused.length > 20) return null;
  for (const entry of record.reused) {
    if (!validSource(entry, scope) || result.has(entry.placeId) || Date.parse(entry.observedAt) > Date.parse(manifest.startedAt)
        || !Number.isFinite(Date.parse(manifest.startedAt))
        || !validatePlaceDetailCoverage(entry.coverage, scope, entry.businessId)) return null;
    result.set(entry.placeId, entry);
  }
  return result;
}

function assertConsumedPlaceDetails(manifest, input, runId) {
  const used = manifestPlaceDetailOrigins(manifest);
  if (!used || (!input && (used.size || Object.hasOwn(manifest || {}, "naverPlaceDetailArtifact")))) throw cannotReuse();
  if (!used.size) return;
  if (!SAFE_RUN_ID.test(runId || "") || !samePlaceDetailScope(input.scope, placeDetailScope(manifest))) throw cannotReuse();
  const allowed = new Map(input.entries.map(entry => [entry.placeId, entry]));
  for (const [placeId, use] of used) {
    const source = allowed.get(placeId);
    if (!source || source.sourceRunId === runId
        || use.sourceRunId !== source.sourceRunId || use.workerKey !== source.workerKey || use.observedAt !== source.observedAt
        || use.businessId !== source.bookingResult.bookingBusinessId
        || JSON.stringify(use.coverage) !== JSON.stringify(source.bookingResult.collectionProductCoverage)) throw cannotReuse();
  }
}

module.exports = { assertConsumedPlaceDetails, manifestPlaceDetailOrigins, readCommittedPlaceDetails };
