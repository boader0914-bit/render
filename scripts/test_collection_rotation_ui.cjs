"use strict";
const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const helpers = require("../web/collection_rotation_controls.js");
const { defaultConfig, planDays } = require("./collection_rotation_scheduler.cjs");
const source = fs.readFileSync(path.join(__dirname, "../web/collection_rotation_controls.js"), "utf8");
const now = Date.parse("2026-10-15T02:00:00Z");
const clone = value => JSON.parse(JSON.stringify(value));
const draft = () => ({ ...helpers.defaultDraft(now), keywords: helpers.POLICY_KEYWORDS.join("\n"), bookingDays: "31" });
test("rotation editor preserves the scheduler contract without request speed or people controls", () => {
  const config = helpers.configFromDraft(draft());
  assert.deepEqual(config.workers, [{ workerKey: "web", dailyLimit: 2 }, { workerKey: "manual", dailyLimit: 2 }]);
  assert.equal(config.collection.bookingDays, 31); assert.equal(config.enabled, false);
  assert.equal(config.collection.dayUseMode, "inspect"); assert.equal(config.collection.collectionMode, "precision");
  assert.equal(config.keywordIntervalMinutes, 120); assert.equal(config.firstDate, "2026-10-16");
  assert.equal(Object.hasOwn(config, "requestPacing"), false); assert.equal(Object.hasOwn(config.collection, "adults"), false);
  assert.deepEqual(helpers.configFromDraft(helpers.draftFromConfig(config, now)), config);
  assert.doesNotThrow(() => planDays(config));
});
test("invalid and duplicated allocations fail before HTTP and observation days are explicit", () => {
  assert.throws(() => helpers.configFromDraft({ ...draft(), keywords: "경남글램핑\n경남글램핑" }), /같은 키워드/);
  assert.throws(() => helpers.configFromDraft({ ...draft(), keywords: "경남글램핑\n대구글램핑" }), /배정 수/);
  assert.throws(() => helpers.configFromDraft({ ...draft(), bookingDays: "" }), /1~31일/);
  assert.throws(() => helpers.configFromDraft({ ...draft(), keywordIntervalMinutes: "0" }), /시작 시각/);
  assert.throws(() => helpers.configFromDraft({ ...draft(), time: "23:00" }), /시작 시각/);
  assert.throws(() => helpers.configFromDraft({ ...draft(), firstDate: "2026-02-30" }), /시작일/);
  assert.throws(() => helpers.configFromDraft({ ...draft(), ranks: "0-20" }), /상세 순위/);
  assert.throws(() => helpers.configFromDraft({ ...draft(), purpose: "basic_db", dayUseMode: "detail" }), /상세수집/);
  assert.doesNotThrow(() => helpers.configFromDraft({ ...draft(), web: false, manualLimit: "2" }));
});
class Element {
  constructor(tag, registry) { this.tagName = tag.toUpperCase(); this.registry = registry; this.children = []; this.listeners = {}; this.attributes = {}; this.className = ""; this.value = ""; this.type = ""; this.disabled = false; this.hidden = false; this.checked = false; this.textContent = ""; this.dataset = {}; this.style = {}; this.classList = { contains: key => this.className.split(" ").includes(key) }; }
  set id(value) { this._id = value; this.registry.set(value, this); } get id() { return this._id; }
  append(...children) { for (const child of children) { child.parentNode = this; this.children.push(child); } }
  insertBefore(child, before) { child.parentNode = this; const index = this.children.indexOf(before); if (index < 0) this.children.push(child); else this.children.splice(index, 0, child); }
  replaceChildren(...children) { this.children = []; this.append(...children); }
  setAttribute(name, value) { this.attributes[name] = value; }
  addEventListener(name, callback) { (this.listeners[name] ||= []).push(callback); }
  removeEventListener() {}
  querySelector(selector) { return selector.startsWith("#") ? this.registry.get(selector.slice(1)) : null; }
  closest(selector) { for (let node = this; node; node = node.parentNode) if (selector === "[data-admin-section-panel]" && Object.hasOwn(node.attributes, "data-admin-section-panel")) return node; return null; }
  getClientRects() { for (let node = this; node; node = node.parentNode) if (node.hidden || Object.hasOwn(node.attributes, "data-admin-section-panel") && !node.classList.contains("active")) return []; return [{}]; }
  async event(type) { if (type === "click" && this.disabled) return; await Promise.all((this.listeners[type] || []).map(callback => callback({ type, target: this, preventDefault() {} }))); }
}
const descendants = node => [node, ...node.children.flatMap(descendants)];
const allText = node => descendants(node).map(el => el.textContent).join(" ");
const tick = () => new Promise(resolve => setImmediate(resolve));
async function until(predicate) { for (let index = 0; index < 100; index++) { if (predicate()) return; await tick(); } throw new Error("UI condition not reached"); }
function deferred() { let resolve; const promise = new Promise(value => { resolve = value; }); return { promise, resolve }; }
async function mockUi({ saved = true, previewGate, readFailure = false, trialSupported = false, trialPreviewGate, trialWriteGate, trialFailure, modeHeadings = false, persistedOpen = null,
  activeSection = true, documentHidden = false, parentHidden = false, bodyRole = "role-admin", readGate = null } = {}) {
  const nodes = new Map(), body = new Element("body", nodes), section = new Element("section", nodes), parent = new Element("section", nodes), workers = new Element("div", nodes), listeners = {};
  body.className = bodyRole; section.setAttribute("data-admin-section-panel", "collect"); section.className = activeSection ? "active" : ""; body.append(section); section.append(parent);
  parent.hidden = parentHidden; parent.id = "collectorControlsCard"; workers.id = "collectorWorkerStates";
  if (modeHeadings) for (const id of ["collectorRegularHeading", "collectorExecutionHeading"]) { const heading = new Element("div", nodes); heading.id = id; parent.append(heading); }
  parent.append(workers);
  const document = { body, hidden: documentHidden, getElementById: id => nodes.get(id), createElement: tag => new Element(tag, nodes),
    addEventListener(type, callback) { (listeners[type] ||= new Set()).add(callback); }, removeEventListener(type, callback) { listeners[type]?.delete(callback); } };
  const config = defaultConfig(new Date(now)); config.firstDate = "2026-10-16"; let state = { config, enabled: false, revision: saved ? 1 : 0, planState: "disabled", cursor: 0, nextKeyword: "경남글램핑", todayItems: [], upcomingItems: planDays(config).items, nextRunAt: null };
  if (trialSupported) { config.enabled = true; Object.assign(state, { enabled: true, planState: "scheduled", basePlanHash: "a".repeat(64), oneDayTrials: [], oneDayTrial: null }); }
  const calls = [], events = [], timers = [], observers = [];
  async function fetch(url, options) {
    const method = options.method, payload = options.body === undefined ? undefined : JSON.parse(options.body); calls.push({ url, method, payload });
    let result;
    if (method === "GET") { result = clone(state); if (readGate) await readGate.promise; if (readFailure) return { ok: false, status: 401, json: async () => ({ error: "AUTH_REQUIRED" }) }; }
    else if (url.endsWith("/trial/preview")) {
      if (trialPreviewGate) await trialPreviewGate.promise;
      if (trialFailure?.preview) return { ok: false, status: 409, json: async () => ({ code: trialFailure.preview }) };
      const trialConfig = { ...state.config, workers: state.config.workers.map(worker => ({ ...worker, dailyLimit: 3 })) };
      const trial = planDays(trialConfig, { startDate: payload.day, days: 1, cursor: state.cursor });
      const returnDay = new Date(Date.parse(payload.day + "T00:00:00Z") + 86400000).toISOString().slice(0, 10);
      result = { day: payload.day, baseRevision: state.revision, basePlanHash: state.basePlanHash, baseDailySlots: 4, trialDailySlots: 6, returnDay, items: trial.items,
        nextDayItems: planDays(state.config, { startDate: returnDay, days: 1, cursor: trial.nextCursor }).items, configUnchanged: true };
    }
    else if (url.endsWith("/trial/cancel")) {
      if (trialFailure?.cancel) return { ok: false, status: 409, json: async () => ({ code: trialFailure.cancel }) };
      state.oneDayTrial = { ...state.oneDayTrial, status: "cancelled", cancelledAt: new Date(now).toISOString() }; state.oneDayTrials = [state.oneDayTrial]; result = state;
    }
    else if (url.endsWith("/trial")) {
      if (trialWriteGate) await trialWriteGate.promise;
      if (trialFailure?.register) return { ok: false, status: 409, json: async () => ({ code: trialFailure.register }) };
      state.oneDayTrial = { trialId: "trial-local-test", day: payload.day, baseRevision: state.revision, basePlanHash: state.basePlanHash, baseDailySlots: 4, trialDailySlots: 6,
        returnDay: new Date(Date.parse(payload.day + "T00:00:00Z") + 86400000).toISOString().slice(0, 10), status: "armed", createdAt: new Date(now).toISOString(), cancelledAt: null };
      state.oneDayTrials = [state.oneDayTrial]; result = state;
    }
    else if (url.endsWith("/retry-input")) { state.active=true; state.inputRetry=null; result={accepted:true,slotId:payload.slotId}; }
    else if (url.endsWith("/preview")) { if (previewGate) await previewGate.promise; result = planDays(payload.config, { days: payload.days }); }
    else if (method === "PUT") { state = { ...state, config: payload, enabled: false, revision: state.revision + 1, upcomingItems: planDays(payload).items }; result = state; }
    else if (url.endsWith("/enabled")) { state.enabled = payload.enabled; state.config.enabled = payload.enabled; state.planState = payload.enabled ? "scheduled" : "paused"; result = state; }
    else throw new Error("Unexpected API");
    return { ok: true, status: 200, json: async () => clone(result) };
  }
  const storage = new Map(persistedOpen === null ? [] : [["staydatalab:collection-rotation-open:v1", persistedOpen]]);
  const window = { fetch, localStorage: { getItem(key) { return storage.get(key) ?? null; }, setItem(key, value) { storage.set(key, value); } }, dispatchEvent(event) { events.push(event); }, addEventListener() {}, setInterval(callback) { timers.push(callback); return timers.length; }, clearInterval() {} };
  class MutationObserver { constructor(callback) { this.callback = callback; this.targets = []; observers.push(this); } observe(target) { this.targets.push(target); } disconnect() {} }
  let currentTime = now;
  const context = vm.createContext({ window, document, MutationObserver, CustomEvent: class { constructor(type, options) { this.type = type; Object.assign(this, options); } }, console, Intl,
    Date: class extends Date { static now() { return currentTime; } }, Set, Object, Array, Number, String, Promise });
  const instrumented = source.replace("if (parent) mount(parent);", "if (parent) window.testRotationController = mount(parent);");
  assert.notEqual(instrumented, source, "observe the controller returned by the real automatic mount"); vm.runInContext(instrumented, context);
  await until(() => nodes.get("collectionRotationPanel")); for (let index = 0; index < 6; index++) await tick();
  const panel = nodes.get("collectionRotationPanel"), button = label => descendants(panel).find(el => el.tagName === "BUTTON" && el.textContent === label), input = name => nodes.get(`rotation_${name}`);
  async function change(name, value) { const el = input(name); if (el.type === "checkbox") el.checked = value; else el.value = value; await el.event("input"); }
  return { nodes, body, section, parent, workers, panel, button, input, change, calls, events, observers, timers, storage, document, controller: window.testRotationController,
    visibility() { for (const callback of listeners.visibilitychange || []) callback(); }, setNow(value) { currentTime = value; }, get state() { return state; } };
}
const tableRows = ui => descendants(ui.panel).filter(el => el.tagName === "TR" && el.parentNode?.tagName === "TBODY");
const postprocessNodes = row => descendants(row).filter(el => ["collector-postprocess-status", "collector-worker-alert"].includes(el.className));

