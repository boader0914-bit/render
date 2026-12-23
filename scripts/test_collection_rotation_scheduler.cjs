"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const { test } = require("node:test");
const { createCollectionRotationScheduler, defaultConfig, validateConfig, planDays, payloadFor, resultFor, errorResult, DEFAULT_KEYWORDS, MIN_FREE_BYTES } = require("./collection_rotation_scheduler.cjs");

function deferred() { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; }
function readStore(file, sql, ...params) { const db = new DatabaseSync(file, { readOnly: true }); try { return db.prepare(sql).all(...params); } finally { db.close(); } }
function editStore(file, sql, ...params) { const db = new DatabaseSync(file); try { return db.prepare(sql).run(...params); } finally { db.close(); } }
async function fixture(overrides = {}) {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), "collection-rotation-test-"));
  let at = new Date("2026-10-16T00:00:00.000Z");
  const calls = [];
  const options = { dataDir: directory, now: () => at, getFreeBytes: async () => 1024 * 1024 * 1024,
    getWorkerState: async () => ({ ready: true, halted: false, retired: false, active: false }),
    executeSlot: async (payload, slot) => { calls.push({ payload, slot }); return { runId: `rotation_test_${calls.length}`, collectionQuality: { status: "complete" } }; }, ...overrides };
  let scheduler = createCollectionRotationScheduler(options);
  return { directory, calls, options, get scheduler() { return scheduler; }, setTime(value) { at = new Date(value); },
    async prepare(patch = {}) { return scheduler.updateConfig({ ...defaultConfig(at), ...patch }); },
    restart() { scheduler.close(); scheduler = createCollectionRotationScheduler(options); return scheduler; },
    async close() {
      scheduler.close();
      const target = path.resolve(directory);
      assert.equal(path.dirname(target), path.resolve(os.tmpdir()));
      assert.ok(path.basename(target).startsWith("collection-rotation-test-"));
      await fsp.rm(target, { recursive: true, force: true });
    } };
}

const regularSixWorkers = [{ workerKey: "web", dailyLimit: 3 }, { workerKey: "manual", dailyLimit: 3 }];

test("late activation after all six slots consumes no day or cursor and survives restart", async () => {
  const f = await fixture();
  try {
    f.setTime("2026-10-16T11:15:00.000Z"); // 20:15 KST: no native slot remains.
    await f.prepare({ workers: regularSixWorkers });
    editStore(f.scheduler.storePath, "UPDATE rotation_state SET cursor=11 WHERE id=1");
    const before = readStore(f.scheduler.storePath, "SELECT revision,config_json,cursor FROM rotation_state")[0];
    const enabled = await f.scheduler.setEnabled(true);
    assert.equal(enabled.nextRunAt, "2026-10-17T00:00:00.000Z");
    assert.equal(enabled.upcomingItems[0].keyword, "가평글램핑");
    assert.equal(enabled.cursor, 11);
    assert.deepEqual(enabled.todayItems, []);
    assert.equal(await f.scheduler.tick(), null);
    assert.equal(readStore(f.scheduler.storePath, "SELECT COUNT(*) count FROM rotation_days")[0].count, 0);
    assert.equal(readStore(f.scheduler.storePath, "SELECT COUNT(*) count FROM rotation_slots")[0].count, 0);
    assert.equal((await f.scheduler.preview(undefined, { days: 7 })).items[0].scheduledAt, enabled.nextRunAt);
    const monitor = f.scheduler.monitorSnapshot({ from: "2026-10-16", to: "2026-10-22" });
    assert.equal(monitor.available, true);
    assert.equal(monitor.currentPlan.nextUnallocatedDay, "2026-10-17");
    assert.ok(monitor.items.every(item => item.scheduledAt >= enabled.resumeCutoffAt));
    f.restart();
    f.setTime("2026-10-16T11:16:00.000Z");
    assert.equal(await f.scheduler.tick(), null);
    const restarted = await f.scheduler.status();
    assert.equal(restarted.resumeCutoffAt, enabled.resumeCutoffAt);
    assert.equal(restarted.nextRunAt, enabled.nextRunAt);
    assert.equal(restarted.cursor, 11);
    assert.equal(restarted.revision, before.revision);
    const currentConfig = { ...restarted.config, enabled: false };
    assert.deepEqual(currentConfig, JSON.parse(before.config_json));
    f.setTime("2026-10-17T00:00:00.000Z"); await f.scheduler.tick();
    assert.equal(f.calls.length, 1);
    assert.equal(f.calls[0].payload.keyword, "가평글램핑");
    assert.equal(f.calls[0].payload.scheduleOccurrenceId, "rotation_2026-10-17_1");
    assert.equal((await f.scheduler.status()).cursor, 4);
  } finally { await f.close(); }
});

test("activation before nine keeps the native first slot and never dispatches early", async () => {
  const f = await fixture();
  try {
    f.setTime("2026-10-15T23:59:00.000Z");
    await f.prepare({ workers: regularSixWorkers });
    const enabled = await f.scheduler.setEnabled(true);
    assert.equal(enabled.nextRunAt, "2026-10-16T00:00:00.000Z");
    assert.equal(await f.scheduler.tick(), null);
    assert.equal(f.calls.length, 0);
    f.setTime("2026-10-16T00:00:00.000Z"); await f.scheduler.tick();
    assert.equal(f.calls.length, 1);
    assert.equal(f.calls[0].slot.index, 0);
    assert.equal((await f.scheduler.status()).todayItems.length, 6);
  } finally { await f.close(); }
});

