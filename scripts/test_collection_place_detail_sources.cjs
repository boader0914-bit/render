"use strict";

const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { gzipSync } = require("node:zlib");
const { PLACE_DETAIL_ARTIFACT, placeDetailScope } = require("./lib/collection_place_detail_reuse.cjs");
const {
  assertConsumedPlaceDetails, manifestPlaceDetailOrigins, readCommittedPlaceDetails
} = require("./lib/collection_place_detail_sources.cjs");

const day = "2026-11-29";
const observedAt = "2026-11-28T20:00:00.000Z"; // 05:00 on the rotation day in Seoul
const scopeInput = {
  checkIn: day, checkOut: "2026-12-28", adults: 2, bookingRangeDays: 30,
  searchMode: "keyword", productMode: "all", dayUseMode: "inspect",
  collectionMode: "precision", collectionPurpose: "revenue_detail", detailRankRanges: "1-20",
  trigger: "scheduled", scheduledCollection: true
};
const scope = placeDetailScope({ ...scopeInput, keyword: "서울근교글램핑", workerKey: "web" });

function slot(index, keyword, workerKey, overrides = {}) {
  return {
    id: "rotation_" + day + "_" + index, day, index: index - 1, keyword, workerKey,
    runId: "run_" + index, status: "complete", collectionQuality: { status: "complete" },
    finishedAt: index === 1 ? "2026-11-28T16:15:00.000Z" : "2026-11-28T17:15:00.000Z",
    ...overrides
  };
}

function sourceFor(row, placeId, businessId) {
  const first = row.index === 0;
  const startedAt = first ? "2026-11-28T16:00:00.000Z" : "2026-11-28T17:00:00.000Z";
  const days = Array.from({ length: 30 }, (_, index) => ({
    date: new Date(Date.UTC(2026, 10, 29 + index)).toISOString().slice(0, 10),
    eligible: 1, queried: 1, succeeded: 1, failed: 0, truncated: 0
  }));
  const coverage = {
    businessId, discovered: 1, eligible: 1, excluded: 0, queried: 1, truncated: 0, productListComplete: true,
    dayUseMode: "inspect", dayUsePresence: "absent", dayUseExcludedByMode: 0, dayUseSchedulesRequested: false,
    expectedDays: 30, days
  };
  const dailyDetails = days.map(({ date }) => ({
    date, calculationVersion: "booking-observation-v3", productDetails: [{ itemId: "1", date, stock: 1, bookingCount: 0 }]
  }));
  const entry = {
    placeId, workerKey: row.workerKey, sourceRunId: row.runId,
    observedAt: first ? "2026-11-28T16:04:00.000Z" : "2026-11-28T17:04:00.000Z",
    bookingResult: {
      bookingBusinessId: businessId, status: "성공", dayUseMode: "inspect", nightItemCount: 1, dayUseItemCount: 0,
      unknownItemCount: 0, itemDetails: dailyDetails[0].productDetails,
      weekly: { requestedDays: 30, calculationVersion: "booking-observation-v3", dates: dailyDetails, productDetails: dailyDetails.flatMap(day => day.productDetails) },
      collectionProductCoverage: coverage
    }
  };
  const manifest = {
    ...scopeInput, schemaVersion: 2, webCollection: row.workerKey === "web", workerKey: row.workerKey, keyword: row.keyword, startedAt,
    collectionProfileFlags: { collectBookingStock: true }, naverAttemptedQueries: [{ status: 200 }],
    counts: {
      naverOverall: 1, naverBookingStockEligible: 1, naverBookingStockChecked: 1, naverBookingStockSucceeded: 1,
      naverOtaObservationChecked: 1, naverOtaBlocked: 0, naverOtaFailed: 0,
      naverScheduleRequested: 30, naverScheduleSucceeded: 30, naverScheduleFailed: 0, naverScheduleBlocked: 0
    },
    productCoverage: { version: 1, targets: [coverage], discovered: 1, eligible: 1, excluded: 0, queried: 1, truncated: 0 }
  };
  return { row, manifest, entry };
}

async function saveSource(root, source, { omit = false, empty = false } = {}) {
  const dir = path.join(root, source.row.runId);
  await fs.mkdir(dir, { recursive: true });
  const manifest = structuredClone(source.manifest);
  if (!omit) {
    const artifact = gzipSync(Buffer.from(JSON.stringify({
      scope: placeDetailScope(source.manifest), entries: empty ? [] : [source.entry]
    })));
    manifest.files = [PLACE_DETAIL_ARTIFACT];
    manifest.fileRoles = { naverPlaceDetails: PLACE_DETAIL_ARTIFACT };
    manifest.naverPlaceDetailArtifact = {
      version: 1, bytes: artifact.length, count: empty ? 0 : 1, sha256: createHash("sha256").update(artifact).digest("hex")
    };
    await fs.writeFile(path.join(dir, PLACE_DETAIL_ARTIFACT), artifact);
  }
  await fs.writeFile(path.join(dir, "manifest.json"), JSON.stringify(manifest));
  return dir;
}