test("today's saved results show DB preparation separately beside future slots and prefer current duplicate records", async () => {
  const ui = await mockUi(), states = ["held", "queued", "running", "complete", "failed", "unavailable"];
  const expected = ["업체 DB 반영 대기", "업체 DB 반영 대기", "업체 DB 반영 중", "업체 DB 반영 완료", "업체 DB 반영 실패 · 수집 결과 보관됨", "업체 DB 반영 상태 확인 필요"];
  ui.state.todayItems = states.map((state, index) => ({ id: `rotation_2026-10-15_${index + 1}`, day: "2026-10-15", workerKey: "manual", keyword: `DB시험${index}`,
    scheduledAt: `2026-10-15T${String(index + 1).padStart(2, "0")}:00:00Z`, startedAt: "2026-10-15T01:01:00Z", status: "complete", runId: `db_result_${index}`,
    postprocess: { state, attempts: 2, maxAttempts: 3, updatedAt: "2026-10-15T01:02:00Z", lastErrorCode: "COLLECTION_POSTPROCESS_HISTORY_FAILED" } }));
  const future = { id: "rotation_2026-10-16_1", day: "2026-10-16", workerKey: "web", keyword: "미래배정", scheduledAt: "2026-10-16T00:00:00Z", status: "scheduled" };
  ui.state.upcomingItems = [future, { ...clone(ui.state.todayItems[0]), status: "running", postprocess: { state: "running" } }];
  const original = clone({ todayItems: ui.state.todayItems, upcomingItems: ui.state.upcomingItems }), before = ui.calls.length;
  await ui.button("상태 새로고침").event("click");
  const rows = tableRows(ui); assert.equal(rows.length, 7);
  for (let index = 0; index < states.length; index++) {
    assert.match(allText(rows[index]), new RegExp(`DB시험${index}`));
    assert.equal(descendants(rows[index]).find(el => el.className === "rotation-row-state").textContent, "새 수집 완료");
    const status = postprocessNodes(rows[index])[0]; assert.equal(status.textContent, expected[index]);
    assert.equal(status.className, states[index] === "failed" ? "collector-worker-alert" : "collector-postprocess-status");
    assert.match(status.title, /DB 반영 시도 2\/3/); assert.match(status.title, /COLLECTION_POSTPROCESS_HISTORY_FAILED/);
    assert.ok(descendants(rows[index]).some(el => el.tagName === "BUTTON" && el.textContent === "결과 보기"));
  }
  assert.match(allText(rows[6]), /미래배정/); assert.equal(postprocessNodes(rows[6]).length, 0);
  assert.equal(descendants(rows[6]).find(el => el.className === "rotation-row-state").textContent, "예정");
  assert.deepEqual(clone({ todayItems: ui.state.todayItems, upcomingItems: ui.state.upcomingItems }), original);
  assert.deepEqual(ui.calls.slice(before).map(call => call.method), ["GET"]);
  await descendants(rows[4]).find(el => el.tagName === "BUTTON" && el.textContent === "결과 보기").event("click");
  assert.equal(ui.events.at(-1).type, "collector:open-result"); assert.equal(ui.events.at(-1).detail.runId, "db_result_4");
});

