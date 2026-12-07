"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { createKeywordMonthlyVerifiedDecemberAutoRefresh } = require("./lib/keyword_monthly_verified_december_autorefresh.cjs");

const base = "2026-12-07T05:24:36.552097Z";
const H = "b".repeat(64);
function slot({ day = "2026-12-08", keyword = "가평글램핑", runId = "gapyeong_valid", index = 1, changes = {} } = {}) {
  const stamp = (Date.parse(day + "T00:00:00Z") - 8 * 3600000);
  return { day, keyword, runId, id: "rotation_" + day + "_" + index, projected: false,
    workerKey: keyword === "포천글램핑" ? "manual" : "web", planKind: "regular",
    status: "complete", collectionQuality: { status: "complete" },
    startedAt: new Date(stamp).toISOString(), finishedAt: new Date(stamp + 180000).toISOString(), ...changes };
}
function setup(slots, custom = {}) {
  const recorded = { requests: [], writes: [], errors: [], watermarks: {} };
  const receipts = new Map(slots.map(entry => [entry.runId, {
    runId: entry.runId, status: "complete", scheduleOccurrenceId: entry.id,
    finishedAt: new Date(Date.parse(entry.finishedAt) + 12000).toISOString(), result: { sourceManifestSha256: H }
  }]));
  const settings = {
    dataDir: path.resolve("fixture-data"), codeRoot: path.resolve("."),
    now: () => Date.parse("2026-12-08T05:00:00Z"),
    readRotation: ({ from, to }) => ({ available: true, enabled: true, items: slots.filter(s => s.day >= from && s.day <= to) }),
    readPostprocess: runId => receipts.get(runId),
    allowsDerivedUpdates: () => true, isCollectionIdle: () => true,
    runWork: fn => fn(), withSavedReadWindow: fn => fn(), sampleMemory: () => ({ ratio: 0.32 }),
    storedGate: () => ({ allowed: true }),
    load: () => ({ sha256: H, initialCapturedAt: base, watermarks: recorded.watermarks }),
    validateEvidence: async ({ intent, readPostprocess }) => {
      const receipt = await readPostprocess(intent.runId);
      return { ...intent, status: "complete", quality: "complete", postprocessStatus: "complete", finishedAt: receipt.finishedAt };
    },
    compute: async ({ request }) => {
      recorded.requests.push(request);
      return { ...request, sourceSha256: H, indexedRows: 45100, capturedAt: new Date(settings.now()).toISOString(), adopted: true, auditChecks: 1, products: {} };
    },
    publish: async value => {
      recorded.writes.push(value);
      recorded.watermarks[value.keyword] = { runId: value.runId, dbCompletedAt: value.dbCompletedAt };
      return { status: "published" };
    },
    logger: { info() {}, error(...args) { recorded.errors.push(args.at(-1)); } }
  };
  Object.assign(settings, custom);
  return { updater: createKeywordMonthlyVerifiedDecemberAutoRefresh(settings), recorded, receipts, settings };
}

test("joins a durable regular activation; excludes projected, manual, reused and non-target entries", async () => {
  const working = slot(), unbound = slot({ keyword: "포천글램핑", index: 2, runId: "unbound" });
  const fixture = setup([
    working, unbound, slot({ runId: "projected", changes: { projected: true } }),
    slot({ runId: "trial", changes: { planKind: "one_day_trial" } }),
    slot({ runId: "reused", changes: { status: "reused" } }),
    slot({ keyword: "부산글램핑", runId: "protected" }),
    slot({ runId: "wrong_worker", changes: { workerKey: "manual" } })
  ]);
  fixture.receipts.get(unbound.runId).scheduleOccurrenceId = "some_other_slot";
  await fixture.updater.runOnce();
  await fixture.updater.runOnce();
  assert.deepEqual(fixture.recorded.requests.map(x => [x.keyword, x.runId, x.allowedRunIds]), [[working.keyword, working.runId, [working.runId]]]);
  assert.equal(fixture.recorded.writes.length, 1);
  await fixture.updater.close();
});

test("restarts from a per-scope watermark and supplies only admitted history through candidate DB completion", async () => {
  const before = slot({ runId: "baseline_received_before_gate", day: "2026-12-07" });
  const earlier = slot();
  const later = slot({ day: "2026-12-09", runId: "gapyeong_day_9" });
  const future = slot({ day: "2026-12-10", runId: "gapyeong_day_10" });
  const fixture = setup([before, earlier, later, future], { now: () => Date.parse("2026-12-09T05:00:00Z") });
  await fixture.updater.runOnce();
  await fixture.updater.close();
  const resumed = createKeywordMonthlyVerifiedDecemberAutoRefresh(fixture.settings);
  await resumed.runOnce();
  await resumed.runOnce();
  assert.deepEqual(fixture.recorded.requests.map(x => x.allowedRunIds), [[earlier.runId], [earlier.runId, later.runId]]);
  assert.deepEqual(fixture.recorded.writes.map(x => x.runId), [earlier.runId, later.runId]);
  await resumed.close();
});

test("no protected writes while collection admission is blocked or receipt changes during compute", async () => {
  const blocked = setup([slot()], { isCollectionIdle: () => false });
  await blocked.updater.runOnce();
  assert.equal(blocked.recorded.writes.length, 0);
  assert.equal(blocked.recorded.requests.length, 0);
  await blocked.updater.close();

  const flip = setup([slot()], {
    compute: async ({ request }) => {
      flip.receipts.get(request.runId).result.sourceManifestSha256 = "c".repeat(64);
      return { ...request, sourceSha256: H, indexedRows: 45078, capturedAt: "2026-12-08T05:00:00Z", adopted: false, auditChecks: 0 };
    }
  });
  await flip.updater.runOnce();
  assert.equal(flip.recorded.writes.length, 0);
  await flip.updater.close();
});

test("a retry delay for one scope leaves other completed keywords independent", async () => {
  const failures = setup([slot(), slot({ keyword: "포천글램핑", runId: "pocheon_day_8", index: 2 })], {
    compute: async ({ request }) => {
      if (request.keyword === "가평글램핑") throw new Error("worker failed");
      return { ...request, sourceSha256: H, indexedRows: 45078, capturedAt: "2026-12-08T05:00:00Z", adopted: false, auditChecks: 0 };
    }
  });
  await failures.updater.runOnce();
  await failures.updater.runOnce();
  assert.deepEqual(failures.recorded.writes.map(x => x.keyword), ["포천글램핑"]);
  assert.equal(failures.recorded.errors.length, 1);
  await failures.updater.close();
});