async function fixture(t) {
  const outputsDir = await fs.mkdtemp(path.join(os.tmpdir(), "naver-place-detail-test-"));
  t.after(() => fs.rm(outputsDir, { recursive: true, force: true }));
  const web = slot(1, "가평글램핑", "web");
  const bg = slot(2, "포천글램핑", "manual");
  const current = slot(5, "서울근교글램핑", "web", { status: "running" });
  const read = (slots = [web, bg, current], options = {}) => readCommittedPlaceDetails({
    outputsDir, slots, slotId: current.id, scope, observedAt, ...options
  });
  return { outputsDir, web, bg, current, read };
}

test("Web and BG can share the exact 30-day evidence with a later region, choosing the earliest source per place", async t => {
  const { outputsDir, web, bg, current, read } = await fixture(t);
  const original = sourceFor(web, "1779393568", "354");
  await saveSource(outputsDir, original);
  const bgClaim = await read([web, { ...bg, status: "running" }], { slotId: bg.id, observedAt: "2026-11-28T17:00:00.000Z" });
  assert.deepEqual(bgClaim.entries, [original.entry]);
  await saveSource(outputsDir, sourceFor(bg, original.entry.placeId, "354"));
  assert.deepEqual((await read([bg, current, web])).entries, [original.entry]);
  const other = sourceFor(bg, "1946819644", "478");
  await saveSource(outputsDir, other);
  const shared = await read();
  assert.deepEqual(shared.entries, [original.entry, other.entry]);
  const consumer = {
    ...scopeInput, keyword: current.keyword, workerKey: current.workerKey, startedAt: observedAt,
    naverPlaceDetailReuse: { version: 1, freshBookingChecked: 0, freshBookingSucceeded: 0,
      reused: shared.entries.map(({ bookingResult, ...entry }) => ({
        ...entry, businessId: bookingResult.bookingBusinessId, coverage: bookingResult.collectionProductCoverage
      })) }
  };
  assert.doesNotThrow(() => assertConsumedPlaceDetails(consumer, shared, current.runId));
  assert.equal(manifestPlaceDetailOrigins(consumer).get("1946819644").workerKey, "manual");
  assert.throws(() => assertConsumedPlaceDetails(consumer, { ...shared, entries: [original.entry] }, current.runId),
    { code: "COLLECTION_PLACE_DETAIL_EVIDENCE_INVALID" });
  consumer.naverPlaceDetailReuse.reused[0].sourceRunId = "different_source";
  assert.throws(() => assertConsumedPlaceDetails(consumer, shared, current.runId),
    { code: "COLLECTION_PLACE_DETAIL_EVIDENCE_INVALID" });
});

test("same-name matching is unused, and legacy, partial, later, different-day and different-condition slots cannot supply data", async t => {
  const { outputsDir, web, bg, current, read } = await fixture(t);
  await saveSource(outputsDir, sourceFor(web, "1779393568", "354"), { omit: true });
  const incompatible = sourceFor(bg, "1946819644", "478");
  incompatible.manifest.adults = 3;
  await saveSource(outputsDir, incompatible);
  assert.deepEqual((await read()).entries, []);
  await saveSource(outputsDir, sourceFor(web, "1779393568", "354"), { empty: true });
  assert.deepEqual((await read()).entries, []);
  const guarded = { ...web, status: "partial", collectionQuality: { status: "partial" }, runId: "partial_output_missing" };
  assert.deepEqual((await read([guarded, { ...bg, day: "2026-11-28" }, current])).entries, []);
  assert.deepEqual((await read([{ ...bg, index: 6 }, current])).entries, []);
  assert.throws(() => assertConsumedPlaceDetails({ naverPlaceDetailArtifact: {} }, undefined, current.runId),
    { code: "COLLECTION_PLACE_DETAIL_EVIDENCE_INVALID" });
  await assert.rejects(read([web, bg]), { code: "COLLECTION_PLACE_DETAIL_EVIDENCE_INVALID" });
  await assert.rejects(read(undefined, { observedAt: "2026-11-29T15:00:00.000Z" }),
    { code: "COLLECTION_PLACE_DETAIL_EVIDENCE_INVALID" });
});