test("legacy and unknown DB states remain distinct and stored text is assigned without HTML", async () => {
  const ui = await mockUi(), unsafe = '<img src=x onerror="bad()">';
  ui.state.upcomingItems = [];
  ui.state.todayItems = [undefined, { state: "unknown", lastErrorCode: unsafe }, { state: "__proto__" }].map((postprocess, index) => ({
    id: `legacy_${index}`, day: "2026-10-15", keyword: index === 1 ? unsafe : `기록${index}`, workerKey: "manual", status: index === 0 ? "partial" : "complete", postprocess
  }));
  await ui.button("상태 새로고침").event("click");
  const rows = tableRows(ui); assert.equal(rows.length, 3); assert.equal(postprocessNodes(rows[0]).length, 0);
  assert.equal(descendants(rows[0]).find(el => el.className === "rotation-row-state").textContent, "일부 완료");
  for (const row of rows.slice(1)) assert.equal(postprocessNodes(row)[0].textContent, "업체 DB 반영 상태 확인 필요");
  assert.equal(descendants(rows[1]).find(el => el.className === "rotation-keyword").textContent, unsafe);
  assert.equal(postprocessNodes(rows[1])[0].title, unsafe); assert.equal(descendants(ui.panel).some(el => el.tagName === "IMG"), false);
  assert.doesNotMatch(allText(ui.panel), /업체 DB 반영 완료/);
});

test("partial rows show the saved next-slot decision, bounded counts and repeated stop without changing quality or the paused plan", async () => {
  const ui = await mockUi(), continuation = { policyVersion: "rotation-partial-v1", decision: "continue", reasonCode: "ROTATION_PARTIAL_CONTINUED",
    failedSchedules: 1, requestedSchedules: 5187, affectedCompanies: 1, consecutivePartialRuns: 1 };
  ui.state.enabled = false; ui.state.config.enabled = false; ui.state.reason = "ROTATION_PAUSED_BY_USER";
  ui.state.upcomingItems = [];
  ui.state.todayItems = [continuation, { ...continuation, decision: "pause", reasonCode: "ROTATION_PARTIAL_REPEATED", consecutivePartialRuns: 2 }, undefined].map((decision, index) => ({
    id: `rotation_2026-10-15_${index + 1}`, day: "2026-10-15", workerKey: "web", keyword: `부분검수${index}`, scheduledAt: `2026-10-15T0${index}:00:00Z`,
    status: "partial", collectionQuality: { status: "partial", reason: "booking_schedule_responses_incomplete" }, ...(decision ? { continuation: decision } : {}) }));
  const before = clone(ui.state), calls = ui.calls.length;
  await ui.button("상태 새로고침").event("click");
  const rows = tableRows(ui), labels = rows.map(row => descendants(row).find(el => el.className === "rotation-row-state"));
  assert.equal(labels[0].textContent, "소수 미확보 · 다음 배정 진행 허용");
  assert.equal(labels[1].textContent, "일부 미확보 · 진행 중단 판정");
  assert.equal(labels[2].textContent, "일부 완료");
  assert.ok(labels.every(label => label.dataset.state === "partial"));
  assert.match(allText(rows[0]), /1 \/ 5,187건 미확보 \(0\.019%\)/);
  assert.match(allText(rows[1]), /연속 2회/);
  const policy = descendants(ui.panel).find(el => el.className === "rotation-partial-policy");
  assert.equal(policy.hidden, false); assert.match(policy.textContent, /현재 진행 기준/);
  assert.match(policy.textContent, /건수·비율·연속 횟수로 중단하지 않습니다/);
  assert.doesNotMatch(policy.textContent, /3건 이하|0\.1% 이하|2회 연속/);
  assert.match(allText(ui.panel), /새 수집 0/);
  assert.deepEqual(ui.state, before);
  assert.deepEqual(ui.calls.slice(calls).map(call => call.method), ["GET"]);
  const unknown = helpers.partialContinuation({ status: "partial", collectionQuality: { status: "partial" },
    continuation: { ...continuation, decision: "pause", reasonCode: "ROTATION_PARTIAL_EVIDENCE_UNVERIFIED", failedSchedules: 0, requestedSchedules: 0, affectedCompanies: 0, consecutivePartialRuns: 0 } });
  assert.match(unknown.detail, /미확인 \/ 미확인/); assert.doesNotMatch(unknown.detail, /0건|0업체|0회/);
  assert.equal(helpers.partialContinuation({ ...ui.state.todayItems[0], continuation: { ...continuation, failedSchedules: 4 } }), null);
});