test("midday activation records unobserved past slots as missed without shifting the next native slot", async () => {
  const f = await fixture();
  try {
    f.setTime("2026-10-16T02:30:00.000Z"); // 11:30 KST.
    await f.prepare({ workers: regularSixWorkers });
    const enabled = await f.scheduler.setEnabled(true);
    assert.equal(enabled.nextRunAt, "2026-10-16T04:00:00.000Z");
    assert.equal(enabled.upcomingItems[0].keyword, "부산글램핑");
    assert.equal((await f.scheduler.preview()).items[0].scheduledAt, enabled.nextRunAt);
    assert.equal(await f.scheduler.tick(), null);
    const slots = readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots ORDER BY slot_index");
    assert.equal(slots.length, 6);
    assert.ok(slots.slice(0, 2).every(row => row.status === "missed" && row.error_code === "ROTATION_RESUME_SKIPPED"
      && row.started_at === null && row.receipt_json === null && row.result_json === null));
    assert.ok(slots.slice(2).every(row => row.status === "queued"));
    assert.equal((await f.scheduler.status()).todayItems[2].notBeforeAt, "2026-10-16T04:00:00.000Z");
    assert.equal((await f.scheduler.status()).cursor, 6);
    f.restart(); await f.scheduler.tick();
    assert.deepEqual(readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots ORDER BY slot_index"), slots);
    assert.equal(readStore(f.scheduler.storePath, "SELECT COUNT(*) count FROM rotation_events WHERE kind='resume_skipped'")[0].count, 2);
    f.setTime("2026-10-16T04:00:00.000Z"); await f.scheduler.tick();
    assert.equal(f.calls.length, 1);
    assert.equal(f.calls[0].slot.index, 2);
    assert.equal(f.calls[0].payload.keyword, "부산글램핑");
    assert.equal((await f.scheduler.status()).todayItems[3].notBeforeAt, "2026-10-16T06:00:00.000Z");
  } finally { await f.close(); }
});

test("activation exactly at the last slot preserves it and skips only strictly earlier slots", async () => {
  const f = await fixture();
  try {
    f.setTime("2026-10-16T10:00:00.000Z");
    await f.prepare({ workers: regularSixWorkers }); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    assert.equal(f.calls.length, 1);
    assert.equal(f.calls[0].slot.index, 5);
    assert.equal((await f.scheduler.status()).todayItems.filter(x => x.status === "missed").length, 5);
    assert.equal((await f.scheduler.status()).todayItems[5].status, "complete");
  } finally { await f.close(); }
});

test("skipped resume slots cannot hide a delayed real crawl's two-hour start anchor", async () => {
  const f = await fixture();
  try {
    await f.prepare({ workers: regularSixWorkers }); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    await f.scheduler.setEnabled(false);
    const lateResult = JSON.stringify({ status: "complete", runId: "late_actual_fixture",
      executionStartedAt: "2026-10-16T05:10:00.000Z", collectionQuality: { status: "complete" } });
    editStore(f.scheduler.storePath, `UPDATE rotation_slots SET status='complete',started_at=?,finished_at=?,result_json=?,error_code=NULL WHERE slot_index=1`,
      "2026-10-16T05:00:00.000Z", "2026-10-16T05:20:00.000Z", lateResult);
    editStore(f.scheduler.storePath, "UPDATE rotation_slots SET status='queued',error_code=NULL WHERE slot_index>=2");
    const actualRow = readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots WHERE slot_index=1")[0];
    f.setTime("2026-10-16T05:30:00.000Z"); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    assert.equal((await f.scheduler.status()).todayItems[2].errorCode, "ROTATION_RESUME_SKIPPED");
    assert.equal((await f.scheduler.status()).todayItems[3].notBeforeAt, "2026-10-16T07:10:00.000Z");
    f.setTime("2026-10-16T06:00:00.000Z"); await f.scheduler.tick();
    assert.equal(f.calls.length, 1);
    f.setTime("2026-10-16T07:09:59.999Z"); await f.scheduler.tick();
    assert.equal(f.calls.length, 1);
    f.setTime("2026-10-16T07:10:00.000Z"); await f.scheduler.tick();
    assert.equal(f.calls.length, 2);
    assert.equal(f.calls[1].slot.index, 3);
    assert.deepEqual(readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots WHERE slot_index=1")[0], actualRow);
  } finally { await f.close(); }
});

test("resume never rewrites an already allocated blocked or paused day", async () => {
  const f = await fixture();
  try {
    await f.prepare({ workers: regularSixWorkers }); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    await f.scheduler.setEnabled(false);
    editStore(f.scheduler.storePath, "UPDATE rotation_slots SET status='blocked',error_code='PROVIDER_ACCESS_RESTRICTED' WHERE slot_index=1");
    const before = readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots ORDER BY slot_index");
    f.setTime("2026-10-16T11:15:00.000Z"); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    assert.deepEqual(readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots ORDER BY slot_index"), before);
    assert.equal(f.calls.length, 1);
    assert.equal((await f.scheduler.status()).cursor, 6);
    assert.equal((await f.scheduler.status()).nextRunAt, "2026-10-17T00:00:00.000Z");
  } finally { await f.close(); }
});

test("existing unstarted pending slots may be skipped while terminal records remain byte-identical", async () => {
  const f = await fixture();
  try {
    await f.prepare({ workers: regularSixWorkers }); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    await f.scheduler.setEnabled(false);
    editStore(f.scheduler.storePath, "UPDATE rotation_slots SET status='queued',error_code=NULL WHERE slot_index=1");
    editStore(f.scheduler.storePath, "UPDATE rotation_slots SET status='waiting',error_code='ALL_COLLECTORS_BUSY' WHERE slot_index=2");
    const kept = readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots WHERE slot_index NOT IN (1,2) ORDER BY slot_index");
    f.setTime("2026-10-16T11:15:00.000Z"); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    assert.deepEqual(readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots WHERE slot_index NOT IN (1,2) ORDER BY slot_index"), kept);
    const skipped = readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots WHERE slot_index IN (1,2)");
    assert.ok(skipped.every(x => x.status === "missed" && x.error_code === "ROTATION_RESUME_SKIPPED" && x.receipt_json === null));
    assert.equal(f.calls.length, 1);
    assert.equal((await f.scheduler.status()).cursor, 6);
  } finally { await f.close(); }
});

test("past pending execution evidence is preserved and blocks dispatch for explicit review", async () => {
  const f = await fixture();
  try {
    await f.prepare({ workers: regularSixWorkers }); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    await f.scheduler.setEnabled(false);
    editStore(f.scheduler.storePath, "UPDATE rotation_slots SET status='queued',result_json=NULL,finished_at=NULL WHERE slot_index=0");
    const before = readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots WHERE slot_index=0")[0];
    f.setTime("2026-10-16T04:30:00.000Z");
    const resumed = await f.scheduler.setEnabled(true);
    assert.equal(resumed.nextRunAt, null);
    assert.equal(resumed.planState, "review");
    assert.deepEqual(resumed.resumeReviewSlotIds, [before.id]);
    await assert.rejects(f.scheduler.tick(), { code: "ROTATION_RESUME_EXECUTION_EVIDENCE_PRESENT" });
    assert.deepEqual(readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots WHERE slot_index=0")[0], before);
    const monitor = f.scheduler.monitorSnapshot({ from: "2026-10-16", to: "2026-10-22" });
    assert.equal(monitor.available, true);
    assert.equal(monitor.items.find(x => x.id === before.id).status, "uncertain");
    assert.equal(monitor.items.find(x => x.id === before.id).errorCode, "ROTATION_RESUME_EXECUTION_EVIDENCE_PRESENT");
    assert.equal(f.calls.length, 1);
  } finally { await f.close(); }
});

test("late enable cannot cross unresolved execution protection or create a new resume boundary", async () => {
  const f = await fixture();
  try {
    await f.prepare({ workers: regularSixWorkers }); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    editStore(f.scheduler.storePath, "UPDATE rotation_slots SET status='running' WHERE slot_index=0");
    f.restart(); await f.scheduler.status();
    const before = readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots ORDER BY slot_index");
    const boundaryCount = readStore(f.scheduler.storePath, "SELECT COUNT(*) count FROM rotation_events WHERE kind='enabled'")[0].count;
    f.setTime("2026-10-16T11:15:00.000Z");
    await assert.rejects(f.scheduler.setEnabled(true), { code: "ROTATION_UNRESOLVED_EXECUTION" });
    assert.deepEqual(readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots ORDER BY slot_index"), before);
    assert.equal(readStore(f.scheduler.storePath, "SELECT COUNT(*) count FROM rotation_events WHERE kind='enabled'")[0].count, boundaryCount);
    assert.equal(f.calls.length, 1);
  } finally { await f.close(); }
});

test("13-keyword continuous allocation wraps on day four and is balanced per worker over 13 days", () => {
  const config = defaultConfig("2026-10-16T00:00:00Z");
  const result = planDays(config, { days: 13 });
  assert.equal(result.items.length, 52);
  assert.equal(result.nextCursor, 0);
  assert.deepEqual(result.items.slice(12, 16).map(item => item.keyword), ["포천글램핑", "경남글램핑", "대구글램핑", "부산글램핑"]);
  assert.deepEqual(result.items.slice(0, 4).map(item => item.workerKey), ["web", "manual", "web", "manual"]);
  assert.deepEqual(result.items.slice(0, 4).map(item => item.scheduledAt), ["2026-10-16T00:00:00.000Z", "2026-10-16T02:00:00.000Z", "2026-10-16T04:00:00.000Z", "2026-10-16T06:00:00.000Z"]);
  for (const keyword of DEFAULT_KEYWORDS) {
    assert.equal(result.items.filter(item => item.keyword === keyword).length, 4);
    for (const worker of ["web", "manual"]) assert.equal(result.items.filter(item => item.keyword === keyword && item.workerKey === worker).length, 2);
  }
  for (let day = 0; day < 13; day += 1) assert.equal(new Set(result.items.slice(day * 4, day * 4 + 4).map(item => item.keyword)).size, 4);
});

test("configuration rejects duplicate daily keywords, retired workers, invalid units and next-day timetables", () => {
  const config = defaultConfig("2026-10-16T00:00:00Z");
  assert.throws(() => validateConfig({ ...config, keywords: ["a", " a ", "b", "c"] }), { code: "ROTATION_DUPLICATE_KEYWORDS" });
  assert.throws(() => validateConfig({ ...config, keywords: ["a", "b", "c"] }), { code: "ROTATION_DAILY_SLOTS_EXCEED_KEYWORDS" });
  assert.throws(() => validateConfig({ ...config, workers: [{ workerKey: "scheduled", dailyLimit: 2 }] }), { code: "ROTATION_WORKERS_INVALID" });
  assert.throws(() => validateConfig({ ...config, time: "22:00" }), { code: "ROTATION_INTERVAL_INVALID" });
  for (const value of [0, -1, 0.5, "120"]) assert.throws(() => validateConfig({ ...config, keywordIntervalMinutes: value }), { code: "ROTATION_INTERVAL_INVALID" });
  assert.throws(() => validateConfig({ ...config, collection: { ...config.collection, adults: 2 } }), { code: "ROTATION_COLLECTION_INVALID" });
  assert.throws(() => validateConfig({ ...config, requestPacing: null }), { code: "ROTATION_CONFIG_INVALID" });
  assert.throws(() => planDays(config, { cursor: 13 }), { code: "ROTATION_CURSOR_INVALID" });
  assert.throws(() => planDays(config, { days: 0 }), { code: "ROTATION_PREVIEW_DAYS_INVALID" });
  const unequal = planDays({ ...config, workers: [{ workerKey: "web", dailyLimit: 1 }, { workerKey: "manual", dailyLimit: 2 }] }, { days: 1 });
  assert.deepEqual(unequal.items.map(item => item.workerKey), ["web", "manual", "manual"]);
});

test("payload preserves current worker speed, stable receipts, rolling stay dates and two adults", () => {
  const config = defaultConfig("2026-10-16T00:00:00Z");
  const slot = planDays(config, { days: 1 }).items[0];
  const payload = payloadFor(config, slot);
  assert.equal(payload.checkIn, "2026-10-16");
  assert.equal(payload.checkOut, "2026-11-15");
  assert.equal(payload.bookingRangeDays, 31);
  assert.equal(payload.clientRequestId, "rotation_2026-10-16_1");
  assert.equal(payload.scheduleOccurrenceId, payload.clientRequestId);
  assert.equal(payload.adults, 2);
  assert.equal(Object.hasOwn(payload, "requestPacing"), false);
  assert.equal(payloadFor({ ...config, collection: { ...config.collection, bookingDays: 1 } }, slot).checkOut, "2026-10-17");
});

test("read, preview and save never allocate days or execute, and preview is read only", async () => {
  const f = await fixture();
  try {
    const initial = await f.scheduler.status();
    assert.equal(initial.enabled, false);
    assert.equal(initial.revision, 0);
    const saved = await f.prepare();
    const before = readStore(f.scheduler.storePath, "SELECT * FROM rotation_state")[0];
    const preview = await f.scheduler.preview(saved.config, { days: 7 });
    assert.equal(preview.items.length, 28);
    assert.deepEqual(readStore(f.scheduler.storePath, "SELECT * FROM rotation_state")[0], before);
    await f.scheduler.tick();
    assert.equal(readStore(f.scheduler.storePath, "SELECT COUNT(*) count FROM rotation_days")[0].count, 0);
    assert.equal(readStore(f.scheduler.storePath, "SELECT COUNT(*) count FROM rotation_slots")[0].count, 0);
    assert.equal(f.calls.length, 0);
    assert.equal((await f.scheduler.status()).cursor, 0);
  } finally { await f.close(); }
});

test("day allocation and cursor persist atomically before execution; restart cannot repeat a slot", async () => {
  let f;
  f = await fixture({ executeSlot: async (payload, slot) => {
    const rows = readStore(f.scheduler.storePath, "SELECT * FROM rotation_slots ORDER BY slot_index");
    assert.equal(rows.length, 4);
    assert.equal(rows[slot.index].status, "running");
    assert.equal(JSON.parse(rows[slot.index].receipt_json).id, payload.clientRequestId);
    assert.equal(readStore(f.scheduler.storePath, "SELECT cursor FROM rotation_state")[0].cursor, 4);
    f.calls.push({ payload, slot });
    return { runId: `durable_${f.calls.length}`, collectionQuality: { status: "complete" } };
  } });
  try {
    await f.prepare(); await f.scheduler.setEnabled(true);
    const first = await f.scheduler.tick();
    assert.equal(first.status, "complete");
    assert.equal(f.calls.length, 1);
    await f.scheduler.tick();
    f.restart();
    assert.equal(f.scheduler.isEnabled(), true);
    await f.scheduler.tick();
    assert.equal(f.calls.length, 1);
    const current = await f.scheduler.status();
    assert.equal(current.cursor, 4);
    assert.equal(current.todayItems.length, 4);
    assert.equal(current.todayItems[0].runId, "durable_1");
    f.setTime("2026-10-16T02:00:00Z"); await f.scheduler.tick();
    assert.equal(f.calls.length, 2);
    assert.equal(f.calls[1].payload.workerKey, "manual");
  } finally { await f.close(); }
});

test("actual start and finish delay the next slot without backlog bursts", async () => {
  let f;
  f = await fixture({ executeSlot: async (payload, slot) => {
    f.calls.push({ payload, slot });
    if (f.calls.length === 1) f.setTime("2026-10-16T03:00:00Z");
    return { runId: `delayed_${f.calls.length}`, output: { startedAt: slot.startedAt }, collectionQuality: { status: "complete" } };
  } });
  try {
    await f.prepare(); await f.scheduler.setEnabled(true);
    f.setTime("2026-10-16T00:30:00Z");
    await f.scheduler.tick();
    assert.equal((await f.scheduler.status()).todayItems[1].notBeforeAt, "2026-10-16T03:00:00.000Z");
    await f.scheduler.tick();
    assert.equal(f.calls.length, 2);
    assert.equal((await f.scheduler.status()).todayItems[2].notBeforeAt, "2026-10-16T05:00:00.000Z");
    f.setTime("2026-10-16T04:00:00Z"); await f.scheduler.tick();
    assert.equal(f.calls.length, 2);
    f.setTime("2026-10-16T05:00:00Z"); await f.scheduler.tick();
    assert.equal(f.calls.length, 3);
  } finally { await f.close(); }
});

test("verified crawler start, rather than receipt acceptance, determines the next start gap", async () => {
  let f;
  f = await fixture({ executeSlot: async (payload, slot) => {
    f.calls.push({ payload, slot });
    f.setTime("2026-10-16T00:40:00Z");
    return { runId: "queue_delay", output: { startedAt: "2026-10-16T00:20:00Z" }, collectionQuality: { status: "complete" } };
  } });
  try {
    await f.prepare(); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    const state = await f.scheduler.status();
    assert.equal(state.todayItems[0].acceptedAt, "2026-10-16T00:00:00.000Z");
    assert.equal(state.todayItems[0].startedAt, "2026-10-16T00:20:00.000Z");
    assert.equal(state.todayItems[0].executionDurationMs, 20 * 60000);
    assert.equal(state.todayItems[1].notBeforeAt, "2026-10-16T02:20:00.000Z");
    f.setTime("2026-10-16T02:00:00Z"); await f.scheduler.tick();
    assert.equal(f.calls.length, 1);
  } finally { await f.close(); }
});

test("missing actual start uses completion as a conservative timing bound, not an invented observation", async () => {
  let f;
  f = await fixture({ executeSlot: async () => {
    f.setTime("2026-10-16T00:40:00Z");
    return { runId: "old_engine_without_actual_timing", collectionQuality: { status: "complete" } };
  } });
  try {
    await f.prepare(); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    const state = await f.scheduler.status();
    assert.equal(state.todayItems[0].startedAt, null);
    assert.equal(state.todayItems[0].observedAt, undefined);
    assert.equal(state.todayItems[1].notBeforeAt, "2026-10-16T02:40:00.000Z");
    f.setTime("2026-10-16T02:00:00Z"); await f.scheduler.tick();
    assert.equal(state.todayItems[1].status, "queued");
  } finally { await f.close(); }
});

test("pause, revision and resume cannot create more allocations on an already allocated day", async () => {
  const f = await fixture();
  try {
    await f.prepare(); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    await assert.rejects(f.scheduler.updateConfig({ time: "10:00" }), { code: "ROTATION_ACTIVE_EDIT_FORBIDDEN" });
    await f.scheduler.setEnabled(false);
    assert.ok((await f.scheduler.status()).todayItems.slice(1).every(item => item.status === "paused"));
    await f.scheduler.updateConfig({ time: "10:00", workers: [{ workerKey: "web", dailyLimit: 3 }, { workerKey: "manual", dailyLimit: 2 }] });
    await f.scheduler.setEnabled(true);
    f.setTime("2026-10-16T07:00:00Z"); await f.scheduler.tick();
    assert.equal(f.calls.length, 1);
    assert.equal((await f.scheduler.status()).todayItems.length, 4);
    f.setTime("2026-10-17T01:00:00Z"); await f.scheduler.tick();
    const tomorrow = await f.scheduler.status();
    assert.equal(tomorrow.todayItems.length, 5);
    assert.equal(tomorrow.todayItems[0].keyword, "충남글램핑");
    assert.equal(tomorrow.cursor, 9);
    assert.equal((await f.scheduler.history()).items.length, 9);
  } finally { await f.close(); }
});

test("paused days do not allocate or advance cursor, and downtime does not allocate past days", async () => {
  const f = await fixture();
  try {
    await f.prepare();
    f.setTime("2026-10-19T00:00:00Z"); await f.scheduler.tick();
    assert.equal((await f.scheduler.status()).cursor, 0);
    await f.scheduler.setEnabled(true); await f.scheduler.tick();
    assert.equal((await f.scheduler.history()).items.length, 4);
    assert.equal((await f.scheduler.status()).todayItems[0].keyword, "경남글램핑");
    await f.scheduler.setEnabled(false);
    f.setTime("2026-10-21T00:00:00Z"); await f.scheduler.tick();
    assert.equal((await f.scheduler.status()).cursor, 4);
    assert.equal((await f.scheduler.history()).items.length, 4);
  } finally { await f.close(); }
});

test("shared busy state waits without receipt, then expires at midnight instead of replaying", async () => {
  let busy = true;
  const f = await fixture({ conflictCheck: async (_config, { phase }) => phase === "tick" && busy ? { wait: true, code: "COLLECTION_ROTATION_BUSY" } : null });
  try {
    await f.prepare(); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    const waiting = (await f.scheduler.status()).todayItems[0];
    assert.equal(waiting.status, "waiting"); assert.equal(waiting.receipt, null);
    assert.equal(f.calls.length, 0); assert.equal(f.scheduler.isEnabled(), true);
    f.setTime("2026-10-17T00:00:00Z"); busy = false;
    await f.scheduler.tick();
    const yesterday = await f.scheduler.history({ from: "2026-10-16", to: "2026-10-16" });
    assert.ok(yesterday.items.every(item => item.status === "missed"));
    assert.equal(f.calls.length, 1);
    assert.equal(f.calls[0].payload.checkIn, "2026-10-17");
    assert.equal(f.calls[0].payload.keyword, "충남글램핑");
  } finally { await f.close(); }
});

test("partial, provider block and unverified quality pause remaining work and retain safe diagnostics", async () => {
  for (const result of [{ runId: "partial_run", collectionQuality: { status: "partial", reason: "booking_results_incomplete" } },
    { runId: "blocked_run", collectionQuality: { status: "blocked", blockedReason: "naver_booking_api_too_many_requests" } },
    { runId: "http200_is_not_validation", statusCode: 200 }]) {
    const f = await fixture({ executeSlot: async () => { f.calls.push({}); return result; } });
    try {
      await f.prepare(); await f.scheduler.setEnabled(true);
      const first = await f.scheduler.tick();
      assert.ok(["partial", "blocked", "failed"].includes(first.status));
      assert.equal(f.scheduler.isEnabled(), false);
      const state = await f.scheduler.status();
      assert.ok(state.todayItems.slice(1).every(item => item.status === "paused"));
      f.setTime("2026-10-16T08:00:00Z"); await f.scheduler.tick();
      assert.equal(f.calls.length, 1);
      assert.equal(state.cursor, 4);
    } finally { await f.close(); }
  }
});

test("reuse is distinct from new collection and unknown acknowledgement is never automatically retried", async () => {
  const reused = resultFor({ reused: true, runId: "known_good", observedAt: "2026-10-16T00:01:00Z", collectionQuality: { status: "complete" } });
  assert.equal(reused.status, "reused");
  assert.equal(reused.observedAt, "2026-10-16T00:01:00.000Z");
  assert.equal(resultFor({ reused: true, runId: "known_good", reuse: { observedAt: "2026-10-16T00:01:00Z" },
    output: { startedAt: "2026-10-16T02:00:00Z" }, collectionQuality: { status: "complete" } }).observedAt, "2026-10-16T00:01:00.000Z");
  const secret = "https://private.invalid/?token=secret cookie=secret";
  const f = await fixture({ executeSlot: async () => { f.calls.push({}); throw Object.assign(new Error(secret), { code: "COLLECTOR_RESULT_TIMEOUT" }); } });
  try {
    await f.prepare(); await f.scheduler.setEnabled(true);
    assert.equal((await f.scheduler.tick()).status, "uncertain");
    await assert.rejects(f.scheduler.setEnabled(true), { code: "ROTATION_UNRESOLVED_EXECUTION" });
    f.restart(); await f.scheduler.tick();
    assert.equal(f.calls.length, 1);
    assert.equal((await f.scheduler.status()).planState, "review");
    assert.equal(JSON.stringify(await f.scheduler.history()).includes("secret"), false);
  } finally { await f.close(); }
});

test("confirmed unclaimed broker pause is distinct from cancellation with unknown remote execution", () => {
  assert.deepEqual(errorResult({ code: "COLLECTOR_SCHEDULE_PAUSED" }), { status: "paused", errorCode: "COLLECTOR_SCHEDULE_PAUSED" });
  assert.deepEqual(errorResult({ code: "CRAWL_CANCELLED" }), { status: "uncertain", errorCode: "CRAWL_CANCELLED" });
  assert.deepEqual(errorResult({ code: "COLLECTOR_RESULT_TIMEOUT" }), { status: "uncertain", errorCode: "COLLECTOR_RESULT_TIMEOUT" });
});

test("restart with an accepted running receipt fails closed without generating another request", async () => {
  const f = await fixture();
  try {
    await f.prepare(); await f.scheduler.setEnabled(true); await f.scheduler.tick();
    editStore(f.scheduler.storePath, "UPDATE rotation_slots SET status='running',started_at=?,receipt_json=? WHERE slot_index=1", "2026-10-16T02:00:00Z", JSON.stringify({ id: "rotation_2026-10-16_2" }));
    f.restart();
    const state = await f.scheduler.status();
    assert.equal(state.enabled, false); assert.equal(state.planState, "review");
    assert.equal(state.todayItems[1].status, "uncertain");
    f.setTime("2026-10-16T06:00:00Z"); await f.scheduler.tick();
    assert.equal(f.calls.length, 1);
    await assert.rejects(f.scheduler.setEnabled(true), { code: "ROTATION_UNRESOLVED_EXECUTION" });
  } finally { await f.close(); }
});

test("offline worker or low disk pauses finitely and never clears protection or starts the other worker", async () => {
  let ready = true, freeBytes = 1024 * 1024 * 1024;
  const f = await fixture({ getWorkerState: async () => ({ ready }), getFreeBytes: async () => freeBytes });
  try {
    await f.prepare(); ready = false;
    await assert.rejects(f.scheduler.setEnabled(true), { code: "ROTATION_WORKER_NOT_READY" });
    ready = true; freeBytes = MIN_FREE_BYTES;
    await assert.rejects(f.scheduler.setEnabled(true), { code: "ROTATION_DISK_SPACE_UNAVAILABLE" });
    freeBytes = MIN_FREE_BYTES + 1; await f.scheduler.setEnabled(true);
    ready = false; await f.scheduler.tick();
    assert.equal(f.scheduler.isEnabled(), false);
    assert.equal((await f.scheduler.status()).reason, "ROTATION_WORKER_NOT_READY");
    assert.equal(f.calls.length, 0);
    ready = true; await f.scheduler.setEnabled(true);
    f.setTime("2026-10-17T00:00:00Z"); freeBytes = MIN_FREE_BYTES;
    await f.scheduler.tick();
    assert.equal(f.scheduler.isEnabled(), false);
    assert.equal((await f.scheduler.status()).reason, "ROTATION_DISK_SPACE_UNAVAILABLE");
    assert.equal(f.calls.length, 0);
  } finally { await f.close(); }
});

test("pause while preflight is awaiting and concurrent ticks cannot dispatch a new slot", async () => {
  const gate = deferred();
  let checking = false;
  const f = await fixture({ conflictCheck: async (_config, { phase }) => {
    if (phase === "tick") { checking = true; await gate.promise; }
    return null;
  } });
  try {
    await f.prepare(); await f.scheduler.setEnabled(true);
    const first = f.scheduler.tick(); const second = f.scheduler.tick();
    assert.equal(first, second);
    for (let attempts = 0; attempts < 30 && !checking; attempts++) await new Promise(resolve => setImmediate(resolve));
    assert.equal(checking, true);
    await f.scheduler.setEnabled(false); gate.resolve();
    await first;
    assert.equal(f.calls.length, 0);
    assert.ok((await f.scheduler.status()).todayItems.every(item => item.receipt === null));
  } finally { await f.close(); }
});

test("individual schedule conflict is rejected without modifying the saved schedule or receipts", async () => {
  const f = await fixture({ conflictCheck: async () => ({ code: "INDIVIDUAL_SCHEDULE_ENABLED", workerKey: "manual" }) });
  try {
    await f.prepare();
    await assert.rejects(f.scheduler.setEnabled(true), { code: "INDIVIDUAL_SCHEDULE_ENABLED" });
    assert.equal((await f.scheduler.status()).enabled, false);
    assert.equal((await f.scheduler.history()).items.length, 0);
    assert.equal(f.calls.length, 0);
  } finally { await f.close(); }
});

test("keyword edits preserve the next unallocated keyword and cannot silently reset the cursor", async () => {
  const f = await fixture();
  try {
    await f.prepare(); await f.scheduler.setEnabled(true); await f.scheduler.tick(); await f.scheduler.setEnabled(false);
    const keywords = [...DEFAULT_KEYWORDS].reverse();
    await f.scheduler.updateConfig({ keywords });
    assert.equal((await f.scheduler.status()).nextKeyword, "충남글램핑");
    await assert.rejects(f.scheduler.updateConfig({ keywords: keywords.filter(word => word !== "충남글램핑") }), { code: "ROTATION_START_POSITION_REQUIRED" });
    assert.throws(() => f.scheduler.preview({ ...(f.scheduler.status().config), keywords: keywords.filter(word => word !== "충남글램핑") }), { code: "ROTATION_START_POSITION_REQUIRED" });
    assert.equal((await f.scheduler.status()).nextKeyword, "충남글램핑");
    const changed = { ...(f.scheduler.status().config), keywords: keywords.filter(word => word !== "충남글램핑") };
    assert.equal(f.scheduler.preview(changed, { startKeyword: "경주글램핑" }).items[0].keyword, "경주글램핑");
    await assert.rejects(f.scheduler.updateConfig(changed, { startKeyword: "없는키워드" }), { code: "ROTATION_START_POSITION_INVALID" });
    await f.scheduler.updateConfig(changed, { startKeyword: "경주글램핑" });
    assert.equal(f.scheduler.status().nextKeyword, "경주글램핑");
  } finally { await f.close(); }
});

test("history pages preserve every allocation without a silent maximum or duplicate boundary", async () => {
  const f = await fixture();
  try {
    await f.prepare(); await f.scheduler.setEnabled(true);
    for (let day = 16; day <= 20; day += 1) { f.setTime(`2026-10-${day}T00:00:00Z`); await f.scheduler.tick(); }
    const collected = [];
    let offset = 0, page;
    do {
      page = f.scheduler.history({ limit: 3, offset });
      assert.equal(page.total, 20);
      assert.equal(page.offset, offset);
      collected.push(...page.items); offset += page.items.length;
    } while (page.hasMore);
    assert.equal(collected.length, 20);
    assert.equal(new Set(collected.map(item => item.id)).size, 20);
    assert.equal(f.scheduler.history({ from: "2026-10-18", to: "2026-10-19", limit: 2 }).total, 8);
    assert.throws(() => f.scheduler.history({ offset: -1 }), { code: "ROTATION_HISTORY_QUERY_INVALID" });
    assert.throws(() => f.scheduler.history({ offset: 10000001 }), { code: "ROTATION_HISTORY_QUERY_INVALID" });
  } finally { await f.close(); }
});

test("saved BG-first plan survives restart and a 429 cancels all later slots without worker fallback", async () => {
  const keywords = ["포천글램핑", "경남글램핑", "서울근교글램핑", "경주글램핑", "대전글램핑"];
  for (const stopAt of [1, 2, null]) {
    const f = await fixture({executeSlot:async (payload,slot) => {
      f.calls.push({payload,slot});
      if (stopAt === f.calls.length) throw Object.assign(new Error("HTTP 429"),{ statusCode:429 });
      return { runId:"scheduled_test_" + f.calls.length, collectionQuality:{status:"complete"} };
    }});
    try {
      f.setTime("2026-12-21T22:00:00Z");
      await f.prepare({workers:regularSixWorkers});
      const old = defaultConfig("2026-12-23T01:00:00Z");
      const plan = {...old, firstDate:"2026-12-23", time:"10:00", keywordIntervalMinutes:120, keywords,
        workers:[{workerKey:"manual",dailyLimit:3},{workerKey:"web",dailyLimit:2}],
        collection:{...old.collection,bookingDays:20,detailRankRanges:"1-10"}};
      const preview = await f.scheduler.preview(plan,{days:7,startKeyword:keywords[0]});
      assert.equal(preview.items.length,35);
      assert.equal((await f.scheduler.updateConfig(plan,{startKeyword:keywords[0]})).enabled,false);
      const started = await f.scheduler.setEnabled(true);
      assert.equal(started.nextRunAt,"2026-12-23T01:00:00.000Z");
      f.restart(); await f.scheduler.tick(); assert.equal(f.calls.length,0);
      for (const item of preview.items.slice(0,6)) {
        f.setTime(item.scheduledAt); await f.scheduler.tick();
      }
      assert.deepEqual(f.calls.map(c=>[c.payload.keyword,c.payload.workerKey]),
        preview.items.slice(0,stopAt || 6).map(i=>[i.keyword,i.workerKey]));
      const state = await f.scheduler.status();
      assert.equal(state.enabled,!stopAt);
      if (stopAt) assert.equal(state.reason,"PROVIDER_ACCESS_RESTRICTED");
    } finally { await f.close(); }
  }
});

for (const outcome of ["complete","blocked","input-failed","late"]) test("explicit pre-spawn retry once, schedule stays off: "+outcome,async()=>{
  const code="COLLECTOR_PLACE_DETAIL_INPUT_FAILED", gate=deferred();
  let proof=false, db=false;
  const f=await fixture({
    verifyInputFailure:(slot,scope)=>proof && slot.keyword==="포천글램핑" && scope.checkOut==="2027-01-11",
    inputRetryDbComplete:slot=>db && slot.runId==="fresh_manual_1",
    executeSlot:async payload=>{
      f.calls.push(payload);
      if(f.calls.length===1)throw Object.assign(Error(code),{code});
      await gate.promise;
      if(outcome==="blocked")throw Object.assign(Error("HTTP 429"),{statusCode:429});
      if(outcome==="input-failed")throw Object.assign(Error(code),{code});
      return {runId:"fresh_manual_1",collectionQuality:{status:"complete"}};
    }
  });
  try{
    f.setTime("2026-12-22T22:00:00Z");
    const base=defaultConfig("2026-12-23T01:00:00Z");
    await f.scheduler.updateConfig({...base,firstDate:"2026-12-23",time:"10:00",keywordIntervalMinutes:120,
      keywords:["포천글램핑","경남글램핑","서울근교글램핑","경주글램핑","대전글램핑"],
      workers:[{workerKey:"manual",dailyLimit:3},{workerKey:"web",dailyLimit:2}],
      collection:{...base.collection,bookingDays:20,detailRankRanges:"1-10"}},{startKeyword:"포천글램핑"});
    await f.scheduler.setEnabled(true);
    f.setTime("2026-12-23T01:00:12Z");await f.scheduler.tick();
    f.restart();
    const {slotId,failedAt}=f.scheduler.status().inputRetry;
    const retry={slotId,failedAt,confirm:"retry-input-once"};
    await assert.rejects(f.scheduler.retryInput(retry),{code:"ROTATION_INPUT_UNVERIFIED"});
    proof=true;
    await assert.rejects(f.scheduler.retryInput({...retry,slotId:slotId+"2"}));
    f.setTime("2026-12-23T01:45:00Z");
    const attempts=await Promise.allSettled([f.scheduler.retryInput(retry),f.scheduler.retryInput(retry)]);
    assert.equal(attempts.filter(r=>r.value?.accepted).length,1);
    assert.equal(f.scheduler.isEnabled(),false);
    assert.equal(f.scheduler.permitsSlot(slotId),true);assert.equal(f.scheduler.permitsSlot(slotId+"2"),false);
    await assert.rejects(f.scheduler.setEnabled(true));
    assert.deepEqual(f.calls[1],f.calls[0]);
    gate.resolve();await new Promise(setImmediate);
    await f.scheduler.tick();
    assert.equal(f.scheduler.status().enabled,false);
    assert.equal(f.calls.length,2);
    const previous=JSON.parse(readStore(f.scheduler.storePath,"SELECT previous_row_json FROM rotation_input_retries")[0].previous_row_json);
    assert.equal(previous.error_code,code);assert.equal(previous.finished_at,failedAt);
    f.restart();await assert.rejects(f.scheduler.retryInput(retry));
    assert.equal(f.scheduler.status().todayItems.filter(s=>s.status==="paused").length,4);
    if(outcome==="blocked"){assert.equal(f.scheduler.status().todayItems[0].status,"blocked");return;}
    await assert.rejects(f.scheduler.setEnabled(true),{code:"ROTATION_RETRY_DB_REQUIRED"});
    if(outcome==="input-failed")return;
    db=true;
    if(outcome==="late")f.setTime("2026-12-23T03:01:00Z");
    const resumed=await f.scheduler.setEnabled(true);
    assert.equal(resumed.todayItems.filter(s=>s.status==="queued").length,outcome==="late"?3:4);
    f.setTime("2026-12-23T03:30:00Z");await f.scheduler.tick();assert.equal(f.calls.length,2);
    f.setTime("2026-12-23T03:45:00Z");await f.scheduler.tick();assert.equal(f.calls.length,outcome==="late"?2:3);
  } finally{gate.resolve();await f.close();}
});