test("preserves individually verified details after a different ordinary response failure when rotation continued", async t => {
  const { outputsDir, web, current, read } = await fixture(t);
  const partial = { ...web, status: "partial", collectionQuality: { status: "partial" }, continuation: { decision: "continue" } };
  const producer = sourceFor(partial, "1779393568", "354");
  producer.manifest.counts.naverOtaFailed = 1;
  await saveSource(outputsDir, producer);
  assert.deepEqual((await read([partial, current])).entries, [producer.entry]);
  assert.deepEqual((await read([{ ...partial, continuation: { decision: "pause" } }, current])).entries, []);
});

test("a declared artifact with mismatching bytes, incomplete coverage or mismatched producer fails closed", async t => {
  const { outputsDir, web, read } = await fixture(t);
  const original = sourceFor(web, "1779393568", "354");
  const dir = await saveSource(outputsDir, original);
  await fs.appendFile(path.join(dir, PLACE_DETAIL_ARTIFACT), "changed", "utf8");
  await assert.rejects(read(), { code: "COLLECTION_PLACE_DETAIL_EVIDENCE_INVALID" });
  const malformed = structuredClone(original);
  malformed.entry.bookingResult.collectionProductCoverage.days.pop();
  await saveSource(outputsDir, malformed);
  await assert.rejects(read(), { code: "COLLECTION_PLACE_DETAIL_EVIDENCE_INVALID" });
  const drifted = structuredClone(original);
  drifted.entry.workerKey = "manual";
  await saveSource(outputsDir, drifted);
  await assert.rejects(read(), { code: "COLLECTION_PLACE_DETAIL_EVIDENCE_INVALID" });
});


test("six durable rotation slots keep their schedule and reuse only eligible keywords across real scheduler receipts", async t => {
  const { createCollectionRotationScheduler, defaultConfig } = require("./collection_rotation_scheduler.cjs");
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "place-detail-rotation-"));
  const outputsDir = path.join(directory, "outputs");
  const keywords = ["가평글램핑", "포천글램핑", "경남글램핑", "사천글램핑", "서울근교글램핑", "대전글램핑"];
  let now = new Date("2026-11-28T15:30:00.000Z");
  const executions = [];
  const rotation = createCollectionRotationScheduler({
    dataDir: directory, now: () => now, getFreeBytes: async () => 1024 ** 3,
    getWorkerState: async () => ({ ready: true, halted: false, retired: false, active: false }),
    executeSlot: async (payload, accepted) => {
      const clock = now.toISOString();
      const recognizedScope = placeDetailScope(payload);
      const read = recognizedScope ? await readCommittedPlaceDetails({
        outputsDir, slots: rotation.history({ from: day, to: day, limit: 7 }).items, slotId: accepted.id,
        scope: recognizedScope, observedAt: clock
      }) : null;
      executions.push({ keyword: payload.keyword, workerKey: payload.workerKey, clock, payload, read });
      const runId = "test_daily_slot_" + (accepted.index + 1);
      if (recognizedScope) {
        const source = sourceFor({ ...accepted, runId }, "1779393568", "354");
        await saveSource(outputsDir, source, { empty: accepted.index !== 0 });
      }
      now = new Date(now.getTime() + 15 * 60_000);
      return { runId, output: { startedAt: clock }, collectionQuality: { status: "complete" } };
    }
  });
  t.after(async () => {
    rotation.close();
    await fs.rm(directory, { recursive: true, force: true });
  });
  const baseline = defaultConfig(now);
  await rotation.updateConfig({
    ...baseline, firstDate: day, time: "01:00", keywordIntervalMinutes: 60, keywords,
    workers: [{ workerKey: "web", dailyLimit: 3 }, { workerKey: "manual", dailyLimit: 3 }],
    collection: { ...baseline.collection, bookingDays: 30 }
  }, { startKeyword: keywords[0] });
  await rotation.setEnabled(true);
  for (let i = 0; i < 6; i++) {
    now = new Date(Date.UTC(2026, 10, 28, 16 + i));
    const result = await rotation.tick();
    assert.equal(result.id, "rotation_" + day + "_" + (i + 1));
    assert.equal(result.status, "complete");
  }
  assert.deepEqual(executions.map(row => row.keyword), keywords);
  assert.deepEqual(executions.map(row => row.workerKey), ["web", "manual", "web", "manual", "web", "manual"]);
  assert.ok(executions.every((row, index) => Date.parse(row.clock) === Date.UTC(2026, 10, 28, 16 + index)
    && row.payload.detailRankRanges === "1-20" && row.payload.bookingRangeDays === 30));
  assert.deepEqual(executions.map(row => row.read?.entries.length ?? null), [0, 1, null, null, 1, null]);
  assert.equal(executions[1].read.entries[0].sourceRunId, "test_daily_slot_1");
  assert.equal(executions[4].read.entries[0].sourceRunId, "test_daily_slot_1");
});