test("current response policy is always visible and large repeated missing responses stay partial without promoting a paused plan", async () => {
  const ui = await mockUi(), continuation = { policyVersion: "rotation-partial-v2", decision: "continue", reasonCode: "ROTATION_PARTIAL_CONTINUED",
    failedSchedules: 800, requestedSchedules: 1000, affectedCompanies: 12, consecutivePartialRuns: 0,
    responseReason: "booking_schedule_responses_incomplete", missingBookingResults: 3, failedOtaRequests: 2 };
  const guide = descendants(ui.panel).find(el => el.className === "rotation-partial-policy");
  assert.equal(guide.hidden, false); assert.match(guide.textContent, /현재 예약 활성 상태/);
  assert.match(guide.textContent, /캡차·호출 제한·저장 실패·실행 불명 보호는 유지/);
  ui.state.enabled = false; ui.state.config.enabled = false; ui.state.reason = "ROTATION_PAUSED_BY_USER";
  ui.state.upcomingItems = [];
  ui.state.todayItems = [continuation, continuation, { ...continuation, decision: "pause", reasonCode: "ROTATION_PARTIAL_PROVIDER_PROTECTED",
    responseReason: null, failedSchedules: 0, requestedSchedules: 0, affectedCompanies: 0, missingBookingResults: 0, failedOtaRequests: 0 }].map((value, index) => ({
    id: `rotation_2026-10-15_${index + 1}`, day: "2026-10-15", workerKey: "web", keyword: `응답미확보${index}`, scheduledAt: `2026-10-15T0${index}:00:00Z`,
    status: "partial", collectionQuality: { status: "partial", reason: "booking_schedule_responses_incomplete" }, continuation: value }));
  const before = clone(ui.state), calls = ui.calls.length;
  await ui.button("상태 새로고침").event("click");
  const rows = tableRows(ui), labels = rows.map(row => descendants(row).find(el => el.className === "rotation-row-state"));
  assert.equal(labels[0].textContent, "미확보 기록 · 다음 배정 진행 허용");
  assert.equal(labels[1].textContent, labels[0].textContent);
  assert.equal(labels[2].textContent, "일부 미확보 · 진행 중단 판정");
  assert.ok(labels.every(label => label.dataset.state === "partial"));
  assert.match(allText(rows[0]), /800 \/ 1,000건 미확보 \(80\.000%\)/);
  assert.match(allText(rows[0]), /일정 미확보 12업체 · 예약 재고 미확보 3건 · 보조 OTA 응답 미확보 2건/);
  assert.match(allText(rows[2]), /계수 미확인/); assert.doesNotMatch(allText(rows[2]), /0건|0업체/);
  assert.doesNotMatch(allText(rows[0]), /연속|새 수집 완료|DB 반영 완료/);
  assert.deepEqual(ui.state, before); assert.deepEqual(ui.calls.slice(calls).map(call => call.method), ["GET"]);
});

test("v2 failed booking responses keep the original failed quality and real zero schedule counts", () => {
  const item = { status: "failed", collectionQuality: { status: "failed", reason: "no_successful_booking_results" },
    continuation: { policyVersion: "rotation-partial-v2", decision: "continue", reasonCode: "ROTATION_PARTIAL_CONTINUED", responseReason: "no_successful_booking_results",
      failedSchedules: 0, requestedSchedules: 0, affectedCompanies: 0, consecutivePartialRuns: 0, missingBookingResults: 10, failedOtaRequests: 0 } };
  const before = clone(item), shown = helpers.partialContinuation(item);
  assert.equal(shown.label, "일반 응답 미확보 · 다음 배정 진행 허용");
  assert.match(shown.detail, /원본 수집·품질 판정 실패/); assert.match(shown.detail, /일정 응답 0 \/ 0건/);
  assert.match(shown.detail, /예약 재고 미확보 10건/); assert.doesNotMatch(shown.guide, /3건 이하|0\.1% 이하|2회 연속/);
  assert.equal(helpers.partialContinuation({ ...item, collectionQuality: { status: "failed", reason: "collection_execution_failed" } }), null);
  assert.equal(helpers.partialContinuation({ ...item, collectionQuality: { ...item.collectionQuality, blockedReason: "naver_captcha" } }), null);
  for (const reason of ["no_main_results", "naver_main_request_failed"]) {
    const response = { ...item, collectionQuality: { status: "failed", reason }, continuation: { ...item.continuation, responseReason: reason, missingBookingResults: 0 } };
    const view = helpers.partialContinuation(response);
    assert.equal(view.label, "일반 응답 미확보 · 다음 배정 진행 허용");
    assert.match(view.detail, /원본 수집·품질 판정 실패/); assert.match(view.detail, /검색/);
    assert.equal(helpers.partialContinuation({ ...response, continuation: { ...response.continuation, responseReason: "no_successful_booking_results" } }), null);
    for (const key of ["failedSchedules", "requestedSchedules", "affectedCompanies", "missingBookingResults", "failedOtaRequests"]) {
      assert.equal(helpers.partialContinuation({ ...response, continuation: { ...response.continuation, [key]: 1 } }), null, key);
    }
  }
  assert.deepEqual(item, before);
});

test("status refresh preserves an edited draft and selected start while previews exclude persisted results", async () => {
  const ui = await mockUi();
  ui.state.todayItems = [{ id: "rotation_2026-10-15_1", day: "2026-10-15", scheduledAt: "2026-10-15T01:00:00Z", keyword: "오늘완료자료", workerKey: "manual", status: "complete", postprocess: { state: "queued" } }];
  await ui.change("bookingDays", "14"); await ui.change("startKeyword", "부산글램핑"); ui.panel.open = true;
  const before = ui.calls.length, timers = ui.timers.length;
  for (let index = 0; index < 3; index++) await ui.button("상태 새로고침").event("click");
  assert.deepEqual(ui.calls.slice(before).map(call => call.method), ["GET", "GET", "GET"]); assert.equal(ui.timers.length, timers);
  assert.equal(ui.input("bookingDays").value, "14"); assert.equal(ui.input("startKeyword").value, "부산글램핑");
  assert.equal(ui.button("순환예약 시작").disabled, true); assert.equal(ui.panel.open, true); assert.match(allText(ui.panel), /오늘완료자료/);
  await ui.button("배정표 미리보기").event("click");
  assert.match(allText(ui.panel), /편집안 · 향후 7일 미리보기/); assert.doesNotMatch(allText(ui.panel), /오늘완료자료|업체 DB 반영 대기/);
  assert.equal(ui.calls.at(-1).url, "/api/collection-rotation/preview"); assert.equal(ui.calls.at(-1).method, "POST");
  assert.equal(ui.calls.at(-1).payload.config.collection.bookingDays, 14); assert.equal(ui.calls.at(-1).payload.startKeyword, "부산글램핑");
  assert.equal(ui.state.enabled, false); assert.equal(ui.events.length, 0);
});

test("opening the card reads only, folds by default, and inserts before independent worker cards", async () => {
  const ui = await mockUi({ saved: false });
  assert.deepEqual(ui.calls.map(call => call.method), ["GET"]); assert.equal(ui.panel.open, false); assert.equal(ui.parent.children[0], ui.panel); assert.equal(ui.parent.children[1], ui.workers);
  assert.equal(ui.button("순환예약 시작").disabled, true); assert.equal(ui.button("조건 저장").disabled, false);
  assert.equal(ui.input("bookingDays").value, "31"); assert.equal(ui.input("firstDate").value, "2026-10-16");
  assert.equal(ui.nodes.has("rotation_adults"), false); assert.equal(ui.nodes.has("rotation_requestPacing"), false);
});

test("a historical expanded preference does not reopen reservation settings and GET refresh preserves manual expansion and draft", async () => {
  const ui = await mockUi({ persistedOpen: "true" }), before = clone(ui.state);
  assert.equal(ui.panel.open, false);
  await ui.change("bookingDays", "14"); await ui.change("startKeyword", "부산글램핑");
  ui.panel.open = true; await ui.panel.event("toggle");
  await ui.button("상태 새로고침").event("click");
  assert.equal(ui.panel.open, true); assert.equal(ui.input("bookingDays").value, "14"); assert.equal(ui.input("startKeyword").value, "부산글램핑");
  ui.panel.open = false; await ui.panel.event("toggle");
  await ui.button("상태 새로고침").event("click");
  assert.equal(ui.panel.open, false); assert.equal(ui.input("bookingDays").value, "14");
  assert.equal(ui.storage.get("staydatalab:collection-rotation-open:v1"), "true", "historical preference is ignored without deleting or rewriting it");
  assert.ok(ui.calls.every(call => call.method === "GET")); assert.deepEqual(ui.state, before); assert.equal(ui.events.length, 0);
});

test("regular rotation settings mount inside their own section before the direct collection heading", async () => {
  const ui = await mockUi({ modeHeadings: true });
  assert.deepEqual(ui.parent.children.map(node => node.id), ["collectorRegularHeading", "collectionRotationPanel", "collectorExecutionHeading", "collectorWorkerStates"]);
  const before = clone(ui.state);
  ui.panel.open = true; await ui.panel.event("toggle");
  assert.deepEqual(ui.state, before); assert.ok(ui.calls.every(call => call.method === "GET"));
  assert.equal(ui.events.length, 0);
});
test("preview, save, start and pause are separate explicit mutations", async () => {
  const ui = await mockUi();
  await ui.button("배정표 미리보기").event("click");
  assert.equal(ui.calls.filter(call => call.method === "POST").length, 1); assert.equal(ui.calls.at(-1).url, "/api/collection-rotation/preview"); assert.equal(ui.state.enabled, false);
  assert.match(allText(ui.panel), /편집안 · 향후 7일 미리보기/); assert.match(allText(ui.panel), /실제 예약은 아닙니다/);
  await ui.change("bookingDays", "14"); assert.equal(ui.button("순환예약 시작").disabled, true);
  await ui.button("조건 저장").event("click"); assert.equal(ui.calls.find(call => call.method === "PUT").payload.collection.bookingDays, 14); assert.equal(ui.state.enabled, false);
  assert.equal(ui.button("순환예약 시작").disabled, false);
  await ui.button("순환예약 시작").event("click"); assert.equal(ui.state.enabled, true); assert.equal(ui.input("keywords").disabled, true); assert.equal(ui.button("일시정지").disabled, false);
  await ui.button("일시정지").event("click"); assert.equal(ui.state.enabled, false); assert.equal(ui.input("keywords").disabled, false);
  assert.deepEqual(ui.calls.filter(call => call.url.endsWith("/enabled")).map(call => call.payload), [{ enabled: true }, { enabled: false }]);
  assert.equal(ui.calls.some(call => /reset-halt|\/api\/crawl$|worker-schedule/.test(call.url)), false);
});
test("late preview after a draft edit is not rendered as the current plan", async () => {
  const gate = deferred(), ui = await mockUi({ previewGate: gate });
  const pending = ui.button("배정표 미리보기").event("click"); await until(() => ui.calls.some(call => call.url.endsWith("/preview")));
  await ui.change("ranks", "1-5"); gate.resolve(); await pending;
  assert.doesNotMatch(allText(ui.panel), /편집안 · 향후 7일 미리보기/); assert.match(allText(ui.panel), /배정표 확인 필요/);
  assert.equal(ui.button("순환예약 시작").disabled, true);
});
test("authentication read failure disables reservation writes and logout removes stored data", async () => {
  const failed = await mockUi({ readFailure: true });
  assert.equal(failed.button("조건 저장").disabled, true); assert.equal(failed.button("순환예약 시작").disabled, true); assert.match(allText(failed.panel), /관리자 로그인이 필요/);
  const ui = await mockUi(); assert.match(allText(ui.panel), /경남글램핑/);
  ui.body.className = ""; ui.observers[0].callback(); assert.equal(ui.input("keywords").value, ""); assert.doesNotMatch(allText(ui.panel), /다음 순환 위치 · 경남글램핑/); assert.equal(ui.button("조건 저장").disabled, true);
});
test("same-day reused result remains distinct from a new collection and actual start is explicit", () => {
  assert.equal(helpers.planLabel({ config: {}, enabled: false, active: true }), "일시정지 · 진행 작업 마무리 중");
  assert.match(helpers.reasonText("COLLECTION_ROTATION_INDIVIDUAL_ACTIVE"), /개별 예약/);
  assert.match(helpers.reasonText("COLLECTOR_PROVIDER_BLOCKED"), /접근 제한/);
  assert.match(helpers.reasonText("ROTATION_UNRESOLVED_EXECUTION"), /자동으로 다시 수집하지/);
});

test("one-day trial preview shows six then four without editing or disabling the saved four-slot plan", async () => {
  const ui = await mockUi({ trialSupported: true }), original = clone(ui.state.config);
  assert.equal(ui.input("trialDay").value, "2026-10-16");
  assert.equal(ui.button("하루 시험 등록").disabled, true);
  await ui.button("시험 배정표 미리보기").event("click");
  const request = ui.calls.at(-1);
  assert.equal(request.url, "/api/collection-rotation/trial/preview");
  assert.deepEqual(request.payload, { day: "2026-10-16", expectedRevision: 1, expectedPlanHash: "a".repeat(64) });
  const trial = ui.nodes.get("rotationOneDayTrial"), tables = descendants(trial).filter(el => el.tagName === "TBODY");
  assert.deepEqual(tables.map(table => table.children.length), [6, 4]);
  assert.match(allText(trial), /2026-10-16 하루 6회 → 2026-10-17부터 기본 4회/);
  assert.equal(ui.input("webLimit").value, "2"); assert.equal(ui.input("manualLimit").value, "2");
  assert.deepEqual(ui.state.config, original); assert.equal(ui.state.enabled, true);
  assert.equal(ui.button("하루 시험 등록").disabled, false);
  assert.equal(ui.calls.some(call => call.method === "PUT" || call.url.endsWith("/enabled")), false);
});

test("one-day registration suppresses duplicate clicks and preserves baseline config and cursor", async () => {
  const gate = deferred(), ui = await mockUi({ trialSupported: true, trialWriteGate: gate });
  const original = clone({ config: ui.state.config, cursor: ui.state.cursor, revision: ui.state.revision });
  await ui.button("시험 배정표 미리보기").event("click");
  const pending = ui.button("하루 시험 등록").event("click");
  await until(() => ui.calls.some(call => call.url === "/api/collection-rotation/trial"));
  await ui.button("하루 시험 등록").event("click"); gate.resolve(); await pending;
  assert.equal(ui.calls.filter(call => call.url === "/api/collection-rotation/trial").length, 1);
  assert.equal(ui.state.oneDayTrial.status, "armed");
  assert.deepEqual(clone({ config: ui.state.config, cursor: ui.state.cursor, revision: ui.state.revision }), original);
  assert.match(allText(ui.nodes.get("rotationOneDayTrial")), /등록됨 · 아직 미배정/);
  assert.equal(ui.button("미배정 시험 취소").disabled, false); assert.equal(ui.button("하루 시험 등록").disabled, true);
  assert.equal(ui.calls.some(call => /\/enabled$|reset-halt|\/api\/crawl$/.test(call.url)), false);
});

test("cancelling a future unallocated trial keeps a protective pause and existing base plan intact", async () => {
  const ui = await mockUi({ trialSupported: true });
  await ui.button("시험 배정표 미리보기").event("click"); await ui.button("하루 시험 등록").event("click");
  ui.state.enabled = false; ui.state.config.enabled = false; ui.state.reason = "COLLECTOR_PROVIDER_BLOCKED"; ui.state.planState = "paused";
  await ui.button("상태 새로고침").event("click");
  const original = clone({ config: ui.state.config, cursor: ui.state.cursor, reason: ui.state.reason }), before = ui.calls.length;
  assert.equal(ui.button("미배정 시험 취소").disabled, false);
  await ui.button("미배정 시험 취소").event("click");
  const request = ui.calls.slice(before).find(call => call.method === "POST");
  assert.equal(request.url, "/api/collection-rotation/trial/cancel");
  assert.deepEqual(request.payload, { trialId: "trial-local-test", expectedRevision: 1, expectedPlanHash: "a".repeat(64) });
  assert.equal(ui.state.oneDayTrial.status, "cancelled"); assert.equal(ui.state.enabled, false);
  assert.deepEqual(clone({ config: ui.state.config, cursor: ui.state.cursor, reason: ui.state.reason }), original);
  assert.match(allText(ui.panel), /접근 제한/);
  assert.equal(ui.calls.slice(before).some(call => /\/enabled$|reset-halt|\/api\/crawl$/.test(call.url)), false);
});

test("draft edits, day changes and base revision changes invalidate only the trial preview", async () => {
  const ui = await mockUi({ trialSupported: true });
  await ui.button("시험 배정표 미리보기").event("click");
  ui.state.enabled = false; ui.state.config.enabled = false; await ui.button("상태 새로고침").event("click");
  await ui.change("bookingDays", "14"); await ui.change("startKeyword", "부산글램핑");
  await ui.button("상태 새로고침").event("click");
  assert.equal(ui.input("bookingDays").value, "14"); assert.equal(ui.input("startKeyword").value, "부산글램핑");
  assert.equal(ui.button("하루 시험 등록").disabled, true); assert.equal(ui.button("시험 배정표 미리보기").disabled, true);
  assert.equal(descendants(ui.nodes.get("rotationOneDayTrial")).filter(el => el.tagName === "TABLE").length, 0);
  const clean = await mockUi({ trialSupported: true });
  await clean.button("시험 배정표 미리보기").event("click"); await clean.change("trialDay", "2026-10-17");
  assert.equal(clean.button("하루 시험 등록").disabled, true); assert.equal(clean.input("webLimit").value, "2");
  await clean.button("시험 배정표 미리보기").event("click"); clean.state.revision++; clean.state.basePlanHash = "b".repeat(64);
  await clean.button("상태 새로고침").event("click");
  assert.equal(clean.button("하루 시험 등록").disabled, true);
  assert.equal(descendants(clean.nodes.get("rotationOneDayTrial")).filter(el => el.tagName === "TABLE").length, 0);
});

test("trial failures keep saved state visible and require a fresh read and preview before a new write", async () => {
  const ui = await mockUi({ trialSupported: true, trialFailure: { register: "ROTATION_TRIAL_PLAN_CHANGED" } });
  const before = clone(ui.state);
  await ui.button("시험 배정표 미리보기").event("click"); await ui.button("하루 시험 등록").event("click");
  assert.deepEqual(ui.state, before); assert.match(allText(ui.nodes.get("rotationOneDayTrial")), /기본 조건이 변경됐습니다/);
  assert.equal(ui.button("하루 시험 등록").disabled, true); assert.equal(ui.button("시험 배정표 미리보기").disabled, true);
  await ui.button("상태 새로고침").event("click");
  assert.equal(ui.button("시험 배정표 미리보기").disabled, false); assert.equal(ui.button("하루 시험 등록").disabled, true);
  assert.match(allText(ui.nodes.get("rotationOneDayTrial")), /기본 조건이 변경됐습니다/);
});

test("unsupported, unauthenticated and same-day trial states cannot register or reveal a stale preview", async () => {
  const unsupported = await mockUi(); assert.equal(unsupported.button("시험 배정표 미리보기").disabled, true);
  const failed = await mockUi({ readFailure: true, trialSupported: true }); assert.equal(failed.button("하루 시험 등록").disabled, true);
  const ui = await mockUi({ trialSupported: true }); await ui.change("trialDay", "2026-10-15");
  assert.equal(ui.button("시험 배정표 미리보기").disabled, true);
  await ui.change("trialDay", "2026-10-16"); await ui.button("시험 배정표 미리보기").event("click");
  ui.body.className = ""; ui.observers[0].callback();
  assert.equal(ui.nodes.get("rotationOneDayTrial").hidden, true);
  assert.equal(ui.button("하루 시험 등록").disabled, true); assert.equal(ui.button("미배정 시험 취소").disabled, true);
  assert.equal(descendants(ui.nodes.get("rotationOneDayTrial")).filter(el => el.tagName === "TABLE").length, 0);
  assert.doesNotMatch(allText(ui.nodes.get("rotationOneDayTrial")), /경남글램핑|2026-10-16 하루 6회/);
});

test("late trial preview cannot replace a newer date or an edited base draft", async () => {
  const gate = deferred(), ui = await mockUi({ trialSupported: true, trialPreviewGate: gate });
  const pending = ui.button("시험 배정표 미리보기").event("click");
  await until(() => ui.calls.some(call => call.url.endsWith("/trial/preview")));
  await ui.change("trialDay", "2026-10-17"); gate.resolve(); await pending;
  assert.equal(ui.button("하루 시험 등록").disabled, true);
  assert.equal(descendants(ui.nodes.get("rotationOneDayTrial")).filter(el => el.tagName === "TABLE").length, 0);
});

test("a future trial needing verification can be cancelled while allocated and past trials stay immutable", async () => {
  const ui = await mockUi({ trialSupported: true });
  await ui.button("시험 배정표 미리보기").event("click"); await ui.button("하루 시험 등록").event("click");
  ui.state.oneDayTrial.status = "needs_verification"; ui.state.enabled = false; ui.state.config.enabled = false;
  ui.state.reason = "ROTATION_TRIAL_PLAN_CHANGED"; ui.state.basePlanHash = "b".repeat(64); ui.state.revision++;
  await ui.button("상태 새로고침").event("click");
  assert.equal(ui.button("미배정 시험 취소").disabled, false);
  await ui.button("미배정 시험 취소").event("click");
  assert.equal(ui.state.oneDayTrial.status, "cancelled"); assert.equal(ui.state.enabled, false);
  assert.equal(ui.state.reason, "ROTATION_TRIAL_PLAN_CHANGED");
  ui.state.oneDayTrial.status = "allocated"; await ui.button("상태 새로고침").event("click");
  assert.equal(ui.button("미배정 시험 취소").disabled, true);
  ui.state.oneDayTrial.status = "armed"; ui.state.oneDayTrial.day = "2026-10-15"; await ui.button("상태 새로고침").event("click");
  assert.equal(ui.button("미배정 시험 취소").disabled, true);
});

test("a past allocated trial remains visible without blocking a later one-day preview", async () => {
  const ui = await mockUi({ trialSupported: true });
  ui.state.oneDayTrial = { trialId: "old-trial", day: "2026-10-14", returnDay: "2026-10-15", status: "allocated" };
  ui.state.oneDayTrials = [ui.state.oneDayTrial]; await ui.button("상태 새로고침").event("click");
  assert.match(allText(ui.nodes.get("rotationOneDayTrial")), /2026-10-14 · 배정 확정/);
  assert.equal(ui.button("미배정 시험 취소").disabled, true); assert.equal(ui.button("시험 배정표 미리보기").disabled, false);
  await ui.button("시험 배정표 미리보기").event("click");
  assert.equal(ui.button("하루 시험 등록").disabled, false);
});

test("automatic rotation reads stay dormant outside the visible authenticated collect section", async () => {
  for (const hidden of [{ activeSection: false }, { documentHidden: true }, { parentHidden: true }, { bodyRole: "role-admin admin-user-view" }, { bodyRole: "role-b2b" }]) {
    const ui = await mockUi(hidden); ui.panel.open = true;
    for (let i = 0; i < 5; i++) { ui.observers[0].callback(); ui.visibility(); for (const timer of ui.timers) timer(); await ui.panel.event("toggle"); }
    for (let i = 0; i < 6; i++) await tick();
    assert.equal(ui.calls.length, 0, JSON.stringify(hidden)); assert.equal(ui.events.length, 0); assert.equal(ui.state.enabled, false);
  }
});

test("collect-section entry performs one fresh single-flight rotation read and reentry preserves edited inputs", async () => {
  const gate = deferred(), ui = await mockUi({ activeSection: false, readGate: gate });
  assert.equal(ui.calls.length, 0); assert.ok(ui.observers[0].targets.includes(ui.section));
  ui.section.className = "active"; ui.observers[0].callback();
  for (let i = 0; i < 5; i++) { ui.observers[0].callback(); ui.visibility(); }
  ui.panel.open = true; await ui.panel.event("toggle"); assert.equal(ui.calls.length, 1, "entry, repeated mutations and expansion share one GET");
  gate.resolve(); for (let i = 0; i < 6; i++) await tick();
  await ui.change("bookingDays", "14"); await ui.change("startKeyword", "부산글램핑");
  ui.observers[0].callback(); ui.visibility(); assert.equal(ui.calls.length, 1, "an unchanged active screen does not revalidate repeatedly");
  ui.section.className = ""; ui.observers[0].callback();
  ui.state.todayItems = [{ id: "fresh_status", day: "2026-10-15", keyword: "NEW_SAVED_STATUS", workerKey: "manual", status: "complete" }];
  ui.section.className = "active"; ui.observers[0].callback(); ui.observers[0].callback();
  await until(() => allText(ui.panel).includes("NEW_SAVED_STATUS"));
  assert.equal(ui.calls.length, 2); assert.equal(ui.input("bookingDays").value, "14"); assert.equal(ui.input("startKeyword").value, "부산글램핑");
  assert.ok(ui.calls.every(c => c.method === "GET")); assert.equal(ui.state.enabled, false); assert.equal(ui.events.length, 0);
});

test("document visibility return refreshes rotation once only when its collection section is active", async () => {
  const ui = await mockUi(); assert.equal(ui.calls.length, 1); ui.panel.open = true;
  ui.document.hidden = true; ui.visibility(); ui.setNow(now + 60000); for (const timer of ui.timers) timer();
  assert.equal(ui.calls.length, 1); ui.document.hidden = false; ui.visibility(); ui.visibility();
  for (let i = 0; i < 6; i++) await tick(); assert.equal(ui.calls.length, 2);
  ui.section.className = ""; ui.observers[0].callback(); ui.document.hidden = true; ui.visibility(); ui.document.hidden = false; ui.visibility();
  for (const timer of ui.timers) timer(); for (let i = 0; i < 6; i++) await tick(); assert.equal(ui.calls.length, 2);
});

test("rotation timer requires actual panel geometry, active collection and an open disclosure", async () => {
  const ui = await mockUi(); ui.setNow(now + 20000);
  for (const timer of ui.timers) timer(); assert.equal(ui.calls.length, 1, "folded details do not poll");
  ui.panel.open = true; ui.parent.hidden = true; for (const timer of ui.timers) timer(); assert.equal(ui.calls.length, 1);
  ui.parent.hidden = false; for (const timer of ui.timers) timer(); await until(() => ui.calls.length === 2); for (let i = 0; i < 6; i++) await tick();
  ui.setNow(now + 40000); ui.section.className = ""; ui.observers[0].callback(); for (const timer of ui.timers) timer();
  assert.equal(ui.calls.length, 2); assert.ok(ui.calls.every(c => c.method === "GET"));
});

test("explicit rotation refresh and post-save read remain fresh even when the collection panel is hidden", async () => {
  const ui = await mockUi({ activeSection: false }); assert.equal(ui.calls.length, 0);
  await ui.controller.refresh(); assert.equal(ui.calls.length, 1); await ui.button("상태 새로고침").event("click"); assert.equal(ui.calls.length, 2);
  await ui.change("bookingDays", "14"); const before = ui.calls.length; await ui.button("조건 저장").event("click");
  assert.deepEqual(ui.calls.slice(before).map(c => c.method), ["PUT", "GET"]); assert.equal(ui.state.enabled, false);
  assert.equal(ui.state.config.collection.bookingDays, 14); assert.equal(ui.events.length, 0, "saving conditions does not start a schedule");
});

test("authorization loss blocks automatic rotation reads and late private status adoption", async () => {
  const gate = deferred(), ui = await mockUi({ readGate: gate }); assert.equal(ui.calls.length, 1);
  ui.body.className = "role-b2b"; ui.observers[0].callback(); ui.panel.open = true; ui.setNow(now + 60000);
  ui.visibility(); for (const timer of ui.timers) timer(); await ui.panel.event("toggle"); await ui.controller.refresh();
  gate.resolve(); for (let i = 0; i < 6; i++) await tick();
  assert.equal(ui.calls.length, 1); assert.match(allText(ui.panel), /관리자 연결을 확인/); assert.doesNotMatch(allText(ui.panel), /오늘 배정|다음 배정/);
  assert.equal(ui.button("순환예약 시작").disabled, true); assert.equal(ui.events.length, 0);
});

test("a zero-geometry rotation parent cannot start its automatic read until it becomes visible", async () => {
  const ui = await mockUi({ parentHidden: true }); assert.equal(ui.calls.length, 0);
  ui.parent.hidden = false; ui.observers[0].callback(); await until(() => ui.calls.length === 1); for (let i = 0; i < 6; i++) await tick();
  ui.observers[0].callback(); ui.visibility(); assert.equal(ui.calls.length, 1);
});

test("BG-first 5-slot schedule round trips, repeating daily with 20 inclusive dates across the year", () => {
  const keywords = ["포천글램핑", "경남글램핑", "서울근교글램핑", "경주글램핑", "대전글램핑"];
  const config = helpers.configFromDraft({ ...draft(), keywords: keywords.join("\n"), firstWorker: "manual",
    firstDate: "2026-12-23", time: "10:00", manualLimit: "3", webLimit: "2", bookingDays: "20", ranks: "1-10" });
  assert.deepEqual(helpers.configFromDraft(helpers.draftFromConfig(config)), config);
  const { items } = planDays(config, {days: 7});
  assert.equal(items.length, 35);
  for (const [i, slot] of items.entries()) {
    const pos = i % 5;
    assert.equal(slot.keyword, keywords[pos]);
    assert.equal(slot.workerKey, pos % 2 ? "web" : "manual");
    assert.equal(Date.parse(slot.scheduledAt), Date.UTC(2026, 11, 23 + Math.floor(i/5), 1 + pos*2));
    const p = require("./collection_rotation_scheduler.cjs").payloadFor(config, slot);
    assert.equal(p.detailRankRanges,"1-10"); assert.equal(p.bookingRangeDays,20);
    assert.equal(Date.parse(p.checkOut) - Date.parse(p.checkIn),19 * 86400000);
    assert.equal(p.bookingRangePlaceLimit,10); assert.equal(p.collectionMode,"precision");
    assert.equal(p.scheduledCollection,true); assert.equal(Object.hasOwn(p,"requestPacing"), false);
  }
});

test("input retry is separate from enabling, never issued by a read",async()=>{
  const ui=await mockUi();
  assert.equal(ui.button("입력 실패 회차 1회 실행").hidden,true);
  const slotId="rotation_2026-12-23_1",failedAt="2026-12-23T01:00:20.840Z";
  ui.state.inputRetry={keyword:"포천글램핑",slotId,failedAt};
  await ui.controller.refresh();
  const retry=ui.button("포천글램핑 · BG 입력 실패 회차만 1회 실행");
  assert.equal(retry.disabled,false);assert.equal(retry.hidden,false);
  assert.equal(ui.calls.filter(c=>c.method==="POST").length,0);
  await retry.event("click");
  assert.deepEqual(ui.calls.filter(c=>c.method==="POST").map(c=>c.payload),[{slotId,failedAt,confirm:"retry-input-once"}]);
  assert.equal(retry.hidden,true);assert.equal(ui.state.enabled,false);
});
