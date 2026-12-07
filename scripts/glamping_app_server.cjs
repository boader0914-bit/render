const { createApplicationStartupLifetime } = require("./lib/application_startup_lifetime.cjs");
const { inspect: inspectFixedB3Guard } = require("./lib/fixed_b3_maintenance_observation.cjs");
const { inspectB3Maintenance: inspectFixedB3Details } = require("./lib/fixed_b3_maintenance_details.cjs");
const { runFixedB3BootRetirement } = require("./lib/fixed_b3_maintenance_boot_shim.cjs");
let startupAnalyticalStatus = () => null;
const applicationStartup = createApplicationStartupLifetime({ readAnalyticalStatus: () => startupAnalyticalStatus() });
applicationStartup.begin("module_initialization");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const crypto = require("node:crypto");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { URL } = require("node:url");
const { AsyncLocalStorage } = require("node:async_hooks");
const yeogiImportParser = require("./yeogi_import_parser.cjs");
const { publicHeader } = require("./public_site_chrome.cjs");
const { createPublicPages } = require("./public_site_pages.cjs");
const { buildPolicyDocument } = require("./public_policy_content.cjs");
const { applyInventoryEvidence, buildCapacityReview, buildStoredCapacityReview } = require("./inventory_estimation.cjs");
const { collectionCapacityCoverageForBusiness } = require("./lib/collection_capacity_coverage.cjs");
const { PLACE_DETAIL_ARTIFACT, placeDetailScope } = require("./lib/collection_place_detail_reuse.cjs");
const { assertConsumedPlaceDetails, manifestPlaceDetailOrigins, readCommittedPlaceDetails } = require("./lib/collection_place_detail_sources.cjs");
const { sanitizeProductStockCorrections } = require("./lib/inventory_manual_corrections.cjs");
const { observedProductCapacityEvidence, productCapacityBaselineAt, compactProductCapacityEvidence, mergeProductCapacityBaselines } = require("./lib/product_capacity_baseline.cjs");
const { createProductCapacityStore, productCapacityCorrectionSignature } = require("./lib/product_capacity_store.cjs");
const { otaProviderFromUrl } = require("./naver_place_ota_observation.cjs");
const { createCollector: createTourismCollector } = require("./tourism_collector.cjs");
const { createSpecialDaysService } = require("./lib/special_days.cjs");
const { createKosisService } = require("./lib/kosis.cjs");
const { createMonthlyReportService } = require("./lib/monthly_reports.cjs");
const { createMonthlyReportSources } = require("./lib/monthly_report_sources.cjs");
const { createMonthlyReportSourceRevision } = require("./lib/monthly_report_source_revision.cjs");
const { createCompanyIntegratedSourceRevision } = require("./lib/company_integrated_source_revision.cjs");
const { createMonthlyReportSelectorRevision } = require("./lib/monthly_report_selector_revision.cjs");
const { createIndustryAnalysisService } = require("./lib/industry_analysis.cjs");
const { createIndustryAnalysisHttpHandler } = require("./lib/industry_analysis_http.cjs");
const { createIndustrySourceRevision } = require("./lib/industry_source_revision.cjs");
const { createCompanyIntegratedDb } = require("./lib/company_integrated_read_db.cjs");
const { createAnalyticalWorkScheduler } = require("./lib/analytical_work_scheduler.cjs");
const { createAnalyticalMemorySampler } = require("./lib/analytical_memory.cjs");
const { createRuntimeResponsiveness } = require("./lib/runtime_responsiveness.cjs");
const { installApplicationShutdown } = require("./lib/application_shutdown.cjs");
const { readPreparedConversionAdmission } = require("./lib/keyword_monthly_maintenance.cjs");
const { createPrivateStaticAssets } = require("./lib/private_static_assets.cjs");
const { createPrivateDocumentDiagnostics } = require("./lib/private_document_diagnostics.cjs");
const { createCompanyIntegratedCatalog, createCompanyIntegratedCatalogRevision, createRevisionCheckedCompanyCatalog } = require("./lib/company_integrated_catalog.cjs");
const { createCompanyIntegratedTargets } = require("./lib/company_integrated_targets.cjs");
const { createCompanyCapacityRegistry } = require("./lib/company_capacity_registry.cjs");
const { aggregateFields: companyBootstrapAggregateFields, compactCompanyInventory, createCompanyBootstrapStore, acceptsGzip } = require("./lib/company_bootstrap.cjs");
const { createCompanyDetailStore, readScopedCompanyMaster } = require("./lib/company_detail_store.cjs");
const { createBoundedCompanyResponse, boundedJsonBuffer, unavailable: responseUnavailable } = require("./lib/bounded_company_response.cjs");
const { createMonthlyCompanyRecalculation } = require("./lib/monthly_company_recalculation.cjs");
const { createSavedProductRecovery } = require("./lib/saved_product_recovery.cjs");
const { compactMonthlyCapacityCompany } = require("./lib/monthly_company_source_catalog.cjs");
const { createMonthlyReportContext } = require("./lib/monthly_report_context.cjs");
const { createMonthlyReportOutlookEvaluation } = require("./lib/monthly_report_outlook_evaluation.cjs");
const { createMonthlyReportIndustryContext } = require("./lib/monthly_report_industry_context.cjs");
const { createMonthlyReportCatchmentContext } = require("./lib/monthly_report_catchment_context.cjs");
const { createMonthlyReportHttpHandler } = require("./lib/monthly_report_http.cjs");
const { createKeywordMonthlyBundleAnalysis } = require("./lib/keyword_monthly_bundle.cjs");
const { createKeywordMonthlyHttpHandler } = require("./lib/keyword_monthly_http.cjs");
const { createKeywordMonthlyVerifiedPeriodsHandler } = require("./lib/keyword_monthly_verified_periods.cjs");
const { createKeywordMonthlyVerifiedDecemberHandler } = require("./lib/keyword_monthly_verified_december.cjs");
const { createKeywordMonthlyRequestDiagnostics } = require("./lib/keyword_monthly_request_diagnostics.cjs");
const { createKeywordMonthlyHttpReadAdmission } = require("./lib/keyword_monthly_http_read_admission.cjs");
const { createKeywordMonthlySavedReadService } = require("./lib/keyword_monthly_saved_read_service.cjs");
const { createSearchDemandStore } = require("./lib/search_demand_store.cjs");
const { createSearchDemandProviders } = require("./lib/search_demand_providers.cjs");
const { createSearchDemandScheduler } = require("./lib/search_demand_scheduler.cjs");
const { createSearchDemandActivation } = require("./lib/search_demand_activation.cjs");
const { createSearchDemandService } = require("./lib/search_demand_service.cjs");
const { createSearchDemandHttpHandler } = require("./lib/search_demand_http.cjs");
const { createKeywordMonthlyRefreshIntegration } = require("./lib/keyword_monthly_refresh_integration.cjs");
const { createKeywordMonthlySourceDelta } = require("./lib/keyword_monthly_source_delta.cjs");
const { sourceStamp: keywordMonthlySourceStamp } = require("./lib/keyword_monthly_incremental_state.cjs");
const { createTrafficConnectionChecks, parseTrafficVerificationRequest } = require("./lib/traffic_connection_checks.cjs");
const { resolveDatalabConnection } = require("./lib/naver_datalab_connection.cjs");
const { createRegionalReportPreparation } = require("./lib/regional_report_preparation.cjs");
const { createRegionalSearchTrendService } = require("./lib/regional_search_trends.cjs");
const { createRegionalReportPreparationHttpHandler } = require("./lib/regional_report_preparation_http.cjs");
const { createRegionalAnalysisStore } = require("./lib/regional_analysis_store.cjs");
const { createRegionalAnalysisSnapshotBuilder } = require("./lib/regional_analysis_snapshot.cjs");
const { createRegionalAnalysisHttpHandler } = require("./lib/regional_analysis_http.cjs");
const { createRegionalCatchmentService } = require("./lib/regional_catchment_store.cjs");
const { createRegionalMarketService } = require("./lib/regional_market_store.cjs");
const { createRegionalMarketHttpHandler } = require("./lib/regional_market_http.cjs");
const { createRegionalMarketMissingService } = require("./lib/regional_market_missing.cjs");
const { createRegionalMarketMissingHttpHandler } = require("./lib/regional_market_missing_http.cjs");
const { registeredMarketTargets } = require("./lib/regional_market_targets.cjs");
const { createRegionalMarketMissingWeeklyScheduler } = require("./lib/regional_market_missing_weekly.cjs");
const { createRegionalMarketMissingWeeklyHttpHandler } = require("./lib/regional_market_missing_weekly_http.cjs");
const { createRegionalMarketBootstrapService } = require("./lib/regional_market_bootstrap.cjs");
const { createRegionalMarketBootstrapInputs, BASELINE: regionalMarketBootstrapBaseline } = require("./lib/regional_market_bootstrap_inputs.cjs");
const { createRegionalMarketBootstrapHttpHandler } = require("./lib/regional_market_bootstrap_http.cjs");
const { createSavedRegionalMarketProjector } = require("./lib/regional_market_projection.cjs");
const { addressRegion } = require("./lib/company_address_basis.cjs");
const { createCatchmentAddressDirectory } = require("./lib/catchment_address_directory.cjs");
const { createRegionalCatchmentHttpHandler } = require("./lib/regional_catchment_http.cjs");
const { createRegionalOutlookService } = require("./lib/regional_outlook_service.cjs");
const { renderMonthlyReportPdf } = require("./lib/monthly_report_pdf.cjs");
const { createTourismForecastService } = require("./lib/tourism_forecast.cjs");
const { createMonthlyVisitorScheduler } = require("./tourism_visitor_monthly_scheduler.cjs");
const { createDemandStrengthBackfillScheduler } = require("./tourism_demand_strength_backfill_scheduler.cjs");
const { createDailyKeywordCollectionScheduler, validateRequestPacing, effectiveRequestPacing } = require("./daily_keyword_collection_scheduler.cjs");
const { inspectResult: inspectDailyCollectionResult, allowsDerivedUpdates } = require("./daily_collection_quality.cjs");
const { readCollectionDiagnostics } = require("./lib/collection_diagnostics.cjs");
const { createCollectionHistory } = require("./lib/collection_history.cjs");
const { createCollectionPostprocessQueue } = require("./lib/collection_postprocess_queue.cjs");
const { createHistoryObservationIndex } = require("./lib/history_observation_index.cjs");
const { createRunCatalog } = require("./lib/run_catalog.cjs");
const { createMasterDbDualWriteQueue } = require("./master_db_dual_write.cjs");
const { createCollectorBroker } = require("./collector_broker.cjs");
const { dispatchCollector, createHistoricalBookingContext } = require("./collector_dispatch.cjs");
const { createCollectionReuse, serialExecutor } = require("./collection_reuse.cjs");
const { createKeywordWorkerScheduler } = require("./keyword_worker_scheduler.cjs");
const { createCollectionRotationScheduler } = require("./collection_rotation_scheduler.cjs");
const { attachMonitorPostprocess } = require("./lib/collection_monitor.cjs");
const { createRotationResultVerifier } = require("./lib/rotation_result_verifier.cjs");
const { createCollectorRequests } = require("./collector_requests.cjs");
const { createCollectorRetirementPolicy } = require("./lib/collector_retirement.cjs");
const { createOperatingWebCollector } = require("./operating_web_collector.cjs");
const { sanitizeCollectionProgress, parseCollectionProgressLine } = require("./collection_progress.cjs");

function loadOptionalTourismPeriodSummaryModule() {
  const filePath = path.join(__dirname, "tourism_datalab_period_summary.cjs");
  try {
    return { module: require(filePath), reason: "" };
  } catch (error) {
    if (error?.code === "MODULE_NOT_FOUND" && !fs.existsSync(filePath)) {
      return { module: null, reason: "period_summary_module_unavailable" };
    }
    return { module: null, reason: "period_summary_module_load_failed" };
  }
}

const tourismPeriodSummaryModuleState = loadOptionalTourismPeriodSummaryModule();

const ROOT = path.resolve(__dirname, "..");
const WEB_DIR = path.join(ROOT, "web");
const REPO_OUTPUTS_DIR = path.join(ROOT, "outputs");
const RENDER_DISK_DIR = "/var/data";
const IS_RENDER_RUNTIME = Boolean(process.env.RENDER || process.env.RENDER_EXTERNAL_URL);
const HAS_RENDER_DISK = IS_RENDER_RUNTIME && fs.existsSync(RENDER_DISK_DIR);
const isTmpDataPath = (value) => /^\/tmp(?:\/|$)/.test(String(value || "").replace(/\\/g, "/"));
const DATA_DIR = path.resolve(
  HAS_RENDER_DISK && (!process.env.DATA_DIR || isTmpDataPath(process.env.DATA_DIR))
    ? RENDER_DISK_DIR
    : (process.env.DATA_DIR || ROOT)
);
const OUTPUTS_DIR = path.resolve(
  HAS_RENDER_DISK && (!process.env.OUTPUTS_DIR || isTmpDataPath(process.env.OUTPUTS_DIR))
    ? path.join(DATA_DIR, "outputs")
    : (process.env.OUTPUTS_DIR || path.join(DATA_DIR, "outputs"))
);
const CONFIG_DIR = path.resolve(
  HAS_RENDER_DISK && (!process.env.CONFIG_DIR || isTmpDataPath(process.env.CONFIG_DIR))
    ? path.join(DATA_DIR, "config")
    : (process.env.CONFIG_DIR || path.join(DATA_DIR, "config"))
);
const CUSTOMER_DB_DIR = path.join(DATA_DIR, "customer_db");
// Stable API key storage policy: releases may replace code, but must keep this file path.
const TRAFFIC_KEYS_FILE = path.join(CONFIG_DIR, "traffic_api_keys.local.json");
const LOCATION_CARD_REQUESTS_FILE = path.join(CONFIG_DIR, "location_card_requests.json");
const LOCATION_SCORE_OVERRIDES_FILE = path.join(CONFIG_DIR, "location_score_overrides.json");
const LEGACY_B2B_MEMBERS_FILE = path.join(CONFIG_DIR, "b2b_members.json");
const B2B_MEMBERS_FILE = path.join(CUSTOMER_DB_DIR, "b2b_members.json");
const HISTORY_DIR = path.join(DATA_DIR, "history");
const collectionHistory = createCollectionHistory({ dataDir: DATA_DIR, outputsDir: OUTPUTS_DIR,
  readRotationHistory: () => {
    const items=[];
    let page;
    do {
      page=collectionRotationScheduler.history({limit:1000,offset:items.length});
      items.push(...page.items);
    } while(page.hasMore && items.length<100000);
    if(page.hasMore) throw Object.assign(new Error("Rotation history exceeds bounded scan"),{code:"ROTATION_HISTORY_SCAN_LIMIT"});
    return items;
  } });
const HISTORY_OBSERVATIONS_FILE = path.join(HISTORY_DIR, "observations.jsonl");
// The existing shared source writer owns this independent outbox instance.
// Completion here records transport only, never collection/DB completion.
const keywordMonthlySourceDelta = createKeywordMonthlySourceDelta({ dataDir: DATA_DIR });
// Rebuildable derived data only. The existing sharedWrite/analytical lease
// remains the sole app writer for the original observation stream.
const historyObservationIndex = createHistoryObservationIndex({ file: HISTORY_OBSERVATIONS_FILE,
  indexFile: path.join(HISTORY_DIR, "indexes", "observations.sqlite") });
const HISTORY_EVIDENCE_DIR = path.join(HISTORY_DIR, "evidence");
const HISTORY_DATALAB_TRENDS_FILE = path.join(HISTORY_DIR, "datalab_trends.json");
const HISTORY_CRAWL_TIMINGS_FILE = path.join(HISTORY_DIR, "crawl_timings.json");
const LEGACY_B2B_SEARCH_HISTORY_FILE = path.join(HISTORY_DIR, "b2b_search_history.json");
const B2B_SEARCH_HISTORY_FILE = path.join(CUSTOMER_DB_DIR, "b2b_search_history.json");
const B2B_INTEREST_LODGES_FILE = path.join(CUSTOMER_DB_DIR, "b2b_interest_lodges.json");
const ACCOUNT_DELETE_REQUESTS_FILE = path.join(CUSTOMER_DB_DIR, "account_delete_requests.json");
const COMPANY_MASTER_DIR = path.join(DATA_DIR, "company_master");
const COMPANY_MASTER_FILE = path.join(COMPANY_MASTER_DIR, "companies.json");
const companyBootstrapStore = createCompanyBootstrapStore({
  sourceFile: COMPANY_MASTER_FILE,
  cacheFile: path.join(COMPANY_MASTER_DIR, "bootstrap_read_model.json"),
  projectionVersion: crypto.createHash("sha256")
    .update(fs.readFileSync(__filename)).update(fs.readFileSync(path.join(__dirname, "lib", "company_bootstrap.cjs"))).digest("hex"),
  project: summarizeCompanyMasterBootstrapFromMaster,
  emptyMaster: emptyCompanyMaster,
  runWork: (operation, options) => runAnalyticalWork(operation, options)
});
const companyDetailStore = createCompanyDetailStore({
  dataDir: DATA_DIR,
  outputsDir: OUTPUTS_DIR,
  // A detail presentation change invalidates only this derived detail view;
  // it is deliberately absent from the integrated-month engine fingerprint.
  projectionVersion: crypto.createHash("sha256").update(fs.readFileSync(__filename))
    .update(fs.readFileSync(path.join(__dirname, "lib", "company_detail_store.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "lib", "company_master_stream.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "inventory_estimation.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "lib", "inventory_manual_corrections.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "verified_room_inventory.json"))).digest("hex"),
  dayKey: () => kstDate(0),
  matchesObservation: (row, company) => historyObservationMatchesCompany(row, company)
    || historyDailyObservationMatchesCompany(row, companyHistoryDailyIdentity(company)),
  runIdsForCompany: companyProductSourceRunIds,
  build: (companyId, detailSources) => summarizeCompanyMasterDetail(companyId, { detailSources }),
  runWork: (operation, options) => runAnalyticalWork(operation, options)
});
const TOURISM_DATA_DIR = path.join(DATA_DIR, "tourism_data");
const LEGAL_POLICY_VERSION = "2026-09-20";
const TERMS_VERSION = LEGAL_POLICY_VERSION;
const PRIVACY_VERSION = LEGAL_POLICY_VERSION;
const MARKETING_CONSENT_VERSION = LEGAL_POLICY_VERSION;
const SERVICE_BUSINESS_NAME = String(process.env.LODGING_DATALAB_BUSINESS_NAME || "사분").trim();
const SERVICE_BUSINESS_REGISTRATION_NO = String(process.env.LODGING_DATALAB_BUSINESS_REGISTRATION_NO || "515-13-21899").trim();
const SERVICE_BUSINESS_ADDRESS = String(process.env.LODGING_DATALAB_BUSINESS_ADDRESS || "경상남도 진주시 도동로36번길 10").trim();
const SERVICE_OPERATOR_NAME = String(process.env.LODGING_DATALAB_OPERATOR_NAME || process.env.GLAMPING_OPERATOR_NAME || SERVICE_BUSINESS_NAME).trim();
const PRIVACY_CONTACT_EMAIL = String(process.env.GLAMPING_PRIVACY_EMAIL || "info@sabun.co.kr").trim();
const SERVICE_CONTACT_PHONE = "070-4001-6668";
const SERVICE_REPRESENTATIVE_NAME = "최지혜";
const SERVICE_MAIL_ORDER_NO = "제2026-경남진주-0462호";
const SERVICE_PRIVACY_OFFICER_NAME = "김정환";
const DATALAB_TREND_CACHE_POLICY = "same_keyword_same_date";
const CRAWL_TIMING_MAX_ENTRIES = 240;
const PORT = Number(process.env.PORT || 3210);
const HOST = process.env.HOST || (IS_RENDER_RUNTIME ? "0.0.0.0" : "127.0.0.1");
const IS_PRODUCTION_RUNTIME = process.env.NODE_ENV === "production" || IS_RENDER_RUNTIME;
const RENDER_GIT_COMMIT = /^[0-9a-f]{7,40}$/i.test(String(process.env.RENDER_GIT_COMMIT || "").trim())
  ? String(process.env.RENDER_GIT_COMMIT).trim().toLowerCase().slice(0, 12)
  : "local";
const ADMIN_USERNAME = String(process.env.GLAMPING_ADMIN_USER || process.env.ADMIN_USER || "admin").trim();
const ADMIN_PASSWORD = String(process.env.GLAMPING_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || "0914").trim();
const B2B_USERNAME = String(process.env.GLAMPING_B2B_USER || process.env.B2B_USER || "b2b").trim();
const B2B_PASSWORD = String(process.env.GLAMPING_B2B_PASSWORD || process.env.B2B_PASSWORD || "0914").trim();
const SIGNUP_ENABLED = /^(1|true|on|yes)$/i.test(String(process.env.GLAMPING_SIGNUP_ENABLED || "0").trim());
const SIGNUP_CLOSED_MESSAGE = "현재 신규 회원가입을 받지 않습니다. 기존 계정으로 로그인하거나 이용 문의를 남겨주세요.";
const B2B_ENABLED = !/^(0|false|off)$/i.test(String(process.env.GLAMPING_B2B_ENABLED || "1").trim())
  && Boolean(B2B_USERNAME && B2B_PASSWORD);
const B2B_MEMBER_DAILY_SEARCH_LIMIT = 2;
const B2B_MEMBER_MAX_DAILY_SEARCH_LIMIT = 50;
const B2B_MEMBER_ALLOWED_RANK_RANGE = "1-10";
const B2B_MEMBER_EXPANDED_RANK_RANGE = "1-20";
const B2B_INTEREST_LODGE_LIMIT = 2;
const B2B_INTEREST_LODGE_SEGMENT_LIMIT = 8;
const SESSION_COOKIE_NAME = "glamping_datalab_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const LOGIN_FAILURE_LIMIT = 5;
const LOGIN_FAILURE_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_LOCK_MS = 10 * 60 * 1000;
const PASSWORD_HASH_ITERATIONS = 120000;
const USER_ROLES = {
  admin: "admin",
  b2b: "b2b"
};
const sessions = new Map();
const loginAttempts = new Map();
const requestRateLimits = new Map();
const RATE_LIMIT_POLICIES = {
  login: { limit: 20, windowMs: 15 * 60 * 1000 },
  signupCheck: { limit: 60, windowMs: 10 * 60 * 1000 },
  signup: { limit: 8, windowMs: 60 * 60 * 1000 },
  accountDelete: { limit: 10, windowMs: 60 * 60 * 1000 },
  b2bSearch: { limit: 12, windowMs: 5 * 60 * 1000 },
  b2bMyLodgeCollect: { limit: 10, windowMs: 10 * 60 * 1000 },
  b2bInterestLodgeSave: { limit: 60, windowMs: 10 * 60 * 1000 },
  adminCrawl: { limit: 20, windowMs: 10 * 60 * 1000 },
  adminTrafficVerification: { limit: 12, windowMs: 5 * 60 * 1000 },
  adminTourism: { limit: 30, windowMs: 10 * 60 * 1000 },
  adminTourismDemandStrength: { limit: 3, windowMs: 60 * 60 * 1000 },
  adminTourismDemandStrengthBackfill: { limit: 6, windowMs: 60 * 60 * 1000 }
};
const masterDbDualWriteQueue = createMasterDbDualWriteQueue({
  rootDir: ROOT,
  dataDir: DATA_DIR,
  outputsDir: OUTPUTS_DIR,
  databasePath: process.env.MASTER_DB_PATH || path.join(DATA_DIR, "master_db", "sabun_master.sqlite"),
  mode: process.env.MASTER_DB_WRITE_MODE,
  logger: console
});
// Publication/quality receipts must not wait for provider enrichment or derived DB work.
const collectionPostprocessQueue = createCollectionPostprocessQueue({
  dataDir: HISTORY_DIR,
  processRun: processCollectionPostprocess,
  canProcess: () => !Object.values(crawlLanes).some(lane => lane.activeCrawlJob || lane.activeCrawlPromise),
  maxAttempts: 3, maxRetained: 1000
});
const specialDaysService = createSpecialDaysService({
  dataDir: path.join(DATA_DIR, "history", "special_days"),
  readServiceKey: () => process.env.DATA_GO_KR_SPECIAL_DAYS_SERVICE_KEY
    || process.env.DATA_GO_KR_SERVICE_KEY
    || process.env.KTO_DATA_GO_KR_SERVICE_KEY
    || process.env.KTO_TOURISM_SERVICE_KEY
    || ""
});
const tourismForecastService = createTourismForecastService({
  dataDir: path.join(DATA_DIR, "history", "tourism_forecast"),
  readServiceKey: () => process.env.DATA_GO_KR_TOURISM_FORECAST_SERVICE_KEY
    || process.env.DATA_GO_KR_SERVICE_KEY
    || process.env.KTO_DATA_GO_KR_SERVICE_KEY
    || process.env.KTO_TOURISM_SERVICE_KEY
    || ""
});
let regionalAnalysisStore = null;
let regionalOutlookService = null;
const tourismCollector = createTourismCollector({
  rootDir: ROOT,
  webDir: WEB_DIR,
  dataDir: DATA_DIR,
  tourismDataDir: TOURISM_DATA_DIR,
  onCacheCommitted: async ({ sourceKey, yearMonth, snapshot }) => {
    if (!regionalAnalysisStore) return;
    const regionKeys = snapshot?.region?.regionKey ? [snapshot.region.regionKey]
      : [...new Set((snapshot?.allRegions || snapshot?.regions || []).map(region => region.regionKey).filter(Boolean))];
    for (const regionKey of regionKeys) await notifyRegionalSourceChange({ regionKey, sourceKey: `${sourceKey}:${yearMonth}`.slice(0, 100), sourceVersion: regionalSourceVersion(snapshot) });
  },
  onSnapshotStored: ({ sourceKey, filePath, evidencePath, sha256, adapter, yearMonth, regionKey }) => {
    const work = [];
    if (masterDbDualWriteQueue.mode === "shadow") work.push(masterDbDualWriteQueue.enqueue({
      type: "tourism_snapshot",
      sourceKey,
      filePath,
      evidencePath,
      sha256,
      adapter,
      yearMonth,
      regionKey
    }));
    return Promise.allSettled(work);
  }
});
const TOURISM_VISITOR_MONTHLY_SYNC_ENABLED = process.env.TOURISM_VISITOR_MONTHLY_SYNC_ENABLED === undefined
  ? HAS_RENDER_DISK
  : !/^(0|false|off)$/i.test(String(process.env.TOURISM_VISITOR_MONTHLY_SYNC_ENABLED).trim());
const tourismPeriodSummaryImporterState = (() => {
  const createImporter = tourismPeriodSummaryModuleState.module?.createPeriodSummaryImporter;
  if (typeof createImporter !== "function") {
    return {
      importer: null,
      reason: tourismPeriodSummaryModuleState.reason || "period_summary_module_contract_unavailable"
    };
  }
  try {
    return {
      importer: createImporter({
        tourismDataDir: TOURISM_DATA_DIR,
        regionMasterFile: path.join(WEB_DIR, "data", "region_master.json")
      }),
      reason: ""
    };
  } catch {
    return { importer: null, reason: "period_summary_importer_initialization_failed" };
  }
})();
let activeTourismVisitorHistoryPromise = null;
let activeTourismDemandStrengthHistoryPromise = null;
let activeTourismResourceDemandHistoryPromise = null;
let activeTourismDiversityHistoryPromise = null;

async function runTourismVisitorHistoryCollection(input = {}) {
  if (activeTourismVisitorHistoryPromise) {
    const error = new Error("지역별 방문자수 월별 자료를 이미 갱신하고 있습니다.");
    error.statusCode = 409;
    error.code = "tourism_visitor_history_busy";
    throw error;
  }
  const collectionPromise = tourismCollector.collectVisitorHistory(input);
  activeTourismVisitorHistoryPromise = collectionPromise;
  try {
    return await collectionPromise;
  } finally {
    if (activeTourismVisitorHistoryPromise === collectionPromise) {
      activeTourismVisitorHistoryPromise = null;
    }
  }
}

const tourismVisitorMonthlyScheduler = createMonthlyVisitorScheduler({
  collector: {
    readRegionMap: (...args) => tourismCollector.readRegionMap(...args),
    collectVisitorHistory: (input) => runTourismVisitorHistoryCollection(input)
  },
  stateFile: path.join(TOURISM_DATA_DIR, "maintenance", "visitor_monthly_sync.json"),
  enabled: TOURISM_VISITOR_MONTHLY_SYNC_ENABLED,
  months: 12,
  concurrency: 2
});
const TOURISM_DEMAND_STRENGTH_BACKFILL_ENABLED = process.env.TOURISM_DEMAND_STRENGTH_BACKFILL_ENABLED === undefined
  ? HAS_RENDER_DISK
  : !/^(0|false|off)$/i.test(String(process.env.TOURISM_DEMAND_STRENGTH_BACKFILL_ENABLED).trim());
const TOURISM_DEMAND_STRENGTH_DAILY_CALL_BUDGET = Math.max(
  2,
  Math.min(900, Math.floor(Number(process.env.TOURISM_DEMAND_STRENGTH_DAILY_CALL_BUDGET) || 800))
);
const tourismDemandStrengthBackfillScheduler = createDemandStrengthBackfillScheduler({
  collector: {
    readRegionMap: (...args) => tourismCollector.readRegionMap(...args),
    status: (...args) => tourismCollector.status(...args),
    collectDemandStrength: (...args) => tourismCollector.collectDemandStrength(...args),
    collectDemandStrengthHistory: (...args) => tourismCollector.collectDemandStrengthHistory(...args)
  },
  stateFile: path.join(TOURISM_DATA_DIR, "maintenance", "demand_strength_backfill.json"),
  enabled: TOURISM_DEMAND_STRENGTH_BACKFILL_ENABLED,
  dailyCallBudget: TOURISM_DEMAND_STRENGTH_DAILY_CALL_BUDGET
});
const crawlLaneContext = new AsyncLocalStorage();
const crawlLanes = Object.fromEntries(["manual", "scheduled", "web"].map(key => [key, {
  key, activeCrawlPromise:null, activeCrawlStartedAt:null, activeCrawlEstimate:null,
  activeCrawlChild:null, activeCrawlCancelRequested:false, activeCrawlCancelReason:"",
  activeCrawlSourceRole:"", activeCrawlJob:null, activeCollectorJobId:null, crawlQueue:[]
}]));
function crawlLane() { return crawlLaneContext.getStore() || crawlLanes.manual; }
function withCrawlLane(key, fn) { return crawlLaneContext.run(crawlLanes[key] || crawlLanes.manual, fn); }
function selectedWorkerKey(value = "manual") {
  if (!["manual", "scheduled", "web"].includes(value)) throw Object.assign(new Error("수집기를 확인해 주세요."), {statusCode:400});
  return value;
}
const sharedWrite = serialExecutor();
let collectionRecoveryActive = false;
const collectorProtectionReviewWorkers = new Set();
const COLLECTOR_EXECUTION_MODE = String(process.env.COLLECTOR_EXECUTION_MODE || "local").trim();
if (!["local", "worker"].includes(COLLECTOR_EXECUTION_MODE)) throw new Error("invalid_collector_execution_mode");
const collectorRetirement = createCollectorRetirementPolicy(process.env.COLLECTOR_RETIRED_WORKER_KEYS || "");
const collectorBrokers = Object.fromEntries(["manual", "scheduled"].map(key => [key, COLLECTOR_EXECUTION_MODE === "worker" ? createCollectorBroker({
  dataDir: DATA_DIR,
  outputsDir: OUTPUTS_DIR,
  brokerDir: path.join(DATA_DIR, key === "manual" ? "collector" : "collector-scheduled"),
  workerKey: key,
  apiBasePath: key === "manual" ? "/api/collector-worker" : "/api/collector-worker-scheduled",
  token: (key === "manual" ? process.env.COLLECTOR_WORKER_TOKEN : process.env.COLLECTOR_SCHEDULED_WORKER_TOKEN) || "",
  workerId: (key === "manual" ? process.env.COLLECTOR_WORKER_ID : process.env.COLLECTOR_SCHEDULED_WORKER_ID) || (key === "manual" ? "staydatalab-collector" : "staydatalab-collector-scheduled"),
  canClaim: () => !collectorRetirement.isRetired(key),
  onProviderBlocked: event => stopCollectorLane(key, event?.id),
  onProgress: ({ id, stage, progress, progressReceivedAt }) => withCrawlLane(key, () => {
    if (id !== crawlLane().activeCollectorJobId) return;
    if (CRAWL_RUNTIME_STAGE_DEFS.some(item => item.key === stage)) recordCrawlRuntimeStage(crawlLane().activeCrawlJob, stage);
    if (progress) recordCrawlCollectionProgress(crawlLane().activeCrawlJob, progress, progressReceivedAt);
  })
}) : null]));
function collectorBrokerForLane() { return collectorBrokers[crawlLane().key]; }
const collectorWeb = createOperatingWebCollector({
  dataDir: DATA_DIR, outputsDir: OUTPUTS_DIR, root: ROOT,
  onProviderBlocked: () => stopCollectorLane("web"),
  onProgress: text => withCrawlLane("web", () => recordCrawlRuntimeOutputChunk(crawlLane().activeCrawlJob, text))
});
const kosisService = createKosisService({
  dataDir: path.join(DATA_DIR, "history", "kosis"),
  regionMasterFile: path.join(WEB_DIR, "data", "region_master.json"),
  readApiKey: () => process.env.KOSIS_API_KEY || ""
});
async function prepareRegionalTourismHistory(method, input) {
  if (!input.collectMissing && !input.refresh && !input.force) return tourismCollector[method](input);
  if (method === "collectVisitorHistory") return runTourismVisitorHistoryCollection(input);
  const lanes = {
    collectDemandStrengthHistory: [() => activeTourismDemandStrengthHistoryPromise, value => { activeTourismDemandStrengthHistoryPromise = value; }],
    collectResourceDemandHistory: [() => activeTourismResourceDemandHistoryPromise, value => { activeTourismResourceDemandHistoryPromise = value; }],
    collectDiversityHistory: [() => activeTourismDiversityHistoryPromise, value => { activeTourismDiversityHistoryPromise = value; }]
  };
  const [getActive, setActive] = lanes[method];
  if (getActive()) throw Object.assign(new Error("Regional source is already refreshing"), { code: "REGIONAL_SOURCE_BUSY", statusCode: 409 });
  const work = (async () => {
    if (method !== "collectDemandStrengthHistory") return tourismCollector[method](input);
    // Use the same persisted daily call budget as the existing regional refresh.
    const reservation = await tourismDemandStrengthBackfillScheduler.beginManualReservation({ months: input.months, maxPagesPerOperation: 1 });
    try {
      const history = await tourismCollector[method](input);
      await tourismDemandStrengthBackfillScheduler.finishManualReservation({
        reservationId: reservation.reservationId,
        actualCalls: Math.max(0, Number(history?.collection?.operationCallsAttempted || 0)),
        completedPairs: (history?.series || []).filter(point => point.status === "complete" && /^\d{6}$/.test(point.yearMonth))
          .map(point => ({ regionKey: history.region?.regionKey, yearMonth: point.yearMonth }))
      });
      return history;
    } catch (error) {
      await tourismDemandStrengthBackfillScheduler.finishManualReservation({ reservationId: reservation.reservationId, failed: true }).catch(() => {});
      throw error;
    }
  })();
  setActive(work);
  try { return await work; } finally { if (getActive() === work) setActive(null); }
}
const resolveRegionalReportRegion = async regionKey => {
  const master = JSON.parse(await fsp.readFile(path.join(WEB_DIR, "data", "region_master.json"), "utf8"));
  const units = (master.units || []).filter(unit => unit.active && unit.selectable);
  const region = units.find(unit => unit.regionKey === regionKey);
  if (!region) return null;
  const ambiguous = units.filter(unit => unit.name === region.name).length > 1 || region.name === "광주시";
  const local = String(region.name || "").replace(/[시군]$/, "");
  const province = String(region.fullName || "").split(/\s+/)[0];
  const shortProvinces = { 경상남도: "경남", 경상북도: "경북", 충청남도: "충남", 충청북도: "충북", 전라남도: "전남", 전라북도: "전북", 전북특별자치도: "전북", 강원특별자치도: "강원", 제주특별자치도: "제주" };
  const prefix = shortProvinces[province] || province.replace(/(특별자치시|특별시|광역시|직할시|도)$/, "");
  const searchTrendKeyword = `${ambiguous || /구$/.test(region.name) ? prefix : ""}${local}글램핑`.replace(/\s+/g, "");
  return { ...region, searchTrendKeyword };
};
const catchmentAddressDirectory = createCatchmentAddressDirectory({ file: COMPANY_MASTER_FILE, dataDir: DATA_DIR, includeRegionBasis: true });
async function catchmentAddressRegions() {
  const master = JSON.parse(await fsp.readFile(path.join(WEB_DIR, "data", "region_master.json"), "utf8"));
  if (!Array.isArray(master.units)) throw Object.assign(Error("CATCHMENT_ADDRESS_SOURCE_UNAVAILABLE"), { code: "CATCHMENT_ADDRESS_SOURCE_UNAVAILABLE", statusCode: 503 });
  return master.units;
}
async function resolveCatchmentCompanyAddress(companyId, { regionKey } = {}) {
  const [companies, regions] = await Promise.all([catchmentAddressDirectory.read(), catchmentAddressRegions()]);
  const company = companies.find(row => row.companyId === companyId), basis = company?.addressBasis;
  const region = basis?.status === "ready" ? addressRegion(basis.address, regions) : null;
  return company && basis?.status === "ready" && company.companyId === companyId && region?.regionKey === regionKey
    ? { companyId, regionKey, address: basis.address } : null;
}
async function readCatchmentAddressTargets(regionKey) {
  if (!await resolveRegionalReportRegion(regionKey)) throw Object.assign(Error("CATCHMENT_INVALID_REGION"), { code: "CATCHMENT_INVALID_REGION", statusCode: 400 });
  const [regions, companies] = await Promise.all([catchmentAddressRegions(), catchmentAddressDirectory.read()]);
  const addresses = companies.filter(company => (company.addressBasis.address ? [company.addressBasis.address] : company.addresses)
    .some(address => addressRegion(address, regions)?.regionKey === regionKey))
    .map(company => ({ companyId: company.companyId, label: company.label, address: company.addressBasis.address, status: company.addressBasis.status }));
  return { addresses: addresses.sort((a, b) => a.label.localeCompare(b.label, "ko")) };
}
const regionalCatchmentService = createRegionalCatchmentService({ dataDir: DATA_DIR, resolveRegion: resolveRegionalReportRegion, resolveCompanyAddress: resolveCatchmentCompanyAddress });
// Administrative defaults read one saved regional result. This service has no
// collector, initialization/recovery queue, source refresh, or write methods.
const regionalMarketService = createRegionalMarketService({ dataDir: DATA_DIR, resolveRegion: resolveRegionalReportRegion });
const regionalSearchTrendService = createRegionalSearchTrendService({
  dataDir: path.join(DATA_DIR, "regional_search_trends"), readTrafficKeys, resolveRegion: resolveRegionalReportRegion
});
const regionalReportPreparation = createRegionalReportPreparation({
  dataDir: path.join(DATA_DIR, "regional_report_preparation"),
  kosisService, searchTrendService: regionalSearchTrendService,
  tourismCollector: Object.fromEntries(["collectVisitorHistory", "collectDemandStrengthHistory", "collectResourceDemandHistory", "collectDiversityHistory"]
    .map(method => [method, input => prepareRegionalTourismHistory(method, input)])),
  resolveRegion: resolveRegionalReportRegion
});
const handleRegionalReportPreparation = createRegionalReportPreparationHttpHandler({
  service: regionalReportPreparation, requireAdmin: requireAdminSession, parseJsonBody, send,
  rateLimit: (req, session) => assertRequestRateLimit(req, "adminRegionalPreparation", { limit: 6, windowMs: 60 * 60 * 1000 }, session.username || "")
});
// A single persisted queue serves both manual and opt-in scheduled preparation.
// The existing provider locks and daily call budget above remain authoritative.
const regionalAnalysisPreparers = new Map();
async function prepareRegionalAnalysisSources(scope) {
    if (!regionalAnalysisPreparers.has(scope.months)) regionalAnalysisPreparers.set(scope.months, createRegionalReportPreparation({
      dataDir: path.join(DATA_DIR, "regional_analysis", "source_preparation", String(scope.months)),
      historyMonths: scope.months, alignLatestObserved: true, reuseFinishedMs: 60000,
      kosisService, searchTrendService: regionalSearchTrendService, resolveRegion: resolveRegionalReportRegion,
      tourismCollector: Object.fromEntries(["collectVisitorHistory", "collectDemandStrengthHistory", "collectResourceDemandHistory", "collectDiversityHistory"]
        .map(method => [method, input => prepareRegionalTourismHistory(method, input)]))
    }));
    const preparer = regionalAnalysisPreparers.get(scope.months);
    const request = { regionKey: scope.regionKey, month: scope.month, cutoffDate: new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10) };
    await preparer.start(request);
    await preparer.awaitIdle();
    return preparer.get(request);
}
const buildRegionalAnalysisSnapshot = createRegionalAnalysisSnapshotBuilder({
  tourismCollector, kosisService, searchTrendService: regionalSearchTrendService, resolveRegion: resolveRegionalReportRegion, prepare: prepareRegionalAnalysisSources
});
regionalAnalysisStore = createRegionalAnalysisStore({
  dataDir: DATA_DIR, buildSnapshot: buildRegionalAnalysisSnapshot,
  onResultSaved: async snapshot => {
    if (regionalOutlookService) await regionalOutlookService.request({ regionKey: snapshot.scope.regionKey, months: 13 }, { collectMissing: false, reason: "source_changed" });
  },
  resolveRegion: async key => {
    const region = await resolveRegionalReportRegion(key);
    return region?.level === "local" && region.active && region.selectable
      ? { ...region, label: region.fullName || region.name || region.regionKey } : null;
  }
});
regionalOutlookService = createRegionalOutlookService({
  dataDir: DATA_DIR, specialDays: specialDaysService,
  readIndicators: createRegionalAnalysisSnapshotBuilder({ tourismCollector, kosisService, searchTrendService: regionalSearchTrendService, resolveRegion: resolveRegionalReportRegion, includeHistory: true }),
  prepareIndicators: prepareRegionalAnalysisSources,
  resolveRegion: async key => {
    const region = await resolveRegionalReportRegion(key);
    return region?.level === "local" && region.active && region.selectable
      ? { ...region, label: region.fullName || region.name || region.regionKey } : null;
  }
});
function regionalSourceVersion(value) {
  return crypto.createHash("sha256").update(JSON.stringify(value, (key, item) =>
    ["retrievedAt", "collectedAt", "updatedAt", "lastCheckedAt", "lastSuccessAt", "networkAttempted", "cacheReused", "stale"].includes(key) ? undefined : item)).digest("hex");
}
async function notifyRegionalSourceChange(event) {
  try { await regionalAnalysisStore.sourceChanged(event); }
  catch (error) { console.error("regional_analysis_invalidation_failed", /^REGIONAL_[A-Z0-9_]+$/.test(error.code || "") ? error.code : "REGIONAL_STORE_UNAVAILABLE"); }
  try { if (regionalOutlookService) await regionalOutlookService.sourceChanged(event); }
  catch (_) { console.error("regional_outlook_invalidation_failed", "REGIONAL_STORE_UNAVAILABLE"); }
}
const getSpecialDaysYear = specialDaysService.getYear.bind(specialDaysService);
specialDaysService.getYear = async (...args) => {
  const result = await getSpecialDaysYear(...args);
  if (result?.networkAttempted && result?.categories?.holidays?.updatedAt && regionalOutlookService) {
    const holiday = result.categories.holidays;
    await regionalOutlookService.calendarChanged(regionalSourceVersion({ year: result.year, items: holiday.items, status: holiday.status }), result.year).catch(() => {});
  }
  return result;
};
const refreshKosisRegion = kosisService.refreshRegion.bind(kosisService);
kosisService.refreshRegion = async regionKey => {
  const result = await refreshKosisRegion(regionKey);
  if (result?.region?.regionKey === regionKey && ["ready", "partial"].includes(result.status)) {
    await notifyRegionalSourceChange({ regionKey, sourceKey: "kosis", sourceVersion: regionalSourceVersion(result) });
  }
  return result;
};
const refreshRegionalSearchTrend = regionalSearchTrendService.refresh.bind(regionalSearchTrendService);
regionalSearchTrendService.refresh = async input => {
  const result = await refreshRegionalSearchTrend(input);
  if (result?.regionKey === input.regionKey && ["ready", "partial"].includes(result.status)) {
    await notifyRegionalSourceChange({ regionKey: input.regionKey, sourceKey: "searchTrend", sourceVersion: regionalSourceVersion(result) });
  }
  return result;
};
const handleRegionalAnalysis = createRegionalAnalysisHttpHandler({
  service: regionalAnalysisStore, requireAdmin: requireAdminSession, parseJsonBody, send,
  rateLimit: (req, session) => assertRequestRateLimit(req, "adminRegionalAnalysisRefresh", { limit: 12, windowMs: 60 * 60 * 1000 }, session.username || "")
});
const handleRegionalCatchment = createRegionalCatchmentHttpHandler({
  service: regionalCatchmentService, readAddressTargets: readCatchmentAddressTargets, requireAdmin: requireAdminSession, parseJsonBody, send,
  rateLimit: (req, session) => assertRequestRateLimit(req, "adminRegionalCatchmentWrite", { limit: 30, windowMs: 60 * 60 * 1000 }, session.username || "")
});
const handleRegionalMarket = createRegionalMarketHttpHandler({
  service: regionalMarketService, requireAdmin: requireAdminSession, send
});
// Explicit administrator commands and an independently enabled weekly clock
// share this one service. Neither enables the tourism/search collection policy.
const projectSavedRegionalMarket = createSavedRegionalMarketProjector({ analysisStore: regionalAnalysisStore, marketService: regionalMarketService });
const regionalMarketMissing = createRegionalMarketMissingService({
  dataDir: DATA_DIR,
  readTargets: async () => {
    const [companies, regions] = await Promise.all([catchmentAddressDirectory.read(), catchmentAddressRegions()]);
    return registeredMarketTargets(companies, regions);
  },
  resolveRegion: resolveRegionalReportRegion, kosisService,
  onRegionChanged: projectSavedRegionalMarket
});
const regionalMarketBootstrapInputs = createRegionalMarketBootstrapInputs({ dataDir: DATA_DIR });
const regionalMarketBootstrap = createRegionalMarketBootstrapService({
  dataDir: DATA_DIR, ...regionalMarketBootstrapInputs, expectedBaseline: regionalMarketBootstrapBaseline,
  resolveRegion: resolveRegionalReportRegion, kosisService,
  onRegionChanged: projectSavedRegionalMarket,
  canRun: async () => {
    const current = await regionalMarketMissing.get();
    const allowed = current.job?.id === regionalMarketBootstrapBaseline.jobId && current.job.status === "blocked" && current.job.stopReason === "QUOTA_EXCEEDED";
    return { allowed, reasonCode: allowed ? null : "WEEKLY_JOB_IN_PROGRESS_OR_UNVERIFIED" };
  }
});
const weeklyMarketAdmission = async () => {
  const current = await regionalMarketBootstrap.get();
  const allowed = ["unconfigured", "complete"].includes(current.phase);
  return { allowed, reasonCode: allowed ? null : "BOOTSTRAP_IN_PROGRESS" };
};
const handleRegionalMarketMissing = createRegionalMarketMissingHttpHandler({
  service: regionalMarketMissing, canRun: weeklyMarketAdmission, requireAdmin: requireAdminSession, parseJsonBody, send,
  rateLimit: (req, session) => assertRequestRateLimit(req, "adminRegionalMarketMissing", { limit: 4, windowMs: 60 * 60 * 1000 }, session.username || "")
});
const regionalMarketMissingWeekly = createRegionalMarketMissingWeeklyScheduler({ dataDir: DATA_DIR, missingService: regionalMarketMissing, canRun: weeklyMarketAdmission });
const handleRegionalMarketMissingWeekly = createRegionalMarketMissingWeeklyHttpHandler({
  service: regionalMarketMissingWeekly, requireAdmin: requireAdminSession, parseJsonBody, send,
  rateLimit: (req, session) => assertRequestRateLimit(req, "adminRegionalMarketMissingWeekly", { limit: 4, windowMs: 60 * 60 * 1000 }, session.username || "")
});
const handleRegionalMarketBootstrap = createRegionalMarketBootstrapHttpHandler({
  service: regionalMarketBootstrap, requireAdmin: requireAdminSession, parseJsonBody, send,
  rateLimit: (req, session) => assertRequestRateLimit(req, "adminRegionalMarketBootstrap", { limit: 4, windowMs: 60 * 60 * 1000 }, session.username || "")
});
const handleRegionalOutlook = createRegionalAnalysisHttpHandler({
  basePath: "/api/regional-outlook", allowPolicy: false, service: regionalOutlookService,
  requireAdmin: requireAdminSession, parseJsonBody, send,
  rateLimit: (req, session) => assertRequestRateLimit(req, "adminRegionalOutlookRefresh", { limit: 12, windowMs: 60 * 60 * 1000 }, session.username || "")
});
const handleRegionalOutlookValidation = createRegionalAnalysisHttpHandler({
  basePath: "/api/regional-outlook/validation", allowPolicy: false, cacheOnly: true, service: regionalOutlookService.validation,
  requireAdmin: requireAdminSession, parseJsonBody, send,
  rateLimit: (req, session) => assertRequestRateLimit(req, "adminRegionalOutlookValidation", { limit: 12, windowMs: 60 * 60 * 1000 }, session.username || "")
});
const readMonthlyRegionContext = createMonthlyReportContext({ kosisService, tourismCollector, searchTrendService: regionalSearchTrendService });
const readInsightRegionContext = require('./lib/insight_region_history.cjs').createInsightRegionHistory({
  readMonthlyContext:readMonthlyRegionContext,tourismCollector,searchTrendService:regionalSearchTrendService
});
const insightRegionPreparation=createRegionalReportPreparation({
  dataDir:path.join(DATA_DIR,'insight_region_preparation'),historyMonths:24,reuseFinishedMs:3600000,
  kosisService,searchTrendService:regionalSearchTrendService,resolveRegion:resolveRegionalReportRegion,
  tourismCollector:Object.fromEntries(['collectVisitorHistory','collectDemandStrengthHistory','collectResourceDemandHistory','collectDiversityHistory']
    .map(method=>[method,input=>prepareRegionalTourismHistory(method,input)]))
});
const companyCapacityRegistry = createCompanyCapacityRegistry({
  dataDir: DATA_DIR, observationIndex: historyObservationIndex, observedCapacity: companyMaximumRoomCapacity,
  reviewedCapacity: company => company.manualCorrection?.active === false ? null : manualCorrectionLodgingBasisTotal(company.manualCorrection)
});
const productCapacityStore = createProductCapacityStore({ dataDir: DATA_DIR, outputsDir: OUTPUTS_DIR });
const readMonthlyReportRevision = createMonthlyReportSourceRevision({ dataDir: DATA_DIR, outputsDir: OUTPUTS_DIR,
    regionMasterFile: path.join(WEB_DIR, "data", "region_master.json"),
    tourismRegionMapFile: path.join(WEB_DIR, "data", "tourism_region_map.json"), includeContext: false });
const analyticalMemory = createAnalyticalMemorySampler();
const runtimeResponsiveness = createRuntimeResponsiveness();
const keywordMonthlyRequestDiagnostics = createKeywordMonthlyRequestDiagnostics();
const analyticalWork = createAnalyticalWorkScheduler({ sampleMemory: analyticalMemory.sample, highWatermark: 0.65, lowWatermark: 0.55,
  cooperativeYield: true, cooperativeCompanyMonthYield: true,
  readSavedReadTraceId: () => keywordMonthlyRequestDiagnostics.currentTraceId(),
  externalAdmission: () => readPreparedConversionAdmission({ dataDir: DATA_DIR }) });
startupAnalyticalStatus = () => analyticalWork.status();
const runAnalyticalWork = (operation, options) => analyticalWork.run(operation, options);
const monthlyCompanySourceVersion = crypto.createHash("sha256")
  .update(companyIntegratedCalculationFingerprint())
  .update(fs.readFileSync(path.join(__dirname, "lib", "monthly_company_source_catalog.cjs")))
  .update(fs.readFileSync(path.join(__dirname, "lib", "monthly_report_sources.cjs")))
  .update(fs.readFileSync(path.join(__dirname, "lib", "monthly_snapshot_owned_inputs.cjs")))
  .update(fs.readFileSync(path.join(__dirname, "lib", "monthly_observation_identity.cjs")))
  .update(fs.readFileSync(path.join(__dirname, "lib", "monthly_observation_identity_review.cjs")))
  .update(fs.readFileSync(path.join(__dirname, "lib", "company_address_basis.cjs")))
  .update(fs.readFileSync(path.join(__dirname, "lib", "industry_source_candidate_cache.cjs")))
  .update(fs.readFileSync(path.join(__dirname, "lib", "industry_analysis.cjs")))
  .update(fs.readFileSync(path.join(__dirname, "lib", "company_capacity_registry.cjs")))
  .update(fs.readFileSync(path.join(__dirname, "lib", "saved_product_recovery.cjs")))
  .update(fs.readFileSync(path.join(__dirname, "lib", "product_capacity_baseline.cjs")))
  .update(fs.readFileSync(path.join(__dirname, "lib", "product_capacity_store.cjs")))
  .update(fs.readFileSync(path.join(__dirname, "inventory_estimation.cjs")))
  .update(fs.readFileSync(path.join(__dirname, "verified_room_inventory.json"))).digest("hex");
const recalculateMonthlyCompanyObservations = createMonthlyCompanyRecalculation({
  loadRun, applyCompanyManualCorrection, companyProductAvailabilityMatch, buildHistoryObservations,
  recalculateAllInventory: true,
  readProductCapacityEvidence: (request, data, options) => savedProductRecovery.capacityEvidence(request, data, options),
  readPersistedProductCapacityEvidence: (companies, options) => productCapacityStore.readForCompanies(companies, options),
  // This application's correction callbacks need provider identities, the
  // complete manual review and the exact maximum-capacity witness only.
  projectCorrectionCompany: compactMonthlyCapacityCompany,
  useSourceReadValidationBoundary: true,
  cacheDirectory: path.join(DATA_DIR, "company_integrated", "recalculated_run_rows"),
  cacheVersion: crypto.createHash("sha256").update(monthlyCompanySourceVersion)
    .update(fs.readFileSync(__filename)) // Includes saved-run/product parsing callbacks.
    .update(fs.readFileSync(path.join(__dirname, "lib", "monthly_company_recalculation.cjs"))).digest("hex")
});
const savedProductRecovery = createSavedProductRecovery({
  dataDir: DATA_DIR, outputsDir: OUTPUTS_DIR, projectCompany: compactMonthlyCapacityCompany,
  cacheDirectory: path.join(DATA_DIR, "company_integrated", "saved_recovery_units"),
  cacheVersion: crypto.createHash("sha256").update(monthlyCompanySourceVersion).update(fs.readFileSync(__filename)).digest("hex"),
  useSourceReadValidationBoundary: true,
  applyCompanyManualCorrection, buildHistoryObservations
});
const monthlyReportSources = createMonthlyReportSources({
  runWork: runAnalyticalWork,
  runProductCapacityVerification: async (operation, { request } = {}) => {
    if (request?.type !== "industry") return operation();
    const sourceRevision = await readMonthlyReportRevision();
    return productCapacityStore.withDescriptorVerificationScope({ sourceRevision, assertCurrent: async () => {
      if (await readMonthlyReportRevision() !== sourceRevision) throw Object.assign(new Error("MONTHLY_COMPANY_SOURCE_CHANGED"), { code: "MONTHLY_COMPANY_SOURCE_CHANGED" });
    } }, operation);
  },
  dataDir: DATA_DIR,
  observationIndex: historyObservationIndex,
  regionMasterFile: path.join(WEB_DIR, "data", "region_master.json"),
  readRevision: readMonthlyReportRevision,
  // Selector inputs are names, regions, months and run-list metadata. Keep
  // their fresh inspections independent of the full booking-evidence scanner.
  readOptionsRevision: createMonthlyReportSelectorRevision({ dataDir: DATA_DIR, outputsDir: OUTPUTS_DIR,
    regionMasterFile: path.join(WEB_DIR, "data", "region_master.json") }),
  selectorCacheVersion: crypto.createHash("sha256").update(fs.readFileSync(__filename))
    .update(fs.readFileSync(path.join(__dirname, "lib", "monthly_report_sources.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "lib", "history_observation_index.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "lib", "history_index_months.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "lib", "monthly_report_selector_revision.cjs"))).digest("hex"),
  listRuns,
  projectCapacityCompany: compactMonthlyCapacityCompany,
  useSourceReadValidationBoundary: true,
  // These internal consumers read compact metadata without mutating it. Share
  // one independent frozen copy per verified generation; full bodies stay local.
  shareFrozenCatalogMetadata: true,
  // This adapter reads JSON records and applies the audited pure saved-data
  // corrections below. Industry's internal diagnostics never mutate these rows.
  // Generic adapters and public monthly builders keep independent eager clones.
  ownedSavedJsonObservations: true,
  // Industry replaces the same local observation Map as rows are produced;
  // public report consumers keep the complete-array producer contract.
  streamIndustryObservations: true,
  companySourceVersion: monthlyCompanySourceVersion,
  // A source read that yielded during witness publication has already finished
  // its expensive original/recovery prefix. Reuse that verified derived candidate
  // only after a fresh catalog and temporal capacity-evidence validation.
  industrySourceCandidateCacheEnabled: true,
  companySourceCandidateCacheEnabled: true,
  industrySourceCandidateCacheVersion: crypto.createHash("sha256").update(monthlyCompanySourceVersion)
    .update(fs.readFileSync(__filename))
    .update(fs.readFileSync(path.join(__dirname, "lib", "monthly_company_recalculation.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "lib", "industry_source_candidate_cache.cjs"))).digest("hex"),
  readPersistedProductCapacityEvidence: (companies, options) => productCapacityStore.readForCompanies(companies, options),
  prepareCompanies: companyCapacityRegistry.prepareCompanies,
  projectObservation: (row, company) => {
    const value = companyHistoryObservationWithCurrentCapacity(row, company);
    if (row.productType !== "lodging" || !company._integratedCapacity?.capacity) return value;
    return { ...value, capacityBasis: { ...(value.capacityBasis || {}), count: company._integratedCapacity.capacity,
      source: company._integratedCapacity.source, revision: company._integratedCapacity.revision } };
  },
  capacityForCompany: company => manualCorrectionLodgingBasisTotal(company.manualCorrection) || companyMaximumRoomCapacity(company) || null,
  recalculateCompanyObservations: recalculateMonthlyCompanyObservations,
  readSavedProductRecoveries: (request, data, options) => savedProductRecovery.read(request, data, options),
  publishProductCapacityEvidence: (evidence, context) => productCapacityStore.publish(evidence, context),
  readContext: readMonthlyRegionContext,
  readSpecialDays: async year => (await specialDaysService.status(year)).yearStatus
});
// Saved company-month reads need only normalized capacity, keyword ranks and
// run quality. Keep that compact view separate from full booking reconstruction.
const readCompanyCatalogRevision = createCompanyIntegratedCatalogRevision({
  dataDir: DATA_DIR,
  readSelectorRevision: createMonthlyReportSelectorRevision({ dataDir: DATA_DIR, outputsDir: OUTPUTS_DIR,
    regionMasterFile: path.join(WEB_DIR, "data", "region_master.json") })
});
// Guard the entire lifetime of shared full-catalog flights, before any public
// consumer captures this function. A late pre-edit flight must never be
// certified against a post-edit revision by the compact store.
monthlyReportSources.catalog = createRevisionCheckedCompanyCatalog({
  catalog: monthlyReportSources.catalog, readRevision: readCompanyCatalogRevision, runWork: runAnalyticalWork
});
const companyIntegratedCatalog = createCompanyIntegratedCatalog({
  dataDir: DATA_DIR, catalog: monthlyReportSources.catalog, runWork: runAnalyticalWork,
  readRevision: readCompanyCatalogRevision,
  readPreviewRevision: async () => (await companyBootstrapStore.get()).sourceSignature,
  version: crypto.createHash("sha256").update("company-integrated-catalog-projection-v1\n")
    .update(fs.readFileSync(path.join(__dirname, "lib", "company_integrated_catalog.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "lib", "monthly_report_sources.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "lib", "company_capacity_registry.cjs")))
    .update(companyIntegratedCalculationFingerprint()).digest("hex")
});
const listCompanyIntegratedTargets = createCompanyIntegratedTargets({
  dataDir: DATA_DIR, catalog: monthlyReportSources.targetCatalog,
  observationIndex: historyObservationIndex,
  readRevision: createMonthlyReportSelectorRevision({ dataDir: DATA_DIR, outputsDir: OUTPUTS_DIR,
    regionMasterFile: path.join(WEB_DIR, "data", "region_master.json") })
});
const readIndustryRevision = createIndustrySourceRevision({ dataDir: DATA_DIR, outputsDir: OUTPUTS_DIR,
    runWork: runAnalyticalWork,
    regionMasterFile: path.join(WEB_DIR, "data", "region_master.json"),
    tourismRegionMapFile: path.join(WEB_DIR, "data", "tourism_region_map.json") });
const savedIndustryRevisionScope = readMonthlyReportRevision.industrySourceScope
  && readMonthlyReportRevision.industrySourceScope === readIndustryRevision.industrySourceScope
    ? readMonthlyReportRevision.industrySourceScope : null;
const industryAnalysisService = createIndustryAnalysisService({
  runWork: runAnalyticalWork,
  dataDir: DATA_DIR, sources: monthlyReportSources, readContext: readMonthlyRegionContext,
  calculationFingerprint: crypto.createHash("sha256").update(monthlyCompanySourceVersion)
    .update(["monthly_reports.cjs", "monthly_report_insights.cjs", "monthly_report_comparison.cjs",
      "industry_monthly_snapshot.cjs", "industry_monthly_insights.cjs", "monthly_snapshot_owned_inputs.cjs",
      "monthly_company_recalculation.cjs", "inventory_manual_corrections.cjs", "industry_analysis_store.cjs", "industry_source_revision.cjs"]
      .map(name => `${name}:${crypto.createHash("sha256").update(fs.readFileSync(path.join(__dirname, "lib", name))).digest("hex")}`).join("\n")).digest("hex"),
  readSourceRevision: readIndustryRevision, savedReferenceRevisionScope: savedIndustryRevisionScope
});
const handleIndustryAnalysis = createIndustryAnalysisHttpHandler({
  service: industryAnalysisService, requireAdmin: requireAdminSession, send, parseJsonBody,
  rateLimit: (req, session) => assertRequestRateLimit(req, "adminIndustryRebuild", { limit: 6, windowMs: 60000 }, session.username || "")
});
async function invalidateIndustryAnalysis(reason) {
  try { await industryAnalysisService.notifySourceChanged({ reason }); }
  catch (error) { console.error("industry_analysis_invalidation_failed", error.code || "unavailable"); }
}
// This reader includes the saved regional context used by integrated results;
// monthly selectors and industry references retain their independent scopes.
function companyIntegratedCalculationFingerprint() {
  // Explicit projection/correction dependencies only. These are hoisted
  // function declarations; this does not execute them or hash unrelated UI.
  // Extend this manifest (or bump its version) when adding a transitive helper
  // or changing a calculation constant not represented by a listed file.
  const callbacks = [companyHistoryObservationWithCurrentCapacity, manualCorrectionLodgingBasisTotal,
    companyMaximumRoomCapacity, applyCompanyManualCorrection, companyProductAvailabilityMatch, buildHistoryObservations,
    productSnapshotNumber, companyInventorySnapshotWithCurrentCapacity, withCompanyInventoryCapacityRecord,
    withCompanyInventoryCapacity, createCompanyInventoryCapacityIndex, withIndexedCompanyInventoryCapacity, summarizeAvailabilityRows,
    manualCorrectionHasValue, manualCorrectionHasBasis, manualCorrectionMetaHasValue, sanitizeManualCorrectionMeta,
    manualCorrectionRoomSegmentTotal, manualCorrectionRoomSegments, sanitizeManualCorrectionRoomSegments,
    sanitizeB2BInterestLodgeSegment, b2bInterestLodgeSegmentHasInput, sanitizeInterestLodgeNumberText, sanitizeMemberText,
    maxPositiveNumber, stockBasisRule, parseBasisTotalFromRule, extractNaverPlaceId, extractBookingBusinessId,
    historySeriesForItem, inventoryEstimateBreakdown, applyOfflineReservationBasis, hasActiveManualCorrection,
    parseAvailabilityDetail, parseReservationRateDetail, singleAvailabilityRow, normalizeObservationNumber,
    dateFromMonthDay, dateDiffDays, kstDayKeyFromValue, kstDate, runDateFromId,
    runCollectionDbRoute, collectionDbRouteProfile, normalizeCollectionPurpose, compactKeyword, boundedUnique, uniqueTexts, stableHash];
  return crypto.createHash("sha256").update("company-integrated-app-calculation-v1\n")
    .update(callbacks.map(callback => `${callback.name}:${Function.prototype.toString.call(callback)}`).join("\n")).digest("hex");
}
const readCompanyIntegratedRevision = createCompanyIntegratedSourceRevision({
  dataDir: DATA_DIR, outputsDir: OUTPUTS_DIR,
  observationIndex: historyObservationIndex,
  regionMasterFile: path.join(WEB_DIR, "data", "region_master.json"),
  tourismRegionMapFile: path.join(WEB_DIR, "data", "tourism_region_map.json"), includeContext: true,
  calculationFiles: ["company_integrated_db.cjs", "monthly_reports.cjs", "monthly_report_comparison.cjs",
    "monthly_report_sources.cjs", "monthly_snapshot_owned_inputs.cjs", "company_address_basis.cjs", "monthly_report_context.cjs", "monthly_company_recalculation.cjs", "monthly_company_source_catalog.cjs",
    "company_capacity_registry.cjs", "monthly_report_insights.cjs", "industry_analysis.cjs",
    "inventory_manual_corrections.cjs", "product_capacity_baseline.cjs", "product_capacity_store.cjs", "company_master_stream.cjs", "history_observation_index.cjs", "saved_product_recovery.cjs"].map(name => path.join(__dirname, "lib", name))
    .concat([path.join(__dirname, "inventory_estimation.cjs"), path.join(__dirname, "verified_room_inventory.json")]),
  calculationFingerprint: companyIntegratedCalculationFingerprint()
});
const companyIntegratedDb = createCompanyIntegratedDb({
  runWork: runAnalyticalWork,
  runCheckpointRead: (operation, options) => analyticalWork.runCheckpointRead(operation, options),
  dataDir: DATA_DIR, loadSources: monthlyReportSources.loadSources,
  catalog: options => options?.savedPreview === true ? companyIntegratedCatalog.preview() : companyIntegratedCatalog.catalog(options),
  catalogCached: (companyId, options) => companyIntegratedCatalog.cachedCompany(companyId, options),
  listTargets: listCompanyIntegratedTargets, readRevision: readCompanyIntegratedRevision
});
async function queueIntegratedCompanies(companyIds, reason) {
  if (!companyIds.length) return;
  // Persist affected identities only. queueRun discovers every historical
  // month through the full source catalog; doing that inside source ingestion
  // repeats capacity preparation and a history scan before the append commits.
  // An allMonths job discovers those months in the background, including saved
  // comparison months. Its generation guard rejects a pre-append worker result.
  try {
    for (const companyId of new Set(companyIds)) await companyIntegratedDb.queueCompany(companyId, { reason });
  }
  catch (error) { console.error("company_integration_queue_failed", error.code || "unavailable"); }
}
// Reuse only separately prepared keyword projections; opening the view never
// scans original history, rebuilds a cache, starts a collector or reads KOSIS.
const keywordMonthlyPreparedAnalysis = createKeywordMonthlyBundleAnalysis({
  projectionDir: path.join(DATA_DIR, "keyword_monthly_analysis")
});
const keywordMonthlyRefreshIntegration = createKeywordMonthlyRefreshIntegration({
  dataDir: DATA_DIR, outputsDir: OUTPUTS_DIR, codeRoot: ROOT, runWork: runAnalyticalWork,
  readPostprocess: runId => collectionPostprocessQueue.status({ runId }),
  readPostprocessList: () => collectionPostprocessQueue.status({ limit: 1024 }),
  allowsDerivedUpdates, isCollectionIdle: keywordMonthlyCollectionsIdle,
  assertAnalyticalLeaseHeld: () => { const s = analyticalWork.status(); return s.active && s.activeKind === "keyword_monthly_refresh" && s.activePriority === "background"; },
  withSavedReadWindow: operation => analyticalWork.withSavedReadWindow(operation)
});
// Saved DTO reads use one bounded permit only while idle or in the isolated
// child's explicit wait window. Legacy graphs retain the exclusive lease.
const keywordMonthlyReadAdmission = createKeywordMonthlyHttpReadAdmission({readAdmission:()=>readPreparedConversionAdmission({dataDir:DATA_DIR})});
const keywordMonthlyAnalysis = createKeywordMonthlySavedReadService({
  saved: keywordMonthlyPreparedAnalysis, runWork: runAnalyticalWork,
  acquirePermit: () => analyticalWork.acquireSavedReadPermit(), assertReadAdmission: keywordMonthlyReadAdmission,
  diagnostics: keywordMonthlyRequestDiagnostics
});
const handleKeywordMonthly = createKeywordMonthlyHttpHandler({
  service: keywordMonthlyAnalysis, requireAdmin: requireAdminSession, send,
  readAdmission: () => readPreparedConversionAdmission({ dataDir: DATA_DIR }), requestDiagnostics: keywordMonthlyRequestDiagnostics,
  readRefreshStatus: () => keywordMonthlyRefreshIntegration.status()
});
const handleKeywordMonthlyVerifiedPeriods = createKeywordMonthlyVerifiedPeriodsHandler({
  dataDir: DATA_DIR, requireAdmin: requireAdminSession, send
});
const handleKeywordMonthlyVerifiedDecember = createKeywordMonthlyVerifiedDecemberHandler({
  dataDir: DATA_DIR, requireAdmin: requireAdminSession, send
});
// Search demand uses its own immutable metadata, queue and provider budgets.
// Reads cannot start collectors, refresh provider data or activate a policy.
const searchDemandRoot = path.join(DATA_DIR, "search_demand");
const searchDemandStore = createSearchDemandStore({ rootDir: searchDemandRoot });
const searchDemandActivation = createSearchDemandActivation({ rootDir: searchDemandRoot });
const searchDemandProviders = createSearchDemandProviders({ readKeys: readTrafficKeys });
const readSearchDemandKeywords = async () => collectionRotationScheduler.status().config.keywords.slice();
let searchDemandService;
const searchDemandScheduler = createSearchDemandScheduler({
  rootDir: searchDemandRoot, store: searchDemandStore, providers: searchDemandProviders,
  readRegisteredKeywords: readSearchDemandKeywords,
  // A release does not activate a new provider schedule by itself.
  enabled: process.env.SEARCH_DEMAND_ENABLED === "true",
  // An approved, bounded policy is authoritative, including a future start date.
  getEnabled: () => searchDemandActivation.read(),
  onSnapshotCommitted: snapshot => searchDemandService.onSnapshotCommitted(snapshot)
});
searchDemandService = createSearchDemandService({
  store: searchDemandStore, scheduler: searchDemandScheduler, readRegisteredKeywords: readSearchDemandKeywords
});
const handleSearchDemand = createSearchDemandHttpHandler({
  service: searchDemandService, requireAdmin: requireAdminSession, send
});
const monthlyReportService = createMonthlyReportService({
  runWork: runAnalyticalWork,
  dataDir: path.join(DATA_DIR, "monthly_reports"), loadSources: monthlyReportSources.loadSources,
  readSourceRevision: monthlyReportSources.readRevision, readReportContext: readMonthlyRegionContext,
  runInteractiveRead: monthlyReportSources.runInteractiveRead,
  calculationVersion: crypto.createHash("sha256").update(["glamping_app_server.cjs", "inventory_estimation.cjs",
    ...fs.readdirSync(path.join(__dirname, "lib")).filter(name => name.endsWith(".cjs")).sort().map(name => `lib/${name}`)]
    .map(name => `${name}:${crypto.createHash("sha256").update(fs.readFileSync(path.join(__dirname, name))).digest("hex")}`).join("\n")).digest("hex"),
  readOutlookEvaluations: createMonthlyReportOutlookEvaluation({ evaluationService: regionalOutlookService.validation }),
  readCatchmentContext: createMonthlyReportCatchmentContext({ catchmentService: regionalCatchmentService, regionMarketService: regionalMarketService }),
  readIndustryContext: createMonthlyReportIndustryContext({ industryService: industryAnalysisService,
    verifiedSourceRevisionScope: savedIndustryRevisionScope })
});
const handleMonthlyReport = createMonthlyReportHttpHandler({
  service: monthlyReportService, sources: monthlyReportSources, renderPdf: renderMonthlyReportPdf,
  dataDir: path.join(DATA_DIR, "monthly_reports"), requireAdmin: requireAdminSession, parseJsonBody, send,
  getDelivery: () => insightIntegration?.reportDelivery,
  deliveryCustomers: () => insightIntegration?.store.list() || [],
  rateLimit: (req, session) => assertRequestRateLimit(req, "adminMonthlyReport", { limit: 30, windowMs: 60000 }, session.username || "")
});
function collectorControllers() { return {...Object.fromEntries(Object.entries(collectorBrokers).filter(([,broker]) => broker)), web:collectorWeb}; }
const collectorBrokerReady = Promise.all(Object.values(collectorControllers()).map(broker => broker.initialize()));
collectorBrokerReady.catch(() => console.error("collector_broker_initialization_failed"));
async function stopCollectorLane(workerKey, sourceJobId = null) {
  // Keep the source job alive long enough to preserve its blocked result. The
  // crawler guard stops new provider requests; only this worker's queue stops.
  await collectorControllers()[workerKey]?.halt("COLLECTOR_PROVIDER_BLOCKED", {cancelQueued:true,exceptJobId:sourceJobId});
  withCrawlLane(workerKey, () => {
    for (const job of crawlLane().crawlQueue.splice(0)) job.reject(Object.assign(new Error("선택한 워커에서 네이버 접근 제한을 감지하여 수집을 보류합니다."), {code:"COLLECTOR_PROVIDER_BLOCKED",statusCode:409}));
  });
}
const historicalBookingContext = createHistoricalBookingContext({ outputsDir: OUTPUTS_DIR, parseCsv });
let crawlJobSequence = 0;
const collectionReuse = createCollectionReuse({
  dataDir:DATA_DIR, outputsDir:OUTPUTS_DIR,
  onJoin: (record, payload) => withCrawlLane(record.workerKey, () => {
    const job=[crawlLane().activeCrawlJob,...crawlLane().crawlQueue].find(job=>job && String(job.payload.keyword||'').normalize('NFKC').trim().toLowerCase()===record.scope.keyword);
    if(job) attachCrawlJobClient(job,{...payload,b2bSubscriber:payload.b2bSubscriber ? {...payload.b2bSubscriber,quotaCounted:false} : undefined});
  })
});
const dailyKeywordCollectionScheduler = collectorRetirement.scheduler("scheduled", createDailyKeywordCollectionScheduler({
  configFile: path.join(CONFIG_DIR, "daily_keyword_collection.json"),
  stateFile: path.join(HISTORY_DIR, "daily_keyword_collection_state.json"),
  dataDir: DATA_DIR,
  runCrawler: (payload) => runCrawler({...payload, workerKey:"scheduled",trigger:"scheduled"}),
  isBusy: () => Boolean(crawlLanes.scheduled.activeCrawlPromise || crawlLanes.scheduled.crawlQueue.length),
  inspectResult: (result, payload) => result?.collectionQuality || inspectDailyCollectionResult(result, payload),
  logger: console
}));
const keywordWorkerSchedulers = Object.fromEntries(["web", "manual", "scheduled"].map(workerKey => [workerKey, collectorRetirement.scheduler(workerKey, createKeywordWorkerScheduler({
  dataDir:DATA_DIR, workerKey,
  runCrawler: payload => runCrawler({...payload,sourceRole:USER_ROLES.admin,collectionSource:"admin_search"}),
  beforeNewImmediateRun: () => collectorRetirement.assertAdmission(workerKey),
  beforeImmediateRun: () => assertCollectorReady(workerKey,true),
  cancelPendingScheduled: options => cancelPendingScheduledCollections({...options,workerKey}),
  inspectResult: (result,payload) => result?.collectionQuality || inspectDailyCollectionResult(result,payload)
}))]));
const scheduleMutation = serialExecutor();
const collectionRotationScheduler = createCollectionRotationScheduler({
  dataDir: DATA_DIR,
  onResultCommitted: async result => {
    collectionHistory.invalidate();
    if (["complete", "reused"].includes(result.status) && result.runId) await collectionPostprocessQueue.release(result.runId);
  },
  verifyPersistedResult: createRotationResultVerifier({ dataDir: DATA_DIR, outputsDir: OUTPUTS_DIR }),
  executeSlot: payload => runCrawler({...payload, sourceRole:USER_ROLES.admin, collectionSource:"admin_search", rotationCollection:true}),
  getWorkerState: async workerKey => {
    try {
      await assertCollectorReady(workerKey,true);
      const status=await collectorControllers()[workerKey].status();
      return {...status, ready:true, retired:collectorRetirement.isRetired(workerKey),
        active:Boolean(status.activeJobId || status.queued || crawlLanes[workerKey].activeCrawlJob)};
    } catch(error) { return {ready:false, halted:true, errorCode:error.code || "COLLECTOR_STATE_UNKNOWN"}; }
  },
  conflictCheck: async (config,{phase}={}) => {
    if((await dailyKeywordCollectionScheduler.status()).enabled) return {code:"COLLECTION_ROTATION_LEGACY_ACTIVE"};
    for(const worker of config.workers) if((await keywordWorkerSchedulers[worker.workerKey].status()).enabled)
      return {code:"COLLECTION_ROTATION_INDIVIDUAL_ACTIVE",workerKey:worker.workerKey};
    if(collectionRecoveryActive || collectorProtectionReviewWorkers.size) return {code:"COLLECTOR_RECOVERY_BUSY"};
    await collectorBrokerReady;
    const controllerStates=await Promise.all(Object.values(collectorControllers()).map(controller=>controller.status()));
    if(controllerStates.some(status=>/RESTART_INTERRUPTED|STATE_LOST|STATE_UNKNOWN|WORKER_TIMEOUT/.test(status.errorCode||"")))
      return {code:"COLLECTION_ROTATION_EXECUTION_UNKNOWN"};
    const busy=Object.values(crawlLanes).some(lane=>lane.activeCrawlJob || lane.activeCrawlPromise || lane.crawlQueue.length)
      || controllerStates.some(status=>status.activeJobId || status.queued);
    return busy ? {code:"COLLECTION_ROTATION_BUSY",wait:phase!=="enable"} : null;
  }
});
const collectorRequests = createCollectorRequests({dataDir:DATA_DIR,run:runCrawler,preflight:payload=>assertCollectorReady(payload.workerKey,true)});
const readInsightCompanyDetail = require('./lib/insight_company_detail_reader.cjs').createInsightCompanyDetailReader({
  dataDir: DATA_DIR, outputsDir: OUTPUTS_DIR, runWork: runAnalyticalWork,
  projectionVersion: crypto.createHash("sha256").update(fs.readFileSync(__filename))
    .update(fs.readFileSync(path.join(__dirname, "lib", "insight_company_detail_reader.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "lib", "company_detail_store.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "lib", "company_master_stream.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "inventory_estimation.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "lib", "inventory_manual_corrections.cjs")))
    .update(fs.readFileSync(path.join(__dirname, "verified_room_inventory.json"))).digest("hex"),
  dayKey: () => kstDate(0), identityForCompany: companyHistoryDailyIdentity,
  runIdsForCompany: companyProductSourceRunIds, summarize: summarizeCompanyMasterDetail,
  integrationConnected: true
});
const insightIntegration = require('./lib/insight_integration.cjs').createInsightIntegration({
  monthlyReports: monthlyReportService, renderReportPdf: handleMonthlyReport.pdfFor,
  readPostprocess: runId => collectionPostprocessQueue.status({ runId }),
  dataDir: DATA_DIR, readCatalog: monthlyReportSources.catalog, readMembers: readB2BMemberStore,
  authenticateMember: authenticateB2BMember, registerMember: (payload, insightConsent) => registerB2BMember(payload, { insightConsent }), checkUsername: checkSignupUsernameAvailability, policyContext: publicPageContext(), requireAdmin: requireAdminSession, collectorRequests,
  recurringIsBusy: async () => {
    if(collectionRecoveryActive||collectorProtectionReviewWorkers.size)return true;
    await collectorBrokerReady;
    if(Object.values(crawlLanes).some(lane=>lane.activeCrawlJob||lane.activeCrawlPromise||lane.crawlQueue.length))return true;
    const states=await Promise.all(Object.values(collectorControllers()).map(controller=>controller.status()));
    return states.some(status=>status.activeJobId||status.queued||/RESTART_INTERRUPTED|STATE_LOST|STATE_UNKNOWN|WORKER_TIMEOUT/.test(status.errorCode||''));
  },
  inspectRecurringToday: inspectInsightRecurringToday,
  verifyRecurringStored: verifyInsightRecurringStored,
  readEvidence: readInsightCompanyEvidence,
  readCompanyDetail: readInsightCompanyDetail,
  readIntegrated: (companyId, options = {}) => companyIntegratedDb.get(companyId, options),
  readIntegratedMonths: companyId => companyIntegratedDb.listMonths(companyId),
  readRegionContext: readInsightRegionContext,
  regionPreparation:insightRegionPreparation,
  readRegionLocation: async regionKey => {
    const region=await resolveRegionalReportRegion(regionKey);
    if(!region || region.regionKey!==regionKey)return null;
    const dictionary=JSON.parse(await fsp.readFile(path.join(WEB_DIR,'data','location_dictionary.json'),'utf8'));
    const card=(dictionary.cards||[]).find(c=>c.regionKey===(region.locationCardKey||regionKey));
    if(!card)return null;
    const codes=String(card.primaryCluster||'').split('+').map(c=>c.trim());
    return {...card,regionKey,source:'데이터랩 입지 판단 사전 · 통계가 아닌 참고 해석',updatedAt:dictionary.generatedAt,clusters:(dictionary.clusters||[]).filter(c=>codes.includes(c.code))};
  },
  verifyStored: (job, runId) => runAnalyticalWork(async () => {
    const master = await readScopedCompanyMaster(COMPANY_MASTER_FILE, job.companyId);
    const company = master.companies?.[job.companyId];
    if (!company || !company.runIds?.includes(runId)) return false;
    const evidence = await readInsightCompanyEvidence(job.companyId,{runId});
    if (!evidence?.snapshot?.products?.length) return false;
    const manifest = evidence.run;
    return manifest.keyword === job.keyword && manifest.searchMode === 'company' && manifest.checkIn === job.scope.checkIn
      && manifest.checkOut === job.scope.checkOut && Number(manifest.bookingRangeDays) >= job.scope.bookingRangeDays
      && manifest.dayUseMode === job.scope.dayUseMode && (company.placeIds || []).includes(job.placeIds[0]);
  }, { priority: "foreground", kind: "insight-stored-receipt" })
});
async function verifyInsightRecurringStored(job,runId) {
  return runAnalyticalWork(async()=>{
    const master=await readScopedCompanyMaster(COMPANY_MASTER_FILE,job.companyId),company=master.companies?.[job.companyId];
    if(!company||!company.runIds?.includes(runId)||job.placeIds?.length!==1||!(company.placeIds||[]).includes(job.placeIds[0]))return false;
    const observationDay=job.observationDay||job.day||job.scope?.checkIn;
    const evidence=await readInsightCompanyEvidence(job.companyId,{runId,scope:job.scope,observationDay});
    if(!evidence?.snapshot?.products?.length)return false;
    if(job.reused!==true&&evidence.run.targetPlaceId!==String(job.placeIds[0]))return false;
    const checks=require('./lib/insight_recurring_scope.cjs'),matches=job.kind==='insight_recurring_collection'?checks.recurringScopeMatches:checks.storedCompanyScopeMatches;
    return matches(evidence.run,job.scope,{observationDay,reused:job.reused===true,keyword:job.keyword});
  },{priority:'foreground',kind:'insight-recurring-stored-receipt'});
}
async function inspectInsightRecurringToday(companyId,scope,day) {
  const master=await readScopedCompanyMaster(COMPANY_MASTER_FILE,companyId),company=master.companies?.[companyId];
  if(!company)throw Object.assign(new Error('등록 업체를 확인하지 못했습니다.'),{code:'RECURRING_COMPANY_UNAVAILABLE'});
  const {kstDay,storedCompanyScopeMatches}=require('./lib/insight_recurring_scope.cjs'),references=new Set(company.runIds||[]);
  const candidates=(await listRuns()).filter(run=>references.has(run.id)&&kstDay(run.collectedAt)===day);
  let reusable=null;
  for(const candidate of candidates){
    const directory=resolveRunDir(candidate.id),manifest=directory&&await readManifest(directory);
    if(!manifest)return {state:'review',errorCode:'RECURRING_TODAY_SOURCE_UNAVAILABLE'};
    if(!storedCompanyScopeMatches(manifest,scope,{observationDay:day,reused:true}))return {state:'review',errorCode:'RECURRING_TODAY_SCOPE_REVIEW'};
    const evidence=await readInsightCompanyEvidence(companyId,{runId:candidate.id,scope,observationDay:day});
    if(!evidence?.snapshot?.products?.length)return {state:'review',errorCode:'RECURRING_TODAY_COMPANY_REVIEW'};
    reusable=candidate.id;
  }
  return reusable?{state:'reusable',runId:reusable}:{state:'none'};
}
async function readInsightCompanyEvidence(companyId, { runId = null, scope = null, observationDay = null } = {}) {
  return runAnalyticalWork(() => readInsightCompanyEvidenceOwned(companyId, { runId, scope, observationDay }),
    { priority: "foreground", kind: "insight-company-evidence" });
}
async function readInsightCompanyEvidenceOwned(companyId, { runId = null, scope = null, observationDay = null } = {}) {
  const company = (await readScopedCompanyMaster(COMPANY_MASTER_FILE, companyId)).companies?.[companyId];
  if (!company) return null;
  const runs = runId ? [] : await listRuns();
  const candidates = runId ? [{ id: runId }] : runs.filter(run => company.runIds?.includes(run.id))
    .sort((a,b) => String(b.collectedAt || b.updatedAt || '').localeCompare(String(a.collectedAt || a.updatedAt || '')));
  for (const candidate of candidates) {
    const observedAt = Date.parse(candidate.collectedAt || candidate.updatedAt || '');
    // An explicit run reference has no list-catalog timestamp. Verify its
    // actual loaded manifest below rather than treating absent metadata as a
    // failed date match and silently skipping every identified saved result.
    if (observationDay && Number.isFinite(observedAt) && new Date(observedAt + 9 * 3600000).toISOString().slice(0,10) !== observationDay) continue;
    const data = await loadRun(candidate.id, { skipCompanyMaster:true, skipHistory:true, skipTraffic:true,
      skipTourismVisitors:true, skipTourismVisitorHistory:true, skipTourismDemandStrengthHistory:true,
      skipTourismResourceDemandHistory:true, skipTourismDiversityHistory:true, capacityCompanies:[company] }).catch(() => null);
    if (!data) continue;
    const matches = (data.availability?.items || []).filter(item => companyProductAvailabilityMatch(company, item));
    if (matches.length !== 1) continue;
    const run = data.run;
    if(observationDay){const at=Date.parse(run.collectedAt||'');if(!Number.isFinite(at)||new Date(at+9*3600000).toISOString().slice(0,10)!==observationDay)continue;}
    if (scope && (run.collectionQuality?.status !== 'complete' || run.collectionPurpose !== 'revenue_detail'
      || run.checkIn !== scope.checkIn || run.checkOut !== scope.checkOut || Number(run.bookingRangeDays) !== scope.bookingRangeDays
      || Number(run.adults) !== scope.adults || run.dayUseMode !== scope.dayUseMode || run.productMode !== scope.productMode)) continue;
    const source = matches[0], corrected = applyCompanyManualCorrection(source, company);
    const rows = item => [...(item.itemDetails || []), ...(item.weeklyProductDetails || []), ...(item.dayUseWeeklyProductDetails || [])]
      .map((row, index) => ({ source: row, observation: productSnapshotObservation(row, run.checkIn, index) }));
    const snapshot = compactCompanyProductSnapshot(corrected, run, run.collectedAt);
    // A DB capacity disagreement needs review, not another request to the provider.
    const observedRows=rows(source).filter(row=>row.observation?.productType==='lodging');
    if (scope && (!snapshot?.products?.length || observedRows.some(row=>row.source.collectionFailed || row.source.missing || row.source.collectionErrorCode || Number(row.source.responseStatus)>=400)
      || new Set(observedRows.filter(row=>row.observation.total!==null).map(row=>row.observation.date)).size < scope.bookingRangeDays)) continue;
    const correctedRows = rows(corrected).map(row => {
      const applied = corrected.inventoryEvidence?.normalizationEvidence?.find(entry => entry.reason==='db_reviewed_product_stock_correction' && entry.productKey===row.observation?.bizItemId && entry.date===row.observation?.date);
      return applied ? {...row,observation:{...row.observation,total:applied.applied.stock}} : row;
    });
    return { run, dayUsePresence:corrected.dayUsePresence,dayUseSharingStatus:corrected.dayUseSharingStatus, rows: correctedRows, originalRows: rows(source), snapshot: snapshot || {},
      originalSnapshot: compactCompanyProductSnapshot(applyInventoryEvidence(source), run, run.collectedAt) || {},
      reasonLabel: data.collectionDiagnostics?.reasonLabel,
      issues: (data.collectionDiagnostics?.issues || []).filter(issue =>
        (issue.placeId && company.placeIds?.includes(String(issue.placeId))) || (issue.bookingBusinessId && company.bookingBusinessIds?.includes(String(issue.bookingBusinessId)))) };
  }
  return null;
}
const pausedScheduleOccurrences = new Set();

async function assertCollectorReady(workerKey,requireConnection=false) {
  collectorRetirement.assertAdmission(workerKey);
  if(collectorProtectionReviewWorkers.has(workerKey))throw Object.assign(new Error("선택한 수집기의 보호 상태를 검토 중입니다."),{code:"COLLECTOR_PROTECTION_REVIEW_BUSY",statusCode:409});
  if(collectionRecoveryActive)throw Object.assign(new Error("보존 자료를 복구 중입니다. 완료 후 수집해 주세요."),{code:"COLLECTOR_RECOVERY_BUSY",statusCode:409});
  selectedWorkerKey(workerKey);
  await collectorBrokerReady;
  const broker=collectorControllers()[workerKey];
  if(!broker) throw Object.assign(new Error("수집워커 연결 설정이 필요합니다."),{statusCode:409,code:"COLLECTOR_NOT_CONFIGURED"});
  const status=await broker.status();
  if(!status.configured) throw Object.assign(new Error("선택한 워커의 연결 설정을 먼저 완료하세요."),{statusCode:409,code:"COLLECTOR_NOT_CONFIGURED"});
  if(status.halted) throw Object.assign(new Error("선택한 워커가 보호 상태입니다. 원인을 확인하세요."),{statusCode:409,code:status.errorCode||"COLLECTOR_HALTED"});
  const lastSeen=Date.parse(status.workerLastSeenAt);
  if(workerKey!=="web" && requireConnection && (!Number.isFinite(lastSeen) || lastSeen>Date.now()+30000 || Date.now()-lastSeen>90000)) throw Object.assign(new Error("선택한 워커의 최근 연결을 확인하지 못했습니다. 연결 후 다시 요청하세요."),{statusCode:409,code:"COLLECTOR_OFFLINE"});
  const disk=await fsp.statfs(DATA_DIR);
  if(Number(disk.bavail)*Number(disk.bsize)<=200*1024*1024) throw Object.assign(new Error("결과 저장공간이 부족합니다."),{statusCode:409,code:"COLLECTOR_DISK_LOW"});
}

async function cancelPendingScheduledCollections({occurrenceIds=[],workerKey="scheduled"}) {
  for(const id of occurrenceIds) pausedScheduleOccurrences.add(id);
  return withCrawlLane(workerKey,async()=>{
    for(const job of [...crawlLane().crawlQueue]) {
      if(job.payload.trigger!=="scheduled" || !occurrenceIds.includes(job.payload.scheduleOccurrenceId) || job.waiterCount>1) continue;
      crawlLane().crawlQueue.splice(crawlLane().crawlQueue.indexOf(job),1);
      job.reject(Object.assign(new Error("예약 일시정지로 대기 작업을 취소했습니다."),{code:"COLLECTOR_SCHEDULE_PAUSED",cancelled:true,statusCode:409}));
    }
    const job=crawlLane().activeCrawlJob;
    if(job?.payload.trigger==="scheduled" && occurrenceIds.includes(job.payload.scheduleOccurrenceId) && job.waiterCount<=1 && crawlLane().activeCollectorJobId) {
      await collectorControllers()[workerKey]?.cancelQueued?.(crawlLane().activeCollectorJobId,"COLLECTOR_SCHEDULE_PAUSED");
    }
  });
}
const recentCrawlResults = new Map();
const CRAWL_RESULT_REUSE_TTL_MS = 5 * 60 * 1000;
const B2B_COMPLETED_SEARCH_REUSE_TTL_MS = Math.max(
  0,
  Math.round(
    Number.isFinite(Number(process.env.B2B_SEARCH_REUSE_TTL_MINUTES))
      ? Number(process.env.B2B_SEARCH_REUSE_TTL_MINUTES)
      : 30
  )
) * 60 * 1000;
const CRAWL_RUNTIME_STAGE_DEFS = [
  { key: "rank_main", label: "네이버 순위", group: "rank", estimatedRatio: 0.18, detail: "지정 키워드의 네이버 플레이스 노출 순위를 확인합니다." },
  { key: "rank_regional", label: "지역권 노출", group: "rank", estimatedRatio: 0.12, detail: "검색 기준 지역과 인접 권역 노출을 정리합니다." },
  { key: "ota_nol", label: "NOL 확인", group: "ota", estimatedRatio: 0.08, detail: "NOL 보조 채널 노출을 확인합니다." },
  { key: "ota_yeogi", label: "여기어때 확인", group: "ota", estimatedRatio: 0.08, detail: "여기어때 보조 채널 노출을 확인합니다." },
  { key: "ota_ddnayo", label: "떠나요 확인", group: "ota", estimatedRatio: 0.08, detail: "떠나요 보조 채널 노출을 확인합니다." },
  { key: "inventory", label: "예약/가격 확인", group: "inventory", estimatedRatio: 0.36, detail: "네이버 예약 수량, 요일별 가격, 상품 구성을 확인합니다." },
  { key: "save", label: "파일 정리", group: "save", estimatedRatio: 0.05, detail: "수집 결과 파일을 정리합니다." },
  { key: "uploading", label: "결과 전송", group: "save", estimatedRatio: 0.02, detail: "2G 운영 서버에 결과를 전송합니다." },
  { key: "completing", label: "검증·저장", group: "save", estimatedRatio: 0.03, detail: "결과 검증과 보관함·업체 DB 반영을 확인합니다." }
];
const CRAWL_LOG_STAGE_RULES = [
  { key: "rank_main", pattern: /Collecting Naver main/i },
  { key: "rank_regional", pattern: /Collecting Naver regional/i },
  { key: "rank_regional", pattern: /Skipping Naver regional/i, skipped: true },
  { key: "ota_nol", pattern: /Collecting NOL/i },
  { key: "ota_nol", pattern: /Skipping NOL/i, skipped: true },
  { key: "ota_yeogi", pattern: /Checking Yeogi/i },
  { key: "ota_yeogi", pattern: /Skipping Yeogi/i, skipped: true },
  { key: "ota_ddnayo", pattern: /Collecting DDNayo/i },
  { key: "ota_ddnayo", pattern: /Skipping DDNayo/i, skipped: true },
  { key: "inventory", pattern: /Checking Naver booking stock/i },
  { key: "save", pattern: /Writing outputs/i },
  { key: "completing", pattern: /^Verifying collected outputs\.\.\.$/ }
];
const DEFAULT_NODE_MODULES = path.join(
  process.env.USERPROFILE || "C:\\Users\\User",
  ".cache",
  "codex-runtimes",
  "codex-primary-runtime",
  "dependencies",
  "node",
  "node_modules"
);
const PRODUCT_MODES = {
  all: "전체",
  lodging: "숙박",
  campnic: "캠프닉"
};
const SEARCH_MODES = {
  keyword: "키워드/권역",
  company: "업체명"
};
const COLLECTION_MODES = {
  precision: "상세 확인",
  fast: "순위 확인"
};
const COLLECTION_PURPOSES = {
  basic_db: "기본정보 수집",
  revenue_detail: "상세정보 수집",
  demand_location: "지역정보 수집"
};

function kstDate(offsetDays = 0) {
  const testNow = process.env.NODE_ENV === "test"
    ? Date.parse(String(process.env.GLAMPING_TEST_NOW || ""))
    : Number.NaN;
  const now = Number.isFinite(testNow) ? new Date(testNow) : new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  kst.setUTCDate(kst.getUTCDate() + offsetDays);
  return kst.toISOString().slice(0, 10);
}

function normalizeProductMode(value) {
  const text = String(value || "").trim();
  if (PRODUCT_MODES[text]) return text;
  if (text === "숙박") return "lodging";
  if (text === "캠프닉" || text === "데이유즈" || text.toLowerCase() === "dayuse") return "campnic";
  return "all";
}

function normalizeSearchMode(value) {
  const text = String(value || "").trim();
  if (SEARCH_MODES[text]) return text;
  if (text === "업체명" || text.toLowerCase() === "company") return "company";
  return "keyword";
}

function normalizeCollectionMode(value) {
  const text = String(value || "").trim();
  if (COLLECTION_MODES[text]) return text;
  if (text === "빠른 순위" || text === "순위 확인" || text.toLowerCase() === "fast") return "fast";
  if (text === "정밀 분석" || text === "상세 확인") return "precision";
  return "precision";
}

function normalizeCollectionPurpose(value) {
  const text = String(value || "").trim();
  if (COLLECTION_PURPOSES[text]) return text;
  if (/basic|master|db|기본/.test(text)) return "basic_db";
  if (/demand|location|cluster|입지|수요/.test(text)) return "demand_location";
  return "revenue_detail";
}

function collectionPurposeDefaultRange(value) {
  const purpose = normalizeCollectionPurpose(value);
  if (purpose === "basic_db") return "1-40";
  if (purpose === "demand_location") return "1-20";
  return "1-20";
}

const ADMIN_COLLECTION_RANK_SAFETY_MAX = 1000;

function collectionExecutionProfile(purposeValue, modeValue = "precision") {
  const purpose = normalizeCollectionPurpose(purposeValue);
  const mode = normalizeCollectionMode(modeValue);
  if (mode === "fast") {
    return {
      key: "fast_rank",
      label: "순위 확인",
      note: "순위 중심으로 빠르게 확인하고 상세 수집은 생략합니다.",
      collectRegional: false,
      collectOta: false,
      collectBookingStock: false,
      collectWeeklyRange: false
    };
  }
  if (purpose === "basic_db") {
    return {
      key: "basic_db_light",
      label: "기본정보 중심",
      note: "순위, 상품 및 상품별 금액, 예약채널을 넓게 확인하고 기간별 매출은 생략합니다.",
      collectRegional: false,
      collectOta: false,
      collectBookingStock: true,
      collectWeeklyRange: false
    };
  }
  if (purpose === "demand_location") {
    return {
      key: "demand_location_signal",
      label: "지역정보 중심",
      note: "수요, 입지, 클러스터 신호를 우선하고 기간별 매출은 상세정보 수집에서 확인합니다.",
      collectRegional: true,
      collectOta: false,
      collectBookingStock: true,
      collectWeeklyRange: false
    };
  }
  return {
    key: "revenue_detail_deep",
    label: "기본정보 + 예상 판매율",
    note: "기본정보와 예상 판매율을 함께 확인합니다.",
    collectRegional: true,
    collectOta: true,
    collectBookingStock: true,
    collectWeeklyRange: true
  };
}

function collectionDbRouteProfile(purposeValue, profileValue = "") {
  const purpose = normalizeCollectionPurpose(purposeValue);
  const profile = String(profileValue || "").trim();
  if (purpose === "basic_db") {
    return {
      key: "basic_db",
      label: "기본정보",
      note: "순위, 상품 및 상품별 금액, 예약채널을 업체 기준값에 우선 반영",
      appliesMasterBasic: true,
      appliesInventory: true,
      appliesHistory: false,
      appliesDemandLocation: false,
      targets: ["company_master.basic", "company_master.inventory"]
    };
  }
  if (purpose === "demand_location") {
    return {
      key: "demand_location",
      label: "지역정보",
      note: "수요, 입지, 클러스터 신호를 지역카드와 수요구조에 반영",
      appliesMasterBasic: true,
      appliesInventory: false,
      appliesHistory: false,
      appliesDemandLocation: true,
      targets: ["company_master.demand_signals", "region_operations", "demand_structure"]
    };
  }
  if (profile === "fast_rank") {
    return {
      key: "rank_probe",
      label: "순위 확인",
      note: "순위 확인용으로 노출 기록만 반영",
      appliesMasterBasic: true,
      appliesInventory: false,
      appliesHistory: false,
      appliesDemandLocation: false,
      targets: ["company_master.keyword_exposure"]
    };
  }
  return {
    key: "revenue_detail",
    label: "상세정보",
    note: "요일별 매출, 예약율, 수량, 가격, OTA 정보를 수집 이력에 반영",
    appliesMasterBasic: true,
    appliesInventory: true,
    appliesHistory: true,
    appliesDemandLocation: false,
    targets: ["company_master.inventory", "history.observations"]
  };
}

function runCollectionDbRoute(run = {}) {
  return collectionDbRouteProfile(run.collectionPurpose, run.collectionProfile);
}

function parseRankRanges(value, fallback = "1-20") {
  const text = String(value ?? "").trim();
  const source = (!text || /^(none|skip|없음)$/i.test(text)) ? fallback : text;
  if (!source || /^(none|skip|없음)$/i.test(source)) return [];
  if (/^(all|전체)$/i.test(source)) return [{ from: 1, to: ADMIN_COLLECTION_RANK_SAFETY_MAX }];
  const ranges = [];
  for (const part of source.split(/[,\s]+/).map((item) => item.trim()).filter(Boolean)) {
    const match = part.match(/^(\d{1,4})(?:\s*[-~]\s*(\d{1,4}))?$/);
    if (!match) continue;
    const left = Math.max(1, Math.min(ADMIN_COLLECTION_RANK_SAFETY_MAX, Math.floor(Number(match[1]))));
    const right = Math.max(1, Math.min(ADMIN_COLLECTION_RANK_SAFETY_MAX, Math.floor(Number(match[2] || match[1]))));
    if (!Number.isFinite(left) || !Number.isFinite(right)) continue;
    ranges.push({ from: Math.min(left, right), to: Math.max(left, right) });
  }
  return ranges.length || !fallback || source === fallback ? ranges : parseRankRanges(fallback, "");
}

function rankRangeLabel(ranges = []) {
  return ranges.length
    ? ranges.map((range) => (range.from === range.to ? `${range.from}` : `${range.from}-${range.to}`)).join(",")
    : "없음";
}

function rankRangeCount(ranges = [], maximum = ADMIN_COLLECTION_RANK_SAFETY_MAX) {
  const limit = Math.max(1, Math.min(ADMIN_COLLECTION_RANK_SAFETY_MAX, Math.floor(Number(maximum) || ADMIN_COLLECTION_RANK_SAFETY_MAX)));
  const ranks = new Set();
  for (const range of ranges) {
    const from = Math.max(1, Math.min(ADMIN_COLLECTION_RANK_SAFETY_MAX, Math.floor(Number(range.from) || 0)));
    const to = Math.max(1, Math.min(ADMIN_COLLECTION_RANK_SAFETY_MAX, Math.floor(Number(range.to) || from)));
    for (let rank = Math.min(from, to); rank <= Math.max(from, to); rank += 1) {
      ranks.add(rank);
      if (ranks.size >= limit) return limit;
    }
  }
  return Math.max(0, Math.min(limit, ranks.size));
}

function rankRangePlaceLimit(ranges = []) {
  return rankRangeCount(ranges, ADMIN_COLLECTION_RANK_SAFETY_MAX);
}

function rankIncludedInRanges(rank, ranges = []) {
  const value = Math.round(Number(rank) || 0);
  return value > 0 && ranges.some((range) => value >= Number(range.from || 0) && value <= Number(range.to || 0));
}

const REGIONAL_GLAMPING_BASES = new Set([
  "\uACBD\uB0A8", "\uACBD\uC0C1\uB0A8\uB3C4", "\uACBD\uB0A8\uB3C4",
  "\uACBD\uBD81", "\uACBD\uC0C1\uBD81\uB3C4", "\uACBD\uBD81\uB3C4",
  "\uACBD\uAE30", "\uACBD\uAE30\uB3C4", "\uACBD\uAE30\uBD81\uBD80", "\uACBD\uAE30\uB0A8\uBD80", "\uC218\uB3C4\uAD8C", "\uC11C\uC6B8\uADFC\uAD50",
  "\uAC15\uC6D0", "\uAC15\uC6D0\uB3C4", "\uCD98\uCC9C", "\uC6D0\uC8FC", "\uAC15\uB989", "\uB3D9\uD574", "\uD0DC\uBC31", "\uC18D\uCD08", "\uC0BC\uCC99", "\uD64D\uCC9C", "\uD6A1\uC131", "\uC601\uC6D4", "\uD3C9\uCC3D", "\uC815\uC120", "\uCCA0\uC6D0", "\uD654\uCC9C", "\uC591\uAD6C", "\uC778\uC81C", "\uACE0\uC131", "\uC591\uC591",
  "\uC81C\uC8FC", "\uC81C\uC8FC\uB3C4",
  "\uC804\uBD81", "\uC804\uB77C\uBD81\uB3C4", "\uC804\uBD81\uD2B9\uBCC4\uC790\uCE58\uB3C4",
  "\uC804\uB0A8", "\uC804\uB77C\uB0A8\uB3C4",
  "\uCDA9\uB0A8", "\uCDA9\uCCAD\uB0A8\uB3C4", "\uCDA9\uBD81", "\uCDA9\uCCAD\uBD81\uB3C4",
  "\uC11C\uC6B8", "\uBD80\uC0B0", "\uB300\uAD6C", "\uC778\uCC9C", "\uAD11\uC8FC", "\uB300\uC804", "\uC6B8\uC0B0", "\uC138\uC885",
  "\uD3EC\uCC9C", "\uAC00\uD3C9", "\uC591\uD3C9", "\uC5F0\uCC9C", "\uD30C\uC8FC", "\uAE40\uD3EC", "\uAC15\uD654", "\uB0A8\uC591\uC8FC", "\uC591\uC8FC", "\uC758\uC815\uBD80",
  "\uC548\uC131", "\uC774\uCC9C", "\uC6A9\uC778", "\uC5EC\uC8FC", "\uD3C9\uD0DD", "\uD654\uC131", "\uC624\uC0B0", "\uAD11\uC8FC",
  "\uC9C4\uC8FC", "\uC0AC\uCC9C", "\uC0B0\uCCAD", "\uB0A8\uD574", "\uD558\uB3D9", "\uD569\uCC9C", "\uAC70\uCC3D", "\uD568\uC591", "\uBC00\uC591", "\uAE40\uD574", "\uC591\uC0B0", "\uAC70\uC81C", "\uD1B5\uC601", "\uACE0\uC131", "\uCC3D\uB155", "\uD568\uC548", "\uC758\uB839", "\uCC3D\uC6D0",
  "\uACBD\uC8FC", "\uD3EC\uD56D", "\uC548\uB3D9", "\uC601\uCC9C", "\uBB38\uACBD", "\uCCAD\uB3C4", "\uC131\uC8FC", "\uCE60\uACE1", "\uAE40\uCC9C", "\uAD6C\uBBF8", "\uC601\uC8FC", "\uC0C1\uC8FC", "\uC601\uB355", "\uC6B8\uC9C4",
  "\uC804\uC8FC", "\uC644\uC8FC", "\uAD70\uC0B0", "\uC775\uC0B0", "\uBB34\uC8FC", "\uC9C4\uC548", "\uC7A5\uC218", "\uB0A8\uC6D0", "\uC784\uC2E4", "\uC21C\uCC3D", "\uACE0\uCC3D", "\uBD80\uC548", "\uC815\uC74D",
  "\uCC9C\uC548", "\uC544\uC0B0", "\uACF5\uC8FC", "\uBCF4\uB839", "\uC11C\uC0B0", "\uB2F9\uC9C4", "\uBD80\uC5EC", "\uC608\uC0B0", "\uD64D\uC131", "\uD0DC\uC548",
  "\uCCAD\uC8FC", "\uCDA9\uC8FC", "\uC81C\uCC9C", "\uB2E8\uC591", "\uAD34\uC0B0", "\uBCF4\uC740", "\uC625\uCC9C", "\uC601\uB3D9",
  "경산", "의성", "청송", "영양", "고령", "예천", "봉화", "울릉", "김제", "논산", "계룡", "금산", "서천", "청양", "증평", "진천", "음성", "경기광주"
]);

const REGIONAL_LODGING_SEARCH_SUFFIXES = [
  "오토캠핑장",
  "카라반캠핑장",
  "글램핑장",
  "캠핑장",
  "야영장",
  "풀빌라",
  "카라반",
  "글램핑",
  "펜션",
  "캠핑",
  "숙박",
  "숙소"
];

const BROAD_LODGING_SEARCH_SUFFIXES = new Set(["숙박", "숙소"]);

const LODGING_SEARCH_SCOPE_LABELS = {
  오토캠핑장: "캠핑·야영장",
  카라반캠핑장: "캠핑·야영장",
  글램핑장: "글램핑",
  캠핑장: "캠핑·야영장",
  야영장: "캠핑·야영장",
  풀빌라: "풀빌라",
  카라반: "캠핑·야영장",
  글램핑: "글램핑",
  펜션: "펜션",
  캠핑: "캠핑·야영장",
  숙박: "전체 숙박",
  숙소: "전체 숙박"
};

const REGIONAL_LODGING_BASE_ALIASES = {
  경상남: "경남",
  경상북: "경북",
  전라북: "전북",
  전북특별자치: "전북",
  전라남: "전남",
  충청남: "충남",
  충청북: "충북"
};

function normalizedRegionalLodgingBase(value = "") {
  const base = compactKeyword(value).normalize("NFKC");
  const withoutAdminSuffix = base.replace(/(\uD2B9\uBCC4\uC790\uCE58\uB3C4|\uAD11\uC5ED\uC2DC|\uD2B9\uBCC4\uC2DC|\uD2B9\uBCC4\uC790\uCE58\uC2DC|\uC790\uCE58\uB3C4|\uC790\uCE58\uC2DC|\uC2DC|\uAD70|\uAD6C|\uB3C4)$/u, "");
  const normalizedBase = REGIONAL_LODGING_BASE_ALIASES[withoutAdminSuffix] || withoutAdminSuffix;
  if (REGIONAL_GLAMPING_BASES.has(normalizedBase)) return normalizedBase;
  const normalizedRaw = REGIONAL_LODGING_BASE_ALIASES[base] || base;
  return REGIONAL_GLAMPING_BASES.has(normalizedRaw) ? normalizedRaw : (normalizedBase || normalizedRaw);
}

function regionalLodgingSearchIntent(value) {
  const compact = compactKeyword(value).normalize("NFKC");
  const lodgingSuffix = REGIONAL_LODGING_SEARCH_SUFFIXES.find((suffix) => compact.endsWith(suffix));
  if (!lodgingSuffix) {
    return { kind: "keyword", region: "", suffix: "", scope: "keyword", label: "키워드 검색", needsRegion: false };
  }
  const base = compact.slice(0, -lodgingSuffix.length);
  if (!base) {
    return {
      kind: BROAD_LODGING_SEARCH_SUFFIXES.has(lodgingSuffix) ? "missing_region" : "keyword",
      region: "",
      suffix: lodgingSuffix,
      scope: BROAD_LODGING_SEARCH_SUFFIXES.has(lodgingSuffix) ? "all_lodging" : "keyword",
      label: LODGING_SEARCH_SCOPE_LABELS[lodgingSuffix] || lodgingSuffix,
      needsRegion: BROAD_LODGING_SEARCH_SUFFIXES.has(lodgingSuffix)
    };
  }
  if (base.length > 10) {
    return { kind: "keyword", region: "", suffix: lodgingSuffix, scope: "keyword", label: "키워드 검색", needsRegion: false };
  }
  const normalizedBase = normalizedRegionalLodgingBase(base);
  const regional = REGIONAL_GLAMPING_BASES.has(base) || REGIONAL_GLAMPING_BASES.has(normalizedBase);
  if (!regional) {
    return { kind: "keyword", region: "", suffix: lodgingSuffix, scope: "keyword", label: "키워드 검색", needsRegion: false };
  }
  const broad = BROAD_LODGING_SEARCH_SUFFIXES.has(lodgingSuffix);
  return {
    kind: broad ? "broad_lodging" : "typed_lodging",
    region: normalizedBase || base,
    suffix: lodgingSuffix,
    scope: broad ? "all_lodging" : `lodging_type:${lodgingSuffix}`,
    label: LODGING_SEARCH_SCOPE_LABELS[lodgingSuffix] || lodgingSuffix,
    needsRegion: false
  };
}

function looksLikeRegionalLodgingKeyword(value) {
  return ["broad_lodging", "typed_lodging"].includes(regionalLodgingSearchIntent(value).kind);
}

function hasExplicitCompanyCollectionTarget(value = {}, keyword = "") {
  const context = value?.recrawlContext || value || {};
  if (context.type !== "company") return false;
  const hasStableTarget = Boolean(
    context.companyId ||
    context.placeId ||
    context.naverPlaceId ||
    context.companyIds?.length
  );
  if (!hasStableTarget) return false;
  if (keyword) {
    const keywordKey = compactKeyword(keyword).toLowerCase();
    const targetKeywords = (Array.isArray(context.companyNames) ? context.companyNames : [])
      .map((item) => compactKeyword(item).toLowerCase())
      .filter(Boolean);
    if (!targetKeywords.length || !targetKeywords.includes(keywordKey)) return false;
  }
  return true;
}

function resolveSearchModeForCrawl(keyword, value, payload = {}) {
  const mode = normalizeSearchMode(value);
  if (hasExplicitCompanyCollectionTarget(payload, keyword)) return "company";
  return mode === "company" && looksLikeRegionalLodgingKeyword(keyword)
    ? "keyword"
    : mode;
}

function normalizeDayUseMode(value) {
  const mode = value == null ? "detail" : String(value);
  if (!["inspect", "lodging_only", "detail"].includes(mode)) throw Object.assign(new Error("데이유즈 확인 범위를 선택하세요."), {statusCode:400,code:"COLLECTION_DAY_USE_MODE_INVALID"});
  return mode;
}

function crawlExecutionPlan(payload = {}) {
  const keyword = String(payload.keyword || "").trim();
  const targetPlaceId = require('./lib/insight_recurring_scope.cjs').collectionTarget(payload.targetPlaceId);
  const rawSearchIntent = regionalLodgingSearchIntent(keyword);
  const requestedSearchMode = payload.searchMode || process.env.SEARCH_MODE || "keyword";
  const resolvedSearchMode = targetPlaceId ? 'company' : resolveSearchModeForCrawl(keyword, requestedSearchMode, payload);
  const explicitCompanyTarget = Boolean(targetPlaceId) || hasExplicitCompanyCollectionTarget(payload, keyword);
  if (rawSearchIntent.needsRegion && !explicitCompanyTarget) {
    const error = new Error("숙박 또는 숙소 앞에 지역명을 함께 입력하세요. 예: 경남 숙소");
    error.statusCode = 400;
    throw error;
  }
  const searchIntent = resolvedSearchMode === "company"
    ? { kind: "company", region: "", suffix: "", scope: "company", label: "업체 1곳", needsRegion: false }
    : rawSearchIntent;
  const checkIn = payload.checkIn || process.env.CHECK_IN || kstDate(0);
  const checkOut = payload.checkOut || process.env.CHECK_OUT || kstDate(6);
  const productMode = normalizeProductMode(payload.productMode || process.env.PRODUCT_MODE || "all");
  const dayUseMode = normalizeDayUseMode(payload.dayUseMode);
  const broadLodging = rawSearchIntent.kind === "broad_lodging" && resolvedSearchMode !== "company";
  const collectionMode = broadLodging
    ? "precision"
    : normalizeCollectionMode(payload.collectionMode || process.env.COLLECTION_MODE || "precision");
  const requestedCollectionPurpose = normalizeCollectionPurpose(payload.collectionPurpose || process.env.COLLECTION_PURPOSE || "revenue_detail");
  const collectionPurpose = broadLodging ? "basic_db" : requestedCollectionPurpose;
  const executionProfile = collectionExecutionProfile(collectionPurpose, collectionMode);
  const defaultDetailRankRanges = collectionMode === "fast" ? "" : collectionPurposeDefaultRange(collectionPurpose);
  const rawDetailRankRanges = collectionMode === "fast"
    ? ""
    : (payload.detailRankRanges || process.env.DETAIL_RANK_RANGES);
  const parsedDetailRankRanges = parseRankRanges(
    rawDetailRankRanges,
    defaultDetailRankRanges
  );
  const detailRankRanges = rankRangeLabel(parsedDetailRankRanges);
  const detailPlaceLimit = collectionMode === "fast" ? 0 : (rankRangePlaceLimit(parsedDetailRankRanges) || 10);
  const bookingStockPlaceLimit = executionProfile.collectBookingStock
    ? Math.max(0, rankRangeCount(parsedDetailRankRanges, ADMIN_COLLECTION_RANK_SAFETY_MAX))
    : 0;
  const rawBookingDays = Number(
    payload.bookingDays ||
    payload.bookingRangeDays ||
    bookingDaysFromRange(checkIn, checkOut) ||
    process.env.BOOKING_RANGE_DAYS ||
    7
  );
  const bookingRangeDays = Math.max(1, Math.min(31, Math.round(Number.isFinite(rawBookingDays) ? rawBookingDays : 7)));
  const bookingRangePlaceLimit = executionProfile.collectWeeklyRange
    ? resolveBookingRangePlaceLimit(
        payload.bookingRangePlaceLimit ?? process.env.BOOKING_RANGE_PLACE_LIMIT,
        bookingRangeDays,
        detailPlaceLimit
      )
    : 0;
  return {
    keyword,
    ...(targetPlaceId ? {targetPlaceId} : {}),
    workerKey: ["web", "manual", "scheduled"].includes(payload.workerKey) ? payload.workerKey : null,
    checkIn,
    checkOut,
    bookingRangeDays,
    bookingRangePlaceLimit,
    bookingStockPlaceLimit,
    requestedSearchMode,
    resolvedSearchMode,
    searchIntent: searchIntent.kind,
    searchRegion: searchIntent.region,
    searchScope: searchIntent.scope,
    searchScopeLabel: searchIntent.label,
    productMode,
    dayUseMode,
    collectionMode,
    collectionPurpose,
    collectionProfile: executionProfile.key,
    collectionProfileLabel: executionProfile.label,
    collectionProfileNote: executionProfile.note,
    collectRegional: executionProfile.collectRegional,
    collectOta: executionProfile.collectOta,
    collectBookingStock: executionProfile.collectBookingStock,
    collectWeeklyRange: executionProfile.collectWeeklyRange,
    detailRankRanges
  };
}

function estimateCrawlCompletion(payload = {}, timingStore = null) {
  const plan = crawlExecutionPlan(payload);
  const rangePlaceCount = plan.collectWeeklyRange && plan.bookingRangeDays > 1 ? plan.bookingRangePlaceLimit : 0;
  const fast = plan.collectionMode === "fast";
  const searchSeconds = plan.resolvedSearchMode === "company" ? 55 : 95;
  const productScale = Math.max(1, Number(plan.bookingStockPlaceLimit || 0) / 20);
  const productSeconds = fast || !plan.collectBookingStock ? 0 : (plan.productMode === "all" ? 45 : 26) * productScale;
  const trendSeconds = plan.resolvedSearchMode === "keyword" ? (plan.collectionPurpose === "demand_location" ? 55 : 25) : 10;
  const rangeSeconds = !fast && rangePlaceCount
    ? rangePlaceCount * plan.bookingRangeDays * (plan.productMode === "all" ? 5.5 : 4.2)
    : 0;
  const regionalSeconds = !fast && plan.collectRegional ? (plan.collectionPurpose === "demand_location" ? 130 : 80) : 0;
  const otaSeconds = !fast && plan.collectOta ? 35 : 0;
  const ioSeconds = fast ? 18 : 35;
  const stages = [
    {
      key: "rank",
      label: "순위 수집",
      seconds: searchSeconds,
      detail: "네이버 플레이스 순위와 업체 기본 정보를 정리합니다."
    },
    {
      key: "trend",
      label: "수요 확인",
      seconds: trendSeconds,
      detail: "검색수요와 저장된 트렌드를 확인합니다."
    },
    fast
      ? {
          key: "inventory",
          label: "상세 생략",
          seconds: 6,
          detail: "빠른 순위 모드라 날짜별 재고와 가격 확인을 건너뜁니다."
        }
      : {
          key: "inventory",
          label: "재고/가격 확인",
          seconds: productSeconds + rangeSeconds,
          detail: `상세 ${plan.detailRankRanges || "1-20"}위의 날짜별 수량과 요일별 가격을 확인합니다.`
        },
    !fast
      ? {
          key: "ota",
          label: "보조 채널",
          seconds: otaSeconds + regionalSeconds,
          detail: "OTA 보조 신호와 지역 수요 데이터를 정리합니다."
        }
      : null,
    {
      key: "save",
      label: "저장/분석",
      seconds: ioSeconds,
      detail: "수집 결과와 업체 기준값을 갱신합니다."
    }
  ].filter(Boolean).filter((stage) => stage.key !== "ota" || plan.collectOta || plan.collectRegional).map((stage) => ({
    ...stage,
    seconds: Math.max(4, Math.round(stage.seconds || 0))
  }));
  if (!fast && !plan.collectWeeklyRange) {
    const inventoryStage = stages.find((stage) => stage.key === "inventory");
    if (inventoryStage) {
      inventoryStage.label = "상품/금액 확인";
      inventoryStage.detail = `상세 ${plan.detailRankRanges || "1-20"}위의 상품 구성과 대표 가격을 확인하고 기간별 매출 수집은 제외합니다.`;
    }
  }
  if (!fast && plan.collectRegional && !plan.collectOta) {
    const otaStage = stages.find((stage) => stage.key === "ota");
    if (otaStage) {
      otaStage.label = "입지/클러스터";
      otaStage.detail = "지역 클러스터와 입지 보정 신호를 정리합니다.";
    }
  }
  const stagedSeconds = stages.reduce((sum, stage) => sum + stage.seconds, 0);
  const modelTotalSeconds = Math.max(
    fast ? 45 : 90,
    stagedSeconds
  );
  const timing = crawlTimingAdjustment(plan, modelTotalSeconds, timingStore);
  const recrawlContext = sanitizeRecrawlContext(payload.recrawlContext, plan);
  const estimatedTotalSeconds = timing.estimatedTotalSeconds;
  return {
    ...plan,
    estimatedTotalSeconds,
    recrawlContext,
    stages: scaleCrawlStages(stages, estimatedTotalSeconds),
    basis: {
      searchMode: plan.resolvedSearchMode,
      searchModeLabel: SEARCH_MODES[plan.resolvedSearchMode] || SEARCH_MODES.keyword,
      searchIntent: plan.searchIntent,
      searchRegion: plan.searchRegion,
      searchScope: plan.searchScope,
      searchScopeLabel: plan.searchScopeLabel,
      productMode: plan.productMode,
      productModeLabel: PRODUCT_MODES[plan.productMode] || PRODUCT_MODES.all,
      collectionPurpose: plan.collectionPurpose,
      collectionPurposeLabel: COLLECTION_PURPOSES[plan.collectionPurpose] || COLLECTION_PURPOSES.revenue_detail,
      collectionProfile: plan.collectionProfile,
      collectionProfileLabel: plan.collectionProfileLabel,
      collectionProfileNote: plan.collectionProfileNote,
      collectRegional: plan.collectRegional,
      collectOta: plan.collectOta,
      collectBookingStock: plan.collectBookingStock,
      collectWeeklyRange: plan.collectWeeklyRange,
      collectionMode: plan.collectionMode,
      collectionModeLabel: COLLECTION_MODES[plan.collectionMode] || COLLECTION_MODES.precision,
      detailRankRanges: plan.detailRankRanges,
      bookingRangeDays: plan.bookingRangeDays,
      bookingRangePlaceLimit: plan.bookingRangePlaceLimit,
      bookingStockPlaceLimit: plan.bookingStockPlaceLimit,
      timing
    }
  };
}

function scaleCrawlStages(stages = [], targetTotalSeconds = 0) {
  const rows = stages.map((stage) => ({ ...stage, seconds: Math.max(4, Math.round(stage.seconds || 0)) }));
  if (!rows.length) return rows;
  const baseTotal = rows.reduce((sum, stage) => sum + stage.seconds, 0);
  const target = Math.max(rows.length * 4, Math.round(Number(targetTotalSeconds) || baseTotal));
  const scaled = rows.map((stage) => ({
    ...stage,
    seconds: Math.max(4, Math.round((stage.seconds / Math.max(1, baseTotal)) * target))
  }));
  const delta = target - scaled.reduce((sum, stage) => sum + stage.seconds, 0);
  scaled[scaled.length - 1].seconds = Math.max(4, scaled[scaled.length - 1].seconds + delta);
  return scaled;
}

function crawlTimingConditions(plan = {}) {
  return {
    workerKey: ["web", "manual", "scheduled"].includes(plan.workerKey) ? plan.workerKey : null,
    searchMode: plan.resolvedSearchMode || plan.searchMode || "keyword",
    requestedSearchMode: normalizeSearchMode(plan.requestedSearchMode || plan.searchMode || "keyword"),
    productMode: normalizeProductMode(plan.productMode),
    dayUseMode: normalizeDayUseMode(plan.dayUseMode),
    collectionMode: normalizeCollectionMode(plan.collectionMode),
    collectionPurpose: normalizeCollectionPurpose(plan.collectionPurpose),
    collectionProfile: plan.collectionProfile || collectionExecutionProfile(plan.collectionPurpose, plan.collectionMode).key,
    detailRankRanges: plan.detailRankRanges || "없음",
    bookingRangeDays: Math.max(1, Math.min(31, Math.round(Number(plan.bookingRangeDays) || 1))),
    bookingRangePlaceLimit: Math.max(0, Math.min(ADMIN_COLLECTION_RANK_SAFETY_MAX, Math.round(Number(plan.bookingRangePlaceLimit) || 0)))
  };
}

function sanitizeRecrawlContext(value = {}, plan = {}) {
  if (!value || typeof value !== "object") return null;
  const type = String(value.type || "").trim();
  if (!["company", "batch"].includes(type)) return null;
  const companyIds = Array.isArray(value.companyIds)
    ? value.companyIds.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 40)
    : [];
  const companyNames = Array.isArray(value.companyNames)
    ? value.companyNames.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 40)
    : [];
  const count = Math.max(companyIds.length, companyNames.length, Math.round(Number(value.count) || 0), type === "company" ? 1 : 0);
  return {
    type,
    key: String(value.key || "").trim().slice(0, 240),
    label: String(value.label || (type === "batch" ? "묶음 재수집" : "개별 재수집")).trim().slice(0, 80),
    count,
    companyIds,
    companyNames,
    keyword: String(plan.keyword || value.keyword || "").trim(),
    range: String(plan.detailRankRanges || value.range || "").trim(),
    checkIn: String(plan.checkIn || value.checkIn || "").trim(),
    checkOut: String(plan.checkOut || value.checkOut || "").trim(),
    savedSeconds: Math.max(0, Math.round(Number(value.savedSeconds) || 0)),
    etaSeconds: Math.max(0, Math.round(Number(value.etaSeconds) || 0)),
    source: String(value.source || "decision_queue").trim().slice(0, 60)
  };
}

function crawlTimingSimilarityScore(plan = {}, entry = {}) {
  if (!entry?.success || !Number.isFinite(Number(entry.durationSeconds))) return 0;
  const left = crawlTimingConditions(plan);
  const right = entry.conditions || {};
  if (right.collectionMode !== left.collectionMode) return 0;
  if (right.collectionPurpose && right.collectionPurpose !== left.collectionPurpose) return 0;
  if (right.collectionProfile && right.collectionProfile !== left.collectionProfile) return 0;
  if (right.searchMode !== left.searchMode) return 0;
  if (right.productMode !== left.productMode) return 0;
  // Missing historical mode means the former all-product detail collection.
  // A named different worker is not a comparable server-speed measurement.
  if ((right.dayUseMode || "detail") !== left.dayUseMode) return 0;
  if (left.workerKey && right.workerKey && left.workerKey !== right.workerKey) return 0;

  let score = 9;
  const dayDelta = Math.abs(Number(right.bookingRangeDays || 1) - left.bookingRangeDays);
  if (dayDelta === 0) score += 4;
  else if (dayDelta <= 2) score += 3;
  else if (dayDelta <= 7) score += 1;
  else return 0;

  const limitDelta = Math.abs(Number(right.bookingRangePlaceLimit || 0) - left.bookingRangePlaceLimit);
  if (limitDelta === 0) score += 2;
  else if (limitDelta <= 5) score += 1;

  if ((right.detailRankRanges || "없음") === left.detailRankRanges) score += 2;
  return score + (left.workerKey && right.workerKey === left.workerKey ? 4 : 0) + (right.dayUseMode ? 3 : 0);
}

function crawlTimingAdjustment(plan = {}, modelTotalSeconds = 0, timingStore = null) {
  const model = Math.max(1, Math.round(Number(modelTotalSeconds) || 1));
  const entries = Array.isArray(timingStore?.entries) ? timingStore.entries : [];
  const matches = entries
    .map((entry) => ({
      entry,
      score: crawlTimingSimilarityScore(plan, entry),
      endedAtMs: Date.parse(entry.endedAt || entry.startedAt || "")
    }))
    .filter((row) => row.score > 0 && Number.isFinite(row.endedAtMs))
    .sort((a, b) => (b.score - a.score) || (b.endedAtMs - a.endedAtMs))
    .slice(0, 12);

  if (!matches.length) {
    return {
      source: "model",
      label: "조건 모델",
      sampleCount: 0,
      modelTotalSeconds: model,
      estimatedTotalSeconds: model,
      averageSeconds: null
    };
  }

  const weighted = matches.reduce((acc, row, index) => {
    const duration = Math.max(1, Number(row.entry.durationSeconds) || 1);
    const recencyWeight = Math.max(0.35, 1 - index * 0.045);
    const weight = row.score * recencyWeight;
    acc.weight += weight;
    acc.seconds += duration * weight;
    return acc;
  }, { weight: 0, seconds: 0 });
  const averageSeconds = Math.round(weighted.seconds / Math.max(1, weighted.weight));
  const blend = matches.length >= 3 ? 0.72 : matches.length === 2 ? 0.62 : 0.52;
  const blended = Math.round(model * (1 - blend) + averageSeconds * blend);
  const estimatedTotalSeconds = Math.max(
    Math.round(model * 0.45),
    Math.min(Math.round(model * 2.6), blended)
  );

  return {
    source: "measured",
    label: "최근 유사 수집",
    sampleCount: matches.length,
    modelTotalSeconds: model,
    estimatedTotalSeconds,
    averageSeconds,
    latestEndedAt: new Date(Math.max(...matches.map((row) => row.endedAtMs))).toISOString()
  };
}

function publicCrawlEstimate(payload = {}, timingStore = null) {
  const estimate = estimateCrawlCompletion(payload, timingStore);
  return {
    keyword: estimate.keyword,
    checkIn: estimate.checkIn,
    checkOut: estimate.checkOut,
    searchMode: estimate.resolvedSearchMode,
    searchIntent: estimate.searchIntent,
    searchRegion: estimate.searchRegion,
    searchScope: estimate.searchScope,
    searchScopeLabel: estimate.searchScopeLabel,
    productMode: estimate.productMode,
    collectionMode: estimate.collectionMode,
    collectionPurpose: estimate.collectionPurpose,
    collectionPurposeLabel: COLLECTION_PURPOSES[estimate.collectionPurpose] || COLLECTION_PURPOSES.revenue_detail,
    collectionProfile: estimate.collectionProfile,
    collectionProfileLabel: estimate.collectionProfileLabel,
    collectionProfileNote: estimate.collectionProfileNote,
    collectRegional: estimate.collectRegional,
    collectOta: estimate.collectOta,
    collectBookingStock: estimate.collectBookingStock,
    collectWeeklyRange: estimate.collectWeeklyRange,
    detailRankRanges: estimate.detailRankRanges,
    bookingRangeDays: estimate.bookingRangeDays,
    bookingRangePlaceLimit: estimate.bookingRangePlaceLimit,
    bookingStockPlaceLimit: estimate.bookingStockPlaceLimit,
    estimatedTotalSeconds: estimate.estimatedTotalSeconds,
    estimatedCompleteAt: new Date(Date.now() + Math.max(0, estimate.estimatedTotalSeconds || 0) * 1000).toISOString(),
    estimateBasis: estimate.basis,
    stages: estimate.stages
  };
}

function crawlQueueClientRequestId(value) {
  return String(value || "").trim().replace(/[^a-z0-9._:-]/gi, "").slice(0, 120);
}

function stableJson(value) {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableJson(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}

function crawlPayloadSignature(payload = {}) {
  const plan = crawlExecutionPlan(payload);
  const collectionSource = normalizeCollectionSource(payload.collectionSource, payload.sourceRole);
  const sourceRole = sourceRoleForCollectionSource(collectionSource, payload.sourceRole);
  const recrawlContext = sanitizeRecrawlContext(payload.recrawlContext, plan);
  const signaturePayload = {
    workerKey: selectedWorkerKey(payload.workerKey || "manual"),
    keyword: compactKeyword(plan.keyword || "").toLowerCase(),
    ...(plan.targetPlaceId ? {targetPlaceId:plan.targetPlaceId} : {}),
    adults: Number(payload.adults || 2),
    checkIn: plan.checkIn,
    checkOut: plan.checkOut,
    bookingRangeDays: plan.bookingRangeDays,
    bookingRangePlaceLimit: plan.bookingRangePlaceLimit,
    searchMode: plan.resolvedSearchMode,
    requestedSearchMode: normalizeSearchMode(plan.requestedSearchMode),
    searchScope: plan.searchScope,
    productMode: plan.productMode,
    dayUseMode: plan.dayUseMode,
    collectionMode: plan.collectionMode,
    collectionPurpose: plan.collectionPurpose,
    collectionProfile: plan.collectionProfile,
    detailRankRanges: plan.detailRankRanges,
    collectionSource,
    sourceRole,
    scheduledCollection: payload.scheduledCollection === true,
    recrawlContext
  };
  return crypto.createHash("sha1").update(stableJson(signaturePayload)).digest("hex");
}

function cleanupRecentCrawlResults() {
  const now = Date.now();
  for (const [signature, entry] of recentCrawlResults.entries()) {
    if (!entry || now - Number(entry.createdAt || 0) > CRAWL_RESULT_REUSE_TTL_MS) {
      recentCrawlResults.delete(signature);
    }
  }
}

function reusableRecentCrawlResult(signature) {
  cleanupRecentCrawlResults();
  const entry = recentCrawlResults.get(signature);
  if (!entry || !entry.result?.runId) return null;
  return entry.result;
}

function activeCrawlRemainingSeconds() {
  if (!crawlLane().activeCrawlPromise) return 0;
  const elapsedSeconds = crawlLane().activeCrawlStartedAt
    ? Math.max(0, Math.round((Date.now() - crawlLane().activeCrawlStartedAt.getTime()) / 1000))
    : 0;
  const estimatedTotalSeconds = Number(crawlLane().activeCrawlEstimate?.estimatedTotalSeconds || crawlLane().activeCrawlJob?.estimate?.estimatedTotalSeconds || 0);
  if (!estimatedTotalSeconds) return 30;
  return Math.max(5, Math.round(estimatedTotalSeconds - elapsedSeconds));
}

function crawlJobWaitSeconds(job) {
  if (!job || job.status === "active") return 0;
  let seconds = activeCrawlRemainingSeconds();
  for (const queued of crawlLane().crawlQueue) {
    if (queued === job) break;
    seconds += Math.max(1, Number(queued.estimate?.estimatedTotalSeconds || 1));
  }
  return Math.max(0, Math.round(seconds));
}

function publicCrawlJob(job, position = 0) {
  if (!job) return null;
  const waitSeconds = crawlJobWaitSeconds(job);
  const ownSeconds = Math.max(1, Number(job.estimate?.estimatedTotalSeconds || 1));
  return {
    id: job.id,
    workerKey: job.payload?.workerKey || "manual",
    trigger: job.payload?.trigger || "manual",
    signature: job.signature,
    status: job.status,
    keyword: job.plan?.keyword || "",
    checkIn: job.plan?.checkIn || "",
    checkOut: job.plan?.checkOut || "",
    collectionPurpose: job.plan?.collectionPurpose || "revenue_detail",
    collectionPurposeLabel: COLLECTION_PURPOSES[job.plan?.collectionPurpose] || COLLECTION_PURPOSES.revenue_detail,
    collectionProfile: job.plan?.collectionProfile || "",
    collectionProfileLabel: job.plan?.collectionProfileLabel || "",
    collectionProfileNote: job.plan?.collectionProfileNote || "",
    collectRegional: Boolean(job.plan?.collectRegional),
    collectOta: Boolean(job.plan?.collectOta),
    collectBookingStock: Boolean(job.plan?.collectBookingStock),
    collectWeeklyRange: Boolean(job.plan?.collectWeeklyRange),
    detailRankRanges: job.plan?.detailRankRanges || "",
    bookingRangeDays: job.plan?.bookingRangeDays || 0,
    bookingRangePlaceLimit: job.plan?.bookingRangePlaceLimit || 0,
    sourceRole: job.sourceRole || "",
    collectionSource: job.collectionSource || "",
    queuePosition: position,
    waiterCount: job.waiterCount || 1,
    queuedAt: job.queuedAt ? job.queuedAt.toISOString() : null,
    startedAt: job.startedAt ? job.startedAt.toISOString() : null,
    estimatedTotalSeconds: ownSeconds,
    waitSeconds,
    estimatedStartAt: job.status === "active" && job.startedAt
      ? job.startedAt.toISOString()
      : new Date(Date.now() + waitSeconds * 1000).toISOString(),
    estimatedCompleteAt: job.status === "active" && job.startedAt
      ? new Date(job.startedAt.getTime() + ownSeconds * 1000).toISOString()
      : new Date(Date.now() + (waitSeconds + ownSeconds) * 1000).toISOString(),
    stageTimings: publicCrawlStageTimings(job)
  };
}

function findReusableCrawlJob(signature) {
  if (crawlLane().activeCrawlJob?.signature === signature && !crawlLane().activeCrawlCancelRequested) return crawlLane().activeCrawlJob;
  return crawlLane().crawlQueue.find((job) => job.signature === signature && job.status === "queued") || null;
}

function crawlJobHasClientRequestId(job, clientRequestId) {
  return Boolean(job && clientRequestId && job.clientRequestIds?.has(clientRequestId));
}

function findCrawlJobByClientRequestId(clientRequestId) {
  const id = crawlQueueClientRequestId(clientRequestId);
  if (!id) return null;
  if (crawlJobHasClientRequestId(crawlLane().activeCrawlJob, id)) return crawlLane().activeCrawlJob;
  return crawlLane().crawlQueue.find((job) => crawlJobHasClientRequestId(job, id)) || null;
}

function resolveCrawlJob(result, job, mode = "completed") {
  if (!result || typeof result !== "object") return result;
  return {
    ...result,
    queueStatus: {
      mode,
      jobId: job?.id || "",
      signature: job?.signature || "",
      waiterCount: job?.waiterCount || 1
    }
  };
}

function crawlRuntimeStageDef(key) {
  return CRAWL_RUNTIME_STAGE_DEFS.find((stage) => stage.key === key) || { key, label: key, group: key, estimatedRatio: 0.1, detail: "" };
}

function crawlRuntimeStageEstimatedSeconds(key, estimate = crawlLane().activeCrawlEstimate) {
  const def = crawlRuntimeStageDef(key);
  const total = Math.max(1, Number(estimate?.estimatedTotalSeconds || crawlLane().activeCrawlEstimate?.estimatedTotalSeconds || 1));
  return Math.max(4, Math.round(total * Number(def.estimatedRatio || 0.1)));
}

function ensureCrawlRuntimeState(job) {
  if (!job) return null;
  if (!Array.isArray(job.stageEvents)) job.stageEvents = [];
  if (!job.stageEventByKey) job.stageEventByKey = new Map();
  return job;
}

function finishOpenCrawlRuntimeStage(job, endedAt = new Date()) {
  if (!ensureCrawlRuntimeState(job)) return;
  const current = job.stageEvents.find((event) => event.status === "active");
  if (!current) return;
  current.status = "done";
  current.endedAt = endedAt.toISOString();
  current.durationSeconds = Math.max(0, Math.round((endedAt.getTime() - Date.parse(current.startedAt || endedAt.toISOString())) / 1000));
}

function recordCrawlRuntimeStage(job, key, options = {}) {
  if (!ensureCrawlRuntimeState(job)) return null;
  const def = crawlRuntimeStageDef(key);
  const now = options.at instanceof Date ? options.at : new Date();
  const existing = job.stageEventByKey.get(key);
  if (existing) {
    if (options.skipped && existing.status !== "done") {
      existing.status = "done";
      existing.skipped = true;
      existing.endedAt = now.toISOString();
      existing.durationSeconds = 0;
    }
    return existing;
  }
  finishOpenCrawlRuntimeStage(job, now);
  job.lastProgressAt = now.toISOString();
  const event = {
    key,
    group: def.group || key,
    label: def.label || key,
    detail: def.detail || "",
    status: options.skipped ? "done" : "active",
    skipped: Boolean(options.skipped),
    startedAt: now.toISOString(),
    endedAt: options.skipped ? now.toISOString() : "",
    durationSeconds: options.skipped ? 0 : null,
    estimatedSeconds: crawlRuntimeStageEstimatedSeconds(key, job.estimate)
  };
  job.stageEvents.push(event);
  job.stageEventByKey.set(key, event);
  return event;
}

function recordCrawlCollectionProgress(job, value, receivedAt = new Date().toISOString()) {
  if (!ensureCrawlRuntimeState(job)) return false;
  const progress = sanitizeCollectionProgress(value);
  if (!progress || Date.parse(progress.updatedAt) > Date.now() + 30000) return false;
  const previous = job.collectionProgress;
  if (previous && (progress.totalPlaces !== previous.totalPlaces || progress.completedPlaces < previous.completedPlaces || progress.updatedAt < previous.updatedAt)) return false;
  const same = previous && ["completedPlaces", "totalPlaces", "currentPlaceName", "updatedAt"].every(key => previous[key] === progress[key]);
  if (same) return false;
  const receipt = Number.isFinite(Date.parse(receivedAt)) ? receivedAt : new Date().toISOString();
  job.collectionProgress = { ...progress, receivedAt: receipt, source: "actual" };
  job.lastProgressAt = receipt;
  // A short crawl may deliver its first count together with uploading. Keep
  // the real final count without reopening an earlier collection stage.
  if (!["save", "uploading", "completing"].some(key => job.stageEventByKey.has(key))) {
    recordCrawlRuntimeStage(job, "inventory", { at: new Date(receipt) });
  }
  return true;
}

function recordCrawlRuntimeLog(job, text = "") {
  if (!job || !text) return;
  for (const line of String(text).split(/\r?\n/).map((item) => item.trim()).filter(Boolean)) {
    const progress = parseCollectionProgressLine(line);
    if (progress) { recordCrawlCollectionProgress(job, progress); continue; }
    const rule = CRAWL_LOG_STAGE_RULES.find((item) => item.pattern.test(line));
    if (rule) recordCrawlRuntimeStage(job, rule.key, { skipped: rule.skipped });
  }
}

function recordCrawlRuntimeOutputChunk(job, chunk = "", flush = false) {
  if (!ensureCrawlRuntimeState(job)) return;
  const text = String(chunk || "");
  const source = `${job.stdoutLineBuffer || ""}${text}`;
  const lines = source.split(/\r?\n/);
  job.stdoutLineBuffer = flush ? "" : (lines.pop() || "");
  recordCrawlRuntimeLog(job, flush ? source : lines.join("\n"));
}

function crawlRuntimeStageRows(job = crawlLane().activeCrawlJob, elapsedSeconds = 0) {
  if (!job || !Array.isArray(job.stageEvents) || !job.stageEvents.length) return null;
  const byKey = new Map(job.stageEvents.map((event) => [event.key, event]));
  const rows = CRAWL_RUNTIME_STAGE_DEFS.map((def) => {
    const event = byKey.get(def.key);
    if (!event) return {
      key: def.key,
      group: def.group,
      label: def.label,
      detail: def.detail,
      seconds: crawlRuntimeStageEstimatedSeconds(def.key, job.estimate),
      status: "pending",
      progress: 0,
      actual: true
    };
    if (event.status === "done") return {
      ...event,
      seconds: event.estimatedSeconds || crawlRuntimeStageEstimatedSeconds(def.key, job.estimate),
      progress: 100,
      actual: true
    };
    const startedAtMs = Date.parse(event.startedAt || "");
    const activeElapsed = Number.isFinite(startedAtMs)
      ? Math.max(0, Math.round((Date.now() - startedAtMs) / 1000))
      : Math.max(0, elapsedSeconds);
    const seconds = event.estimatedSeconds || crawlRuntimeStageEstimatedSeconds(def.key, job.estimate);
    return {
      ...event,
      seconds,
      durationSeconds: activeElapsed,
      status: "active",
      progress: Math.max(1, Math.min(99, Math.round((activeElapsed / Math.max(1, seconds)) * 100))),
      actual: true
    };
  });
  const currentStage = rows.find((row) => row.status === "active") || rows.find((row) => row.status === "pending") || rows.at(-1) || null;
  return { currentStage, stages: rows };
}

function publicCrawlStageTimings(job = {}) {
  const events = Array.isArray(job.stageEvents) ? job.stageEvents : [];
  return events.map((event) => ({
    key: event.key,
    group: event.group,
    label: event.label,
    status: event.status,
    skipped: Boolean(event.skipped),
    startedAt: event.startedAt || "",
    endedAt: event.endedAt || "",
    durationSeconds: Number.isFinite(Number(event.durationSeconds)) ? Number(event.durationSeconds) : null,
    estimatedSeconds: Number.isFinite(Number(event.estimatedSeconds)) ? Number(event.estimatedSeconds) : null
  }));
}

function b2bSubscriberFromPayload(payload = {}) {
  const subscriber = payload.b2bSubscriber && typeof payload.b2bSubscriber === "object" ? payload.b2bSubscriber : null;
  const clientRequestId = crawlQueueClientRequestId(payload.clientRequestId || subscriber?.clientRequestId);
  if (!subscriber || !clientRequestId) return null;
  return {
    clientRequestId,
    memberId: String(subscriber.memberId || "").trim(),
    username: String(subscriber.username || "").trim(),
    accountType: String(subscriber.accountType || "").trim(),
    role: USER_ROLES.b2b,
    ipHash: String(subscriber.ipHash || "").trim(),
    sessionHash: String(subscriber.sessionHash || "").trim(),
    quotaCounted: subscriber.quotaCounted !== false
  };
}

function b2bSubscriberKey(subscriber = {}) {
  const identity = subscriber.memberId || normalizeLoginId(subscriber.username);
  return [subscriber.clientRequestId || "", identity || "", subscriber.sessionHash || ""].join("|");
}

function addB2BSubscriberToJob(job, payload = {}) {
  if (!job) return;
  const subscriber = b2bSubscriberFromPayload(payload);
  if (!subscriber) return;
  const key = b2bSubscriberKey(subscriber);
  if (!key.trim()) return;
  job.b2bSubscribers.set(key, subscriber);
}

function createCrawlJob(payload = {}, signature = "") {
  const estimate = estimateCrawlCompletion(payload, readCrawlTimingStoreSync());
  const collectionSource = normalizeCollectionSource(payload.collectionSource, payload.sourceRole);
  const sourceRole = sourceRoleForCollectionSource(collectionSource, payload.sourceRole);
  const clientRequestId = crawlQueueClientRequestId(payload.clientRequestId);
  const job = {
    id: `crawl_${Date.now().toString(36)}_${(++crawlJobSequence).toString(36)}`,
    signature,
    payload: { ...payload },
    plan: crawlExecutionPlan(payload),
    estimate,
    collectionSource,
    sourceRole,
    status: "queued",
    queuedAt: new Date(),
    startedAt: null,
    waiterCount: 1,
    clientRequestIds: new Set(clientRequestId ? [clientRequestId] : []),
    b2bSubscribers: new Map(),
    stageEvents: [],
    stageEventByKey: new Map(),
    stdoutLineBuffer: "",
    promise: null,
    resolve: null,
    reject: null
  };
  addB2BSubscriberToJob(job, payload);
  job.promise = new Promise((resolve, reject) => {
    job.resolve = resolve;
    job.reject = reject;
  });
  return job;
}

function attachCrawlJobClient(job, payload = {}) {
  if (!job) return;
  job.waiterCount = Math.max(1, Number(job.waiterCount || 1) + 1);
  const clientRequestId = crawlQueueClientRequestId(payload.clientRequestId);
  if (clientRequestId) job.clientRequestIds.add(clientRequestId);
  addB2BSubscriberToJob(job, payload);
}

let rotationPump = null;
function rotationControlsExecution() {
  return collectionRotationScheduler.isEnabled() || Object.values(crawlLanes).some(lane =>
    lane.activeCrawlJob?.payload.rotationCollection || lane.crawlQueue.some(job=>job.payload.rotationCollection));
}
function pumpRotationCrawls() {
  if(rotationPump) return rotationPump;
  rotationPump=(async()=>{
    for(const lane of Object.values(crawlLanes)) for(const job of [...lane.crawlQueue]) {
      if(!job.payload.rotationCollection) continue;
      const paused=!collectionRotationScheduler.isEnabled();
      const expired=Number.isFinite(job.payload.queueDeadline) && Date.now()>=job.payload.queueDeadline;
      if(!paused && !expired) continue;
      lane.crawlQueue.splice(lane.crawlQueue.indexOf(job),1);
      job.reject(Object.assign(new Error(paused ? "공동 순환예약이 일시정지되었습니다." : "예약 관측일이 지났습니다."),
        {code:paused ? "COLLECTOR_SCHEDULE_PAUSED" : "COLLECTOR_QUEUE_DEADLINE",statusCode:409}));
    }
    await collectorBrokerReady;
    if(Object.values(crawlLanes).some(lane=>lane.activeCrawlJob || lane.activeCrawlPromise)) return;
    const statuses=await Promise.all(Object.values(collectorControllers()).map(controller=>controller.status()));
    if(statuses.some(status=>status.activeJobId || status.queued || /RESTART_INTERRUPTED|STATE_LOST|STATE_UNKNOWN|WORKER_TIMEOUT/.test(status.errorCode||""))) return;
    // No await between the final ownership check and synchronous lane admission.
    if(Object.values(crawlLanes).some(lane=>lane.activeCrawlJob || lane.activeCrawlPromise)) return;
    const candidates=Object.values(crawlLanes).flatMap(lane=>lane.crawlQueue.map(job=>({lane,job})))
      .sort((a,b)=>Number(b.job.payload.trigger==="scheduled")-Number(a.job.payload.trigger==="scheduled") || a.job.queuedAt-b.job.queuedAt);
    const next=candidates[0];
    if(!next) return;
    next.lane.crawlQueue.splice(next.lane.crawlQueue.indexOf(next.job),1);
    withCrawlLane(next.lane.key,()=>startCrawlJob(next.job));
  })().catch(error=>console.error("collection_rotation_gate_failed",error.code || "STATE_UNKNOWN"))
    .finally(()=>{rotationPump=null;});
  return rotationPump;
}
function startNextCrawlJob() {
  if(rotationControlsExecution()) { pumpRotationCrawls(); return; }
  if (crawlLane().activeCrawlPromise || crawlLane().activeCrawlJob) return;
  crawlLane().crawlQueue.sort((a,b) => Number(b.payload.trigger === "scheduled") - Number(a.payload.trigger === "scheduled") || a.queuedAt - b.queuedAt);
  const job = crawlLane().crawlQueue.shift();
  if (!job) return;
  startCrawlJob(job);
}

function startCrawlJob(job) {
  job.status = "active";
  job.startedAt = new Date();
  crawlLane().activeCrawlJob = job;
  crawlLane().activeCrawlStartedAt = job.startedAt;
  crawlLane().activeCrawlEstimate = estimateCrawlCompletion(job.payload, readCrawlTimingStoreSync());
  job.estimate = crawlLane().activeCrawlEstimate;
  crawlLane().activeCrawlCancelRequested = false;
  crawlLane().activeCrawlCancelReason = "";
  crawlLane().activeCrawlSourceRole = job.sourceRole;
  const internalPromise = runCrawlerInternal(job.payload);
  crawlLane().activeCrawlPromise = internalPromise;

  (async () => {
    let result = null;
    let failure = null;
    try {
      result = await internalPromise;
    } catch (error) {
      failure = error;
    }
    const endedAt = new Date();
    finishOpenCrawlRuntimeStage(job, endedAt);
    const stageTimings = publicCrawlStageTimings(job);
    const estimate = crawlLane().activeCrawlEstimate;
    if (result?.collectionQuality?.status === "complete" && (!result.runId || !result.output || typeof result.output !== "object")) {
      result.collectionQuality = { status: "failed", reason: "manifest_missing" };
    }
    // Keep completion on the small durable receipt path. In particular, do not
    // acquire sharedWrite here: another analysis may hold it for minutes.
    // Failed/partial originals still invalidate existing analytical views.
    if (failure || result?.runId && result.collectionQuality?.status !== "complete") {
      await invalidateIndustryAnalysis(failure ? "run_failed" : "run_saved");
    }
    if (!failure && result?.runId && result.collectionQuality?.status === "complete" && allowsDerivedUpdates(result.output)) {
      result.postprocess = await enqueueCollectionPostprocess(job, result, { endedAt, stageTimings, estimate });
      const pending = ["held", "queued", "running"].includes(result.postprocess.state);
      result.history = { appended: result.postprocess.state === "complete" ? result.postprocess.result?.appended ?? null : null,
        pending, state: result.postprocess.state };
      result.crawlTiming = { recorded: false, pending,
        durationSeconds: Math.max(1, Math.round((endedAt - job.startedAt) / 1000)), success: true };
      result.recrawlContext = estimate?.recrawlContext || null;
      cleanupRecentCrawlResults();
      recentCrawlResults.set(job.signature, { createdAt: Date.now(), result });
    }
    crawlLane().activeCrawlPromise = null;
    crawlLane().activeCrawlStartedAt = null;
    crawlLane().activeCrawlEstimate = null;
    crawlLane().activeCrawlChild = null;
    crawlLane().activeCollectorJobId = null;
    crawlLane().activeCrawlCancelRequested = false;
    crawlLane().activeCrawlCancelReason = "";
    crawlLane().activeCrawlSourceRole = "";
    crawlLane().activeCrawlJob = null;
    job.status = failure ? "failed" : "completed";
    if (failure) job.reject(failure);
    else job.resolve(resolveCrawlJob(result, job, job.waiterCount > 1 ? "shared" : "completed"));
    for(const key of Object.keys(crawlLanes)) withCrawlLane(key,startNextCrawlJob);
  })();
}

async function enqueueCollectionPostprocess(job, result, { endedAt, stageTimings, estimate }) {
  try {
    if (!result.output || typeof result.output !== "object" || result.collectionQuality?.status !== "complete") {
      return { state: "skipped", errorCode: "COLLECTION_QUALITY_NOT_COMPLETE" };
    }
    // Persist only the inputs needed for derived work, never the collector env,
    // lease, session cookie, request body, or the large result object.
    return await collectionPostprocessQueue.enqueue(result.runId, {
      deferred: job.payload.rotationCollection === true,
      context: JSON.parse(JSON.stringify({
        plan: job.plan, estimate, startedAt: job.startedAt.toISOString(), endedAt: endedAt.toISOString(), stageTimings,
        collectionSource: job.collectionSource, sourceRole: job.sourceRole,
        workerKey: result.workerKey || job.payload.workerKey || "manual", trigger: result.trigger || job.payload.trigger || "manual",
        historyPayload: Object.fromEntries(["keyword", "checkIn", "checkOut", "adults", "workerKey", "searchMode", "sourceRole", "collectionSource",
          "productMode", "dayUseMode", "detailRankRanges", "collectionMode", "collectionPurpose", "bookingRangeDays", "bookingRangePlaceLimit",
          "scheduledCollection", "recrawlContext"].filter(key => job.payload[key] !== undefined).map(key => [key, job.payload[key]])),
        collectionFinishedAt: result.output.collectedAt || result.output.completedAt || null,
        scheduleOccurrenceId: job.payload.rotationCollection ? job.payload.scheduleOccurrenceId : null,
        manifestSha256: crypto.createHash("sha256").update(await fsp.readFile(path.join(resolveRunDir(result.runId), "manifest.json"))).digest("hex"),
        b2bSubscribers: [...(job.b2bSubscribers?.values() || [])]
      }))
    });
  } catch (error) {
    console.error("collection_postprocess_receipt_failed", error.code || "COLLECTION_POSTPROCESS_PERSIST_FAILED");
    // The published collection remains valid. A DB preparation failure must
    // neither hide it nor trigger another provider collection.
    return { state: "failed", errorCode: "COLLECTION_POSTPROCESS_PERSIST_FAILED" };
  }
}

async function processCollectionPostprocess(runId, context) {
  const waitingAt = Date.now();
  return runAnalyticalWork(() => processCollectionPostprocessOwned(runId, context, Date.now() - waitingAt), { priority: "foreground", kind: "collection-postprocess" });
}
function keywordMonthlyCollectionsIdle() {
  if (Object.values(crawlLanes).some(lane => lane.activeCrawlJob || lane.activeCrawlPromise)) return false;
  try {
    const at = Date.now(), day = new Date(at + 9 * 3600000).toISOString().slice(0, 10);
    const to = new Date(Date.parse(day + "T00:00:00Z") + 86400000).toISOString().slice(0, 10);
    const snapshot = collectionRotationScheduler.monitorSnapshot({ from: day, to });
    if (!snapshot.available || snapshot.enabled !== true) return false;
    // Do not change allocation or provider pacing. Start derived work only with
    // room before the next saved/projected native slot; projections stay reads.
    return !snapshot.items.some(item => {
      if (["running", "waiting", "uncertain"].includes(item.status)) return true;
      const due = Date.parse(item.notBeforeAt || item.scheduledAt);
      return Number.isFinite(due) && !["complete", "reused", "failed", "blocked", "missed", "paused"].includes(item.status) && due - at <= 61 * 60000;
    });
  } catch { return false; }
}
async function processCollectionPostprocessOwned(runId, context, analyticalWaitMs = 0) {
  const stages = { analyticalWaitMs }, began = Date.now();
  const step = async (key, work) => {
    const started = Date.now();
    try { return await work(); }
    finally {
      stages[key] = Date.now() - started;
      console.log("collection_postprocess_stage", JSON.stringify({ runId, stage: key, elapsedMs: stages[key] }));
    }
  };
  const runDir = resolveRunDir(runId);
  const manifestBytes = runDir && await fsp.readFile(path.join(runDir, "manifest.json"));
  if (!runDir || !/^[a-f0-9]{64}$/.test(context.manifestSha256 || "")
    || crypto.createHash("sha256").update(manifestBytes).digest("hex") !== context.manifestSha256) {
    throw Object.assign(new Error("Stored collection evidence changed"), { code: "COLLECTION_POSTPROCESS_EVIDENCE_CHANGED", retryable: false });
  }
  const manifest = JSON.parse(manifestBytes.toString("utf8").replace(/^\uFEFF/, ""));
  const collectionQuality = manifest && await step("validationMs", () => inspectDailyCollectionResult({ output: manifest, runId }, context.plan));
  if (!manifest || collectionQuality?.status !== "complete" || !allowsDerivedUpdates(manifest)) {
    throw Object.assign(new Error("Stored collection no longer satisfies completion checks"), { code: "COLLECTION_POSTPROCESS_QUALITY_HOLD", retryable: false });
  }
  const result = { runId, output: manifest, collectionQuality };
  result.history = await step("historyMs", () => appendHistoryForRun(runId, {
    skipExternal: true, onStage: (key, elapsedMs) => { stages[key] = elapsedMs; }
  }));
  if (result.history?.companyMaster?.error || ["run_not_found", "scheduled_collection_quality_hold"].includes(result.history?.reason)) {
    throw Object.assign(new Error("Company history could not be integrated"), { code: "COLLECTION_POSTPROCESS_HISTORY_FAILED" });
  }
  result.crawlTiming = await step("timingMs", () => appendCrawlTimingEntry({
    plan: context.plan, estimate: context.estimate, startedAt: new Date(context.startedAt), endedAt: new Date(context.endedAt),
    stageTimings: context.stageTimings, result
  }));
  await step("industryMs", () => invalidateIndustryAnalysis("run_saved"));
  const job = { payload: context.historyPayload, b2bSubscribers: new Map((context.b2bSubscribers || []).map((row, index) => [index, row])) };
  await step("memberHistoryMs", () => ensureB2BSearchHistoryForJob(job, result));
  if (masterDbDualWriteQueue.mode === "shadow") {
    const manifestSha256 = crypto.createHash("sha256").update(await fsp.readFile(path.join(runDir, "manifest.json"))).digest("hex");
    masterDbDualWriteQueue.enqueue({ type: "naver_run", runId, runDir, manifestSha256,
      startedAt: context.startedAt, endedAt: context.endedAt, collectionSource: context.collectionSource,
      sourceRole: context.sourceRole, plan: context.plan, history: result.history, crawlTiming: result.crawlTiming, stageTimings: context.stageTimings });
  }
  // Only a small independent intent is persisted here. Its worker still waits
  // for this exact durable DB receipt to become complete after this returns.
  await keywordMonthlyRefreshIntegration.signalCompletedRun(runId, context);
  console.log("collection_postprocess_complete", JSON.stringify({ runId, elapsedMs: Date.now() - began, stages }));
  return { stages, elapsedMs: Date.now() - began, appended: result.history.appended || 0, sourceManifestSha256: context.manifestSha256 };
}

async function releaseCommittedCollectionPostprocess() {
  for (const row of (await collectionPostprocessQueue.held()).filter(item => item.scheduleOccurrenceId)) {
    const day = /^rotation_(\d{4}-\d{2}-\d{2})_\d+$/.exec(row.scheduleOccurrenceId)?.[1];
    if (!day) continue;
    const record = collectionRotationScheduler.history({ from: day, to: day, limit: 1000 }).items
      .find(item => item.id === row.scheduleOccurrenceId);
    if (record?.runId === row.runId && ["complete", "reused"].includes(record.status)) {
      await collectionPostprocessQueue.release(row.runId);
    }
  }
}

async function withCollectionPostprocess(rows, idField = "runId") {
  try {
    const snapshot = await collectionPostprocessQueue.status({ limit: 1000 });
    const index = new Map(snapshot.items.map(item => [item.runId, item]));
    return rows.map(row => index.has(row[idField]) ? { ...row, postprocess: index.get(row[idField]) }
      : snapshot.errorCode ? { ...row, postprocess: { state: "unavailable", errorCode: snapshot.errorCode } } : row);
  } catch {
    return rows.map(row => ({ ...row, postprocess: { state: "unavailable", errorCode: "COLLECTION_POSTPROCESS_STATUS_UNAVAILABLE" } }));
  }
}

const PROVINCES = {
  gyeongbuk: {
    label: "경북",
    keyword: "경북글램핑",
    mapBounds: { minLon: 127.95, maxLon: 130.95, minLat: 35.55, maxLat: 37.55 },
    profiles: {
      포항: { lat: 36.019, lon: 129.3435, primary: "복합형", secondary: "메인 관광지형, 자연 관광자원형, 생활권·도심 수요형", resources: ["바다"], target: "동해안 관광 수요", note: "동해안 대표 관광지이면서 도심 생활권 수요도 함께 보유" },
      경주: { lat: 35.8562, lon: 129.2247, primary: "복합형", secondary: "메인 관광지형, 자연 관광자원형", resources: ["문화유산", "산"], target: "경주 관광 수요", note: "지역 자체가 강한 여행 목적지" },
      김천: { lat: 36.1398, lon: 128.1136, primary: "생활권·도심 수요형", secondary: "자연 관광자원형", resources: ["산"], target: "김천·구미 생활권", note: "근거리 주말 수요와 일부 산악형 수요" },
      안동: { lat: 36.5684, lon: 128.7294, primary: "복합형", secondary: "메인 관광지형, 자연 관광자원형", resources: ["문화유산", "강"], target: "안동 관광 수요", note: "문화 관광 목적지와 강변·자연 수요가 결합" },
      구미: { lat: 36.1195, lon: 128.3446, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["도심", "산"], target: "구미·칠곡 생활권", note: "인구 기반의 근교 숙박/체험 수요" },
      영주: { lat: 36.8057, lon: 128.6241, primary: "자연 관광자원형", secondary: "메인 관광지형", resources: ["산", "문화유산"], target: "소백산·부석사 수요", note: "산악 및 역사 관광 수요" },
      영천: { lat: 35.9733, lon: 128.9386, primary: "인접 관광 흡수형", secondary: "생활권·도심 수요형", resources: ["강", "근교"], target: "경주·대구·청도", note: "인접 관광지와 대구 근교 수요 흡수" },
      상주: { lat: 36.4109, lon: 128.1591, primary: "생활권·도심 수요형", secondary: "자연 관광자원형", resources: ["강", "산"], target: "상주·문경 생활권", note: "생활권 기반에 강·산 자연 수요가 보조" },
      문경: { lat: 36.5865, lon: 128.1868, primary: "자연 관광자원형", secondary: "메인 관광지형", resources: ["산", "계곡"], target: "문경새재·산악 관광 수요", note: "자연 체험형 글램핑과 결합성이 높음" },
      경산: { lat: 35.825, lon: 128.7415, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["도심", "근교"], target: "대구·청도·경주", note: "대구 생활권과 인접 관광 수요를 함께 흡수" },
      의성: { lat: 36.3526, lon: 128.697, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["산", "농촌"], target: "안동·군위권", note: "자연·농촌 체류형 수요 중심" },
      청송: { lat: 36.4363, lon: 129.057, primary: "자연 관광자원형", secondary: "메인 관광지형", resources: ["산", "계곡"], target: "주왕산 관광 수요", note: "산악 관광 목적성이 강함" },
      영양: { lat: 36.6667, lon: 129.1125, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["산", "숲"], target: "청송·영덕 인접 수요", note: "저밀도 자연 체류형 수요" },
      영덕: { lat: 36.4151, lon: 129.3657, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["바다"], target: "영덕 해안 관광 수요", note: "바다 관광 목적 수요가 직접 발생" },
      청도: { lat: 35.6474, lon: 128.734, primary: "인접 관광 흡수형", secondary: "자연 관광자원형, 생활권·도심 수요형", resources: ["산", "근교"], target: "대구·경산·경주", note: "대구 근교와 자연 체험 수요가 결합" },
      고령: { lat: 35.7259, lon: 128.2628, primary: "인접 관광 흡수형", secondary: "생활권·도심 수요형", resources: ["강", "문화"], target: "대구·합천·성주", note: "인접 도시권의 근거리 숙박 대체지" },
      성주: { lat: 35.9192, lon: 128.2829, primary: "인접 관광 흡수형", secondary: "자연 관광자원형", resources: ["산", "계곡"], target: "대구·가야산권", note: "대구 근교와 산악권 수요 흡수" },
      칠곡: { lat: 35.9956, lon: 128.4017, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["도심", "근교"], target: "대구·구미", note: "대구·구미 사이 생활권 기반 수요" },
      예천: { lat: 36.6577, lon: 128.4529, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["강", "산"], target: "안동·문경", note: "북부권 자연·인접 관광 수요" },
      봉화: { lat: 36.8931, lon: 128.7325, primary: "자연 관광자원형", secondary: "메인 관광지형", resources: ["산", "숲"], target: "백두대간·숲 관광 수요", note: "산림 체류형 수요가 뚜렷함" },
      울진: { lat: 36.9931, lon: 129.4005, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["바다", "온천"], target: "울진 해안·온천 관광 수요", note: "바다와 온천 기반의 목적지 수요" },
      울릉: { lat: 37.4845, lon: 130.9057, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["섬", "바다"], target: "울릉도 관광 수요", note: "섬 목적지형 수요" }
    }
  },
  gyeongnam: {
    label: "경남",
    keyword: "경남글램핑",
    mapBounds: { minLon: 127.55, maxLon: 129.25, minLat: 34.55, maxLat: 35.85 },
    profiles: {
      창원: { lat: 35.227, lon: 128.681, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["도심", "바다"], target: "마산·진해·부산근교", note: "대도시 생활권 기반의 근교 체류 수요" },
      진주: { lat: 35.18, lon: 128.108, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["강", "도심"], target: "사천·산청·하동", note: "서부경남 생활권과 주변 관광지 흡수 수요" },
      통영: { lat: 34.854, lon: 128.433, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["바다", "섬"], target: "통영 해안·섬 관광 수요", note: "지역 자체가 강한 해양 관광 목적지" },
      사천: { lat: 35.003, lon: 128.064, primary: "인접 관광 흡수형", secondary: "자연 관광자원형", resources: ["바다", "강"], target: "남해·진주·고성", note: "남해안 관광과 서부경남 생활권을 함께 흡수" },
      김해: { lat: 35.228, lon: 128.889, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["도심", "근교"], target: "부산·창원·양산", note: "부산권 근교 체험형 수요" },
      밀양: { lat: 35.503, lon: 128.747, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["산", "계곡"], target: "부산·창원·양산", note: "근교 자연 체류형 수요" },
      거제: { lat: 34.881, lon: 128.621, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["바다", "섬"], target: "거제 해양 관광 수요", note: "바다와 섬 목적지형 수요가 강함" },
      양산: { lat: 35.335, lon: 129.037, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["산", "근교"], target: "부산·울산 생활권", note: "대도시 근교 휴식 수요" },
      의령: { lat: 35.322, lon: 128.262, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["강", "농촌"], target: "진주·함안·창녕", note: "저밀도 자연 체류형 수요" },
      함안: { lat: 35.272, lon: 128.406, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["강", "근교"], target: "창원·진주", note: "창원 인접 생활권과 근교 숙박 수요" },
      창녕: { lat: 35.544, lon: 128.493, primary: "자연 관광자원형", secondary: "메인 관광지형", resources: ["습지", "온천"], target: "우포늪·부곡온천 수요", note: "자연 관광자원 중심 수요" },
      고성: { lat: 34.973, lon: 128.322, primary: "인접 관광 흡수형", secondary: "자연 관광자원형", resources: ["바다"], target: "통영·거제·사천", note: "남해안 주요 관광지 사이의 흡수 입지" },
      남해: { lat: 34.837, lon: 127.893, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["바다", "섬"], target: "남해 해안 관광 수요", note: "해양 관광 목적지형 수요" },
      하동: { lat: 35.067, lon: 127.751, primary: "자연 관광자원형", secondary: "메인 관광지형", resources: ["산", "강"], target: "지리산·섬진강 수요", note: "산과 강 기반의 체류형 관광 수요" },
      산청: { lat: 35.415, lon: 127.873, primary: "자연 관광자원형", secondary: "메인 관광지형", resources: ["산", "계곡"], target: "지리산 관광 수요", note: "지리산권 자연 체류형 수요" },
      함양: { lat: 35.52, lon: 127.725, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["산", "계곡"], target: "지리산·거창", note: "산악권 자연 수요" },
      거창: { lat: 35.687, lon: 127.909, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["산", "계곡"], target: "함양·합천·지리산권", note: "북서부 산악권 체류 수요" },
      합천: { lat: 35.566, lon: 128.166, primary: "자연 관광자원형", secondary: "메인 관광지형", resources: ["호수", "산"], target: "합천호·가야산 수요", note: "호수와 산악 관광 수요" }
    }
  },
  jeonbuk: {
    label: "전북",
    keyword: "전북글램핑",
    mapBounds: { minLon: 126.35, maxLon: 127.85, minLat: 35.25, maxLat: 36.15 },
    profiles: {
      전주: { lat: 35.8242, lon: 127.148, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["도심", "문화"], target: "전주·완주 생활권", note: "도시 생활권과 한옥마을 관광 수요를 함께 흡수" },
      군산: { lat: 35.9676, lon: 126.736, primary: "메인 관광지형", secondary: "생활권·도심 수요형", resources: ["바다", "근대문화"], target: "군산 관광 수요", note: "서해안과 근대문화 관광 목적성" },
      익산: { lat: 35.9483, lon: 126.957, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["도심", "문화"], target: "전주·군산·익산 생활권", note: "전북 서북부 생활권 기반" },
      정읍: { lat: 35.5699, lon: 126.856, primary: "자연 관광자원형", secondary: "메인 관광지형", resources: ["산", "내장산"], target: "내장산 관광 수요", note: "내장산권 계절 관광 수요" },
      남원: { lat: 35.4164, lon: 127.39, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["지리산", "문화"], target: "지리산·남원 관광 수요", note: "지리산 남부와 문화 관광 수요" },
      김제: { lat: 35.8036, lon: 126.88, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["농촌", "근교"], target: "전주·군산 인접 수요", note: "평야권 체험형·근교 수요" },
      완주: { lat: 35.9047, lon: 127.162, primary: "인접 관광 흡수형", secondary: "자연 관광자원형", resources: ["산", "계곡"], target: "전주 생활권", note: "전주 수요를 자연 체류형으로 흡수" },
      진안: { lat: 35.7917, lon: 127.424, primary: "자연 관광자원형", secondary: "메인 관광지형", resources: ["산", "마이산"], target: "마이산 관광 수요", note: "산악·자연 관광 목적성" },
      무주: { lat: 36.0068, lon: 127.661, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["산", "리조트"], target: "덕유산·무주 관광 수요", note: "전북 대표 산악 체류 수요" },
      장수: { lat: 35.6474, lon: 127.521, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["산", "농촌"], target: "무주·남원 인접 수요", note: "저밀도 자연 체류형" },
      임실: { lat: 35.6178, lon: 127.289, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["호수", "치즈테마"], target: "전주·남원 인접 수요", note: "체험 관광과 자연 수요" },
      순창: { lat: 35.3745, lon: 127.137, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["강", "산"], target: "남원·담양 인접 수요", note: "남부 내륙 자연 수요" },
      고창: { lat: 35.4358, lon: 126.702, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["바다", "고인돌"], target: "고창 관광 수요", note: "서해안과 문화유산 관광" },
      부안: { lat: 35.7318, lon: 126.733, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["바다", "변산"], target: "변산반도 관광 수요", note: "서해안 목적지형 관광" }
    }
  },
  chungnam: {
    label: "충남",
    keyword: "충남글램핑",
    mapBounds: { minLon: 126.0, maxLon: 127.75, minLat: 35.95, maxLat: 37.05 },
    profiles: {
      천안: { lat: 36.8151, lon: 127.1139, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["도심", "근교"], target: "천안·아산 생활권", note: "수도권 남부와 충남 생활권 수요" },
      공주: { lat: 36.4465, lon: 127.119, primary: "메인 관광지형", secondary: "인접 관광 흡수형", resources: ["문화유산", "강"], target: "공주 관광 수요", note: "역사문화 관광 목적성" },
      보령: { lat: 36.3334, lon: 126.6128, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["바다"], target: "대천·서해안 관광 수요", note: "서해안 해양 관광 수요" },
      아산: { lat: 36.7898, lon: 127.0025, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["온천", "도심"], target: "천안·아산 생활권", note: "생활권과 온천 관광 수요" },
      서산: { lat: 36.7845, lon: 126.45, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["바다", "호수"], target: "태안·당진 인접 수요", note: "서해안 자연 체류 수요" },
      논산: { lat: 36.1871, lon: 127.0987, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["농촌", "근교"], target: "대전·공주 인접 수요", note: "대전 인접 근교 수요" },
      계룡: { lat: 36.2746, lon: 127.2486, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["근교"], target: "대전 생활권", note: "대전권 근교 수요" },
      당진: { lat: 36.893, lon: 126.628, primary: "생활권·도심 수요형", secondary: "자연 관광자원형", resources: ["바다", "도심"], target: "서해안·평택 인접 수요", note: "산업도시 생활권과 해안 수요" },
      금산: { lat: 36.1089, lon: 127.488, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["산", "강"], target: "대전·무주 인접 수요", note: "대전 근교 자연 수요" },
      부여: { lat: 36.2757, lon: 126.9098, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["문화유산", "강"], target: "백제문화 관광 수요", note: "역사문화 목적지" },
      서천: { lat: 36.0803, lon: 126.6917, primary: "자연 관광자원형", secondary: "메인 관광지형", resources: ["바다", "강"], target: "서해안·금강 수요", note: "해안과 금강 자연 수요" },
      청양: { lat: 36.4592, lon: 126.8022, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["산"], target: "공주·부여 인접 수요", note: "칠갑산 자연 체류 수요" },
      홍성: { lat: 36.6013, lon: 126.6608, primary: "생활권·도심 수요형", secondary: "자연 관광자원형", resources: ["근교", "바다"], target: "충남도청권", note: "내포 생활권과 해안 접근 수요" },
      예산: { lat: 36.6826, lon: 126.848, primary: "인접 관광 흡수형", secondary: "생활권·도심 수요형", resources: ["호수", "시장"], target: "내포·아산 인접 수요", note: "예당호와 내포권 수요" },
      태안: { lat: 36.7456, lon: 126.2979, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["바다"], target: "태안 해안 관광 수요", note: "서해안 대표 목적지형 수요" }
    }
  },
  chungbuk: {
    label: "충북",
    keyword: "충북글램핑",
    mapBounds: { minLon: 127.25, maxLon: 128.65, minLat: 36.0, maxLat: 37.25 },
    profiles: {
      청주: { lat: 36.6424, lon: 127.489, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["도심", "근교"], target: "청주 생활권", note: "충북 최대 생활권 기반" },
      충주: { lat: 36.991, lon: 127.9259, primary: "자연 관광자원형", secondary: "생활권·도심 수요형", resources: ["호수", "산"], target: "충주호 관광 수요", note: "호수·산악 체류형 수요" },
      제천: { lat: 37.1326, lon: 128.191, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["호수", "산"], target: "청풍호·제천 관광 수요", note: "충북 북부 대표 체류형 관광" },
      보은: { lat: 36.4895, lon: 127.7295, primary: "자연 관광자원형", secondary: "메인 관광지형", resources: ["산"], target: "속리산 관광 수요", note: "속리산권 자연 관광" },
      옥천: { lat: 36.3064, lon: 127.5713, primary: "인접 관광 흡수형", secondary: "자연 관광자원형", resources: ["강", "근교"], target: "대전 인접 수요", note: "대전 근교 자연 수요" },
      영동: { lat: 36.175, lon: 127.7834, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["강", "산"], target: "대전·무주 인접 수요", note: "남부 산악·강변 수요" },
      증평: { lat: 36.7854, lon: 127.5815, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["근교"], target: "청주·진천 생활권", note: "청주 인접 생활권 수요" },
      진천: { lat: 36.8554, lon: 127.4356, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["근교", "호수"], target: "청주·안성 인접 수요", note: "수도권 남부와 청주 사이 수요" },
      괴산: { lat: 36.8153, lon: 127.7867, primary: "자연 관광자원형", secondary: "메인 관광지형", resources: ["계곡", "산"], target: "괴산 자연 관광 수요", note: "계곡·산악 캠핑 수요" },
      음성: { lat: 36.9402, lon: 127.6905, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["근교"], target: "진천·충주·안성 인접 수요", note: "중부내륙 생활권 수요" },
      단양: { lat: 36.9846, lon: 128.3655, primary: "메인 관광지형", secondary: "자연 관광자원형", resources: ["강", "산"], target: "단양 관광 수요", note: "남한강·산악 목적지형 관광" }
    }
  },
  gyeonggi_south: {
    label: "경기남부",
    keyword: "경기남부글램핑",
    mapBounds: { minLon: 126.8, maxLon: 127.8, minLat: 36.85, maxLat: 37.55 },
    profiles: {
      안성: { lat: 37.008, lon: 127.2797, primary: "인접 관광 흡수형", secondary: "생활권·도심 수요형", resources: ["호수", "근교"], target: "평택·용인·천안 인접 수요", note: "수도권 남부와 충남 북부 사이의 흡수 입지" },
      이천: { lat: 37.2721, lon: 127.435, primary: "인접 관광 흡수형", secondary: "생활권·도심 수요형", resources: ["도자", "근교"], target: "서울동남권·여주·용인", note: "수도권 동남부 근교 체류 수요" },
      용인: { lat: 37.2411, lon: 127.1776, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["도심", "테마파크"], target: "서울남부·수원 생활권", note: "생활권과 체험형 수요가 결합" },
      여주: { lat: 37.298, lon: 127.637, primary: "인접 관광 흡수형", secondary: "자연 관광자원형", resources: ["강", "아울렛"], target: "이천·원주·서울동남권", note: "남한강과 쇼핑/근교 수요" },
      평택: { lat: 36.9921, lon: 127.1127, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["도심", "근교"], target: "평택·안성 생활권", note: "인구 기반 생활형 수요" },
      화성: { lat: 37.1996, lon: 126.831, primary: "생활권·도심 수요형", secondary: "자연 관광자원형", resources: ["바다", "도심"], target: "수원·동탄·서해안 수요", note: "대도시 생활권과 서해안 접근 수요" },
      오산: { lat: 37.1498, lon: 127.0772, primary: "생활권·도심 수요형", secondary: "인접 관광 흡수형", resources: ["도심"], target: "수원·화성·평택 생활권", note: "생활권 기반 근교 수요" },
      경기광주: { lat: 37.4294, lon: 127.255, primary: "인접 관광 흡수형", secondary: "자연 관광자원형", resources: ["산", "계곡"], target: "서울동남권·성남", note: "서울 동남권 근교 자연 수요" },
      양평: { lat: 37.4918, lon: 127.4876, primary: "자연 관광자원형", secondary: "인접 관광 흡수형", resources: ["강", "산"], target: "서울동부·남양주 인접 수요", note: "수도권 자연 체류형 대표 지역" }
    }
  },
  gyeonggi: {
    label: "경기",
    keyword: "경기글램핑",
    mapBounds: { minLon: 126.45, maxLon: 127.95, minLat: 36.85, maxLat: 38.35 },
    profiles: {
      포천: { lat: 37.8949, lon: 127.2003, primary: "자연 관광자원형", secondary: "인접 관광 흡수형, 생활권·도심 수요형", resources: ["산", "계곡", "호수"], target: "서울·의정부·남양주", note: "수도권 근교 자연 체류형 수요와 당일/1박 수요를 함께 흡수" }
    }
  },
  local: {
    label: "지역",
    keyword: "지역글램핑",
    mapBounds: { minLon: 126.5, maxLon: 130.5, minLat: 34.5, maxLat: 38.5 },
    profiles: {}
  }
};

const DEMAND_LEVEL_SCORES = {
  "최상": 100,
  "상": 85,
  "중상": 70,
  "중": 55,
  "중하": 40,
  "하": 25
};

const DEMAND_SEGMENTS = [
  {
    name: "대학생 커플",
    group: "커플형",
    weekend: 4,
    weekday: 5,
    conversion: 5,
    weight: 14,
    priority: 5,
    seasons: ["봄", "가을"],
    keywords: ["장박", "가격민감", "불멍"],
    message: "평일에도 부담 적은 입문형 글램핑",
    operation: "평일특가, 감성사진, 불멍 강조",
    caution: "초등 가족",
    status: "유지"
  },
  {
    name: "직장인 커플",
    group: "커플형",
    weekend: 5,
    weekday: 2,
    conversion: 4,
    weight: 18,
    priority: 3,
    seasons: ["봄", "가을", "연말"],
    keywords: ["기념일", "프라이빗"],
    message: "주말에 쉬기 좋은 프라이빗 글램핑",
    operation: "금·토 집중, 기념일형 상품",
    caution: "평일 유입 약함",
    status: "유지"
  },
  {
    name: "대학생 그룹",
    group: "그룹형",
    weekend: 5,
    weekday: 5,
    conversion: 4,
    weight: 9,
    priority: 4,
    seasons: ["여름", "겨울"],
    keywords: ["가성비", "단체", "추억"],
    message: "친구들과 가볍게 즐기는 단체 글램핑",
    operation: "방학 시즌, 단체 사진 강조",
    caution: "소음 관리 필요",
    status: "유지"
  },
  {
    name: "직장인 그룹",
    group: "그룹형",
    weekend: 5,
    weekday: 2,
    conversion: 3,
    weight: 9,
    priority: 2,
    seasons: ["봄", "가을"],
    keywords: ["워크숍", "모임"],
    message: "소규모 모임에 적합한 글램핑",
    operation: "기업/소모임 제안형",
    caution: "일정 제약 큼",
    status: "검토"
  },
  {
    name: "영유아 가족",
    group: "가족형",
    weekend: 4,
    weekday: 3,
    conversion: 4,
    weight: 8,
    priority: 4,
    seasons: ["봄", "여름", "가을"],
    keywords: ["안전", "편의", "가족"],
    message: "부모가 편한 가족형 글램핑",
    operation: "낮시간 체류, 부모 편의 강조",
    caution: "",
    status: "유지"
  },
  {
    name: "초등 가족",
    group: "가족형",
    weekend: 4,
    weekday: 4,
    conversion: 5,
    weight: 15,
    priority: 5,
    seasons: ["봄", "여름", "가을"],
    keywords: ["체험", "안전", "가족"],
    message: "아이와 함께 즐기는 가족형 글램핑",
    operation: "체험, 야외동선, 부모 편의 강조",
    caution: "우천 변수 큼",
    status: "유지"
  },
  {
    name: "중고등 가족",
    group: "가족형",
    weekend: 5,
    weekday: 1,
    conversion: 2,
    weight: 11,
    priority: 1,
    seasons: ["여름", "연휴"],
    keywords: ["연휴", "단기휴가"],
    message: "방학·연휴 한정 가족형 수요",
    operation: "방학/연휴 특화",
    caution: "평시 반응 약함",
    status: "보완"
  },
  {
    name: "자연체류형",
    group: "평일확장형",
    weekend: 3,
    weekday: 5,
    conversion: 5,
    weight: 10,
    priority: 5,
    seasons: ["가을", "겨울", "연중"],
    keywords: ["조용한 쉼", "자연"],
    message: "조용히 쉬기 좋은 자연형 글램핑",
    operation: "평일쉼, 야간 불멍, 산책 강조",
    caution: "화려한 연출보다 안정감",
    status: "유지"
  },
  {
    name: "프리랜서·원격근무",
    group: "평일확장형",
    weekend: 2,
    weekday: 5,
    conversion: 4,
    weight: 4,
    priority: 4,
    seasons: ["연중"],
    keywords: ["워케이션", "장박"],
    message: "평일에도 머물 수 있는 워케이션형 글램핑",
    operation: "와이파이, 테이블, 조용한 공간",
    caution: "장박 운영 기준 필요",
    status: "검토"
  },
  {
    name: "은퇴 시니어",
    group: "시니어형",
    weekend: 2,
    weekday: 5,
    conversion: 3,
    weight: 2,
    priority: 2,
    seasons: ["봄", "가을"],
    keywords: ["평일", "조용함"],
    message: "전 세그먼트",
    operation: "낮시간, 동선 단순화, 조용함",
    caution: "디지털 예약 불편 가능",
    status: "검토"
  }
];

const MONTHLY_DEMAND_MAP = [
  { month: 1, season: "겨울", level: "중상", weekdaySignal: "중고생 겨울캠프", targets: ["커플", "자연체류형", "대학생 커플"], keywords: ["겨울", "불멍", "온기"], operation: "숨은 성수기 관리", action: "리뷰 축적, 겨울 콘텐츠 확보", price: "보합", content: "야간사진, 불멍, 온기", risks: ["장박"], interpretation: "겨울 감성 후기 유지" },
  { month: 2, season: "겨울", level: "중상", weekdaySignal: "중고생 겨울캠프", targets: ["커플", "가족형"], keywords: ["설날", "겨울마감"], operation: "연휴 대응", action: "연휴형 상품 정리", price: "보합", content: "설 연휴, 가족 모임", risks: ["한파", "연휴 집중"], interpretation: "연휴 집중형 운영 유지검토 필요" },
  { month: 3, season: "봄", level: "중하", weekdaySignal: "초등 가족", targets: ["시니어형", "대학생 커플"], keywords: ["봄 시작", "비수기"], operation: "가격 민감 구간", action: "프로모션, 입문형 상품", price: "한정 할인", content: "봄 전환, 자연 회복", risks: ["날씨 불안정"], interpretation: "평일형 타겟 확장 권장" },
  { month: 4, season: "봄", level: "중", weekdaySignal: "직장인 커플", targets: ["초등 가족", "대학생 커플"], keywords: ["벚꽃", "봄나들이"], operation: "야외활동 회복", action: "봄 사진 교체, 가족형 문구 강화", price: "보합", content: "벚꽃, 산책, 가족 체험", risks: ["비", "미세먼지"], interpretation: "초등 가족 반응 증가" },
  { month: 5, season: "봄", level: "상", weekdaySignal: "가족 단위", targets: ["초등 가족", "영유아 가족"], keywords: ["어린이날", "어버이날"], operation: "가족 중심 달", action: "가족 패키지 강화", price: "연휴 중심 단가 유지", content: "가족 체험, 연휴", risks: ["날씨", "행사 집중"], interpretation: "가족 키워드 강화 권장" },
  { month: 6, season: "여름", level: "중", weekdaySignal: "대학엠티", targets: ["소규모 활동", "커플"], keywords: ["초여름", "활동적인 구간"], operation: "장마 전 구간", action: "단체 어트랙션", price: "보합", content: "어트랙션, 액티비티", risks: ["장마"], interpretation: "평일형 메시지 유효" },
  { month: 7, season: "여름", level: "최상", weekdaySignal: "전 세그먼트", targets: ["가족형", "커플형"], keywords: ["여름휴가 시작"], operation: "성수기 운영", action: "단가 최적화", price: "단가 유지", content: "수영/야외, 휴가", risks: ["장마", "폭염"], interpretation: "성수기 단가 방어 우선" },
  { month: 8, season: "여름", level: "최상", weekdaySignal: "전 세그먼트", targets: ["가족형", "그룹형"], keywords: ["여름휴가 절정"], operation: "성수기 운영", action: "리뷰/사진 최대 확보", price: "단가 유지", content: "활동감, 여름 경험", risks: ["폭염"], interpretation: "후기 축적 최우선" },
  { month: 9, season: "가을", level: "중", weekdaySignal: "커플", targets: ["초등 가족", "자연체류형"], keywords: ["가을 시작", "추석"], operation: "회복 구간", action: "가을 콘텐츠 전환", price: "보합", content: "초가을, 가족/커플", risks: ["태풍", "추석 편차"], interpretation: "가을 전환기 콘텐츠 필요" },
  { month: 10, season: "가을", level: "상", weekdaySignal: "전 세그먼트", targets: ["커플형", "가족형"], keywords: ["단풍", "야외활동"], operation: "가을 성수기", action: "대표 시즌 브랜딩 강화", price: "단가 유지", content: "단풍, 산책, 야외경험", risks: ["주말 몰림"], interpretation: "대표 시즌 키워드 강화" },
  { month: 11, season: "가을", level: "중상", weekdaySignal: "커플", targets: ["자연체류형", "프리랜서형"], keywords: ["늦가을", "불멍", "조용한 쉼"], operation: "감성보다 깊게 쉬는 경험", action: "평일쉼 상품, 불멍 강조", price: "보합/패키지", content: "야간사진, 불멍, 온기", risks: ["한파 시작"], interpretation: "평일 반응은 자연체류형이 강함" },
  { month: 12, season: "겨울", level: "중", weekdaySignal: "직장인 모임", targets: ["커플", "자연체류형"], keywords: ["연말", "소모임"], operation: "송년 시즌", action: "소규모 모임형/커플형 운영", price: "보합", content: "연말 감성, 불멍", risks: ["한파", "예약 편차"], interpretation: "연말 소모임 수요 반영" }
];

const DEMAND_AI_SIGNALS = [
  { keyword: "조용한 쉼", segment: "자연체류형", frequency: 12, signal: "조용함, 불멍, 쉬기 좋음", proposal: "11월~2월 자연체류형 메시지 강화" },
  { keyword: "아이와 함께", segment: "초등 가족", frequency: 8, signal: "체험, 안전", proposal: "4~5월 가족형 키워드 보강" }
];

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".otf": "font/otf",
  ".js": "application/javascript; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".geojson": "application/geo+json; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
};

const trafficKeyFields = [
  "naverClientId",
  "naverClientSecret",
  "ncpApihubClientId",
  "ncpApihubClientSecret",
  "searchadApiKey",
  "searchadSecretKey",
  "searchadCustomerId"
];
const trafficConnectionChecks = createTrafficConnectionChecks({
  filePath: path.join(CONFIG_DIR, "traffic_api_verification.json"),
  readKeys: readTrafficKeys
});

function maskSecret(value) {
  const text = String(value || "");
  if (!text) return "";
  if (text.length <= 6) return "*".repeat(text.length);
  return `${text.slice(0, 3)}${"*".repeat(Math.max(3, text.length - 6))}${text.slice(-3)}`;
}

function normalizeApiKey(value) {
  return String(value || "").replace(/\s+/g, "").trim();
}

async function readTrafficKeys() {
  let saved = {};
  try {
    saved = JSON.parse((await fsp.readFile(TRAFFIC_KEYS_FILE, "utf8")).replace(/^\uFEFF/, ""));
  } catch {
    saved = {};
  }

  return {
    datalabProvider: process.env.NAVER_DATALAB_PROVIDER !== undefined ? process.env.NAVER_DATALAB_PROVIDER
      : Object.hasOwn(saved, "datalabProvider") ? saved.datalabProvider : "developers",
    naverClientId: normalizeApiKey(process.env.NAVER_CLIENT_ID || saved.naverClientId || ""),
    naverClientSecret: normalizeApiKey(process.env.NAVER_CLIENT_SECRET || saved.naverClientSecret || ""),
    ncpApihubClientId: normalizeApiKey(process.env.NAVER_API_HUB_CLIENT_ID || saved.ncpApihubClientId || ""),
    ncpApihubClientSecret: normalizeApiKey(process.env.NAVER_API_HUB_CLIENT_SECRET || saved.ncpApihubClientSecret || ""),
    searchadApiKey: normalizeApiKey(process.env.NAVER_SEARCHAD_API_KEY || saved.searchadApiKey || ""),
    searchadSecretKey: normalizeApiKey(process.env.NAVER_SEARCHAD_SECRET_KEY || saved.searchadSecretKey || ""),
    searchadCustomerId: normalizeApiKey(process.env.NAVER_SEARCHAD_CUSTOMER_ID || saved.searchadCustomerId || "")
  };
}

function trafficKeyStatus(keys) {
  const datalab = resolveDatalabConnection(keys);
  const envFields = {
    datalabProvider: process.env.NAVER_DATALAB_PROVIDER !== undefined,
    naverClientId: Boolean(process.env.NAVER_CLIENT_ID),
    naverClientSecret: Boolean(process.env.NAVER_CLIENT_SECRET),
    ncpApihubClientId: Boolean(process.env.NAVER_API_HUB_CLIENT_ID),
    ncpApihubClientSecret: Boolean(process.env.NAVER_API_HUB_CLIENT_SECRET),
    searchadApiKey: Boolean(process.env.NAVER_SEARCHAD_API_KEY),
    searchadSecretKey: Boolean(process.env.NAVER_SEARCHAD_SECRET_KEY),
    searchadCustomerId: Boolean(process.env.NAVER_SEARCHAD_CUSTOMER_ID)
  };
  return {
    datalabProvider: datalab.provider,
    datalabProviderLabel: datalab.provider === "ncp_apihub" ? "네이버 클라우드 NAVER API HUB" : datalab.provider === "developers" ? "네이버 개발자센터 (기존)" : "연결 방식 확인 필요",
    datalabConfigured: datalab.configured,
    searchadConfigured: Boolean(keys.searchadApiKey && keys.searchadSecretKey && keys.searchadCustomerId),
    storage: {
      configDir: CONFIG_DIR,
      file: TRAFFIC_KEYS_FILE,
      persistent: HAS_RENDER_DISK || !isTmpDataPath(CONFIG_DIR),
      envOverride: Object.values(envFields).some(Boolean),
      datalabProviderEnvOverride: process.env.NAVER_DATALAB_PROVIDER !== undefined,
      envFields
    },
    fields: Object.fromEntries(
      trafficKeyFields.map((field) => [
        field,
        {
          configured: Boolean(keys[field]),
          masked: maskSecret(keys[field])
        }
      ])
    )
  };
}

async function trafficSettingsStatus() {
  const keys = await readTrafficKeys();
  return { ...trafficKeyStatus(keys), verification: await trafficConnectionChecks.status(keys) };
}

async function saveTrafficKeys(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)
    || Object.keys(payload).some(field => field !== "datalabProvider" && !trafficKeyFields.includes(field))
    || Object.hasOwn(payload, "datalabProvider") && !["developers", "ncp_apihub"].includes(payload.datalabProvider)
    || trafficKeyFields.some(field => Object.hasOwn(payload, field) && (typeof payload[field] !== "string" || payload[field].length > 4096))) {
    throw Object.assign(new Error("API 연결 방식과 입력 항목을 확인해 주세요."), { statusCode: 400, code: "TRAFFIC_KEYS_INVALID_REQUEST" });
  }
  await fsp.mkdir(CONFIG_DIR, { recursive: true });
  const current = await readTrafficKeys();
  const next = { ...current };
  if (Object.hasOwn(payload, "datalabProvider")) next.datalabProvider = payload.datalabProvider;

  for (const field of trafficKeyFields) {
    if (Object.prototype.hasOwnProperty.call(payload, field)) {
      const value = normalizeApiKey(payload[field]);
      if (value) next[field] = value;
    }
  }

  await fsp.writeFile(TRAFFIC_KEYS_FILE, JSON.stringify(next, null, 2), { encoding: "utf8", mode: 0o600 });
  return trafficSettingsStatus();
}

function emptyLocationCardRequests() {
  return {
    schemaVersion: 1,
    updatedAt: "",
    requests: {}
  };
}

async function readLocationCardRequests() {
  try {
    const parsed = JSON.parse((await fsp.readFile(LOCATION_CARD_REQUESTS_FILE, "utf8")).replace(/^\uFEFF/, ""));
    return {
      ...emptyLocationCardRequests(),
      ...parsed,
      requests: parsed.requests || {}
    };
  } catch {
    return emptyLocationCardRequests();
  }
}

function locationCandidateKey(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/\s+/g, "")
    .toLowerCase();
}

function sanitizeLocationRequestText(value, max = 240) {
  return String(value || "").normalize("NFKC").replace(/\s+/g, " ").trim().slice(0, max);
}

function sanitizeLocationRequestNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function sanitizeLocationRequestEvidence(value = {}) {
  const sampleCompanies = Array.isArray(value.sampleCompanies)
    ? value.sampleCompanies.map((item) => sanitizeLocationRequestText(item, 80)).filter(Boolean).slice(0, 8)
    : [];
  return {
    itemCount: sanitizeLocationRequestNumber(value.itemCount),
    regionCount: sanitizeLocationRequestNumber(value.regionCount),
    salesSupply: sanitizeLocationRequestNumber(value.salesSupply),
    salesComplete: value.salesComplete === true,
    salesRate: value.salesComplete === true && Number.isFinite(value.salesRate) ? value.salesRate : null,
    salesSold: sanitizeLocationRequestNumber(value.salesSold),
    targetCount: sanitizeLocationRequestNumber(value.targetCount),
    searchVolume: sanitizeLocationRequestNumber(value.searchVolume),
    platformGap: sanitizeLocationRequestNumber(value.platformGap),
    sampleCompanies
  };
}

function publicLocationCardRequests(store = emptyLocationCardRequests()) {
  const requests = store.requests || {};
  return {
    schemaVersion: store.schemaVersion || 1,
    updatedAt: store.updatedAt || "",
    requests,
    items: Object.values(requests).sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")))
  };
}

function emptyLocationScoreOverrides() {
  return {
    schemaVersion: 1,
    updatedAt: "",
    overrides: {}
  };
}

function locationScoreOverrideKey(value = "") {
  return String(value || "")
    .normalize("NFKC")
    .replace(/\s+/g, "")
    .toLowerCase()
    .slice(0, 120);
}

function sanitizeLocationScoreOverrideText(value, max = 240) {
  return String(value || "").normalize("NFKC").replace(/\s+/g, " ").trim().slice(0, max);
}

async function readLocationScoreOverrides() {
  try {
    const parsed = JSON.parse((await fsp.readFile(LOCATION_SCORE_OVERRIDES_FILE, "utf8")).replace(/^\uFEFF/, ""));
    return {
      ...emptyLocationScoreOverrides(),
      ...parsed,
      overrides: parsed.overrides || {}
    };
  } catch {
    return emptyLocationScoreOverrides();
  }
}

function publicLocationScoreOverrides(store = emptyLocationScoreOverrides()) {
  const overrides = store.overrides || {};
  return {
    schemaVersion: store.schemaVersion || 1,
    updatedAt: store.updatedAt || "",
    overrides,
    items: Object.values(overrides).sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")))
  };
}

async function writeLocationScoreOverrides(store = emptyLocationScoreOverrides()) {
  await fsp.mkdir(CONFIG_DIR, { recursive: true });
  const tempPath = `${LOCATION_SCORE_OVERRIDES_FILE}.${process.pid}.tmp`;
  await fsp.writeFile(tempPath, JSON.stringify(store, null, 2), "utf8");
  await fsp.rename(tempPath, LOCATION_SCORE_OVERRIDES_FILE);
}

async function saveLocationScoreOverride(payload = {}, session = {}) {
  const key = locationScoreOverrideKey(payload.key || payload.regionKey || payload.groupKey || payload.searchKeyword);
  if (!key) {
    const error = new Error("보정할 지역 키가 없습니다.");
    error.statusCode = 400;
    throw error;
  }
  const now = new Date().toISOString();
  const store = await readLocationScoreOverrides();
  const current = store.overrides[key] || {};
  const history = Array.isArray(current.history) ? current.history.slice(-29) : [];
  const shouldClear = payload.active === false || payload.clear === true;
  const scoreRaw = payload.scoreOverride ?? payload.overrideScore ?? payload.locationScoreOverride;
  const deltaRaw = payload.scoreDelta ?? payload.adjustmentDelta ?? payload.locationScoreAdjustment;
  const score = String(scoreRaw ?? "").trim() ? Number(scoreRaw) : NaN;
  const delta = String(deltaRaw ?? "").trim() ? Number(deltaRaw) : NaN;
  const hasScore = Number.isFinite(score);
  const hasDelta = Number.isFinite(delta);
  if (!shouldClear && !hasScore && !hasDelta) {
    const error = new Error("보정 점수 또는 보정 폭을 입력하세요.");
    error.statusCode = 400;
    throw error;
  }
  const next = {
    ...current,
    key,
    type: sanitizeLocationScoreOverrideText(payload.type || payload.subjectType || current.type || "region", 40),
    regionKey: sanitizeLocationScoreOverrideText(payload.regionKey || current.regionKey || "", 120),
    groupKey: sanitizeLocationScoreOverrideText(payload.groupKey || current.groupKey || "", 120),
    searchKeyword: sanitizeLocationScoreOverrideText(payload.searchKeyword || current.searchKeyword || "", 120),
    label: sanitizeLocationScoreOverrideText(payload.label || payload.searchKeyword || current.label || key, 120),
    active: !shouldClear,
    scoreOverride: !shouldClear && hasScore ? Math.max(0, Math.min(100, Math.round(score))) : null,
    scoreDelta: !shouldClear && !hasScore && hasDelta ? Math.max(-40, Math.min(40, Math.round(delta))) : null,
    note: shouldClear ? "" : sanitizeLocationScoreOverrideText(payload.note, 500),
    updatedAt: now,
    updatedBy: sanitizeLocationScoreOverrideText(session.username || session.memberId || "admin", 80),
    history: [
      ...history,
      {
        at: now,
        action: shouldClear ? "clear" : "save",
        scoreOverride: !shouldClear && hasScore ? Math.max(0, Math.min(100, Math.round(score))) : null,
        scoreDelta: !shouldClear && !hasScore && hasDelta ? Math.max(-40, Math.min(40, Math.round(delta))) : null,
        note: shouldClear ? "" : sanitizeLocationScoreOverrideText(payload.note, 240),
        by: sanitizeLocationScoreOverrideText(session.username || session.memberId || "admin", 80)
      }
    ]
  };
  store.overrides[key] = next;
  store.updatedAt = now;
  await writeLocationScoreOverrides(store);
  return publicLocationScoreOverrides(store);
}

async function saveLocationCardRequest(payload = {}) {
  const allowed = new Set(["requested", "temporary", "ignored", "linked"]);
  const status = allowed.has(payload.status) ? payload.status : "requested";
  const keyword = sanitizeLocationRequestText(payload.keyword || payload.searchKeyword || payload.query, 120);
  const regionBase = sanitizeLocationRequestText(payload.regionBase || payload.region, 80);
  const key = locationCandidateKey(payload.key || regionBase || keyword) || `candidate_${stableHash(keyword || Date.now())}`;
  const now = new Date().toISOString();
  const store = await readLocationCardRequests();
  const current = store.requests[key] || {};
  const history = Array.isArray(current.history) ? current.history.slice(-19) : [];
  const next = {
    ...current,
    key,
    keyword,
    regionBase,
    searchKeyword: sanitizeLocationRequestText(payload.searchKeyword || keyword, 120),
    status,
    relatedRegion: sanitizeLocationRequestText(payload.relatedRegion, 120),
    note: sanitizeLocationRequestText(payload.note, 500),
    runId: sanitizeLocationRequestText(payload.runId, 120),
    activeKeyword: sanitizeLocationRequestText(payload.activeKeyword, 120),
    evidence: sanitizeLocationRequestEvidence(payload.evidence),
    firstSeenAt: current.firstSeenAt || now,
    updatedAt: now,
    history: [
      ...history,
      {
        status,
        relatedRegion: sanitizeLocationRequestText(payload.relatedRegion, 120),
        note: sanitizeLocationRequestText(payload.note, 240),
        at: now
      }
    ]
  };

  store.requests[key] = next;
  store.updatedAt = now;
  await fsp.mkdir(CONFIG_DIR, { recursive: true });
  const tempPath = `${LOCATION_CARD_REQUESTS_FILE}.${process.pid}.tmp`;
  await fsp.writeFile(tempPath, JSON.stringify(store, null, 2), "utf8");
  await fsp.rename(tempPath, LOCATION_CARD_REQUESTS_FILE);
  return publicLocationCardRequests(store);
}

function sanitizeMemberText(value, max = 240) {
  return String(value || "").normalize("NFKC").replace(/\s+/g, " ").trim().slice(0, max);
}

function normalizeLoginId(value = "") {
  return sanitizeMemberText(value, 80).toLowerCase();
}

function emptyB2BMemberStore() {
  return {
    schemaVersion: 1,
    updatedAt: "",
    members: []
  };
}

async function readB2BMemberStore() {
  for (const file of [B2B_MEMBERS_FILE, LEGACY_B2B_MEMBERS_FILE]) {
    try {
      const parsed = JSON.parse((await fsp.readFile(file, "utf8")).replace(/^\uFEFF/, ""));
      return {
        ...emptyB2BMemberStore(),
        ...parsed,
        members: Array.isArray(parsed.members) ? parsed.members : []
      };
    } catch {
      // Try the next known location before falling back to an empty store.
    }
  }
  return emptyB2BMemberStore();
}

async function writeB2BMemberStore(store) {
  await fsp.mkdir(CUSTOMER_DB_DIR, { recursive: true });
  const next = {
    ...emptyB2BMemberStore(),
    ...store,
    updatedAt: new Date().toISOString(),
    members: Array.isArray(store.members) ? store.members : []
  };
  const tempPath = `${B2B_MEMBERS_FILE}.${process.pid}.tmp`;
  await fsp.writeFile(tempPath, JSON.stringify(next, null, 2), "utf8");
  await fsp.rename(tempPath, B2B_MEMBERS_FILE);
  return next;
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("base64url")) {
  const digest = crypto.pbkdf2Sync(String(password || ""), salt, PASSWORD_HASH_ITERATIONS, 32, "sha256").toString("base64url");
  return `pbkdf2_sha256$${PASSWORD_HASH_ITERATIONS}$${salt}$${digest}`;
}

function verifyPassword(password, storedHash = "") {
  const parts = String(storedHash || "").split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2_sha256") return false;
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations < 10000) return false;
  const expected = Buffer.from(parts[3]);
  const actual = Buffer.from(crypto.pbkdf2Sync(String(password || ""), parts[2], iterations, 32, "sha256").toString("base64url"));
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function normalizeOwnershipStatus(value = "") {
  const text = String(value || "").trim();
  if (["owned", "보유", "own"].includes(text)) return "owned";
  if (["planning", "준비중", "준비 중", "plan"].includes(text)) return "planning";
  if (["agency", "대행사", "컨설턴트"].includes(text)) return "agency";
  return "none";
}

function ownershipStatusLabel(value = "") {
  return {
    owned: "숙박업소 보유",
    planning: "오픈 준비 중",
    none: "미보유/투자 검토",
    agency: "대행사/컨설턴트"
  }[normalizeOwnershipStatus(value)] || "미보유/투자 검토";
}

function memberProfileFromPayload(payload = {}) {
  return {
    displayName: "",
    phone: sanitizeMemberText(payload.phone, 40),
    email: sanitizeMemberText(payload.email, 120),
    companyName: sanitizeMemberText(payload.companyName, 120),
    ownershipStatus: normalizeOwnershipStatus(payload.ownershipStatus || payload.hasGlamping),
    ownershipStatusLabel: ownershipStatusLabel(payload.ownershipStatus || payload.hasGlamping),
    glampingName: "",
    address: "",
    naverPlaceUrl: "",
    naverBookingUrl: "",
    roomCount: 0,
    otaChannels: [],
    note: "",
    adminReviewStatus: "pending",
    adminReviewLabel: "관리자 검토 대기"
  };
}

function normalizeB2BAccountType(value = "") {
  const text = String(value || "").trim().toLowerCase();
  if (["demo", "test", "internal"].includes(text)) return text;
  return "member";
}

function normalizeB2BMemberStatus(value = "") {
  return String(value || "").trim().toLowerCase() === "disabled" ? "disabled" : "active";
}

function normalizeB2BMemberDailyLimit(value, fallback = B2B_MEMBER_DAILY_SEARCH_LIMIT) {
  if (value === null || value === "" || value === undefined) return fallback;
  const number = Math.round(Number(value));
  if (!Number.isFinite(number)) return fallback;
  if (number <= 0) return 0;
  return Math.max(1, Math.min(B2B_MEMBER_MAX_DAILY_SEARCH_LIMIT, number));
}

function normalizeB2BMemberPolicy(policy = {}, accountType = "member") {
  const type = normalizeB2BAccountType(accountType);
  const defaultUnlimited = ["demo", "test", "internal"].includes(type);
  const dailySearchLimit = normalizeB2BMemberDailyLimit(
    policy.dailySearchLimit,
    defaultUnlimited ? 0 : B2B_MEMBER_DAILY_SEARCH_LIMIT
  );
  const expandedSearchAllowed = defaultUnlimited || policy.expandedSearchAllowed === true;
  const limited = dailySearchLimit > 0;
  return {
    dailySearchLimit,
    expandedSearchAllowed,
    limited,
    dailyLimit: limited ? dailySearchLimit : null,
    allowedRankRange: expandedSearchAllowed ? B2B_MEMBER_EXPANDED_RANK_RANGE : B2B_MEMBER_ALLOWED_RANK_RANGE,
    expandedAllowed: expandedSearchAllowed
  };
}

function publicB2BMemberPolicy(member = {}) {
  return normalizeB2BMemberPolicy(member.policy || {}, member.accountType || "member");
}

function publicB2BMemberAdminPolicyHistory(member = {}) {
  return (Array.isArray(member.adminPolicyHistory) ? member.adminPolicyHistory : [])
    .slice(-20)
    .reverse()
    .map((entry) => {
      const accountType = normalizeB2BAccountType(entry.accountType || member.accountType || "member");
      return {
        changedAt: entry.changedAt || "",
        adminUsername: entry.adminUsername || "",
        accountType,
        status: normalizeB2BMemberStatus(entry.status || member.status || "active"),
        policy: normalizeB2BMemberPolicy(entry.policy || {}, accountType)
      };
    });
}

function publicB2BMember(member = {}) {
  const profile = member.profile || {};
  const consents = member.consents || {};
  return {
    memberId: member.memberId || "",
    username: member.username || "",
    role: USER_ROLES.b2b,
    accountType: normalizeB2BAccountType(member.accountType || "member"),
    status: normalizeB2BMemberStatus(member.status || "active"),
    createdAt: member.createdAt || "",
    updatedAt: member.updatedAt || "",
    lastLoginAt: member.lastLoginAt || "",
    searchCount: Number(member.searchCount || 0),
    policy: publicB2BMemberPolicy(member),
    consents: {
      termsVersion: consents.termsVersion || "",
      privacyVersion: consents.privacyVersion || "",
      marketingAccepted: Boolean(consents.marketingAccepted),
      marketingVersion: consents.marketingVersion || "",
      marketingAcceptedAt: consents.marketingAcceptedAt || "",
      acceptedAt: consents.acceptedAt || ""
    },
    profile: {
      ...profile,
      ownershipStatusLabel: profile.ownershipStatusLabel || ownershipStatusLabel(profile.ownershipStatus)
    },
    adminPolicyHistory: publicB2BMemberAdminPolicyHistory(member)
  };
}

function isConsentAccepted(value) {
  return /^(1|true|on|yes|agree|accepted)$/i.test(String(value || "").trim());
}

function signupUsernameError(username) {
  if (!/^[a-z0-9._@-]{4,80}$/i.test(username)) return "아이디는 영문, 숫자, 이메일 형식으로 4자 이상 입력하세요.";
  if (username === normalizeLoginId(ADMIN_USERNAME) || username === normalizeLoginId(B2B_USERNAME)) return "예약된 아이디는 사용할 수 없습니다.";
  return "";
}

function signupPasswordError(password = "") {
  if (password.length < 8 || password.length > 120) return "비밀번호는 8자 이상 입력하세요.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password) || !(/[A-Z]/.test(password) || /[^A-Za-z0-9]/.test(password))) {
    return "비밀번호는 영문과 숫자를 포함하고, 대문자 또는 특수문자를 포함해야 합니다.";
  }
  return "";
}

async function checkSignupUsernameAvailability(value = "") {
  const username = normalizeLoginId(value);
  const formatError = signupUsernameError(username);
  if (formatError) return { username, available: false, checked: true, message: formatError };
  const store = await readB2BMemberStore();
  const exists = store.members.some((member) => normalizeLoginId(member.username) === username);
  return {
    username,
    available: !exists,
    checked: true,
    message: exists ? "이미 가입된 아이디입니다." : "사용 가능한 아이디입니다."
  };
}

function validateSignupPayload(payload = {}) {
  const username = normalizeLoginId(payload.username || payload.loginId);
  const password = String(payload.password || "");
  const passwordConfirm = String(payload.passwordConfirm || payload.confirmPassword || "");
  const phone = sanitizeMemberText(payload.phone, 40);
  const email = sanitizeMemberText(payload.email, 120);
  const usernameError = signupUsernameError(username);
  if (usernameError) {
    const error = new Error(usernameError);
    error.statusCode = 400;
    throw error;
  }
  const passwordError = signupPasswordError(password);
  if (passwordError) {
    const error = new Error(passwordError);
    error.statusCode = 400;
    throw error;
  }
  if (password !== passwordConfirm) {
    const error = new Error("비밀번호 확인이 일치하지 않습니다.");
    error.statusCode = 400;
    throw error;
  }
  if (!phone) {
    const error = new Error("연락처를 입력하세요.");
    error.statusCode = 400;
    throw error;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const error = new Error("이메일을 올바르게 입력하세요.");
    error.statusCode = 400;
    throw error;
  }
  if (!isConsentAccepted(payload.agreeTerms)) {
    const error = new Error("이용약관 동의가 필요합니다.");
    error.statusCode = 400;
    throw error;
  }
  if (!isConsentAccepted(payload.agreePrivacy)) {
    const error = new Error("개인정보 수집 및 이용 동의가 필요합니다.");
    error.statusCode = 400;
    throw error;
  }
  if (!isConsentAccepted(payload.confirmAge)) {
    const error = new Error("만 14세 이상 확인이 필요합니다.");
    error.statusCode = 400;
    throw error;
  }
  return { username, password };
}

function consentRecordFromRequest(req, acceptedAt, payload = {}) {
  const userAgent = String(req?.headers?.["user-agent"] || "");
  const marketingAccepted = isConsentAccepted(payload.agreeMarketing);
  return {
    termsAccepted: true,
    termsVersion: TERMS_VERSION,
    privacyAccepted: true,
    privacyVersion: PRIVACY_VERSION,
    marketingAccepted,
    marketingVersion: marketingAccepted ? MARKETING_CONSENT_VERSION : "",
    marketingAcceptedAt: marketingAccepted ? acceptedAt : "",
    ageConfirmed: true,
    acceptedAt,
    ipHash: req ? clientIpHash(req) : "",
    userAgentHash: userAgent ? crypto.createHash("sha256").update(`ua:${userAgent}`).digest("hex") : ""
  };
}

async function registerB2BMember(...args) {
  return sharedWrite(() => registerB2BMemberUnlocked(...args));
}

async function registerB2BMemberUnlocked(payload = {}, context = {}) {
  const { username, password } = validateSignupPayload(payload);
  const store = await readB2BMemberStore();
  if (store.members.some((member) => normalizeLoginId(member.username) === username)) {
    const error = new Error("이미 가입된 아이디입니다.");
    error.statusCode = 409;
    throw error;
  }
  const now = new Date().toISOString();
  const member = {
    memberId: `m_${crypto.randomBytes(9).toString("base64url")}`,
    username,
    passwordHash: hashPassword(password),
    role: USER_ROLES.b2b,
    accountType: "member",
    status: "active",
    createdAt: now,
    updatedAt: now,
    lastLoginAt: "",
    searchCount: 0,
    policy: normalizeB2BMemberPolicy({}, "member"),
    consents: { ...consentRecordFromRequest(context.req, now, payload), ...(context.insightConsent ? { ...context.insightConsent, source: 'insight' } : {}) },
    profile: memberProfileFromPayload(payload)
  };
  store.members.push(member);
  await writeB2BMemberStore(store);
  return { ...publicB2BMember(member), passwordHash: member.passwordHash };
}

async function authenticateB2BMember(...args) {
  return sharedWrite(() => authenticateB2BMemberUnlocked(...args));
}

async function authenticateB2BMemberUnlocked(username, password) {
  const normalized = normalizeLoginId(username);
  if (!normalized) return null;
  const store = await readB2BMemberStore();
  const member = store.members.find((item) => normalizeLoginId(item.username) === normalized);
  if (!member || member.status === "disabled" || !verifyPassword(password, member.passwordHash)) return null;
  member.lastLoginAt = new Date().toISOString();
  member.updatedAt = member.updatedAt || member.lastLoginAt;
  await writeB2BMemberStore(store);
  return {
    ...publicB2BMember(member),
    roleLabel: userRoleLabel(USER_ROLES.b2b)
  };
}

function emptyB2BSearchHistoryStore() {
  return {
    schemaVersion: 1,
    updatedAt: "",
    entries: []
  };
}

async function readB2BSearchHistoryStore() {
  for (const file of [B2B_SEARCH_HISTORY_FILE, LEGACY_B2B_SEARCH_HISTORY_FILE]) {
    try {
      const parsed = JSON.parse((await fsp.readFile(file, "utf8")).replace(/^\uFEFF/, ""));
      return {
        ...emptyB2BSearchHistoryStore(),
        ...parsed,
        entries: Array.isArray(parsed.entries) ? parsed.entries : []
      };
    } catch {
      // Try the next known location before falling back to an empty store.
    }
  }
  return emptyB2BSearchHistoryStore();
}

async function writeB2BSearchHistoryStore(store) {
  await fsp.mkdir(CUSTOMER_DB_DIR, { recursive: true });
  const next = {
    ...emptyB2BSearchHistoryStore(),
    ...store,
    updatedAt: new Date().toISOString(),
    entries: Array.isArray(store.entries) ? store.entries : []
  };
  const tempPath = `${B2B_SEARCH_HISTORY_FILE}.${process.pid}.tmp`;
  await fsp.writeFile(tempPath, JSON.stringify(next, null, 2), "utf8");
  await fsp.rename(tempPath, B2B_SEARCH_HISTORY_FILE);
  return next;
}

function emptyB2BInterestLodgeStore() {
  return {
    schemaVersion: 1,
    updatedAt: "",
    accounts: {}
  };
}

function b2bInterestLodgeOwnerKey(session = {}) {
  const memberId = sanitizeMemberText(session.memberId, 120);
  if (memberId) return `member:${memberId}`;
  const username = normalizeLoginId(session.username);
  return username ? `username:${username}` : "";
}

function sanitizeInterestLodgeNumberText(value) {
  const numeric = Number(String(value ?? "").replace(/,/g, "").replace(/[^\d.]/g, ""));
  return Number.isFinite(numeric) && numeric > 0 ? String(Math.round(numeric)) : "";
}

function stableB2BInterestLodgeId(lodge = {}) {
  const existing = sanitizeMemberText(lodge.id, 120);
  if (existing) return existing;
  const basis = [
    lodge.lodgingName,
    lodge.savedAt,
    lodge.collectedAt,
    lodge.roomCount,
    lodge.roomType
  ].filter(Boolean).join("|");
  const hash = crypto.createHash("sha256").update(String(basis || Date.now())).digest("base64url").slice(0, 18);
  return `interest-${hash}`;
}

function sanitizeB2BInterestLodgeSegment(row = {}) {
  return {
    type: sanitizeMemberText(row.type || row.roomType, 80),
    count: sanitizeInterestLodgeNumberText(row.count ?? row.roomCount),
    weekdayPrice: sanitizeInterestLodgeNumberText(row.weekdayPrice),
    fridayPrice: sanitizeInterestLodgeNumberText(row.fridayPrice),
    saturdayPrice: sanitizeInterestLodgeNumberText(row.saturdayPrice),
    sundayPrice: sanitizeInterestLodgeNumberText(row.sundayPrice)
  };
}

function b2bInterestLodgeSegmentHasInput(row = {}) {
  return Boolean(
    sanitizeMemberText(row.type, 80) ||
    sanitizeInterestLodgeNumberText(row.count) ||
    sanitizeInterestLodgeNumberText(row.weekdayPrice) ||
    sanitizeInterestLodgeNumberText(row.fridayPrice) ||
    sanitizeInterestLodgeNumberText(row.saturdayPrice) ||
    sanitizeInterestLodgeNumberText(row.sundayPrice)
  );
}

function sanitizeManualCorrectionRoomSegments(value = []) {
  return (Array.isArray(value) ? value : [])
    .map((row) => sanitizeB2BInterestLodgeSegment(row))
    .filter((row) => b2bInterestLodgeSegmentHasInput(row));
}

function manualCorrectionRoomSegments(correction = {}) {
  if (!correction || correction.active === false) return [];
  return sanitizeManualCorrectionRoomSegments(correction.roomSegments);
}

function manualCorrectionRoomSegmentTotal(correction = {}) {
  return manualCorrectionRoomSegments(correction)
    .reduce((sum, row) => sum + Number(row.count || 0), 0);
}

function sanitizeManualCorrectionMeta(payload = {}) {
  const enumValue = (value, allowed) => {
    const clean = sanitizeMemberText(value, 24);
    return allowed.includes(clean) ? clean : "";
  };
  const list = (value, limit = 12, max = 40) => {
    const source = Array.isArray(value)
      ? value
      : String(value || "").split(/\s*(?:,|·|ㆍ|\||\n|\r)\s*/);
    return boundedUnique(
      source.map((item) => sanitizeMemberText(item, max)).filter(Boolean),
      limit
    );
  };
  return {
    regionOverride: sanitizeMemberText(payload.regionOverride, 80),
    channelNote: sanitizeMemberText(payload.channelNote, 180),
    couponNote: sanitizeMemberText(payload.couponNote, 180),
    naverBookingStatus: enumValue(payload.naverBookingStatus, ["visible", "hidden", "unknown"]),
    otaChannels: list(payload.otaChannels, 8, 40),
    facilityTags: list(payload.facilityTags, 12, 40),
    couponVisible: enumValue(payload.couponVisible, ["visible", "hidden", "unknown"]),
    couponNames: sanitizeMemberText(payload.couponNames, 180)
  };
}

function manualCorrectionMetaHasValue(correction = {}) {
  const meta = sanitizeManualCorrectionMeta(correction);
  return Boolean(
    meta.regionOverride ||
    meta.channelNote ||
    meta.couponNote ||
    meta.naverBookingStatus ||
    meta.otaChannels.length ||
    meta.facilityTags.length ||
    meta.couponVisible ||
    meta.couponNames
  );
}

function manualCorrectionLodgingBasisTotal(correction = {}) {
  if (!correction || correction.active === false) return 0;
  const explicit = Number(correction.lodgingBasisTotal);
  if (Number.isFinite(explicit) && explicit > 0) return Math.round(explicit);
  const segmentTotal = manualCorrectionRoomSegmentTotal(correction);
  return segmentTotal > 0 ? Math.round(segmentTotal) : 0;
}

function sanitizeB2BInterestLodge(lodge = {}) {
  const now = new Date().toISOString();
  const roomSegments = (Array.isArray(lodge.roomSegments) ? lodge.roomSegments : [])
    .map((row) => sanitizeB2BInterestLodgeSegment(row))
    .filter((row) => b2bInterestLodgeSegmentHasInput(row))
    .slice(0, B2B_INTEREST_LODGE_SEGMENT_LIMIT);
  const verifiedRoomSegments = (Array.isArray(lodge.verifiedRoomSegments) ? lodge.verifiedRoomSegments : [])
    .map((row) => sanitizeB2BInterestLodgeSegment(row))
    .filter((row) => b2bInterestLodgeSegmentHasInput(row))
    .slice(0, B2B_INTEREST_LODGE_SEGMENT_LIMIT);
  const segmentTotal = roomSegments.reduce((sum, row) => sum + Number(row.count || 0), 0);
  const firstSegment = roomSegments[0] || {};
  const roomType = sanitizeMemberText(
    lodge.roomType || roomSegments.map((row) => row.type).filter(Boolean).slice(0, 4).join(", "),
    120
  );
  const savedAt = sanitizeMemberText(lodge.savedAt, 40) || now;
  const registeredAt = sanitizeMemberText(lodge.registeredAt, 40) || savedAt;
  return {
    id: stableB2BInterestLodgeId(lodge),
    lodgingName: sanitizeMemberText(lodge.lodgingName, 100),
    roomCount: sanitizeInterestLodgeNumberText(lodge.roomCount) || (segmentTotal > 0 ? String(segmentTotal) : ""),
    roomType,
    dayUseCount: sanitizeInterestLodgeNumberText(lodge.dayUseCount),
    weekdayPrice: sanitizeInterestLodgeNumberText(lodge.weekdayPrice) || firstSegment.weekdayPrice || "",
    fridayPrice: sanitizeInterestLodgeNumberText(lodge.fridayPrice) || firstSegment.fridayPrice || "",
    saturdayPrice: sanitizeInterestLodgeNumberText(lodge.saturdayPrice) || firstSegment.saturdayPrice || "",
    sundayPrice: sanitizeInterestLodgeNumberText(lodge.sundayPrice) || firstSegment.sundayPrice || "",
    roomSegments,
    facilities: sanitizeMemberText(lodge.facilities, 220),
    naverConnected: lodge.naverConnected === true,
    otaConnected: lodge.otaConnected === true,
    savedAt,
    registeredAt,
    collectedAt: sanitizeMemberText(lodge.collectedAt, 40),
    collectionRunId: sanitizeMemberText(lodge.collectionRunId, 120),
    collectionSource: sanitizeMemberText(lodge.collectionSource, 80),
    collectionStatus: sanitizeMemberText(lodge.collectionStatus, 260),
    collectionPrecisionGrade: sanitizeMemberText(lodge.collectionPrecisionGrade, 12),
    collectionPrecisionLabel: sanitizeMemberText(lodge.collectionPrecisionLabel, 80),
    collectionPrecisionTone: sanitizeMemberText(lodge.collectionPrecisionTone, 20),
    collectionPrecisionScore: Math.max(0, Math.min(100, Math.round(Number(lodge.collectionPrecisionScore) || 0))),
    collectionPrecisionReasons: (Array.isArray(lodge.collectionPrecisionReasons) ? lodge.collectionPrecisionReasons : [])
      .map((item) => sanitizeMemberText(item, 120))
      .filter(Boolean)
      .slice(0, 5),
    collectionPrecisionWarnings: (Array.isArray(lodge.collectionPrecisionWarnings) ? lodge.collectionPrecisionWarnings : [])
      .map((item) => sanitizeMemberText(item, 120))
      .filter(Boolean)
      .slice(0, 5),
    collectionBasis: sanitizeMemberText(lodge.collectionBasis, 260),
    verifiedCorrectionApplied: lodge.verifiedCorrectionApplied === true,
    verifiedLodgingBasisTotal: sanitizeInterestLodgeNumberText(lodge.verifiedLodgingBasisTotal),
    verifiedDayUseBasisTotal: sanitizeInterestLodgeNumberText(lodge.verifiedDayUseBasisTotal),
    verifiedCorrectionLabel: sanitizeMemberText(lodge.verifiedCorrectionLabel, 80),
    verifiedCorrectionSource: sanitizeMemberText(lodge.verifiedCorrectionSource, 80),
    verifiedCorrectionNote: sanitizeMemberText(lodge.verifiedCorrectionNote, 180),
    verifiedCorrectionUpdatedAt: sanitizeMemberText(lodge.verifiedCorrectionUpdatedAt, 40),
    verifiedRoomSegments,
    manualAdjusted: lodge.manualAdjusted === true,
    manualAdjustedAt: sanitizeMemberText(lodge.manualAdjustedAt, 40),
    searchRegion: sanitizeMemberText(lodge.searchRegion, 120),
    addressRegion: sanitizeMemberText(lodge.addressRegion, 120),
    regionBoundaryStatus: sanitizeMemberText(lodge.regionBoundaryStatus, 40),
    regionBoundaryLabel: sanitizeMemberText(lodge.regionBoundaryLabel, 120),
    regionBoundaryDetail: sanitizeMemberText(lodge.regionBoundaryDetail, 220),
    outsideSearchRegion: lodge.outsideSearchRegion === true,
    address: sanitizeMemberText(lodge.address, 220)
  };
}

function b2bInterestLodgeHasInput(lodge = {}) {
  return Boolean(
    sanitizeMemberText(lodge.lodgingName, 100) ||
    sanitizeInterestLodgeNumberText(lodge.roomCount) ||
    sanitizeMemberText(lodge.roomType, 120) ||
    sanitizeInterestLodgeNumberText(lodge.dayUseCount) ||
    sanitizeInterestLodgeNumberText(lodge.weekdayPrice) ||
    sanitizeInterestLodgeNumberText(lodge.fridayPrice) ||
    sanitizeInterestLodgeNumberText(lodge.saturdayPrice) ||
    sanitizeInterestLodgeNumberText(lodge.sundayPrice) ||
    (Array.isArray(lodge.roomSegments) && lodge.roomSegments.some((row) => b2bInterestLodgeSegmentHasInput(row))) ||
    (Array.isArray(lodge.verifiedRoomSegments) && lodge.verifiedRoomSegments.some((row) => b2bInterestLodgeSegmentHasInput(row)))
  );
}

async function readB2BInterestLodgeStore() {
  try {
    const parsed = JSON.parse((await fsp.readFile(B2B_INTEREST_LODGES_FILE, "utf8")).replace(/^\uFEFF/, ""));
    return {
      ...emptyB2BInterestLodgeStore(),
      ...parsed,
      accounts: parsed.accounts && typeof parsed.accounts === "object" ? parsed.accounts : {}
    };
  } catch {
    return emptyB2BInterestLodgeStore();
  }
}

async function writeB2BInterestLodgeStore(store = {}) {
  await fsp.mkdir(CUSTOMER_DB_DIR, { recursive: true });
  const next = {
    ...emptyB2BInterestLodgeStore(),
    ...store,
    updatedAt: new Date().toISOString(),
    accounts: store.accounts && typeof store.accounts === "object" ? store.accounts : {}
  };
  const tempPath = `${B2B_INTEREST_LODGES_FILE}.${process.pid}.tmp`;
  await fsp.writeFile(tempPath, JSON.stringify(next, null, 2), "utf8");
  await fsp.rename(tempPath, B2B_INTEREST_LODGES_FILE);
  return next;
}

async function publicB2BInterestLodgesForSession(session = {}) {
  const ownerKey = b2bInterestLodgeOwnerKey(session);
  if (!ownerKey) return { version: 2, interestLodges: [], updatedAt: "", storage: "customer_db" };
  const store = await readB2BInterestLodgeStore();
  const account = store.accounts[ownerKey] || {};
  const interestLodges = (Array.isArray(account.interestLodges) ? account.interestLodges : [])
    .map((lodge) => sanitizeB2BInterestLodge(lodge))
    .filter((lodge) => b2bInterestLodgeHasInput(lodge))
    .slice(0, B2B_INTEREST_LODGE_LIMIT);
  return {
    version: 2,
    interestLodges,
    updatedAt: account.updatedAt || store.updatedAt || "",
    storage: "customer_db"
  };
}

async function saveB2BInterestLodgesForSession(session = {}, payload = {}) {
  const ownerKey = b2bInterestLodgeOwnerKey(session);
  if (!ownerKey) {
    const error = new Error("관심숙소를 저장할 계정 정보가 필요합니다.");
    error.statusCode = 400;
    throw error;
  }
  const now = new Date().toISOString();
  const store = await readB2BInterestLodgeStore();
  const interestLodges = (Array.isArray(payload.interestLodges) ? payload.interestLodges : [])
    .map((lodge) => sanitizeB2BInterestLodge(lodge))
    .filter((lodge) => b2bInterestLodgeHasInput(lodge))
    .slice(0, B2B_INTEREST_LODGE_LIMIT);
  store.accounts = store.accounts && typeof store.accounts === "object" ? store.accounts : {};
  store.accounts[ownerKey] = {
    owner: {
      memberId: sanitizeMemberText(session.memberId, 120),
      username: normalizeLoginId(session.username),
      accountType: normalizeB2BAccountType(session.accountType || "")
    },
    updatedAt: now,
    interestLodges
  };
  await writeB2BInterestLodgeStore(store);
  return publicB2BInterestLodgesForSession(session);
}

function clientIpHash(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const raw = forwarded || req.socket?.remoteAddress || "";
  return raw ? crypto.createHash("sha256").update(`ip:${raw}`).digest("hex") : "";
}

function clientUserAgentHash(req) {
  const raw = String(req?.headers?.["user-agent"] || "");
  return raw ? crypto.createHash("sha256").update(`ua:${raw}`).digest("hex") : "";
}

function cleanupRequestRateLimits(now = Date.now()) {
  for (const [key, record] of requestRateLimits) {
    if (!record?.resetAt || record.resetAt <= now) requestRateLimits.delete(key);
  }
}

function requestRateLimitKey(req, scope = "default", identity = "") {
  const ipHash = clientIpHash(req) || "unknown";
  const owner = normalizeLoginId(identity) || "";
  return `${scope}:${owner}:${ipHash}`;
}

function requestRateLimitStatus(req, scope = "default", options = {}, identity = "") {
  const now = Date.now();
  cleanupRequestRateLimits(now);
  const limit = Math.max(1, Math.round(Number(options.limit || 30)));
  const windowMs = Math.max(1000, Math.round(Number(options.windowMs || 60 * 1000)));
  const key = requestRateLimitKey(req, scope, identity);
  const current = requestRateLimits.get(key);
  if (!current || current.resetAt <= now) {
    return { key, allowed: true, limit, remaining: limit, resetAt: now + windowMs, retryAfterSeconds: 0 };
  }
  const count = Number(current.count || 0);
  return {
    key,
    allowed: count < limit,
    limit,
    remaining: Math.max(0, limit - count),
    resetAt: current.resetAt,
    retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000))
  };
}

function assertRequestRateLimit(req, scope = "default", options = {}, identity = "") {
  const status = requestRateLimitStatus(req, scope, options, identity);
  if (!status.allowed) {
    const error = new Error(`요청이 잠시 많습니다. ${Math.ceil(status.retryAfterSeconds / 60)}분 후 다시 시도해 주세요.`);
    error.statusCode = 429;
    error.retryAfterSeconds = status.retryAfterSeconds;
    throw error;
  }
  const record = requestRateLimits.get(status.key) || { count: 0, resetAt: status.resetAt };
  record.count = Number(record.count || 0) + 1;
  record.resetAt = status.resetAt;
  requestRateLimits.set(status.key, record);
  return {
    ...status,
    remaining: Math.max(0, status.limit - record.count)
  };
}

function loginAttemptKey(req, username = "") {
  const loginId = normalizeLoginId(username) || "blank";
  const ipHash = clientIpHash(req) || "unknown";
  return `${loginId}:${ipHash}`;
}

function cleanupLoginAttempts(now = Date.now()) {
  for (const [key, attempt] of loginAttempts) {
    const lockedUntil = Number(attempt?.lockedUntil || 0);
    const lastFailedAt = Number(attempt?.lastFailedAt || attempt?.firstFailedAt || 0);
    const staleAfter = Math.max(lockedUntil, lastFailedAt) + LOGIN_FAILURE_WINDOW_MS + LOGIN_LOCK_MS;
    if (!Number.isFinite(staleAfter) || staleAfter <= now) loginAttempts.delete(key);
  }
}

function loginAttemptStatus(req, username = "") {
  const now = Date.now();
  cleanupLoginAttempts(now);
  const key = loginAttemptKey(req, username);
  const attempt = loginAttempts.get(key);
  if (!attempt) return { key, locked: false, retryAfterSeconds: 0, count: 0 };
  const lockedUntil = Number(attempt.lockedUntil || 0);
  if (lockedUntil > now) {
    return {
      key,
      locked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((lockedUntil - now) / 1000)),
      count: Number(attempt.count || 0)
    };
  }
  if (Number(attempt.firstFailedAt || 0) && now - Number(attempt.firstFailedAt || 0) > LOGIN_FAILURE_WINDOW_MS) {
    loginAttempts.delete(key);
    return { key, locked: false, retryAfterSeconds: 0, count: 0 };
  }
  return { key, locked: false, retryAfterSeconds: 0, count: Number(attempt.count || 0) };
}

function recordLoginFailure(req, username = "") {
  const now = Date.now();
  cleanupLoginAttempts(now);
  const key = loginAttemptKey(req, username);
  const previous = loginAttempts.get(key);
  const windowExpired = !previous?.firstFailedAt || now - Number(previous.firstFailedAt || 0) > LOGIN_FAILURE_WINDOW_MS;
  const attempt = windowExpired
    ? { firstFailedAt: now, count: 0, lockedUntil: 0 }
    : { ...previous };
  attempt.count = Number(attempt.count || 0) + 1;
  attempt.lastFailedAt = now;
  if (attempt.count >= LOGIN_FAILURE_LIMIT) {
    attempt.lockedUntil = now + LOGIN_LOCK_MS;
  }
  loginAttempts.set(key, attempt);
  return loginAttemptStatus(req, username);
}

function clearLoginFailures(req, username = "") {
  loginAttempts.delete(loginAttemptKey(req, username));
}

function loginLockMessage(status = {}) {
  const seconds = Math.max(1, Number(status.retryAfterSeconds || Math.ceil(LOGIN_LOCK_MS / 1000)));
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  return `로그인 시도가 많습니다. ${minutes}분 후 다시 시도하세요.`;
}

function loginLockHeaders(status = {}) {
  if (!status.locked) return {};
  return { "Retry-After": String(Math.max(1, Number(status.retryAfterSeconds || Math.ceil(LOGIN_LOCK_MS / 1000)))) };
}

function publicB2BSearchHistoryEntry(entry = {}) {
  return {
    id: entry.id || "",
    runId: entry.runId || "",
    keyword: entry.keyword || "",
    clientRequestId: entry.clientRequestId || "",
    runLabel: entry.runLabel || "",
    regionLabel: entry.regionLabel || "",
    checkIn: entry.checkIn || "",
    checkOut: entry.checkOut || "",
    detailRankRanges: entry.detailRankRanges || "",
    collectionMode: entry.collectionMode || "",
    collectionModeLabel: entry.collectionModeLabel || "",
    bookingRangeDays: entry.bookingRangeDays || 0,
    status: entry.status || "completed",
    createdAt: entry.createdAt || "",
    completedAt: entry.completedAt || "",
    quotaCounted: entry.quotaCounted !== false,
    reuseMode: entry.reuseMode || "",
    reusedFromRunId: entry.reusedFromRunId || "",
    resultSummary: entry.resultSummary || {}
  };
}

function memberMatchesSession(entry = {}, session = {}) {
  if (!session) return false;
  if (entry.memberId && session.memberId) return entry.memberId === session.memberId;
  return normalizeLoginId(entry.username) === normalizeLoginId(session.username);
}

function b2bHistoryOwnerMatches(entry = {}, owner = {}) {
  if (!owner) return false;
  if (entry.memberId && owner.memberId) return entry.memberId === owner.memberId;
  return normalizeLoginId(entry.username) === normalizeLoginId(owner.username);
}

function isGeneralB2BMemberSession(session = {}) {
  return normalizeUserRole(session?.role) === USER_ROLES.b2b
    && String(session?.accountType || "").toLowerCase() === "member";
}

async function effectiveB2BMemberPolicyForSession(session = {}) {
  if (normalizeUserRole(session?.role) !== USER_ROLES.b2b) {
    return normalizeB2BMemberPolicy({}, "member");
  }
  if (session.memberId || session.username) {
    try {
      const store = await readB2BMemberStore();
      const member = (store.members || []).find((item) =>
        (session.memberId && item.memberId === session.memberId) ||
        normalizeLoginId(item.username) === normalizeLoginId(session.username)
      );
      if (member) {
        return {
          ...normalizeB2BMemberPolicy(member.policy || {}, member.accountType || session.accountType || "member"),
          accountType: normalizeB2BAccountType(member.accountType || session.accountType || "member"),
          status: normalizeB2BMemberStatus(member.status || "active")
        };
      }
    } catch {
      // Fall through to the session-level default policy.
    }
  }
  const accountType = normalizeB2BAccountType(session.accountType || (session.username === B2B_USERNAME ? "demo" : "member"));
  return {
    ...normalizeB2BMemberPolicy({}, accountType),
    accountType,
    status: "active"
  };
}

function kstDayKeyFromValue(value = Date.now()) {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  const kstDateValue = new Date(date.getTime() + (9 * 60 * 60 * 1000));
  return kstDateValue.toISOString().slice(0, 10);
}

function secondsUntilNextKstDay(nowMs = Date.now()) {
  const kstDateValue = new Date(nowMs + (9 * 60 * 60 * 1000));
  const nextUtcMs = Date.UTC(
    kstDateValue.getUTCFullYear(),
    kstDateValue.getUTCMonth(),
    kstDateValue.getUTCDate() + 1
  ) - (9 * 60 * 60 * 1000);
  return Math.max(1, Math.ceil((nextUtcMs - nowMs) / 1000));
}

function b2bSearchUsageForOwner(owner = {}, entries = []) {
  const dayKey = kstDayKeyFromValue();
  const counted = new Set();
  const todayCounted = new Set();
  let reuseCount = 0;
  let sharedCount = 0;
  const ownerEntries = (entries || []).filter((entry) => b2bHistoryOwnerMatches(entry, owner));
  for (const entry of ownerEntries) {
    const key = entry.runId || entry.searchSignature || entry.id;
    if (entry.quotaCounted === false) {
      reuseCount += 1;
      if (String(entry.reuseMode || "").includes("shared")) sharedCount += 1;
      continue;
    }
    if (key) counted.add(key);
    const entryDayKey = kstDayKeyFromValue(entry.createdAt || entry.completedAt || entry.sourceCompletedAt || "");
    if (entryDayKey === dayKey && key) todayCounted.add(key);
  }
  const recentEntries = ownerEntries
    .slice()
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  return {
    dayKey,
    usedToday: todayCounted.size,
    countedTotal: counted.size,
    reuseCount,
    sharedCount,
    latestSearch: recentEntries[0] ? publicB2BSearchHistoryEntry(recentEntries[0]) : null,
    recentSearches: recentEntries.slice(0, 5).map(publicB2BSearchHistoryEntry)
  };
}

async function b2bMemberDailySearchQuota(session = {}, store = null, policy = null) {
  const history = store || await readB2BSearchHistoryStore();
  const usage = b2bSearchUsageForOwner(session, history.entries || []);
  const effectivePolicy = policy || await effectiveB2BMemberPolicyForSession(session);
  const dailyLimit = Number(effectivePolicy.dailySearchLimit || 0);
  return {
    limited: dailyLimit > 0,
    limit: dailyLimit > 0 ? dailyLimit : null,
    used: usage.usedToday,
    remaining: dailyLimit > 0 ? Math.max(0, dailyLimit - usage.usedToday) : null,
    dayKey: usage.dayKey,
    resetAfterSeconds: secondsUntilNextKstDay()
  };
}

async function publicB2BSearchUsageForSession(session = {}, store = null) {
  const role = normalizeUserRole(session?.role);
  if (role !== USER_ROLES.b2b) return null;
  const history = store || await readB2BSearchHistoryStore();
  const usage = b2bSearchUsageForOwner(session, history.entries || []);
  const policy = await effectiveB2BMemberPolicyForSession(session);
  const limited = Number(policy.dailySearchLimit || 0) > 0;
  return {
    accountType: policy.accountType || session.accountType || (session.username === B2B_USERNAME ? "demo" : "member"),
    limited,
    dailyLimit: limited ? Number(policy.dailySearchLimit || 0) : null,
    usedToday: usage.usedToday,
    remainingToday: limited ? Math.max(0, Number(policy.dailySearchLimit || 0) - usage.usedToday) : null,
    countedTotal: usage.countedTotal,
    reuseCount: usage.reuseCount,
    sharedCount: usage.sharedCount,
    allowedRankRange: policy.allowedRankRange || B2B_MEMBER_ALLOWED_RANK_RANGE,
    expandedAllowed: Boolean(policy.expandedSearchAllowed),
    dayKey: usage.dayKey,
    resetAfterSeconds: secondsUntilNextKstDay(),
    latestSearch: usage.latestSearch
  };
}

function sanitizeCompanyAdminProfileList(value, limit = 20, maxLength = 100) {
  const source = Array.isArray(value)
    ? value
    : String(value || "").split(/\s*(?:,|·|ㆍ|\||\n|\r)\s*/);
  return boundedUnique(
    source.map((item) => sanitizeMemberText(item, maxLength)).filter(Boolean),
    limit
  );
}

function sanitizeCompanyAdminProfile(payload = {}, previous = {}, session = {}) {
  const previousVerification = previous.businessVerification && typeof previous.businessVerification === "object"
    ? previous.businessVerification
    : {};
  const previousRoomBasis = previous.roomBasis && typeof previous.roomBasis === "object"
    ? previous.roomBasis
    : {};
  const verificationStatus = sanitizeMemberText(
    Object.hasOwn(payload, "businessVerificationStatus") ? payload.businessVerificationStatus : previousVerification.status,
    24
  );
  const allowedVerificationStatuses = new Set(["unconfirmed", "confirmed", "mismatch", "not_applicable"]);
  const preservedVerificationText = (payloadKey, previousKey, maxLength) => sanitizeMemberText(
    Object.hasOwn(payload, payloadKey) ? payload[payloadKey] : previousVerification[previousKey],
    maxLength
  );
  const roomSegments = sanitizeManualCorrectionRoomSegments(
    Object.hasOwn(payload, "roomSegments") ? payload.roomSegments : previousRoomBasis.roomSegments
  );
  const lodgingBasisTotal = Number(
    Object.hasOwn(payload, "lodgingBasisTotal") ? payload.lodgingBasisTotal : previousRoomBasis.lodgingBasisTotal
  );
  const dayUseBasisTotal = Number(
    Object.hasOwn(payload, "dayUseBasisTotal") ? payload.dayUseBasisTotal : previousRoomBasis.dayUseBasisTotal
  );
  const updatedAt = new Date().toISOString();
  return {
    schemaVersion: 1,
    active: true,
    primaryName: sanitizeMemberText(payload.primaryName, 120),
    aliases: sanitizeCompanyAdminProfileList(
      Object.hasOwn(payload, "aliases") ? payload.aliases : previous.aliases,
      30,
      120
    ),
    address: sanitizeMemberText(payload.address, 220),
    region: sanitizeMemberText(payload.region, 100),
    lodgingType: sanitizeMemberText(payload.lodgingType, 100),
    roomBasis: {
      lodgingBasisTotal: Number.isFinite(lodgingBasisTotal) && lodgingBasisTotal > 0 ? Math.round(lodgingBasisTotal) : null,
      dayUseBasisTotal: Number.isFinite(dayUseBasisTotal) && dayUseBasisTotal > 0 ? Math.round(dayUseBasisTotal) : null,
      roomSegments
    },
    businessVerification: {
      status: allowedVerificationStatuses.has(verificationStatus) ? verificationStatus : "unconfirmed",
      businessName: preservedVerificationText("businessName", "businessName", 120),
      registrationNumber: preservedVerificationText("registrationNumber", "registrationNumber", 40),
      representativeName: preservedVerificationText("representativeName", "representativeName", 80),
      verifiedAt: preservedVerificationText("businessVerifiedAt", "verifiedAt", 40),
      note: preservedVerificationText("businessVerificationNote", "note", 240)
    },
    note: sanitizeMemberText(payload.note, 300),
    source: "admin_confirmed",
    updatedAt,
    updatedBy: sanitizeMemberText(session.username || session.memberId || previous.updatedBy || "admin", 80),
    revision: Math.max(1, Number(previous.revision || 0) + 1)
  };
}

function assertB2BMemberRankRange(crawlPayload = {}, policy = {}) {
  const detailRankRanges = String(crawlPayload.detailRankRanges || B2B_MEMBER_ALLOWED_RANK_RANGE).trim() || B2B_MEMBER_ALLOWED_RANK_RANGE;
  const expandedAllowed = policy.expandedSearchAllowed === true
    || policy.allowedRankRange === B2B_MEMBER_EXPANDED_RANK_RANGE;
  const allowedRankRanges = expandedAllowed
    ? [B2B_MEMBER_ALLOWED_RANK_RANGE, B2B_MEMBER_EXPANDED_RANK_RANGE]
    : [B2B_MEMBER_ALLOWED_RANK_RANGE];
  if (!allowedRankRanges.includes(detailRankRanges)) {
    const allowedText = allowedRankRanges.map((range) => `${range.replace("-", "~")}위`).join(" 또는 ");
    const error = new Error(`이 계정은 ${allowedText} 분석만 사용할 수 있습니다.`);
    error.statusCode = 403;
    throw error;
  }
  return detailRankRanges;
}

async function assertB2BMemberSearchPolicy(crawlPayload = {}, session = {}, reusableSearch = null) {
  const policy = await effectiveB2BMemberPolicyForSession(session);
  if (policy.status === "disabled") {
    const error = new Error("비활성화된 계정입니다. 관리자에게 문의하세요.");
    error.statusCode = 403;
    throw error;
  }
  if (normalizeUserRole(session?.role) !== USER_ROLES.b2b) {
    return { limited: false, allowed: true };
  }

  assertB2BMemberRankRange(crawlPayload, policy);

  const quota = await b2bMemberDailySearchQuota(session, null, policy);
  if (reusableSearch) {
    return { ...quota, allowed: true, reuse: true };
  }
  if (quota.limited && quota.remaining <= 0) {
    const error = new Error(`이 계정은 하루 ${quota.limit}회까지 새 리포트를 수집할 수 있습니다. 같은 조건의 최근 리포트는 검색 이력에서 다시 열람하세요.`);
    error.statusCode = 429;
    error.retryAfterSeconds = quota.resetAfterSeconds;
    throw error;
  }
  return { ...quota, allowed: true, reuse: false };
}

async function publicB2BSearchHistoryForSession(session, limit = 20) {
  const store = await readB2BSearchHistoryStore();
  const entries = normalizeUserRole(session?.role) === USER_ROLES.admin
    ? store.entries
    : store.entries.filter((entry) => memberMatchesSession(entry, session));
  return {
    quota: await publicB2BSearchUsageForSession(session, store),
    entries: entries
      .slice()
      .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
      .slice(0, Math.max(1, Math.min(100, Number(limit) || 20)))
      .map(publicB2BSearchHistoryEntry)
  };
}

async function publicB2BMembersAdminOverview() {
  const memberStore = await readB2BMemberStore();
  const history = await readB2BSearchHistoryStore();
  const entries = history.entries || [];
  const members = (memberStore.members || [])
    .map((member) => {
      const publicMember = publicB2BMember(member);
      const usage = b2bSearchUsageForOwner(publicMember, entries);
      const policy = publicMember.policy || normalizeB2BMemberPolicy(member.policy || {}, member.accountType || "member");
      const limited = Number(policy.dailySearchLimit || 0) > 0;
      return {
        ...publicMember,
        policy: {
          ...policy,
          limited,
          dailyLimit: limited ? Number(policy.dailySearchLimit || 0) : null,
          allowedRankRange: policy.allowedRankRange || B2B_MEMBER_ALLOWED_RANK_RANGE,
          expandedAllowed: Boolean(policy.expandedSearchAllowed)
        },
        usage: {
          ...usage,
          remainingToday: limited ? Math.max(0, Number(policy.dailySearchLimit || 0) - usage.usedToday) : null,
          resetAfterSeconds: secondsUntilNextKstDay()
        }
      };
    })
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));

  const todayKey = kstDayKeyFromValue();
  const todayEntries = entries.filter((entry) =>
    kstDayKeyFromValue(entry.createdAt || entry.completedAt || entry.sourceCompletedAt || "") === todayKey
  );
  const policyHistoryEntries = members.flatMap((member) =>
    (Array.isArray(member.adminPolicyHistory) ? member.adminPolicyHistory : [])
      .map((entry) => ({ ...entry, memberId: member.memberId, username: member.username }))
  );
  const latestPolicyChange = policyHistoryEntries
    .slice()
    .sort((a, b) => String(b.changedAt || "").localeCompare(String(a.changedAt || "")))[0] || null;
  const todayNewSearches = new Set(todayEntries
    .filter((entry) => entry.quotaCounted !== false)
    .map((entry) => entry.runId || entry.searchSignature || entry.id)
    .filter(Boolean)).size;
  const todayReuseCount = todayEntries.filter((entry) => entry.quotaCounted === false).length;
  const activeToday = new Set(todayEntries
    .map((entry) => entry.memberId || normalizeLoginId(entry.username))
    .filter(Boolean)).size;

  return {
    members,
    searches: entries
      .slice()
      .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
      .slice(0, 200)
      .map(publicB2BSearchHistoryEntry),
    summary: {
      memberCount: members.length,
      activeMemberCount: members.filter((member) => member.status !== "disabled").length,
      todayActiveUsers: activeToday,
      todayNewSearches,
      todayReuseCount,
      todayPolicyChanges: policyHistoryEntries.filter((entry) => kstDayKeyFromValue(entry.changedAt || "") === todayKey).length,
      latestPolicyChangeAt: latestPolicyChange?.changedAt || "",
      totalNewSearches: members.reduce((sum, member) => sum + Number(member.usage?.countedTotal || 0), 0),
      dayKey: todayKey,
      resetAfterSeconds: secondsUntilNextKstDay()
    }
  };
}

const ACCOUNT_DELETE_REQUEST_TYPES = {
  account_delete: "계정 삭제",
  search_history_delete: "검색 이력 삭제",
  interest_lodge_delete: "관심숙소 삭제",
  all_data_delete: "전체 데이터 삭제"
};

const ACCOUNT_DELETE_REQUEST_STATUSES = {
  received: "접수",
  verifying: "본인 확인중",
  processing: "처리중",
  completed: "처리 완료",
  rejected: "반려"
};

function emptyAccountDeleteRequestStore() {
  return {
    schemaVersion: 1,
    updatedAt: "",
    requests: []
  };
}

async function readAccountDeleteRequestStore() {
  try {
    const parsed = JSON.parse((await fsp.readFile(ACCOUNT_DELETE_REQUESTS_FILE, "utf8")).replace(/^\uFEFF/, ""));
    return {
      ...emptyAccountDeleteRequestStore(),
      ...parsed,
      requests: Array.isArray(parsed.requests) ? parsed.requests : []
    };
  } catch {
    return emptyAccountDeleteRequestStore();
  }
}

async function writeAccountDeleteRequestStore(store) {
  await fsp.mkdir(CUSTOMER_DB_DIR, { recursive: true });
  const next = {
    ...emptyAccountDeleteRequestStore(),
    ...store,
    updatedAt: new Date().toISOString(),
    requests: Array.isArray(store.requests) ? store.requests : []
  };
  const tempPath = `${ACCOUNT_DELETE_REQUESTS_FILE}.${process.pid}.tmp`;
  await fsp.writeFile(tempPath, JSON.stringify(next, null, 2), "utf8");
  await fsp.rename(tempPath, ACCOUNT_DELETE_REQUESTS_FILE);
  return next;
}

function normalizeAccountDeleteRequestType(value = "") {
  const key = String(value || "").trim().toLowerCase();
  return ACCOUNT_DELETE_REQUEST_TYPES[key] ? key : "";
}

function accountDeleteRequestTypeLabel(value = "") {
  return ACCOUNT_DELETE_REQUEST_TYPES[normalizeAccountDeleteRequestType(value)] || "삭제 요청";
}

function normalizeAccountDeleteRequestStatus(value = "") {
  const key = String(value || "").trim().toLowerCase();
  return ACCOUNT_DELETE_REQUEST_STATUSES[key] ? key : "received";
}

function accountDeleteRequestStatusLabel(value = "") {
  return ACCOUNT_DELETE_REQUEST_STATUSES[normalizeAccountDeleteRequestStatus(value)] || ACCOUNT_DELETE_REQUEST_STATUSES.received;
}

function accountDeleteRequestPublicRow(request = {}) {
  const status = normalizeAccountDeleteRequestStatus(request.status);
  return {
    requestId: request.requestId || "",
    requestedAt: request.requestedAt || "",
    updatedAt: request.updatedAt || "",
    username: request.username || "",
    memberId: request.memberId || "",
    accountType: request.accountType || "",
    companyName: request.companyName || "",
    contact: request.contact || "",
    requestType: normalizeAccountDeleteRequestType(request.requestType) || "account_delete",
    requestTypeLabel: accountDeleteRequestTypeLabel(request.requestType),
    status,
    statusLabel: accountDeleteRequestStatusLabel(status),
    policyVersion: request.policyVersion || LEGAL_POLICY_VERSION,
    termsVersion: request.termsVersion || TERMS_VERSION,
    privacyVersion: request.privacyVersion || PRIVACY_VERSION,
    consentAcceptedAt: request.consentAcceptedAt || "",
    detail: request.detail || "",
    adminNote: request.adminNote || "",
    statusHistory: Array.isArray(request.statusHistory) ? request.statusHistory.slice(-20) : []
  };
}

async function publicAccountDeleteRequestsAdminOverview() {
  const store = await readAccountDeleteRequestStore();
  const requests = (store.requests || [])
    .map(accountDeleteRequestPublicRow)
    .sort((a, b) => String(b.requestedAt || "").localeCompare(String(a.requestedAt || "")));
  const openStatuses = new Set(["received", "verifying", "processing"]);
  return {
    requests: requests.slice(0, 200),
    summary: {
      totalCount: requests.length,
      openCount: requests.filter((request) => openStatuses.has(request.status)).length,
      completedCount: requests.filter((request) => request.status === "completed").length,
      rejectedCount: requests.filter((request) => request.status === "rejected").length,
      latestRequestedAt: requests[0]?.requestedAt || ""
    }
  };
}

async function findB2BMemberByLoginId(username = "") {
  const normalized = normalizeLoginId(username);
  if (!normalized) return null;
  const store = await readB2BMemberStore();
  return (store.members || []).find((member) => normalizeLoginId(member.username) === normalized) || null;
}

function accountDeletePrefill(session = null, payload = {}) {
  const publicInfo = publicSession(session);
  const profile = publicInfo.profile || {};
  const username = sanitizeMemberText(payload.username || publicInfo.username || "", 80);
  const phone = sanitizeMemberText(payload.phone || profile.phone || "", 40);
  const email = sanitizeMemberText(payload.email || profile.email || "", 120);
  const contact = sanitizeMemberText(payload.contact || email || phone || "", 160);
  return {
    username,
    phone,
    email,
    contact,
    companyName: sanitizeMemberText(payload.companyName || profile.companyName || profile.lodgingName || "", 120),
    requestType: normalizeAccountDeleteRequestType(payload.requestType) || "account_delete",
    detail: sanitizeMemberText(payload.detail, 500)
  };
}

async function createAccountDeleteRequest(payload = {}, context = {}) {
  const session = context.session || null;
  const prefill = accountDeletePrefill(session, payload);
  const username = normalizeLoginId(prefill.username);
  const requestType = normalizeAccountDeleteRequestType(payload.requestType || prefill.requestType);
  const contact = sanitizeMemberText(payload.contact || prefill.contact || payload.email || payload.phone, 160);
  if (!username) {
    const error = new Error("아이디를 입력해 주세요.");
    error.statusCode = 400;
    throw error;
  }
  if (!requestType) {
    const error = new Error("삭제 요청 항목을 선택해 주세요.");
    error.statusCode = 400;
    throw error;
  }
  if (!contact) {
    const error = new Error("처리 결과를 안내받을 연락처 또는 이메일을 입력해 주세요.");
    error.statusCode = 400;
    throw error;
  }
  if (!isConsentAccepted(payload.confirmRequest)) {
    const error = new Error("삭제 요청 내용을 확인했다는 동의가 필요합니다.");
    error.statusCode = 400;
    throw error;
  }

  const member = await findB2BMemberByLoginId(username);
  const now = new Date().toISOString();
  const userAgent = String(context.req?.headers?.["user-agent"] || "");
  const publicInfo = publicSession(session);
  const profile = member?.profile || publicInfo.profile || {};
  const consents = member?.consents || publicInfo.consents || {};
  const request = {
    requestId: `adr_${crypto.randomBytes(9).toString("base64url")}`,
    requestedAt: now,
    updatedAt: now,
    username,
    memberId: member?.memberId || publicInfo.memberId || "",
    accountType: member?.accountType || publicInfo.accountType || "",
    role: publicInfo.authenticated ? publicInfo.role : "",
    companyName: sanitizeMemberText(payload.companyName || profile.companyName || profile.lodgingName || "", 120),
    phone: sanitizeMemberText(payload.phone || profile.phone || "", 40),
    email: sanitizeMemberText(payload.email || profile.email || "", 120),
    contact,
    requestType,
    requestTypeLabel: accountDeleteRequestTypeLabel(requestType),
    status: "received",
    statusLabel: accountDeleteRequestStatusLabel("received"),
    detail: sanitizeMemberText(payload.detail, 500),
    policyVersion: LEGAL_POLICY_VERSION,
    termsVersion: consents.termsVersion || TERMS_VERSION,
    privacyVersion: consents.privacyVersion || PRIVACY_VERSION,
    consentAcceptedAt: consents.acceptedAt || "",
    ipHash: context.req ? clientIpHash(context.req) : "",
    userAgentHash: userAgent ? crypto.createHash("sha256").update(`ua:${userAgent}`).digest("hex") : "",
    statusHistory: [
      {
        changedAt: now,
        status: "received",
        statusLabel: accountDeleteRequestStatusLabel("received"),
        adminUsername: "",
        note: "고객 요청 접수"
      }
    ]
  };
  const store = await readAccountDeleteRequestStore();
  store.requests = [request, ...(store.requests || [])].slice(0, 1000);
  await writeAccountDeleteRequestStore(store);
  return {
    requestId: request.requestId,
    requestedAt: request.requestedAt,
    requestType: request.requestType,
    requestTypeLabel: request.requestTypeLabel,
    status: request.status,
    statusLabel: request.statusLabel
  };
}

async function updateAccountDeleteRequestStatus(requestId = "", payload = {}, adminSession = {}) {
  const id = String(requestId || payload.requestId || "").trim();
  if (!id) {
    const error = new Error("삭제 요청 ID가 필요합니다.");
    error.statusCode = 400;
    throw error;
  }
  const store = await readAccountDeleteRequestStore();
  const request = (store.requests || []).find((item) => item.requestId === id);
  if (!request) {
    const error = new Error("삭제 요청을 찾을 수 없습니다.");
    error.statusCode = 404;
    throw error;
  }
  const now = new Date().toISOString();
  const status = normalizeAccountDeleteRequestStatus(payload.status);
  request.status = status;
  request.statusLabel = accountDeleteRequestStatusLabel(status);
  request.adminNote = sanitizeMemberText(payload.adminNote || request.adminNote || "", 500);
  request.updatedAt = now;
  request.statusHistory = [
    ...(Array.isArray(request.statusHistory) ? request.statusHistory : []),
    {
      changedAt: now,
      status,
      statusLabel: accountDeleteRequestStatusLabel(status),
      adminUsername: adminSession?.username || "",
      note: request.adminNote
    }
  ].slice(-30);
  await writeAccountDeleteRequestStore(store);
  return publicAccountDeleteRequestsAdminOverview();
}

function relativeDataPath(filePath = "") {
  const relative = path.relative(DATA_DIR, filePath || "");
  return relative && !relative.startsWith("..") && !path.isAbsolute(relative)
    ? relative.replace(/\\/g, "/")
    : path.basename(filePath || "");
}

async function securityHardeningOverview() {
  const memberStore = await readB2BMemberStore();
  const deleteOverview = await publicAccountDeleteRequestsAdminOverview();
  const members = Array.isArray(memberStore.members) ? memberStore.members : [];
  const hashedPasswords = members.filter((member) => /^pbkdf2_sha256\$\d+\$/.test(String(member.passwordHash || ""))).length;
  const weakPasswordRows = members.filter((member) => member.password && !member.passwordHash).length;
  const activeRateLimitBuckets = [...requestRateLimits.values()].filter((record) => Number(record?.resetAt || 0) > Date.now()).length;
  return {
    checkedAt: new Date().toISOString(),
    session: {
      cookieName: SESSION_COOKIE_NAME,
      httpOnly: true,
      sameSite: "Lax",
      secureInProduction: IS_PRODUCTION_RUNTIME,
      priority: "High",
      ttlHours: Math.round(SESSION_TTL_MS / 3600000),
      userAgentBound: true,
      activeSessionCount: sessions.size
    },
    passwordStorage: {
      algorithm: "pbkdf2_sha256",
      iterations: PASSWORD_HASH_ITERATIONS,
      memberCount: members.length,
      hashedCount: hashedPasswords,
      weakPlaintextCount: weakPasswordRows,
      status: weakPasswordRows ? "watch" : "ok"
    },
    requestLimits: {
      login: { limit: RATE_LIMIT_POLICIES.login.limit, minutes: Math.round(RATE_LIMIT_POLICIES.login.windowMs / 60000) },
      signup: { limit: RATE_LIMIT_POLICIES.signup.limit, minutes: Math.round(RATE_LIMIT_POLICIES.signup.windowMs / 60000) },
      signupCheck: { limit: RATE_LIMIT_POLICIES.signupCheck.limit, minutes: Math.round(RATE_LIMIT_POLICIES.signupCheck.windowMs / 60000) },
      accountDelete: { limit: RATE_LIMIT_POLICIES.accountDelete.limit, minutes: Math.round(RATE_LIMIT_POLICIES.accountDelete.windowMs / 60000) },
      b2bSearch: { limit: RATE_LIMIT_POLICIES.b2bSearch.limit, minutes: Math.round(RATE_LIMIT_POLICIES.b2bSearch.windowMs / 60000) },
      b2bInterestLodgeSave: { limit: RATE_LIMIT_POLICIES.b2bInterestLodgeSave.limit, minutes: Math.round(RATE_LIMIT_POLICIES.b2bInterestLodgeSave.windowMs / 60000) },
      adminCrawl: { limit: RATE_LIMIT_POLICIES.adminCrawl.limit, minutes: Math.round(RATE_LIMIT_POLICIES.adminCrawl.windowMs / 60000) },
      activeBucketCount: activeRateLimitBuckets
    },
    roleSeparation: {
      adminOnlyApis: [
        "/api/runs",
        "/api/crawl",
        "/api/history/summary",
        "/api/company-master/*",
        "/api/location-score-overrides",
        "/api/settings/traffic-keys",
        "/outputs/*",
        "/api/account-delete-requests"
      ],
      b2bOnlyApis: [
        "/api/b2b-search",
        "/api/b2b-search/status",
        "/api/b2b-search/cancel",
        "/api/b2b-my-lodge-collect",
        "/api/member/search-history",
        "/api/member/interest-lodges",
        "/api/member/runs/:runId"
      ],
      b2bHiddenTabs: ["dictionary", "target", "decisionQueue", "historyOps", "admin"],
      b2bRunListHidden: true,
      b2bPrivateFieldsStripped: true,
      status: "ok"
    },
    dataStorage: {
      customerDbDir: relativeDataPath(CUSTOMER_DB_DIR),
      memberDb: relativeDataPath(B2B_MEMBERS_FILE),
      searchHistoryDb: relativeDataPath(B2B_SEARCH_HISTORY_FILE),
      interestLodgeDb: relativeDataPath(B2B_INTEREST_LODGES_FILE),
      accountDeleteRequestDb: relativeDataPath(ACCOUNT_DELETE_REQUESTS_FILE),
      companyMasterDb: relativeDataPath(COMPANY_MASTER_FILE),
      locationScoreOverrideDb: relativeDataPath(LOCATION_SCORE_OVERRIDES_FILE),
      interestLodgeStorage: "고객 DB 계정 저장 + 브라우저 임시 보관",
      apiKeyStorage: relativeDataPath(TRAFFIC_KEYS_FILE)
    },
    accountDeleteLog: {
      totalCount: deleteOverview.summary?.totalCount || 0,
      openCount: deleteOverview.summary?.openCount || 0,
      completedCount: deleteOverview.summary?.completedCount || 0,
      latestRequestedAt: deleteOverview.summary?.latestRequestedAt || "",
      statusHistoryKept: true,
      storage: relativeDataPath(ACCOUNT_DELETE_REQUESTS_FILE)
    }
  };
}

function accountDeletePage(session = null, options = {}) {
  const values = accountDeletePrefill(session, options.values || {});
  const success = options.success || null;
  const error = options.error || "";
  const selected = (type) => values.requestType === type ? "selected" : "";
  const requestSummary = success ? `
    <section class="account-delete-result success">
      <strong>삭제 요청이 접수되었습니다.</strong>
      <p>요청번호 ${escapeHtml(success.requestId)} · ${escapeHtml(success.requestTypeLabel)} · 상태 ${escapeHtml(success.statusLabel)}</p>
      <p>관리자가 본인 확인과 처리 범위를 확인한 뒤 입력한 연락처로 안내합니다.</p>
    </section>
  ` : "";
  const errorSummary = error ? `
    <section class="account-delete-result error">
      <strong>접수하지 못했습니다.</strong>
      <p>${escapeHtml(error)}</p>
    </section>
  ` : "";
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>계정·데이터 삭제 요청</title>
  <link rel="stylesheet" href="/public-site.css?v=20260920">
</head>
<body>
  ${publicHeader()}
  <main id="main" class="document-layout request-layout">
    <section class="hero">
      <p class="eyebrow">회원 권리 요청</p>
      <h1>계정·데이터 삭제 요청</h1>
      <p>계정 삭제, 검색 이력 삭제, 관심숙소 삭제, 전체 데이터 삭제를 요청할 수 있습니다. 접수하면 관리자가 본인과 요청 범위를 확인한 뒤 처리 방법을 안내합니다. 접수만으로 계정이나 자료가 즉시 삭제되지는 않습니다.</p>
    </section>
    ${requestSummary}
    ${errorSummary}
    <form method="post" action="/account-delete">
      <div class="grid">
        <label>
          <span>아이디 <b class="required">*</b></span>
          <input name="username" value="${escapeHtml(values.username)}" autocomplete="username" required>
        </label>
        <label>
          <span>연락처 또는 이메일 <b class="required">*</b></span>
          <input name="contact" value="${escapeHtml(values.contact)}" autocomplete="email" required>
        </label>
        <label>
          <span>숙소 또는 회사명</span>
          <input name="companyName" value="${escapeHtml(values.companyName)}" autocomplete="organization">
        </label>
        <label>
          <span>요청 항목 <b class="required">*</b></span>
          <select name="requestType" required>
            <option value="account_delete" ${selected("account_delete")}>계정 삭제</option>
            <option value="search_history_delete" ${selected("search_history_delete")}>검색 이력 삭제</option>
            <option value="interest_lodge_delete" ${selected("interest_lodge_delete")}>관심숙소 삭제</option>
            <option value="all_data_delete" ${selected("all_data_delete")}>전체 데이터 삭제</option>
          </select>
        </label>
        <label class="full">
          <span>요청 상세</span>
          <textarea name="detail" placeholder="삭제 범위나 확인이 필요한 내용을 적어주세요.">${escapeHtml(values.detail)}</textarea>
        </label>
      </div>
      <label class="check">
        <input name="confirmRequest" value="1" type="checkbox" required>
        <span>삭제 요청 내용과 처리 후 일부 데이터가 복구되지 않을 수 있음을 확인했습니다.</span>
      </label>
      <div class="actions">
        <button type="submit">삭제 요청 접수</button>
        <a class="back" href="/b2b">서비스 화면으로 돌아가기</a>
      </div>
    </form>
    <section class="notice">
      <strong>처리 기준</strong>
      <ul>
        <li>본인 확인과 처리 결과 안내를 위해 아이디, 회신 연락처, 요청 내용과 처리 이력을 보관합니다.</li>
        <li>별도 보관이 필요한 정보가 있으면 적용 근거와 보관 범위를 확인해 안내합니다. 문의 내용에 비밀번호나 예약 고객의 개인정보를 입력하지 마세요.</li>
        <li>열람·정정·처리정지·동의 철회는 아래 문의처로 요청할 수 있습니다. 자세한 처리 기준은 <a href="/privacy">개인정보처리방침</a>에서 확인해 주세요.</li>
        <li>문의: ${policyContactHtml()}</li>
      </ul>
    </section>
  </main>
  ${publicFooterHtml()}
</body>
</html>`;
}

function parseBooleanOption(value, fallback = false) {
  if (typeof value === "boolean") return value;
  if (/^(1|true|yes|on|allow|allowed)$/i.test(String(value || "").trim())) return true;
  if (/^(0|false|no|off|deny|denied)$/i.test(String(value || "").trim())) return false;
  return fallback;
}

async function updateB2BMemberAdminPolicy(...args) {
  return sharedWrite(() => updateB2BMemberAdminPolicyUnlocked(...args));
}

async function updateB2BMemberAdminPolicyUnlocked(memberId = "", payload = {}, adminSession = {}) {
  const targetId = String(memberId || payload.memberId || "").trim();
  if (!targetId) {
    const error = new Error("회원 ID가 필요합니다.");
    error.statusCode = 400;
    throw error;
  }
  const store = await readB2BMemberStore();
  const member = (store.members || []).find((item) => item.memberId === targetId);
  if (!member) {
    const error = new Error("회원을 찾을 수 없습니다.");
    error.statusCode = 404;
    throw error;
  }
  const now = new Date().toISOString();
  const nextAccountType = normalizeB2BAccountType(payload.accountType || member.accountType || "member");
  const accountTypeChanged = nextAccountType !== normalizeB2BAccountType(member.accountType || "member");
  const currentPolicy = normalizeB2BMemberPolicy(member.policy || {}, member.accountType || "member");
  const defaultPolicyForType = normalizeB2BMemberPolicy({}, nextAccountType);
  const hasDailyLimit = Object.prototype.hasOwnProperty.call(payload, "dailySearchLimit");
  const hasExpandedAllowed = Object.prototype.hasOwnProperty.call(payload, "expandedSearchAllowed");
  const nextDailyLimit = normalizeB2BMemberDailyLimit(
    hasDailyLimit ? payload.dailySearchLimit : (accountTypeChanged ? defaultPolicyForType.dailySearchLimit : currentPolicy.dailySearchLimit),
    accountTypeChanged ? defaultPolicyForType.dailySearchLimit : currentPolicy.dailySearchLimit
  );
  const nextExpandedAllowed = parseBooleanOption(
    hasExpandedAllowed ? payload.expandedSearchAllowed : (accountTypeChanged ? defaultPolicyForType.expandedSearchAllowed : currentPolicy.expandedSearchAllowed),
    accountTypeChanged ? defaultPolicyForType.expandedSearchAllowed : currentPolicy.expandedSearchAllowed
  );
  const nextStatus = Object.prototype.hasOwnProperty.call(payload, "status")
    ? normalizeB2BMemberStatus(payload.status)
    : normalizeB2BMemberStatus(member.status || "active");

  member.accountType = nextAccountType;
  member.status = nextStatus;
  member.policy = normalizeB2BMemberPolicy({
    dailySearchLimit: nextDailyLimit,
    expandedSearchAllowed: nextExpandedAllowed
  }, nextAccountType);
  member.updatedAt = now;
  member.adminPolicyHistory = [
    ...(Array.isArray(member.adminPolicyHistory) ? member.adminPolicyHistory : []),
    {
      changedAt: now,
      adminUsername: adminSession?.username || "",
      accountType: member.accountType,
      status: member.status,
      policy: member.policy
    }
  ].slice(-20);

  await writeB2BMemberStore(store);
  if (member.status === "disabled") {
    for (const [sessionId, session] of sessions.entries()) {
      if (session.memberId === member.memberId || normalizeLoginId(session.username) === normalizeLoginId(member.username)) {
        sessions.delete(sessionId);
      }
    }
  }
  return publicB2BMembersAdminOverview();
}

function completedB2BSearchReuseAllowed(payload = {}) {
  if (!B2B_COMPLETED_SEARCH_REUSE_TTL_MS) return false;
  if (payload.forceFresh || payload.disableReuse) return false;
  if (payload.recrawlContext?.type) return false;
  if (normalizeUserRole(payload.sourceRole) !== USER_ROLES.b2b) return false;
  if (String(payload.collectionSource || "") !== "b2b_search") return false;
  return normalizeSearchMode(payload.searchMode) === "keyword";
}

function b2bSearchHistoryTimeMs(entry = {}) {
  const ms = Date.parse(entry.sourceCompletedAt || entry.completedAt || entry.createdAt || "");
  return Number.isFinite(ms) ? ms : 0;
}

function comparableB2BSearchHistoryEntry(entry = {}) {
  const detailRankRanges = String(entry.detailRankRanges || "1-10").trim() || "1-10";
  const detailPlaceLimit = rankRangePlaceLimit(parseRankRanges(detailRankRanges, "1-10")) || 10;
  const bookingRangePlaceLimit = Math.max(
    Number(entry.bookingRangePlaceLimit || 0),
    detailPlaceLimit
  );
  return {
    keyword: compactKeyword(entry.keyword || "").toLowerCase(),
    checkIn: entry.checkIn || "",
    checkOut: entry.checkOut || "",
    searchMode: normalizeSearchMode(entry.searchMode || "keyword"),
    productMode: normalizeProductMode(entry.productMode || "all"),
    collectionMode: normalizeCollectionMode(entry.collectionMode || "precision"),
    detailRankRanges,
    bookingRangeDays: Number(entry.bookingRangeDays || 7),
    bookingRangePlaceLimit
  };
}

function comparableB2BSearchPayload(payload = {}) {
  return {
    keyword: compactKeyword(payload.keyword || "").toLowerCase(),
    checkIn: payload.checkIn || "",
    checkOut: payload.checkOut || "",
    searchMode: normalizeSearchMode(payload.searchMode || "keyword"),
    productMode: normalizeProductMode(payload.productMode || "all"),
    collectionMode: normalizeCollectionMode(payload.collectionMode || "precision"),
    detailRankRanges: String(payload.detailRankRanges || "1-10").trim() || "1-10",
    bookingRangeDays: Number(payload.bookingRangeDays || 7),
    bookingRangePlaceLimit: Number(payload.bookingRangePlaceLimit || 0)
  };
}

function b2bSearchHistoryMatchesPayload(entry = {}, payload = {}, signature = "") {
  if (entry.searchSignature && signature && entry.searchSignature === signature) return true;
  const left = comparableB2BSearchHistoryEntry(entry);
  const right = comparableB2BSearchPayload(payload);
  return left.keyword === right.keyword
    && left.checkIn === right.checkIn
    && left.checkOut === right.checkOut
    && left.searchMode === right.searchMode
    && left.productMode === right.productMode
    && left.collectionMode === right.collectionMode
    && left.detailRankRanges === right.detailRankRanges
    && left.bookingRangeDays === right.bookingRangeDays
    && left.bookingRangePlaceLimit === right.bookingRangePlaceLimit;
}

async function findReusableCompletedB2BSearch(crawlPayload = {}, options = {}) {
  if (!completedB2BSearchReuseAllowed(crawlPayload)) return null;
  const signature = options.signature || crawlPayloadSignature(crawlPayload);
  const now = Date.now();
  const store = await readB2BSearchHistoryStore();
  const candidates = (store.entries || [])
    .filter((entry) => entry?.status === "completed" && entry.runId)
    .map((entry) => ({ entry, completedAtMs: b2bSearchHistoryTimeMs(entry) }))
    .filter((row) => row.completedAtMs && now - row.completedAtMs <= B2B_COMPLETED_SEARCH_REUSE_TTL_MS)
    .filter((row) => b2bSearchHistoryMatchesPayload(row.entry, crawlPayload, signature))
    .sort((a, b) => b.completedAtMs - a.completedAtMs);

  for (const row of candidates) {
    if (!fs.existsSync(resolveRunDir(row.entry.runId))) continue;
    const ageSeconds = Math.max(0, Math.round((now - row.completedAtMs) / 1000));
    return {
      mode: "completed_search",
      runId: row.entry.runId,
      keyword: row.entry.keyword || crawlPayload.keyword || "",
      completedAt: new Date(row.completedAtMs).toISOString(),
      ageSeconds,
      signature,
      ttlSeconds: Math.round(B2B_COMPLETED_SEARCH_REUSE_TTL_MS / 1000)
    };
  }
  return null;
}

function completedB2BSearchReuseEstimate(base = {}, reuse = {}) {
  const seconds = 4;
  return {
    ...base,
    estimatedTotalSeconds: seconds,
    remainingSeconds: seconds,
    estimatedCompleteAt: new Date(Date.now() + seconds * 1000).toISOString(),
    estimateBasis: {
      ...(base.estimateBasis || {}),
      timing: {
        source: "recent_result",
        label: "동일 조건 최근 결과",
        sampleCount: 1,
        averageSeconds: seconds,
        ageSeconds: reuse.ageSeconds || 0,
        reusedRunId: reuse.runId || ""
      }
    },
    stages: [
      { key: "reuse_check", label: "동일 조건 확인", seconds: 1, detail: "최근 완료된 동일 조건 검색 결과를 확인합니다.", status: "active", progress: 1 },
      { key: "reuse_load", label: "결과 적용", seconds: 3, detail: "저장된 결과를 현재 화면에 맞게 불러옵니다.", status: "pending", progress: 0 }
    ],
    reuse
  };
}

async function publicCrawlEstimateForSession(payload = {}, timingStore = null, session = {}) {
  const role = normalizeUserRole(session?.role);
  if (role !== USER_ROLES.b2b) {
    // Preview must use the same new-request defaults as POST /api/crawl;
    // otherwise an omitted worker mixes histories from different servers.
    const estimatePayload = role === USER_ROLES.admin ? { ...payload,
      workerKey: selectedWorkerKey(payload.workerKey || "manual"),
      dayUseMode: normalizeDayUseMode(payload.dayUseMode ?? "inspect")
    } : payload;
    return publicCrawlEstimate(estimatePayload, timingStore);
  }
  let crawlPayload = null;
  try {
    crawlPayload = b2bSearchPayload(payload);
  } catch {
    return publicCrawlEstimate(payload, timingStore);
  }
  const policy = await effectiveB2BMemberPolicyForSession(session);
  assertB2BMemberRankRange(crawlPayload, policy);
  const base = publicCrawlEstimate(crawlPayload, timingStore);
  const reuse = await findReusableCompletedB2BSearch(crawlPayload).catch(() => null);
  return reuse ? completedB2BSearchReuseEstimate(base, reuse) : base;
}

function b2bSearchResultSummary(data = {}) {
  const items = data.availability?.items || [];
  const stats = data.availability?.stats || {};
  return {
    exposureSampleCount: Number(data.ranking?.items?.length || data.ranking?.rankedItems?.length || items.length || 0),
    companyCount: Number(items.length || 0),
    revenueSampleCount: Number(stats.revenueSampleCount || 0),
    averageRevenue: Number(stats.averageAdjustedEstimatedRevenue || 0),
    soldOutRate: Number(stats.weightedSoldOutRate || 0)
  };
}

async function ensureB2BSearchHistory(...args) {
  return sharedWrite(() => ensureB2BSearchHistoryUnlocked(...args));
}

async function ensureB2BSearchHistoryUnlocked({ session, subscriber, req, payload, runId, data, crawlTiming, quotaCounted = true }) {
  const now = new Date().toISOString();
  const store = await readB2BSearchHistoryStore();
  const owner = subscriber || session || {};
  const clientRequestId = crawlQueueClientRequestId(payload.clientRequestId || subscriber?.clientRequestId);
  const existing = clientRequestId
    ? store.entries.find((entry) => entry.runId === runId
        && entry.clientRequestId === clientRequestId
        && b2bHistoryOwnerMatches(entry, owner))
    : null;
  if (existing) return publicB2BSearchHistoryEntry(existing);
  const entry = {
    id: `s_${crypto.randomBytes(9).toString("base64url")}`,
    memberId: owner?.memberId || "",
    username: owner?.username || "",
    accountType: owner?.accountType || (owner?.username === B2B_USERNAME ? "demo" : "member"),
    role: USER_ROLES.b2b,
    ipHash: owner?.ipHash || (req ? clientIpHash(req) : ""),
    sessionHash: owner?.sessionHash || (session?.id ? crypto.createHash("sha256").update(`session:${session.id}`).digest("hex") : ""),
    keyword: payload.keyword || "",
    clientRequestId,
    checkIn: payload.checkIn || "",
    checkOut: payload.checkOut || "",
    searchMode: normalizeSearchMode(payload.searchMode || "keyword"),
    productMode: normalizeProductMode(payload.productMode || "all"),
    detailRankRanges: payload.detailRankRanges || "",
    collectionMode: payload.collectionMode || "",
    collectionModeLabel: COLLECTION_MODES[payload.collectionMode] || "",
    collectionPurpose: normalizeCollectionPurpose(payload.collectionPurpose || "revenue_detail"),
    collectionPurposeLabel: COLLECTION_PURPOSES[normalizeCollectionPurpose(payload.collectionPurpose || "revenue_detail")] || COLLECTION_PURPOSES.revenue_detail,
    bookingRangeDays: payload.bookingRangeDays || 0,
    bookingRangePlaceLimit: payload.bookingRangePlaceLimit || 0,
    searchSignature: crawlPayloadSignature(payload),
    runId,
    runLabel: data?.run?.label || payload.keyword || runId,
    regionLabel: data?.run?.provinceLabel || "",
    status: "completed",
    createdAt: now,
    completedAt: now,
    sourceCompletedAt: crawlTiming?.reusedCompletedAt || now,
    reuseMode: crawlTiming?.reuseMode || "",
    reusedFromRunId: crawlTiming?.reusedRunId || "",
    quotaCounted: quotaCounted !== false,
    crawlTiming: crawlTiming || null,
    resultSummary: b2bSearchResultSummary(data)
  };
  store.entries.push(entry);
  await writeB2BSearchHistoryStore(store);

  if (owner?.memberId && quotaCounted !== false) {
    const memberStore = await readB2BMemberStore();
    const member = memberStore.members.find((item) => item.memberId === owner.memberId);
    if (member) {
      member.searchCount = Number(member.searchCount || 0) + 1;
      member.updatedAt = now;
      await writeB2BMemberStore(memberStore);
    }
  }

  return publicB2BSearchHistoryEntry(entry);
}

const appendB2BSearchHistory = ensureB2BSearchHistory;

async function ensureB2BSearchHistoryForJob(job = {}, result = {}) {
  if (!result?.runId || !job?.b2bSubscribers?.size) return;
  const data = await loadRun(result.runId, { skipCompanyMaster: true, skipHistory: true, applyCompanyMaster: true,
    skipTraffic: true, skipTourismVisitors: true, skipTourismVisitorHistory: true,
    skipTourismResourceDemandHistory: true, skipTourismDiversityHistory: true, skipTourismDemandStrengthHistory: true });
  if (!data) return;
  for (const subscriber of job.b2bSubscribers.values()) {
    await ensureB2BSearchHistory({
      subscriber,
      payload: job.payload || {},
      runId: result.runId,
      data,
      crawlTiming: result.crawlTiming || null,
      quotaCounted: subscriber.quotaCounted !== false
    });
  }
}

function b2bSubscriberFromContext(context = {}, payload = {}) {
  const session = context.session || {};
  const clientRequestId = crawlQueueClientRequestId(payload.clientRequestId);
  if (!clientRequestId || normalizeUserRole(session.role) !== USER_ROLES.b2b) return null;
  return {
    clientRequestId,
    memberId: session.memberId || "",
    username: session.username || "",
    accountType: session.accountType || (session.username === B2B_USERNAME ? "demo" : "member"),
    role: USER_ROLES.b2b,
    ipHash: context.req ? clientIpHash(context.req) : "",
    sessionHash: session.id ? crypto.createHash("sha256").update(`session:${session.id}`).digest("hex") : "",
    quotaCounted: context.quotaCounted !== false
  };
}

async function verifyTrafficKeys(provider = "all") {
  const verification = await trafficConnectionChecks.verify(provider);
  const status = await trafficSettingsStatus();
  return { ...status, verification: { ...status.verification, test: verification.test } };
}

function timingSafeTextEqual(left, right) {
  const leftBuffer = Buffer.from(String(left || ""));
  const rightBuffer = Buffer.from(String(right || ""));
  if (leftBuffer.length !== rightBuffer.length) return false;
  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function parseCookies(req) {
  return Object.fromEntries(
    String(req.headers.cookie || "")
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf("=");
        if (index < 0) return [part, ""];
        return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      })
  );
}

function sessionCookie(value, maxAgeSeconds = SESSION_TTL_MS / 1000) {
  return [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(value || "")}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    IS_PRODUCTION_RUNTIME ? "Secure" : "",
    "Priority=High",
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`
  ].filter(Boolean).join("; ");
}

function clearSessionCookie() {
  return sessionCookie("", 0);
}

function cleanupSessions() {
  const now = Date.now();
  for (const [id, session] of sessions) {
    if (!session || session.expiresAt <= now) sessions.delete(id);
  }
}

function normalizeUserRole(role) {
  return role === USER_ROLES.b2b ? USER_ROLES.b2b : USER_ROLES.admin;
}

function userRoleLabel(role) {
  return normalizeUserRole(role) === USER_ROLES.b2b ? "B2B" : "관리자";
}

function authenticatedUserForCredentials(username, password) {
  if (timingSafeTextEqual(username, ADMIN_USERNAME) && timingSafeTextEqual(password, ADMIN_PASSWORD)) {
    return { username: ADMIN_USERNAME, role: USER_ROLES.admin, roleLabel: userRoleLabel(USER_ROLES.admin) };
  }
  if (
    B2B_ENABLED
    && timingSafeTextEqual(username, B2B_USERNAME)
    && timingSafeTextEqual(password, B2B_PASSWORD)
  ) {
    return { username: B2B_USERNAME, role: USER_ROLES.b2b, roleLabel: userRoleLabel(USER_ROLES.b2b) };
  }
  return null;
}

function createSession(username, role = USER_ROLES.admin) {
  cleanupSessions();
  const id = crypto.randomBytes(32).toString("base64url");
  sessions.set(id, {
    username,
    role: normalizeUserRole(role),
    createdAt: Date.now(),
    expiresAt: Date.now() + SESSION_TTL_MS
  });
  return id;
}

function getSession(req) {
  cleanupSessions();
  const id = parseCookies(req)[SESSION_COOKIE_NAME];
  if (!id) return null;
  const session = sessions.get(id);
  if (!session || session.expiresAt <= Date.now()) {
    sessions.delete(id);
    return null;
  }
  if (!sessionMatchesRequest(session, req)) {
    sessions.delete(id);
    return null;
  }
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  return { id, ...session };
}

function isAuthenticated(req) {
  return Boolean(getSession(req));
}

function publicSession(session) {
  if (!session) {
    return { authenticated: false, username: "", role: "", roleLabel: "" };
  }
  const role = normalizeUserRole(session.role);
  return {
    authenticated: true,
    username: session.username || "",
    role,
    roleLabel: userRoleLabel(role)
  };
}

function redirectPathForRole(role) {
  return normalizeUserRole(role) === USER_ROLES.b2b ? "/b2b" : "/admin";
}

function userRoleLabel(role) {
  return normalizeUserRole(role) === USER_ROLES.b2b ? "B2B" : "마스터";
}

async function authenticatedUserForCredentials(username, password) {
  if (timingSafeTextEqual(username, ADMIN_USERNAME) && timingSafeTextEqual(password, ADMIN_PASSWORD)) {
    return { username: ADMIN_USERNAME, role: USER_ROLES.admin, roleLabel: userRoleLabel(USER_ROLES.admin), accountType: "master" };
  }
  const member = await authenticateB2BMember(username, password);
  if (member) return member;
  if (
    B2B_ENABLED
    && timingSafeTextEqual(username, B2B_USERNAME)
    && timingSafeTextEqual(password, B2B_PASSWORD)
  ) {
    return { username: B2B_USERNAME, role: USER_ROLES.b2b, roleLabel: userRoleLabel(USER_ROLES.b2b), accountType: "demo" };
  }
  return null;
}

function createSession(username, role = USER_ROLES.admin, meta = {}, req = null) {
  cleanupSessions();
  const id = crypto.randomBytes(32).toString("base64url");
  sessions.set(id, {
    username,
    role: normalizeUserRole(role),
    memberId: meta.memberId || "",
    accountType: meta.accountType || (normalizeUserRole(role) === USER_ROLES.admin ? "master" : "member"),
    profile: meta.profile || null,
    consents: meta.consents || null,
    memberCreatedAt: meta.createdAt || "",
    lastLoginAt: meta.lastLoginAt || "",
    userAgentHash: req ? clientUserAgentHash(req) : "",
    sessionCreatedAt: Date.now(),
    expiresAt: Date.now() + SESSION_TTL_MS
  });
  return id;
}

function sessionMatchesRequest(session = {}, req = null) {
  if (!session || !req) return false;
  if (!session.userAgentHash) return true;
  return session.userAgentHash === clientUserAgentHash(req);
}

function publicSession(session) {
  if (!session) {
    return { authenticated: false, username: "", role: "", roleLabel: "", memberId: "", accountType: "", profile: null, expiresAt: "" };
  }
  const role = normalizeUserRole(session.role);
  return {
    authenticated: true,
    username: session.username || "",
    role,
    roleLabel: userRoleLabel(role),
    memberId: session.memberId || "",
    accountType: session.accountType || (role === USER_ROLES.admin ? "master" : "member"),
    profile: session.profile || null,
    consents: session.consents || null,
    memberCreatedAt: session.memberCreatedAt || "",
    lastLoginAt: session.lastLoginAt || "",
    sessionCreatedAt: session.sessionCreatedAt ? new Date(session.sessionCreatedAt).toISOString() : "",
    expiresAt: session.expiresAt ? new Date(session.expiresAt).toISOString() : ""
  };
}

function acceptsHtml(req) {
  return String(req.headers.accept || "").includes("text/html");
}

function escapeHtml(value = "") {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function policyContactHtml() {
  if (!PRIVACY_CONTACT_EMAIL) return "서비스 관리자";
  const escapedEmail = escapeHtml(PRIVACY_CONTACT_EMAIL);
  return `<a href="mailto:${escapedEmail}">${escapedEmail}</a>`;
}

function brandTitleHtml(text = "") {
  const escaped = escapeHtml(text || "");
  return escaped.replace(
    "숙박업 데이터랩 beta",
    '숙박업 데이터랩 <span class="brand-beta-badge">beta</span>'
  );
}

function publicPageContext() {
  return {
    escapeHtml, contactHtml: policyContactHtml(), contactEmail: PRIVACY_CONTACT_EMAIL,
    contactPhone: SERVICE_CONTACT_PHONE, operatorName: SERVICE_OPERATOR_NAME,
    policyVersion: LEGAL_POLICY_VERSION, signupEnabled: SIGNUP_ENABLED,
    signupClosedMessage: SIGNUP_CLOSED_MESSAGE, loginFailureLimit: LOGIN_FAILURE_LIMIT,
    lockMinutes: Math.max(1, Math.ceil(LOGIN_LOCK_MS / 60000)),
    sessionHours: Math.max(1, Math.round(SESSION_TTL_MS / 3600000)),
    businessName: SERVICE_BUSINESS_NAME, businessRegistrationNo: SERVICE_BUSINESS_REGISTRATION_NO,
    businessAddress: SERVICE_BUSINESS_ADDRESS, representativeName: SERVICE_REPRESENTATIVE_NAME,
    mailOrderNo: SERVICE_MAIL_ORDER_NO, privacyOfficerName: SERVICE_PRIVACY_OFFICER_NAME
  };
}

function publicFooterHtml() {
  return createPublicPages(publicPageContext()).footer();
}

function legalPage(title, eyebrow, sections, options = {}) {
  return createPublicPages(publicPageContext()).legalPage(title, eyebrow, sections, options);
}

function policyDocumentPage(name) {
  const document = buildPolicyDocument(name, publicPageContext());
  const historyNames = { terms: "terms", privacy: "privacy", refund: "refund", collection: "data-collection-notice", quality: "data-quality-notice", failure: "collection-failure-notice", retention: "api-key-retention-policy", disclaimer: "report-disclaimer", business: "business-info", dataSafety: "google-play-data-safety" };
  return legalPage(document.title, document.eyebrow, document.sections, {
    ...document.options,
    historyHref: "/policy-history/2026-07-08/" + historyNames[name] + ".html"
  });
}

function termsPage() {
  return policyDocumentPage("terms");
}

function privacyPage() {
  return policyDocumentPage("privacy");
}

function refundPolicyPage() {
  return policyDocumentPage("refund");
}

function dataCollectionNoticePage() {
  return policyDocumentPage("collection");
}

function dataQualityNoticePage() {
  return policyDocumentPage("quality");
}

function collectionFailureNoticePage() {
  return policyDocumentPage("failure");
}

function apiRetentionPolicyPage() {
  return policyDocumentPage("retention");
}

function reportDisclaimerPage() {
  return policyDocumentPage("disclaimer");
}

function businessInfoPage() {
  return policyDocumentPage("business");
}

function googlePlayDataSafetyPage() {
  return policyDocumentPage("dataSafety");
}

function accountRequestPage(session = {}) {
  const publicInfo = publicSession(session);
  const role = normalizeUserRole(session?.role);
  const accountName = publicInfo.username || "로그인 계정";
  const accountType = role === USER_ROLES.admin ? "관리자" : (publicInfo.accountType === "demo" ? "공용 테스트 계정" : "사업자 계정");
  const companyName = publicInfo.profile?.companyName || publicInfo.profile?.lodgingName || "";
  const ownerLine = [accountName, accountType, companyName].filter(Boolean).join(" · ");
  return legalPage("계정·검색 이력 삭제/정정 요청", "회원 권리 안내", [
    {
      title: "현재 요청 대상",
      body: `<p>현재 로그인 기준: <strong>${escapeHtml(ownerLine || "로그인 계정")}</strong></p><p>계정별 검색 이력, 관심숙소, 회원 정보는 로그인 아이디 기준으로 확인합니다.</p>`
    },
    {
      title: "요청 가능 항목",
      body: "<ul><li>회원 계정 삭제 또는 비활성화</li><li>연락처, 이메일, 숙소 또는 회사명 등 회원 정보 정정</li><li>내 검색 기록 삭제</li><li>관심숙소 등록 정보 삭제</li><li>개인정보 수집 및 이용 동의 철회</li></ul>"
    },
    {
      title: "요청 시 필요한 정보",
      body: "<ul><li>로그인 아이디</li><li>요청 유형: 계정 삭제, 정보 정정, 검색 이력 삭제, 관심숙소 삭제 중 선택</li><li>삭제 또는 정정할 범위</li><li>본인 확인과 처리 결과 안내를 받을 연락처</li></ul>"
    },
    {
      title: "처리 기준",
      body: "<p>운영자는 본인 확인 후 요청 범위와 처리 방법을 안내합니다. 별도 보관이 필요한 정보가 있으면 해당 근거와 범위를 확인합니다. 접수나 상태 변경만으로 자료의 삭제가 완료되는 것은 아닙니다.</p>"
    },
    {
      title: "요청 방법",
      body: `<p><a href="/account-delete">계정·데이터 삭제 요청 화면</a>에서 접수하거나 운영자에게 로그인 아이디와 요청 유형을 전달하세요. 문의: ${policyContactHtml()}</p><p>처리 전 실수로 인한 데이터 손실을 막기 위해 삭제 범위를 확인합니다. 자세한 기준은 <a href="/privacy">개인정보처리방침</a>을 확인해 주세요.</p>`
    }
  ], { backHref: role === USER_ROLES.admin ? "/admin" : "/b2b", backLabel: "서비스 화면으로 돌아가기" });
}

function forbiddenPage(message = "") {
  return createPublicPages(publicPageContext()).forbiddenPage(message);
}

function loginPage(message = "") {
  return createPublicPages(publicPageContext()).loginPage(message);
}

function signupPage(message = "", values = {}) {
  const escapedMessage = String(message || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const value = (key) => String(values[key] || "").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const selected = (key) => normalizeOwnershipStatus(values.ownershipStatus || values.hasGlamping) === key ? " selected" : "";
  const checked = (key) => isConsentAccepted(values[key]) ? " checked" : "";
  const eyeIcon = `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.1 12s3.7-7 9.9-7 9.9 7 9.9 7-3.7 7-9.9 7-9.9-7-9.9-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg><span class="sr-only">누르는 동안 비밀번호 보기</span>`;
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="application-name" content="SA DataLabs">
  <meta name="apple-mobile-web-app-title" content="SA DataLabs">
  <meta name="theme-color" content="#f7f6f0">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="apple-touch-icon" href="/icons/icon-192.png?v=20261125-sa-datalabs">
  <title>SA DataLabs 회원가입</title>
  <style>
    :root { color-scheme: light; font-family: "Pretendard Variable", Pretendard, "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif; }
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #f7f5f0; color: #162637; }
    main { width: min(100%, 640px); padding: 30px; border: 1px solid #d8ddd7; border-radius: 14px; background: #fff; box-shadow: 0 2px 8px rgba(22, 38, 55, .04); }
    .brand-kicker { display: inline-flex; align-items: center; gap: 7px; margin: 0 0 11px; color: #3f6350; font-size: 11px; font-weight: 800; letter-spacing: .105em; }
    h1 { margin: 0 0 12px; font-family: "Sabun MaruBuri", "MaruBuri", Georgia, serif; font-size: 34px; font-weight: 400; letter-spacing: -.06em; line-height: 1.2; }
    p { margin: 0 0 18px; color: #59636c; line-height: 1.55; }
    form { display: grid; gap: 14px; }
    .signup-summary {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 9px;
      margin: 0 0 18px;
    }
    .signup-summary article {
      display: grid;
      gap: 4px;
      padding: 12px;
      border: 1px solid #d8ddd7;
      border-radius: 12px;
      background: #f1f3ef;
    }
    .signup-summary strong {
      color: #31503f;
      font-size: 13px;
      font-weight: 800;
      line-height: 1.25;
    }
    .signup-summary span {
      color: #59636c;
      font-size: 11px;
      font-weight: 600;
      line-height: 1.4;
      word-break: keep-all;
    }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; align-items: start; }
    .field-with-action { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: center; }
    .password-control { position: relative; display: block; }
    .password-control input { padding-right: 56px; }
    label { display: grid; gap: 7px; font-size: 13px; font-weight: 700; color: #364652; }
    label > span:first-child { display: flex; min-height: 18px; align-items: center; gap: 3px; }
    input, select, textarea { width: 100%; min-height: 48px; padding: 0 13px; border: 1px solid #d8ddd7; border-radius: 10px; background: #fff; color: #162637; font: inherit; outline: none; }
    input[type="checkbox"] { width: 18px; height: 18px; min-height: 0; margin: 2px 0 0; padding: 0; accent-color: #3f6350; }
    textarea { min-height: 82px; padding-block: 11px; resize: vertical; }
    input:focus, select:focus, textarea:focus { border-color: #3f6350; box-shadow: 0 0 0 3px rgba(63, 99, 80, .13); }
    button { width: 100%; min-height: 54px; border: 1px solid #3f6350; border-radius: 10px; background: #3f6350; color: #fff; font: inherit; font-size: 17px; font-weight: 800; cursor: pointer; transition: background-color 160ms ease-out, border-color 160ms ease-out, color 160ms ease-out; }
    button:hover { border-color: #31503f; background: #31503f; }
    .inline-action { width: auto; min-width: 86px; min-height: 48px; padding: 0 14px; border: 1px solid #d8ddd7; border-radius: 10px; background: #fff; color: #31503f; font-size: 13px; }
    .inline-action:hover { border-color: #3f6350; background: #edf2ee; }
    .icon-action { position: absolute; top: 4px; right: 5px; display: inline-grid; place-items: center; width: 40px; min-width: 40px; min-height: 40px; padding: 0; border: 0; border-radius: 8px; background: transparent; color: #364652; }
    .icon-action:hover, .icon-action:focus-visible, .icon-action[data-active="true"] { background: #edf2ee; color: #31503f; }
    .sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
    .error { min-height: 20px; color: #ae4d49; font-size: 13px; font-weight: 700; }
    .hint, .field-status { min-height: 18px; margin: 0; color: #59636c; font-size: 12px; font-weight: 600; line-height: 1.35; }
    .field-status[data-state="ok"], .password-match[data-state="ok"] { color: #287f53; }
    .field-status[data-state="error"], .password-match[data-state="error"] { color: #ae4d49; }
    .agreements { display: grid; gap: 8px; padding: 14px; border: 1px solid #d8ddd7; border-radius: 12px; background: #f1f3ef; }
    .agreement-note {
      margin: 0;
      color: #59636c;
      font-size: 12px;
      font-weight: 600;
      line-height: 1.5;
      word-break: keep-all;
    }
    .check { display: grid; grid-template-columns: auto 1fr auto; align-items: start; gap: 10px; color: #162637; font-size: 13px; line-height: 1.4; }
    .check a { color: #31503f; font-weight: 800; text-decoration: none; }
    .password-match { min-height: 18px; color: #59636c; font-size: 12px; font-weight: 600; line-height: 1.35; }
    .required { color: #ae4d49; font-weight: 800; }
    .link { display: block; margin-top: 14px; color: #31503f; font-size: 13px; font-weight: 800; text-align: center; text-decoration: none; }
    .legal-links { display: flex; flex-wrap: wrap; justify-content: center; gap: 9px; margin-top: 12px; }
    .legal-links a { color: #59636c; font-size: 12px; font-weight: 700; text-decoration: none; }
    .legal-links a:hover { color: #31503f; }
    @media (max-width: 560px) {
      body { padding: 14px; }
      main { padding: 22px; }
      .grid, .signup-summary { grid-template-columns: 1fr; }
      .field-with-action { grid-template-columns: 1fr; }
      .inline-action { width: 100%; }
    }
  </style>
  <link rel="stylesheet" href="/public-site.css?v=20260920">
</head>
<body class="signup-page">
  ${publicHeader()}
  <main id="main">
    <p class="brand-kicker">SA DataLabs · ACCOUNT</p>
    <h1>회원가입</h1>
    <p>가입하면 일반 회원 기준으로 시작하며, 검색 이력과 관심숙소는 로그인 아이디 기준으로 관리됩니다.</p>
    <form method="post" action="/signup" data-signup-form>
      <label>
        <span>아이디 <b class="required">*</b></span>
        <span class="field-with-action">
          <input name="username" autocomplete="username" required value="${value("username")}" data-username>
          <button class="inline-action" type="button" data-check-username>중복 확인</button>
        </span>
        <small class="field-status" data-username-status aria-live="polite"></small>
      </label>
      <div class="grid">
        <label><span>비밀번호 <b class="required">*</b></span><span class="password-control"><input name="password" type="password" autocomplete="new-password" required data-password><button class="icon-action" type="button" data-hold-password aria-label="누르는 동안 비밀번호 보기" title="누르는 동안 보기">${eyeIcon}</button></span><small class="field-status" data-password-status>8자 이상 · 영문+숫자 · 대문자 또는 특수문자</small></label>
        <label><span>비밀번호 확인 <b class="required">*</b></span><input name="passwordConfirm" type="password" autocomplete="new-password" required data-password-confirm><small class="password-match" data-password-match aria-live="polite"></small></label>
      </div>
      <div class="grid">
        <label><span>연락처 <b class="required">*</b></span><input name="phone" autocomplete="tel" required value="${value("phone")}"></label>
        <label><span>이메일 <b class="required">*</b></span><input name="email" type="email" autocomplete="email" required value="${value("email")}" data-email><small class="field-status" data-email-status aria-live="polite"></small></label>
      </div>
      <div class="grid">
        <label>숙소 또는 회사명<input name="companyName" value="${value("companyName")}"></label>
        <label>숙박업소 보유 여부<select name="ownershipStatus">
          <option value="owned"${selected("owned")}>숙박업소 보유</option>
          <option value="planning"${selected("planning")}>오픈 준비 중</option>
          <option value="none"${selected("none")}>미보유 / 투자 검토</option>
          <option value="agency"${selected("agency")}>대행사 / 컨설턴트</option>
        </select></label>
      </div>
      <section class="agreements" aria-label="회원가입 필수 동의">
        <p class="agreement-note">가입에 필요한 정보와 선택 동의를 각각 확인해 주세요. 선택 항목을 동의하지 않아도 회원가입이 가능합니다.</p>
        <label class="check"><input type="checkbox" name="agreeTerms" value="1" required${checked("agreeTerms")}><span>(필수) SA DataLabs 이용약관에 동의합니다.</span><a href="/terms" target="_blank" rel="noopener">보기</a></label>
        <label class="check"><input type="checkbox" name="agreePrivacy" value="1" required${checked("agreePrivacy")}><span>(필수) 개인정보 수집 및 이용에 동의합니다.</span><a href="/privacy#required-consent" target="_blank" rel="noopener">보기</a></label>
        <label class="check"><input type="checkbox" name="agreeMarketing" value="1"${checked("agreeMarketing")}><span>(선택) 서비스 업데이트, 요금제, 운영 안내 등 마케팅 수신에 동의합니다.</span><span>선택</span></label>
        <label class="check"><input type="checkbox" name="confirmAge" value="1" required${checked("confirmAge")}><span>(필수) 만 14세 이상입니다.</span><span></span></label>
      </section>
      <p class="hint"><b class="required">*</b> 표시 항목은 필수 입력입니다.</p>
      <button type="submit">가입하고 시작</button>
      <div class="error">${escapedMessage}</div>
    </form>
    <a class="link" href="/login">이미 계정이 있습니다</a>
  </main>
  ${publicFooterHtml()}
  <script src="/signup.js" defer></script>
</body>
</html>`;
}

function signupScript() {
  return `"use strict";
(() => {
  const form = document.querySelector("[data-signup-form]");
  if (!form) return;
  const username = form.querySelector("[data-username]");
  const usernameButton = form.querySelector("[data-check-username]");
  const usernameStatus = form.querySelector("[data-username-status]");
  const password = form.querySelector("[data-password]");
  const confirm = form.querySelector("[data-password-confirm]");
  const passwordStatus = form.querySelector("[data-password-status]");
  const matchStatus = form.querySelector("[data-password-match]");
  const email = form.querySelector("[data-email]");
  const emailStatus = form.querySelector("[data-email-status]");
  if (!username || !password || !confirm || !matchStatus) return;

  let checkedUsername = "";
  let usernameAvailable = false;

  const setStatus = (element, text, state = "") => {
    if (!element) return;
    element.textContent = text;
    element.dataset.state = state;
  };

  const passwordPolicyMessage = (value) => {
    if (!value) return "8자 이상 · 영문+숫자 · 대문자 또는 특수문자";
    if (value.length < 8) return "비밀번호는 8자 이상이어야 합니다.";
    if (!/[A-Za-z]/.test(value) || !/\\d/.test(value)) return "영문과 숫자를 함께 포함해야 합니다.";
    if (!(/[A-Z]/.test(value) || /[^A-Za-z0-9]/.test(value))) return "대문자 또는 특수문자를 포함해야 합니다.";
    return "";
  };

  const updatePassword = () => {
    const left = password.value;
    const right = confirm.value;
    const passwordMessage = passwordPolicyMessage(left);
    if (passwordMessage) {
      setStatus(passwordStatus, passwordMessage, left ? "error" : "");
      password.setCustomValidity(left ? passwordMessage : "");
    } else {
      setStatus(passwordStatus, "사용 가능한 비밀번호입니다.", "ok");
      password.setCustomValidity("");
    }
    if (!left && !right) {
      setStatus(matchStatus, "", "");
      confirm.setCustomValidity("");
      return;
    }
    if (!right) {
      setStatus(matchStatus, "비밀번호를 한 번 더 입력하세요.", "");
      confirm.setCustomValidity("");
      return;
    }
    if (left === right) {
      setStatus(matchStatus, "비밀번호가 일치합니다.", "ok");
      confirm.setCustomValidity("");
      return;
    }
    setStatus(matchStatus, "비밀번호가 일치하지 않습니다.", "error");
    confirm.setCustomValidity("비밀번호 확인이 일치하지 않습니다.");
  };

  const updateEmail = () => {
    if (!email || !emailStatus) return;
    const value = email.value.trim();
    if (!value) {
      setStatus(emailStatus, "", "");
      email.setCustomValidity("");
      return;
    }
    if (/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(value)) {
      setStatus(emailStatus, "올바른 이메일 형식입니다.", "ok");
      email.setCustomValidity("");
      return;
    }
    setStatus(emailStatus, "이메일 형식을 확인하세요.", "error");
    email.setCustomValidity("이메일 형식을 확인하세요.");
  };

  const resetUsernameCheck = () => {
    checkedUsername = "";
    usernameAvailable = false;
    username.setCustomValidity("");
    setStatus(usernameStatus, "아이디 중복 확인을 진행하세요.", "");
  };

  const checkUsername = async () => {
    const value = username.value.trim();
    if (!value) {
      setStatus(usernameStatus, "아이디를 입력하세요.", "error");
      username.setCustomValidity("아이디를 입력하세요.");
      return false;
    }
    if (usernameButton) {
      usernameButton.disabled = true;
      usernameButton.textContent = "확인 중";
    }
    try {
      const response = await fetch("/api/signup/check-username?username=" + encodeURIComponent(value), {
        headers: { Accept: "application/json" }
      });
      const data = await response.json();
      checkedUsername = data.username || value.toLowerCase();
      usernameAvailable = Boolean(data.available);
      setStatus(usernameStatus, data.message || (usernameAvailable ? "사용 가능한 아이디입니다." : "사용할 수 없는 아이디입니다."), usernameAvailable ? "ok" : "error");
      username.setCustomValidity(usernameAvailable ? "" : (data.message || "사용할 수 없는 아이디입니다."));
      return usernameAvailable;
    } catch {
      checkedUsername = "";
      usernameAvailable = false;
      setStatus(usernameStatus, "중복 확인에 실패했습니다. 다시 시도하세요.", "error");
      username.setCustomValidity("아이디 중복 확인이 필요합니다.");
      return false;
    } finally {
      if (usernameButton) {
        usernameButton.disabled = false;
        usernameButton.textContent = "중복 확인";
      }
    }
  };

  form.querySelectorAll("[data-hold-password]").forEach((button) => {
    const setVisible = (visible) => {
      const input = button.parentElement ? button.parentElement.querySelector("input") : null;
      if (!input) return;
      input.type = visible ? "text" : "password";
      button.dataset.active = visible ? "true" : "false";
      button.setAttribute("aria-pressed", visible ? "true" : "false");
    };
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.setPointerCapture?.(event.pointerId);
      setVisible(true);
    });
    button.addEventListener("pointerup", () => setVisible(false));
    button.addEventListener("pointercancel", () => setVisible(false));
    button.addEventListener("pointerleave", () => setVisible(false));
    button.addEventListener("blur", () => setVisible(false));
    button.addEventListener("keydown", (event) => {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        setVisible(true);
      }
    });
    button.addEventListener("keyup", (event) => {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        setVisible(false);
      }
    });
  });

  if (usernameButton) usernameButton.addEventListener("click", checkUsername);
  username.addEventListener("input", resetUsernameCheck);
  password.addEventListener("input", updatePassword);
  confirm.addEventListener("input", updatePassword);
  if (email) email.addEventListener("input", updateEmail);
  form.addEventListener("submit", async (event) => {
    updatePassword();
    updateEmail();
    const normalizedUsername = username.value.trim().toLowerCase();
    if (!usernameAvailable || checkedUsername !== normalizedUsername) {
      event.preventDefault();
      const ok = await checkUsername();
      if (ok && form.reportValidity()) form.requestSubmit();
    }
  });
  updatePassword();
  updateEmail();
  if (username.value.trim()) resetUsernameCheck();
})();`;
}

function sendLogin(res, status = 200, message = "", extraHeaders = {}) {
  return send(res, status, loginPage(message), "text/html; charset=utf-8", extraHeaders);
}

function sendRedirect(res, location) {
  return send(res, 302, "", "text/plain; charset=utf-8", { Location: location });
}

function sendHeadRedirect(res, location) {
  return sendHead(res, 302, "text/plain; charset=utf-8", { Location: location });
}

function requireLogin(req, res, reqUrl) {
  const hadSessionCookie = Boolean(parseCookies(req)[SESSION_COOKIE_NAME]);
  if (getSession(req)) return true;
  const headers = hadSessionCookie ? { "Set-Cookie": clearSessionCookie() } : {};
  const message = hadSessionCookie ? "세션이 만료되었습니다. 다시 로그인하세요." : "";
  if (req.method === "GET" && acceptsHtml(req)) {
    sendLogin(res, 200, message, headers);
  } else if (req.method === "HEAD") {
    sendHead(res, 401, "application/json; charset=utf-8", headers);
  } else {
    send(res, 401, { error: message || "로그인이 필요합니다." }, "application/json; charset=utf-8", headers);
  }
  return false;
}

function sendForbidden(req, res, message = "관리자 권한이 필요합니다.") {
  if (req.method === "HEAD") return sendHead(res, 403);
  if (acceptsHtml(req)) return send(res, 403, forbiddenPage(message), "text/html; charset=utf-8");
  return send(res, 403, { error: message });
}

function requireAdminSession(session, req, res) {
  if (normalizeUserRole(session?.role) === USER_ROLES.admin) return true;
  sendForbidden(req, res);
  return false;
}

function routeRolePage(req, res, reqUrl, session) {
  if (!["GET", "HEAD"].includes(req.method)) return false;
  const role = normalizeUserRole(session?.role);
  const redirect = (location) => req.method === "HEAD" ? sendHeadRedirect(res, location) : sendRedirect(res, location);
  if (["/", "/view"].includes(reqUrl.pathname)) {
    redirect(redirectPathForRole(role));
    return true;
  }
  if (reqUrl.pathname === "/admin" && role !== USER_ROLES.admin) {
    redirect("/b2b");
    return true;
  }
  const adminUserView = reqUrl.pathname === "/b2b"
    && role === USER_ROLES.admin
    && reqUrl.searchParams.get("userView") === "admin";
  if (reqUrl.pathname === "/b2b" && role !== USER_ROLES.b2b) {
    if (adminUserView) return false;
    redirect("/admin");
    return true;
  }
  return false;
}

function securityHeaders() {
  const headers = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "X-Robots-Tag": "noindex, nofollow",
    "Referrer-Policy": "same-origin",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Content-Security-Policy": [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
      "font-src 'self' data: https://cdn.jsdelivr.net https://www.sabun.co.kr",
      "img-src 'self' data:",
      "connect-src 'self' https://cdn.jsdelivr.net",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join("; ")
  };

  if (IS_PRODUCTION_RUNTIME) {
    headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains";
  }

  return headers;
}

function send(res, status, body, contentType = "application/json; charset=utf-8", extraHeaders = {}) {
  // A disconnect or an error after a response began cannot start a second body.
  if (responseUnavailable(res)) return;
  const payload = typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, {
    ...securityHeaders(),
    "Content-Type": contentType,
    "Cache-Control": "no-store",
    ...extraHeaders
  });
  res.end(payload);
}

// The byte reservation covers preparation and network ownership separately
// from analytical work. A slow client never holds the shared analysis lease.
const companyResponse = createBoundedCompanyResponse({
  runWork: (operation, options) => runAnalyticalWork(operation, options),
  headers: securityHeaders
});

function sendHead(res, status, contentType = "application/json; charset=utf-8", extraHeaders = {}) {
  res.writeHead(status, {
    ...securityHeaders(),
    "Content-Type": contentType,
    "Cache-Control": "no-store",
    ...extraHeaders
  });
  res.end();
}

function notFound(res) {
  send(res, 404, { error: "Not found" });
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1024 * 1024) {
        req.destroy();
        reject(new Error("Request body is too large"));
      }
    });
    req.on("end", () => {
      resolve(body);
    });
  });
}

async function parseJsonBody(req) {
  const body = await readRequestBody(req);
  if (!body.trim()) return {};
  return JSON.parse(body);
}

async function parseLoginBody(req) {
  const body = await readRequestBody(req);
  if (!body.trim()) return {};
  if (String(req.headers["content-type"] || "").includes("application/json")) {
    return JSON.parse(body);
  }
  return Object.fromEntries(new URLSearchParams(body));
}

function safeJoin(base, requestPath) {
  const decoded = decodeURIComponent(requestPath);
  const resolvedBase = path.resolve(base);
  const resolved = path.resolve(resolvedBase, decoded.replace(/^[/\\]+/, ""));
  const relative = path.relative(resolvedBase, resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return null;
  return resolved;
}

function detectProvince(idOrName) {
  if (idOrName.includes("gyeonggi_south")) return "gyeonggi_south";
  if (idOrName.includes("jeonbuk")) return "jeonbuk";
  if (idOrName.includes("chungnam")) return "chungnam";
  if (idOrName.includes("chungbuk")) return "chungbuk";
  if (idOrName.includes("gyeongbuk")) return "gyeongbuk";
  if (idOrName.includes("gyeongnam")) return "gyeongnam";
  if (idOrName.includes("gyeonggi") || idOrName.includes("pocheon")) return "gyeonggi";
  return "local";
}

function provinceKeyForRun(dirName, manifest) {
  return manifest?.provinceKey && PROVINCES[manifest.provinceKey] ? manifest.provinceKey : detectProvince(dirName);
}

function displayNameForRun(dirName, manifest = null) {
  const province = PROVINCES[provinceKeyForRun(dirName, manifest)] || PROVINCES.local;
  const keyword = manifest?.keyword || province.keyword;
  const modePrefix = manifest?.searchMode === "company" || manifest?.keywordType === "company" ? "업체명 · " : "";
  const date = dirName.match(/(\d{8})/)?.[1] || "";
  return `${modePrefix}${keyword}${date ? ` · ${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6)}` : ""}`;
}

async function readRunConditions(dirPath, manifest, reportFile) {
  const result = {
    checkIn: manifest?.checkIn || "",
    checkOut: manifest?.checkOut || "",
    adults: manifest?.adults || "",
    productMode: manifest?.productMode || ""
  };
  if ((result.checkIn && result.checkOut && result.adults) || !reportFile) return result;

  try {
    const report = await fsp.readFile(path.join(dirPath, reportFile), "utf8");
    const match = report.match(/성인\s*(\d+)명,\s*1박,\s*체크인\s*(\d{4}-\d{2}-\d{2})\s*\/\s*체크아웃\s*(\d{4}-\d{2}-\d{2})/);
    if (match) {
      result.adults ||= Number(match[1]);
      result.checkIn ||= match[2];
      result.checkOut ||= match[3];
    }
  } catch {
    // Older runs may not have a report file; keep form defaults in that case.
  }
  return result;
}

async function readManifest(dirPath) {
  try {
    return JSON.parse(await fsp.readFile(path.join(dirPath, "manifest.json"), "utf8"));
  } catch {
    return null;
  }
}

function manifestFile(manifest, role, files, legacyMatcher) {
  const candidate = manifest?.fileRoles?.[role];
  if (candidate && files.includes(candidate)) return candidate;
  return files.find(legacyMatcher);
}

function runVisibleOutputFiles(files = []) {
  return (Array.isArray(files) ? files : []).filter((file) => /\.(csv|xlsx|md|html|png)$/i.test(file));
}

function isIncompleteRunDirectory(manifest, files = []) {
  const visibleFiles = runVisibleOutputFiles(files);
  if (!manifest) return visibleFiles.length === 0;
  const manifestFiles = runVisibleOutputFiles(manifest.files || []);
  const manifestCounts = manifest.counts && typeof manifest.counts === "object" ? Object.values(manifest.counts) : [];
  const hasCollectedCount = manifestCounts.some((value) => Number(value) > 0);
  return visibleFiles.length === 0 && manifestFiles.length === 0 && !hasCollectedCount;
}

function safeFilePart(value, fallback = "검색") {
  const cleaned = String(value || "")
    .normalize("NFKC")
    .replace(/[\\/:*?"<>|]/g, " ")
    .replace(/\s+/g, "_")
    .replace(/^_+|_+$/g, "");
  return (cleaned || fallback).slice(0, 80);
}

function downloadLabelForFile(file, manifest = {}) {
  const roles = manifest.fileRoles || {};
  const role = Object.entries(roles).find(([, name]) => name === file)?.[0];
  const labels = {
    platform: "플랫폼 통합 결과",
    report: "수집 리포트",
    overall: "네이버 전체 순위",
    ads: "네이버 광고 순위",
    regional: "네이버 지역별 순위",
    ddnayo: "떠나요 검색 결과",
    workbook: "전체 수집 결과",
    naverWorkbook: "네이버 순위 통합",
    yeogiManual: "여기어때 수동 보완"
  };
  if (role && labels[role]) return labels[role];
  if (/_glamping_crawl_test_report\.md$/i.test(file)) return "수집 리포트";
  if (/_glamping_crawl_test\.csv$/i.test(file)) return "플랫폼 통합 결과";
  if (/_overall_place_rank\.csv$/i.test(file)) return "네이버 전체 순위";
  if (/_ad_place_list\.csv$/i.test(file)) return "네이버 광고 순위";
  if (/_naver_place_glamping_clusters\.csv$/i.test(file)) return "네이버 지역별 순위";
  if (/_ddnayo_search_results\.csv$/i.test(file)) return "떠나요 검색 결과";
  if (/_glamping_crawl_results\.xlsx$/i.test(file)) return "전체 수집 결과";
  if (/_naver_place_glamping_clusters_with_overall\.xlsx$/i.test(file)) return "네이버 순위 통합";
  if (/_yeogi_manual_import\.csv$/i.test(file)) return "여기어때 수동 보완";
  return file;
}

function runCollectedAtSource(manifest = {}) {
  for (const key of ["completedAt", "finishedAt", "collectedAt", "startedAt", "createdAt"]) {
    if (!Number.isFinite(Date.parse(String(manifest?.[key] || "")))) continue;
    // A manual supplement can preserve a legacy directory timestamp in the
    // manifest. That preserved value must not become an observed collection time.
    return key === "collectedAt" && manifest.collectedAtSource === "filesystem" ? "filesystem" : "recorded";
  }
  return "filesystem";
}

function runCollectedAt(runId = "", manifest = {}, stat = {}) {
  for (const value of [
    manifest.completedAt,
    manifest.finishedAt,
    manifest.collectedAt,
    manifest.startedAt,
    manifest.createdAt
  ]) {
    const time = Date.parse(String(value || ""));
    if (Number.isFinite(time)) return new Date(time).toISOString();
  }
  // A legacy run id can contain the requested check-in date, so it is not a
  // trustworthy collection timestamp. Prefer the directory creation time and
  // only use the earliest remaining filesystem timestamp as a legacy fallback.
  const birthtime = Date.parse(String(stat.birthtime || ""));
  if (Number.isFinite(birthtime) && birthtime > 0) return new Date(birthtime).toISOString();
  const fallbackTimes = [stat.ctime, stat.mtime]
    .map((value) => Date.parse(String(value || "")))
    .filter((time) => Number.isFinite(time) && time > 0);
  return fallbackTimes.length ? new Date(Math.min(...fallbackTimes)).toISOString() : "";
}

function runCatalogRow({ id, manifest, files, stat }) {
  if (manifest && /^\?+$/.test(String(manifest.keyword || "").trim())) return null;
  const provinceKey = provinceKeyForRun(id, manifest);
  const collectedAt = runCollectedAt(id, manifest || {}, stat);
  const collectedAtSource = runCollectedAtSource(manifest);

  return {
    id,
    label: displayNameForRun(id, manifest),
    keyword: manifest?.keyword || (PROVINCES[provinceKey] || PROVINCES.local).keyword || "",
    searchKeyword: manifest?.searchKeyword || "",
    naverKeyword: manifest?.naverKeyword || "",
    searchIntent: manifest?.searchIntent || "",
    searchRegion: manifest?.searchRegion || "",
    searchScope: manifest?.searchScope || "",
    searchScopeLabel: manifest?.searchScopeLabel || "",
    keywordType: manifest?.keywordType || "province",
    searchMode: manifest?.searchMode || (manifest?.keywordType === "company" ? "company" : "keyword"),
    searchModeLabel: SEARCH_MODES[manifest?.searchMode] || (manifest?.keywordType === "company" ? SEARCH_MODES.company : SEARCH_MODES.keyword),
    collectionMode: manifest?.collectionMode || "precision",
    collectionModeLabel: manifest?.collectionModeLabel || COLLECTION_MODES[manifest?.collectionMode] || COLLECTION_MODES.precision,
    sourceRole: sourceRoleForCollectionSource(manifest?.collectionSource, manifest?.sourceRole || USER_ROLES.admin),
    collectionSource: normalizeCollectionSource(manifest?.collectionSource, manifest?.sourceRole || USER_ROLES.admin),
    collectionSourceLabel: manifest?.collectionSourceLabel || collectionSourceLabel(normalizeCollectionSource(manifest?.collectionSource, manifest?.sourceRole || USER_ROLES.admin)),
    collectionPurpose: manifest?.collectionPurpose || "revenue_detail",
    dayUseMode: manifest?.dayUseMode || "detail",
    collectionPurposeLabel: manifest?.collectionPurposeLabel || COLLECTION_PURPOSES[manifest?.collectionPurpose] || COLLECTION_PURPOSES.revenue_detail,
    detailRankRanges: manifest?.detailRankRanges || "",
    bookingRangeDays: manifest?.bookingRangeDays || 1,
    bookingRangePlaceLimit: manifest?.bookingRangePlaceLimit || 0,
    checkIn: manifest?.checkIn || "",
    checkOut: manifest?.checkOut || "",
    province: provinceKey,
    provinceLabel: (PROVINCES[provinceKey] || PROVINCES.local).label,
    collectedAt,
    collectedAtSource,
    updatedAt: stat.mtime.toISOString(),
    counts: manifest?.counts || {},
    workerKey: manifest?.workerKey || null,
    trigger: manifest?.trigger || null,
    collectorEngine: manifest?.collectorEngine || null,
    collectionQuality: manifest?.collectionQuality || null,
    files: manifest?.files || files
  };
}
const runCatalog = createRunCatalog({
  outputsDir: OUTPUTS_DIR, readManifest, isIncompleteRunDirectory, projectRun: runCatalogRow
});
async function listRuns() {
  await fsp.mkdir(OUTPUTS_DIR, { recursive: true });
  try { return await runCatalog.list(); }
  catch (error) {
    // Publication may atomically add a run while a read is in progress. Retry
    // that changing snapshot once; never return an empty/stale success on error.
    if (error.code !== "RUN_CATALOG_CHANGED_DURING_SCAN") throw error;
    return runCatalog.list();
  }
}

function placeRankComparisonScope(run = {}) {
  const keyword = compactKeyword(run.keyword || run.label || "").toLowerCase();
  const observedKeyword = compactKeyword(run.naverKeyword || run.searchKeyword || run.keyword || run.label || "").toLowerCase();
  const searchMode = normalizeSearchMode(run.searchMode || (run.keywordType === "company" ? "company" : "keyword"));
  const detailRange = String(run.detailRankRanges || "").replace(/\s+/g, "").replace(/~/g, "-") || "unknown";
  return [keyword, observedKeyword, searchMode, detailRange].join("|");
}

function placeRankIdentity(item = {}) {
  const placeId = extractNaverPlaceId(item);
  if (placeId) return `place:${placeId}`;
  const bookingBusinessId = extractBookingBusinessId(item);
  if (bookingBusinessId) return `booking:${bookingBusinessId}`;
  if (item.sourceKey) return `source:${item.sourceKey}`;
  const name = compactKeyword(item.name || item.companyName || "").toLowerCase();
  const location = compactKeyword(item.address || item.region || item.addressRegion || "").toLowerCase();
  return name ? `name:${name}|${location}` : "";
}

function rankedPlaceRows(data = {}) {
  const rankingItems = Array.isArray(data?.ranking?.items) && data.ranking.items.length
    ? data.ranking.items
    : (Array.isArray(data?.availability?.items) ? data.availability.items : []);
  const comparisonRanges = parseRankRanges(data?.run?.detailRankRanges, "1-50");
  const byIdentity = new Map();
  rankingItems.forEach((item, index) => {
    const rank = Number(item?.overallRank || item?.rank || index + 1);
    const identity = placeRankIdentity(item || {});
    if (!identity || !Number.isFinite(rank) || rank <= 0 || !rankIncludedInRanges(rank, comparisonRanges)) return;
    const row = {
      identity,
      name: item.name || item.companyName || "확인불가",
      rank: Math.round(rank),
      region: item.region || item.addressRegion || ""
    };
    const previous = byIdentity.get(identity);
    if (!previous || row.rank < previous.rank) byIdentity.set(identity, row);
  });
  return [...byIdentity.values()].sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name, "ko"));
}

function buildPlaceRankComparison(currentData = {}, previousData = {}, previousRun = {}) {
  const currentRows = rankedPlaceRows(currentData);
  const previousRows = rankedPlaceRows(previousData);
  const previousByIdentity = new Map(previousRows.map((row) => [row.identity, row]));
  const currentByIdentity = new Map(currentRows.map((row) => [row.identity, row]));
  const changes = [];
  const stats = { improved: 0, declined: 0, unchanged: 0, newlyRanked: 0, droppedOut: 0 };

  for (const row of currentRows) {
    const previous = previousByIdentity.get(row.identity);
    if (!previous) {
      stats.newlyRanked += 1;
      changes.push({ type: "new", name: row.name, region: row.region, currentRank: row.rank, previousRank: null, delta: null });
      continue;
    }
    const delta = previous.rank - row.rank;
    if (delta > 0) {
      stats.improved += 1;
      changes.push({ type: "up", name: row.name, region: row.region, currentRank: row.rank, previousRank: previous.rank, delta });
    } else if (delta < 0) {
      stats.declined += 1;
      changes.push({ type: "down", name: row.name, region: row.region, currentRank: row.rank, previousRank: previous.rank, delta });
    } else {
      stats.unchanged += 1;
    }
  }

  for (const row of previousRows) {
    if (currentByIdentity.has(row.identity)) continue;
    stats.droppedOut += 1;
    changes.push({ type: "out", name: row.name, region: row.region, currentRank: null, previousRank: row.rank, delta: null });
  }

  const typeWeight = { down: 4, out: 3, up: 2, new: 1 };
  changes.sort((a, b) => (typeWeight[b.type] - typeWeight[a.type]) || Math.abs(b.delta || 0) - Math.abs(a.delta || 0) || (a.currentRank || a.previousRank || 9999) - (b.currentRank || b.previousRank || 9999));
  return {
    available: true,
    currentRunId: currentData?.run?.id || "",
    previousRunId: previousRun.id || "",
    previousRunLabel: previousRun.label || previousData?.run?.label || previousRun.id || "",
    previousCollectedAt: previousRun.updatedAt || previousData?.run?.collectedAt || "",
    scope: {
      keyword: currentData?.run?.keyword || "",
      detailRankRanges: currentData?.run?.detailRankRanges || "",
      currentCount: currentRows.length,
      previousCount: previousRows.length
    },
    stats,
    changes: changes.slice(0, 100)
  };
}

async function placeRankComparisonForRun(data = {}) {
  const currentRun = data?.run || {};
  const scope = placeRankComparisonScope(currentRun);
  const currentUpdatedAt = currentRun.updatedAt || currentRun.collectedAt || "";
  if (!scope || !currentUpdatedAt) {
    return { available: false, reason: "비교 기준 정보를 확인할 수 없습니다." };
  }
  try {
    const previousRun = (await listRuns()).find((run) => {
      if (!run?.id || run.id === currentRun.id) return false;
      return placeRankComparisonScope(run) === scope && String(run.updatedAt || "") < String(currentUpdatedAt);
    });
    if (!previousRun) {
      return { available: false, reason: "동일 키워드·순위 범위의 직전 수집 결과가 없습니다." };
    }
    const previousData = await loadRun(previousRun.id, {
      skipCompanyMaster: true,
      skipHistory: true,
      skipTourismVisitors: true,
      skipTourismDemandStrengthHistory: true,
      applyCompanyMaster: false,
      includeRankComparison: false
    });
    if (!previousData) return { available: false, reason: "직전 수집 결과를 열 수 없습니다." };
    return buildPlaceRankComparison(data, previousData, previousRun);
  } catch (error) {
    return { available: false, reason: `순위 비교 준비 실패: ${error.message}` };
  }
}

function cloneJson(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

function normalizeCollectionSource(value, role = USER_ROLES.admin) {
  const text = String(value || "").trim().toLowerCase();
  if (["b2b_search", "b2b"].includes(text)) return "b2b_search";
  if (["admin_search", "admin", "crawl"].includes(text)) return "admin_search";
  if (["backfill", "master_backfill"].includes(text)) return "master_backfill";
  return normalizeUserRole(role) === USER_ROLES.b2b ? "b2b_search" : "admin_search";
}

function sourceRoleForCollectionSource(collectionSource, role = USER_ROLES.admin) {
  const source = normalizeCollectionSource(collectionSource, role);
  if (source === "b2b_search") return USER_ROLES.b2b;
  return normalizeUserRole(role);
}

function collectionSourceLabel(collectionSource) {
  return {
    admin_search: "관리자 수집",
    b2b_search: "B2B 검색",
    master_backfill: "마스터 백필"
  }[normalizeCollectionSource(collectionSource)] || "관리자 수집";
}

const B2B_PRIVATE_FIELD_KEYS = new Set([
  "sourceKey",
  "placeId",
  "place_id",
  "bookingBusinessId",
  "bookingBusinessIds",
  "placeIds",
  "companyId",
  "companyProfile",
  "companyMaster",
  "companyMasterOverlay",
  "adminRegionalOperations",
  "regionalOperations",
  "manualCorrection",
  "manualCorrectionHistory",
  "manualCorrectionRevision",
  "adminProfile",
  "adminProfileHistory",
  "companyManualCorrection",
  "manualCorrectionApplied",
  "adminReview",
  "adminReviewHistory",
  "salesContact",
  "salesContactHistory",
  "duplicateCandidates",
  "sourceIndex",
  "sourceRoles",
  "collectionSources",
  "sourceStats",
  "downloads",
  "files",
  "file",
  "history",
  "urls",
  "url"
]);

function stripB2BPrivateFields(value) {
  if (Array.isArray(value)) {
    value.forEach(stripB2BPrivateFields);
    return value;
  }
  if (!value || typeof value !== "object") return value;
  for (const key of Object.keys(value)) {
    if (B2B_PRIVATE_FIELD_KEYS.has(key)) {
      delete value[key];
    } else {
      stripB2BPrivateFields(value[key]);
    }
  }
  return value;
}

function publicRunsForRole(runs = [], role = USER_ROLES.admin) {
  if (normalizeUserRole(role) === USER_ROLES.admin) return runs;
  return [];
}

function publicRunForRole(runData, role = USER_ROLES.admin) {
  if (normalizeUserRole(role) === USER_ROLES.admin || !runData) return runData;
  const copy = cloneJson(runData);
  return stripB2BPrivateFields(copy);
}

function b2bSearchPayload(value = {}) {
  const keyword = String(value.keyword || value.query || "").trim();
  if (!keyword) {
    const error = new Error("검색어를 입력해야 합니다.");
    error.statusCode = 400;
    throw error;
  }
  const detailRankRanges = String(value.detailRankRanges || "1-10").trim() || "1-10";
  const detailPlaceLimit = Math.min(20, rankRangePlaceLimit(parseRankRanges(detailRankRanges, "1-10")) || 10);
  const providedPlaceLimit = Math.max(0, Math.min(20, Math.round(Number(value.bookingRangePlaceLimit) || 0)));
  return {
    keyword,
    checkIn: value.checkIn || kstDate(0),
    checkOut: value.checkOut || kstDate(6),
    searchMode: "keyword",
    productMode: normalizeProductMode(value.productMode || "all"),
    collectionMode: normalizeCollectionMode(value.collectionMode || "precision"),
    detailRankRanges,
    bookingRangeDays: Number(value.bookingRangeDays) || 7,
    bookingRangePlaceLimit: Math.max(providedPlaceLimit, detailPlaceLimit),
    sourceRole: USER_ROLES.b2b,
    collectionSource: "b2b_search",
    clientRequestId: crawlQueueClientRequestId(value.clientRequestId)
  };
}

function b2bMyLodgePayload(value = {}) {
  const lodgingName = String(value.lodgingName || value.companyName || value.keyword || value.query || "").trim();
  if (!lodgingName) {
    const error = new Error("숙소명을 입력해야 수집할 수 있습니다.");
    error.statusCode = 400;
    throw error;
  }
  const rawBookingRangeDays = Number(value.bookingRangeDays);
  const bookingRangeDays = Math.max(1, Math.min(31, Math.round(Number.isFinite(rawBookingRangeDays) ? rawBookingRangeDays : 7)));
  return {
    keyword: lodgingName,
    checkIn: value.checkIn || kstDate(0),
    checkOut: value.checkOut || kstDate(Math.max(1, bookingRangeDays) - 1),
    searchMode: "company",
    productMode: normalizeProductMode(value.productMode || "all"),
    collectionMode: normalizeCollectionMode(value.collectionMode || "precision"),
    detailRankRanges: String(value.detailRankRanges || "1-5").trim() || "1-5",
    bookingRangeDays,
    bookingRangePlaceLimit: Math.max(1, Math.min(5, Math.round(Number(value.bookingRangePlaceLimit) || 3))),
    sourceRole: USER_ROLES.b2b,
    collectionSource: "b2b_search",
    clientRequestId: crawlQueueClientRequestId(value.clientRequestId)
  };
}

function b2bMyLodgeMatchScore(item = {}, targetName = "") {
  const name = String(item.name || item.companyName || item["업체명"] || "").trim();
  const candidate = companyPlatformKey(name);
  const target = companyPlatformKey(targetName);
  if (!candidate || !target) return 0;
  if (candidate === target) return 100;
  const looseCandidate = normalizeCompanyLooseName(name);
  const looseTarget = normalizeCompanyLooseName(targetName);
  if (looseCandidate && looseTarget && looseCandidate === looseTarget) return 96;
  if (target.includes(candidate) && candidate.length >= 3) return 90;
  if (candidate.includes(target) && target.length >= 3) return 86;
  if (looseCandidate && looseTarget && looseTarget.includes(looseCandidate) && looseCandidate.length >= 3) return 84;
  if (looseCandidate && looseTarget && looseCandidate.includes(looseTarget) && looseTarget.length >= 3) return 82;
  const tokens = String(targetName || "")
    .normalize("NFKC")
    .split(/\s+/)
    .map(companyPlatformKey)
    .filter((token) => token.length >= 2 && !["글램핑", "캠핑", "카라반", "리조트", "펜션"].includes(token));
  if (tokens.length && tokens.every((token) => candidate.includes(token))) return 72;
  return 0;
}

function b2bMyLodgeCandidateItems(data = {}, targetName = "") {
  const availabilityItems = Array.isArray(data?.availability?.items) ? data.availability.items : [];
  const rankingItems = Array.isArray(data?.ranking?.items) ? data.ranking.items : [];
  const rows = [
    ...availabilityItems.map((item, index) => ({ item, index, source: "availability" })),
    ...rankingItems.map((item, index) => ({ item, index, source: "ranking" }))
  ];
  const byKey = new Map();
  for (const row of rows) {
    const item = row.item || {};
    const key = item.bookingBusinessId || item.placeId || item.sourceKey || companyPlatformKey(item.name || item.companyName || "");
    if (!key) continue;
    const score = b2bMyLodgeMatchScore(item, targetName);
    const rank = Number(item.overallRank || item.rank || row.index + 1);
    const detailBonus = row.source === "availability" || item.hasInventory ? 12 : 0;
    const revenueBonus = Number(item.weeklyEstimatedRevenue || item.weeklyAdjustedRevenue || 0) > 0 ? 5 : 0;
    const rankBonus = Number.isFinite(rank) && rank > 0 ? Math.max(0, 6 - Math.min(5, rank)) : 0;
    const weightedScore = score + detailBonus + revenueBonus + rankBonus;
    const next = {
      item,
      name: item.name || item.companyName || "",
      score: weightedScore,
      matchScore: score,
      source: row.source,
      rank: Number.isFinite(rank) ? rank : null
    };
    const prev = byKey.get(key);
    if (!prev || next.score > prev.score) byKey.set(key, next);
  }
  return [...byKey.values()]
    .filter((row) => row.matchScore > 0 || byKey.size === 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

function publicB2BMyLodgeVerification(item = {}) {
  const correction = item.companyManualCorrection || item.companyProfile?.manualCorrection || item.manualCorrection || {};
  if (!manualCorrectionHasValue(correction)) return {};
  const lodging = manualCorrectionLodgingBasisTotal(correction);
  const dayUse = Number(correction.dayUseBasisTotal);
  return {
    verifiedCorrectionApplied: true,
    verifiedLodgingBasisTotal: Number.isFinite(lodging) && lodging > 0 ? Math.round(lodging) : null,
    verifiedDayUseBasisTotal: Number.isFinite(dayUse) && dayUse > 0 ? Math.round(dayUse) : null,
    verifiedCorrectionLabel: "운영 검수값",
    verifiedCorrectionSource: "company_master",
    verifiedCorrectionNote: sanitizeMemberText(correction.note || "", 180),
    verifiedCorrectionUpdatedAt: sanitizeMemberText(correction.updatedAt || "", 40),
    verifiedRoomSegments: manualCorrectionRoomSegments(correction)
  };
}

async function runB2BCrawlerWithReuse(crawlPayload = {}) {
  const signature = crawlPayloadSignature(crawlPayload);
  const cached = reusableRecentCrawlResult(signature);
  if (cached) {
    return resolveCrawlJob(cached, { signature, waiterCount: 1 }, "recent_reuse");
  }

  const existing = findReusableCrawlJob(signature);
  if (existing) {
    attachCrawlJobClient(existing, crawlPayload);
    const result = await existing.promise;
    return resolveCrawlJob(result, existing, "shared");
  }

  const reuse = await findReusableCompletedB2BSearch(crawlPayload, { signature });
  if (reuse) {
    const result = {
      runId: reuse.runId,
      reuse,
      crawlTiming: {
        recorded: false,
        success: true,
        durationSeconds: 0,
        reused: true,
        reuseMode: reuse.mode,
        reusedRunId: reuse.runId,
        reusedCompletedAt: reuse.completedAt,
        ageSeconds: reuse.ageSeconds
      },
      queueStatus: {
        mode: "completed_reuse",
        signature,
        waiterCount: 1
      }
    };
    recentCrawlResults.set(signature, { createdAt: Date.now(), result });
    return result;
  }

  return runCrawler(crawlPayload);
}

function b2bSearchResultReusedCollection(result = {}) {
  const queueMode = String(result?.queueStatus?.mode || "");
  return Boolean(result?.reuse || result?.crawlTiming?.reused)
    || ["recent_reuse", "completed_reuse", "shared"].includes(queueMode);
}

async function runB2BSearch(payload = {}, context = {}) {
  const crawlPayload = b2bSearchPayload(payload);
  const signature = crawlPayloadSignature(crawlPayload);
  const completedReuse = await findReusableCompletedB2BSearch(crawlPayload, { signature }).catch(() => null);
  const sameSearchReuse = completedReuse || reusableRecentCrawlResult(signature) || findReusableCrawlJob(signature);
  await assertB2BMemberSearchPolicy(crawlPayload, context.session || {}, sameSearchReuse);
  const b2bSubscriber = b2bSubscriberFromContext({
    ...context,
    quotaCounted: !sameSearchReuse
  }, crawlPayload);
  if (b2bSubscriber) crawlPayload.b2bSubscriber = b2bSubscriber;
  const result = await runB2BCrawlerWithReuse(crawlPayload);
  const runId = result?.runId || "";
  if (!runId) {
    const error = new Error("검색 결과를 저장하지 못했습니다.");
    error.statusCode = 500;
    throw error;
  }
  const data = await loadRun(runId, { skipCompanyMaster: true, skipHistory: true, applyCompanyMaster: true });
  if (!data) {
    const error = new Error("검색 결과를 불러오지 못했습니다.");
    error.statusCode = 500;
    throw error;
  }
  const searchHistory = context.session
    ? await appendB2BSearchHistory({
        session: context.session,
        req: context.req,
        payload: crawlPayload,
        runId,
        data,
        crawlTiming: result.crawlTiming || null,
        quotaCounted: (b2bSubscriber?.quotaCounted !== false) && !b2bSearchResultReusedCollection(result)
      })
    : null;
  return {
    ok: true,
    runId,
    data: publicRunForRole(data, USER_ROLES.b2b),
    crawlTiming: result.crawlTiming || null,
    reuse: result.reuse || null,
    queueStatus: result.queueStatus || null,
    searchHistory
  };
}

async function runB2BMyLodgeCollection(payload = {}) {
  const crawlPayload = b2bMyLodgePayload(payload);
  const result = await runCrawler(crawlPayload);
  const runId = result?.runId || "";
  if (!runId) {
    const error = new Error("관심숙소 수집 결과를 저장하지 못했습니다.");
    error.statusCode = 500;
    throw error;
  }
  const data = await loadRun(runId, { skipCompanyMaster: true, skipHistory: true, applyCompanyMaster: true });
  if (!data) {
    const error = new Error("관심숙소 수집 결과를 불러오지 못했습니다.");
    error.statusCode = 500;
    throw error;
  }
  const candidates = b2bMyLodgeCandidateItems(data, crawlPayload.keyword);
  const publicCandidates = publicRunForRole({ items: candidates.map((row) => row.item) }, USER_ROLES.b2b)?.items || [];
  const candidateItems = publicCandidates.map((item, index) => ({
    ...item,
    ...publicB2BMyLodgeVerification(candidates[index]?.item || {}),
    matchScore: candidates[index]?.matchScore || 0,
    matchName: candidates[index]?.name || "",
    matchSource: candidates[index]?.source || "",
    matchRank: candidates[index]?.rank || null
  }));
  return {
    ok: true,
    runId,
    keyword: crawlPayload.keyword,
    selectedItem: candidateItems[0] || null,
    candidateItems,
    selectedSummary: candidates[0]
      ? {
          name: candidates[0].name || "",
          matchScore: candidates[0].matchScore || 0,
          rank: candidates[0].rank || null,
          source: candidates[0].source || ""
        }
      : null,
    crawlTiming: result.crawlTiming || null
  };
}

async function seedOutputsFromRepo() {
  const source = path.resolve(REPO_OUTPUTS_DIR);
  const target = path.resolve(OUTPUTS_DIR);
  if (process.env.SEED_OUTPUTS_FROM_REPO === "0" || source === target || !fs.existsSync(source)) return;

  await fsp.mkdir(target, { recursive: true });
  const entries = await fsp.readdir(source, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory() || !/_glamping_\d{8}(?:_\d{6})?$/.test(entry.name)) continue;
    const from = path.join(source, entry.name);
    const to = path.join(target, entry.name);
    if (fs.existsSync(to)) continue;
    await fsp.cp(from, to, { recursive: true });
  }
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"') {
      if (quoted && next === '"') {
        field += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
      continue;
    }

    if (char === "," && !quoted) {
      row.push(field);
      field = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i += 1;
      row.push(field);
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
      field = "";
      continue;
    }

    field += char;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const headers = rows.shift() || [];
  return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] || ""])));
}

function csvEscape(value) {
  if (value === null || value === undefined) return "";
  const text = String(value);
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

async function writeCsv(filePath, rows, columns) {
  const lines = [
    columns.join(","),
    ...rows.map((row) => columns.map((column) => csvEscape(row[column])).join(","))
  ];
  await fsp.writeFile(filePath, `\uFEFF${lines.join("\n")}`, "utf8");
}

function csvHeaderLine(text) {
  return String(text || "")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/, 1)[0]
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function orderedColumns(rows, preferred = []) {
  const seen = new Set();
  const columns = [];
  for (const column of preferred) {
    if (!seen.has(column)) {
      seen.add(column);
      columns.push(column);
    }
  }
  for (const row of rows) {
    for (const column of Object.keys(row)) {
      if (!seen.has(column)) {
        seen.add(column);
        columns.push(column);
      }
    }
  }
  return columns;
}

function decodeHtmlEntities(text) {
  return String(text || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function htmlToLines(text) {
  const cleaned = decodeHtmlEntities(String(text || ""))
    .replace(/<script[\s\S]*?<\/script>/gi, "\n")
    .replace(/<style[\s\S]*?<\/style>/gi, "\n")
    .replace(/<(br|p|li|div|article|section|a|span|strong|em|h[1-6])\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "\n")
    .replace(/\r/g, "\n");
  return cleaned
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

const YEOGI_CATEGORY_RE = /(?:풀빌라\s*펜션|비즈니스\s*호텔|레지던스\s*호텔|관광\s*호텔|모텔|호텔|펜션|캠핑|리조트|게스트하우스|한옥|카라반)/i;
const YEOGI_CATEGORY_START_RE = /^(?:풀빌라\s*펜션|비즈니스\s*호텔|레지던스\s*호텔|관광\s*호텔|모텔|호텔|펜션|캠핑|리조트|게스트하우스|한옥|카라반)\s*/i;
const YEOGI_PRICE_RE = /(?:\d{1,3},)*\d{1,3}\s*원\s*~?|(?:\d{1,3},)+\d{3}/g;

function yeogiTextLines(text) {
  const categoryBreakRe = /(원|개|확인|마감|매진)(풀빌라\s*펜션|비즈니스\s*호텔|레지던스\s*호텔|관광\s*호텔|모텔|호텔|펜션|캠핑|리조트|게스트하우스|한옥|카라반)(?=[가-힣A-Za-z0-9★\[])/g;
  return htmlToLines(text)
    .flatMap((line) => line.replace(categoryBreakRe, "$1\n$2").split(/\n+/))
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function yeogiLowestPrice(text) {
  const matches = String(text || "").match(YEOGI_PRICE_RE) || [];
  const values = matches
    .map((item) => Number(String(item).replace(/[^\d]/g, "")))
    .filter((value) => Number.isFinite(value) && value >= 10000);
  if (!values.length) return matches[0] || "";
  return `${Math.min(...values).toLocaleString("ko-KR")}원`;
}

function yeogiLocationFromText(text) {
  const match = String(text || "").match(/[가-힣]{2,20}(?:시|군|구|읍|면|동)/);
  if (!match) return { value: "", index: -1 };
  const raw = match[0];
  const afterLodgingWord = raw.match(/.*(?:글램핑|캠핑|카라반|펜션|풀빌라|리조트|스파|호텔|빌라)([가-힣]{2,6}(?:시|군|구|읍|면|동))$/)?.[1];
  const suffix = afterLodgingWord || raw.match(/[가-힣]{2,4}(?:시|군|구|읍|면|동)$/)?.[0] || raw;
  return { value: suffix, index: (match.index || 0) + raw.lastIndexOf(suffix) };
}

function cleanYeogiName(value) {
  return String(value || "")
    .replace(YEOGI_CATEGORY_START_RE, "")
    .replace(/^(?:Image|이미지|대표 사진|광고)\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseYeogiCompactLine(line) {
  const text = String(line || "").replace(/\s+/g, " ").trim();
  if (!YEOGI_CATEGORY_RE.test(text)) return null;
  if (!/글램핑|캠핑|카라반|펜션|풀빌라|리조트|호텔|스테이|빌리지|캠프|camp|glamp/i.test(text)) return null;

  const category = text.match(YEOGI_CATEGORY_RE)?.[0] || "숙박";
  const body = text.replace(YEOGI_CATEGORY_START_RE, "");
  const locationInfo = yeogiLocationFromText(body);
  const location = locationInfo.value;
  const price = yeogiLowestPrice(text);
  const ratingMatch = text.match(/(\d(?:\.\d)?)(?:\s*)?([\d,]+)명\s*평가/);
  const rating = ratingMatch?.[1] || "";
  const reviews = ratingMatch?.[2] ? `${ratingMatch[2]}명 평가` : "";

  let nameSource = body;
  if (location && locationInfo.index > 0) nameSource = body.slice(0, locationInfo.index);
  else {
    const stop = body.search(/(?:\d(?:\.\d)?\s*[\d,]+명\s*평가|반짝특가|타임특가|쿠폰|숙박|대실|다른 날짜 확인|[\d,]+\s*원)/);
    if (stop > 0) nameSource = body.slice(0, stop);
  }

  const name = cleanYeogiName(nameSource);
  if (!name || name.length < 2 || name.length > 80) return null;

  const soldOut = /예약마감|예약완료|마감|매진|품절|sold\s*out|unavailable|다른 날짜 확인/i.test(text);
  return {
    rank: "",
    name,
    category,
    location,
    rating,
    reviews,
    price,
    url: "",
    section: /^광고$|광고\s|^AD$/i.test(text) ? "광고" : "수동수집",
    adFlag: /^광고$|광고\s|^AD$/i.test(text) ? "Y" : "확인불가",
    reservationAvailable: soldOut ? "N" : price ? "Y" : "확인불가",
    availabilityStatus: soldOut ? "예약마감/매진 문구 감지" : price ? "가격 노출" : "가격/매진 문구 미확인",
    raw: text.slice(0, 500)
  };
}

function findRowValue(row, keys) {
  for (const key of keys) {
    const foundKey = Object.keys(row).find((item) => item.replace(/^\uFEFF/, "").trim().toLowerCase() === key.toLowerCase());
    if (foundKey && String(row[foundKey] || "").trim()) return String(row[foundKey]).trim();
  }
  return "";
}

function normalizeImportedAd(value, section = "") {
  const text = `${value || ""} ${section || ""}`;
  if (/\bY\b|광고/.test(text) && !/비광고/.test(text)) return "Y";
  if (/\bN\b|비광고/.test(text)) return "N";
  return "확인불가";
}

function normalizeImportedSection(value, adFlag) {
  const text = String(value || "");
  if (text.includes("광고") && !text.includes("비광고")) return "광고";
  if (text.includes("비광고")) return "비광고";
  if (adFlag === "Y") return "광고";
  if (adFlag === "N") return "비광고";
  return "수동수집";
}

function normalizeReservationAvailable(value, price = "", raw = "") {
  const text = `${value || ""} ${price || ""} ${raw || ""}`;
  if (/예약마감|예약완료|마감|매진|품절|sold\s*out|unavailable|\bN\b/i.test(text)) return "N";
  if (/예약가능|가능|available|\bY\b/i.test(text)) return "Y";
  if (/[\d,]+\s*원/.test(text) || /\d+/.test(String(price || ""))) return "Y";
  return "확인불가";
}

function parseYeogiCsvImport(text) {
  const rows = parseCsv(String(text || "").replace(/^\uFEFF/, ""));
  return rows
    .map((row, index) => {
      const section = findRowValue(row, ["section", "구분", "상태", "수집상태"]);
      const adFlag = normalizeImportedAd(findRowValue(row, ["ad_flag", "ad", "광고여부", "광고 여부"]), section);
      const price = findRowValue(row, ["price", "가격", "최저가"]);
      const raw = findRowValue(row, ["raw", "원문"]);
      const reservationAvailable = normalizeReservationAvailable(
        findRowValue(row, ["reservation_available", "예약가능", "예약 가능", "예약가능추정"]),
        price,
        raw,
      );
      return {
        rank: findRowValue(row, ["rank", "rank_or_order", "순위"]) || String(index + 1),
        name: findRowValue(row, ["name", "업체명", "숙소명", "상품명", "title"]),
        category: findRowValue(row, ["category", "카테고리", "유형"]),
        location: findRowValue(row, ["location", "주소", "지역"]),
        rating: findRowValue(row, ["rating", "평점"]),
        reviews: findRowValue(row, ["reviews", "리뷰", "후기"]),
        price,
        url: findRowValue(row, ["url", "상품 URL", "링크"]),
        section: normalizeImportedSection(section, adFlag),
        adFlag,
        reservationAvailable,
        availabilityStatus: findRowValue(row, ["availability_status", "예약상태", "예약 상태", "판매상태"]) ||
          (reservationAvailable === "N" ? "예약마감/매진 문구 감지" : reservationAvailable === "Y" ? "가격 노출" : "확인불가"),
        raw
      };
    })
    .filter((row) => row.name);
}

function looksLikeYeogiCsvHeader(line) {
  const cells = String(line || "")
    .split(",")
    .map((cell) => cell.replace(/^\uFEFF/, "").trim().toLowerCase())
    .filter(Boolean);
  if (cells.length < 2) return false;
  const hasName = cells.some((cell) => /^(name|업체명|숙소명|상품명|title)$/.test(cell));
  const hasPrice = cells.some((cell) => /^(price|가격|최저가)$/.test(cell));
  const hasRank = cells.some((cell) => /^(rank|rank_or_order|순위)$/.test(cell));
  const hasUrl = cells.some((cell) => /^(url|상품 url|링크)$/.test(cell));
  return hasName && (hasPrice || hasRank || hasUrl);
}

function isLikelyPlaceName(line) {
  const text = String(line || "").trim();
  if (text.length < 2 || text.length > 70) return false;
  if (!/[가-힣A-Za-z0-9]/.test(text)) return false;
  if (/원|예약|쿠폰|할인|로그인|회원|검색|필터|지도|정렬|성인|아동|입실|퇴실|후기|리뷰|평점|무료취소/.test(text)) return false;
  return /글램핑|캠핑|카라반|펜션|풀빌라|리조트|호텔|스테이|빌리지|캠프|camp|glamp/i.test(text);
}

function parseYeogiTextImport(text) {
  const lines = yeogiTextLines(text);
  const rows = [];
  const seen = new Set();
  const pricePattern = /(?:\d{1,3},)*\d{1,3}\s*원\s*~?|(?:\d{1,3},)+\d{3}/;

  const addRow = (row) => {
    if (!row?.name) return;
    const key = `${row.name}|${row.price || ""}`.replace(/\s+/g, "").toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    rows.push({ ...row, rank: row.rank || String(rows.length + 1) });
  };

  lines.forEach((line, index) => {
    const compactRow = parseYeogiCompactLine(line);
    if (compactRow) {
      addRow(compactRow);
      return;
    }

    if (!pricePattern.test(line)) return;
    const start = Math.max(0, index - 8);
    const end = Math.min(lines.length, index + 5);
    const windowLines = lines.slice(start, end);
    const before = lines.slice(start, index).reverse();
    const name = before.find(isLikelyPlaceName) || windowLines.find(isLikelyPlaceName) || "";
    if (!name) return;
    const price = line.match(pricePattern)?.[0] || line;
    const raw = windowLines.join(" / ");
    const adFlag = windowLines.some((item) => /^광고$|광고\s*$|^AD$/i.test(item)) ? "Y" : "확인불가";
    const soldOut = windowLines.some((item) => /예약마감|예약완료|마감|매진|품절|sold\s*out|unavailable/i.test(item));
    addRow({
      rank: String(rows.length + 1),
      name,
      category: "숙박/글램핑",
      location: windowLines.find((item) => /(시|군|구|읍|면|동)\b|경기|강원|충북|충남|전북|전남|경북|경남|제주|부산|울산|대구|인천|서울/.test(item) && !pricePattern.test(item)) || "",
      rating: windowLines.find((item) => /^(\d\.\d|\d점)$/.test(item)) || "",
      reviews: windowLines.find((item) => /후기|리뷰/.test(item)) || "",
      price,
      url: "",
      section: adFlag === "Y" ? "광고" : "수동수집",
      adFlag,
      reservationAvailable: soldOut ? "N" : "Y",
      availabilityStatus: soldOut ? "예약마감/매진 문구 감지" : "가격 노출",
      raw
    });
  });

  if (!rows.length) {
    for (const line of lines) {
      if (!isLikelyPlaceName(line)) continue;
      const key = line;
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({
        rank: String(rows.length + 1),
        name: line,
        category: "숙박/글램핑",
        location: "",
        rating: "",
        reviews: "",
        price: "",
        url: "",
        section: "수동수집",
        adFlag: "확인불가",
        reservationAvailable: "확인불가",
        availabilityStatus: "가격/매진 문구 미확인",
        raw: line
      });
      if (rows.length >= 50) break;
    }
  }

  return rows.slice(0, 80);
}

function parseYeogiImport(text) {
  const source = String(text || "").trim();
  if (!source) return [];
  const firstLine = source.replace(/^\uFEFF/, "").split(/\r?\n/, 1)[0] || "";
  const csvLike = looksLikeYeogiCsvHeader(firstLine);
  const rows = csvLike ? parseYeogiCsvImport(source) : parseYeogiTextImport(source);
  return rows.filter((row) => row.name);
}

function cleanYeogiManualName(value) {
  return String(value || "")
    .replace(/\s*,\s*[^,]*(?:여기어때|특가).*$/i, "")
    .replace(/\s*[-–—]\s*.*(?:여기어때|특가).*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isYeogiManualNoiseName(value) {
  const text = cleanYeogiManualName(value);
  if (!text || text.length < 2) return true;
  return /^(제공용품|서비스|위의 정보|수영장 운영|숙소소개|이용 안내|객실 이용|공지사항|안내사항|환불|취소|예약 안내|추가요금)/.test(text) ||
    /(변경될 수 있습니다|사정에 따라|날씨 또는|부탄가스|그릇세트|무료취소|쿠폰|로그인|회원가입)/.test(text);
}

function normalizeYeogiManualRows(rows) {
  const seen = new Set();
  const normalized = [];
  for (const row of rows) {
    const platform = String(row.channel || row["플랫폼"] || "");
    if (!platform.includes("여기")) {
      normalized.push(row);
      continue;
    }

    const next = { ...row, name: cleanYeogiManualName(row.name || row["업체명"] || "") };
    if (row["업체명"]) next["업체명"] = next.name;
    if (isYeogiManualNoiseName(next.name || next["업체명"] || "")) continue;

    const key = `${platform}:${companyPlatformKey(next.name || next["업체명"] || "")}`;
    if (seen.has(key)) continue;
    seen.add(key);
    normalized.push(next);
  }
  return normalized;
}

function yeogiImportCompanyLocationMatches(row = {}, company = {}) {
  const rowLocation = normalizeAddressKey(
    row.location || row.address || row["주소"] || row["지역"] || ""
  );
  if (!rowLocation) return false;
  const companyLocations = uniqueTexts([
    ...(company.addresses || []),
    ...(company.regions || []),
    ...companyChannelRegionSearchVariants(company)
  ])
    .map(normalizeAddressKey)
    .filter((value) => value && value.length >= 2);
  return companyLocations.some((location) => (
    location.includes(rowLocation) || rowLocation.includes(location)
  ));
}

function yeogiBulkImportProtectedExposure(exposure = {}) {
  const current = sanitizeCompanyChannelExposure("yeogi", exposure || {});
  if (!current) return false;
  return current.method === "admin_manual"
    || ["directly_verified", "broken_link", "mismatch", "not_found"].includes(current.status);
}

function richerCompanyChannelText(currentValue = "", nextValue = "") {
  const current = String(currentValue || "").trim();
  const next = String(nextValue || "").trim();
  if (!current) return next;
  if (!next) return current;
  return current.length >= next.length ? current : next;
}

function mergeYeogiBulkExposure(currentExposure = {}, nextExposure = {}) {
  const current = sanitizeCompanyChannelExposure("yeogi", currentExposure || {});
  const next = sanitizeCompanyChannelExposure("yeogi", nextExposure || {});
  if (!next) return current;
  if (!current) return next;
  return sanitizeCompanyChannelExposure("yeogi", {
    ...next,
    url: current.url || next.url,
    evidenceUrl: current.evidenceUrl || next.evidenceUrl,
    price: next.price || current.price,
    rank: next.rank || current.rank,
    searchKeyword: next.searchKeyword || current.searchKeyword,
    searchedKeywords: boundedUnique([
      ...(current.searchedKeywords || []),
      ...(next.searchedKeywords || [])
    ], 8),
    note: richerCompanyChannelText(current.note, next.note),
    products: (current.products || []).length ? current.products : next.products
  });
}

async function applyYeogiImportToCompanyMaster(...args) {
  return sharedWrite(() => applyYeogiImportToCompanyMasterUnlocked(...args));
}

async function applyYeogiImportToCompanyMasterUnlocked(rows = [], context = {}) {
  const master = await readCompanyMaster();
  const nameIndex = new Map();
  for (const company of Object.values(master.companies || {})) {
    if (!context.runId || !(company.runIds || []).includes(context.runId)) continue;
    const names = [company.primaryName, ...(company.aliases || [])];
    for (const name of names) {
      const key = normalizeCompanyIdentityName(name);
      if (!key) continue;
      if (!nameIndex.has(key)) nameIndex.set(key, new Set());
      nameIndex.get(key).add(company.companyId);
    }
  }

  const changedByCompany = new Map();
  let matched = 0;
  let ambiguous = 0;
  let unmatched = 0;
  let preserved = 0;
  for (const row of rows) {
    const name = row.name || row["업체명"] || "";
    const key = normalizeCompanyIdentityName(name);
    const nameMatchedIds = [...(nameIndex.get(key) || [])];
    const companyIds = nameMatchedIds.filter((companyId) => {
      const company = master.companies?.[companyId];
      return company && yeogiImportCompanyLocationMatches(row, company);
    });
    if (companyIds.length !== 1) {
      if (companyIds.length > 1 || (nameMatchedIds.length && !companyIds.length)) ambiguous += 1;
      else unmatched += 1;
      continue;
    }
    const company = master.companies?.[companyIds[0]];
    if (!company) {
      unmatched += 1;
      continue;
    }
    const nextExposure = sanitizeCompanyChannelExposure("yeogi", {
      status: "directly_verified",
      url: row.url || "",
      price: row.price || "",
      rank: row.rank_or_order || row.rank || null,
      confidence: 100,
      source: "manual",
      method: "yeogi_bulk_import",
      evidenceUrl: row.url || "",
      searchKeyword: context.keyword || "",
      note: "여기어때 결과 화면 수동 가져오기에서 노출 확인",
      checkedAt: context.checkedAt,
      updatedAt: context.checkedAt
    });
    if (!nextExposure) {
      unmatched += 1;
      continue;
    }
    const currentExposure = company.channelExposures?.yeogi || company.channelExposure?.yeogi || null;
    matched += 1;
    if (yeogiBulkImportProtectedExposure(currentExposure)) {
      preserved += 1;
      continue;
    }
    const exposure = mergeYeogiBulkExposure(currentExposure, nextExposure);
    if (!exposure) {
      unmatched += 1;
      matched -= 1;
      continue;
    }
    company.channelExposures = {
      ...publicCompanyChannelExposures(company.channelExposures || company.channelExposure || {}),
      yeogi: exposure
    };
    changedByCompany.set(company.companyId, exposure);
  }

  for (const [companyId, exposure] of changedByCompany) {
    const company = master.companies[companyId];
    company.channelExposureHistory = [
      ...(company.channelExposureHistory || []),
      {
        at: context.checkedAt,
        action: "yeogi_bulk_import",
        runId: context.runId || "",
        channels: [{
          channel: exposure.channel,
          label: exposure.label,
          status: exposure.status,
          statusLabel: exposure.statusLabel,
          confidence: exposure.confidence,
          url: exposure.url,
          evidenceUrl: exposure.evidenceUrl,
          source: exposure.source,
          method: exposure.method,
          checkedAt: exposure.checkedAt,
          searchKeyword: exposure.searchKeyword,
          note: exposure.note
        }]
      }
    ].slice(-80);
    company.duplicateNotes = [
      ...(company.duplicateNotes || []),
      { at: context.checkedAt, reason: "여기어때 일괄 가져오기 노출 확인" }
    ].slice(-40);
  }
  if (changedByCompany.size) await writeCompanyMaster(master);
  return { matched, ambiguous, unmatched, preserved };
}

function yeogiCompanyPasteAvailability(value = "") {
  const normalized = String(value || "").trim().toUpperCase();
  if (normalized === "Y") return { value: "Y", label: "예약 가능" };
  if (normalized === "N") return { value: "N", label: "예약 마감" };
  return { value: "unknown", label: "예약 여부 미확인" };
}

async function resolveYeogiCompanyPaste(payload = {}) {
  const companyId = String(payload.companyId || "").trim();
  const sourceText = String(payload.sourceText || "").trim();
  if (!companyId) {
    const error = new Error("여기어때 자료를 저장할 업체를 선택하세요.");
    error.statusCode = 400;
    throw error;
  }
  if (!sourceText) {
    const error = new Error("여기어때 화면에서 복사한 내용을 붙여넣으세요.");
    error.statusCode = 400;
    throw error;
  }
  if (sourceText.length > 500000) {
    const error = new Error("붙여넣은 내용이 너무 큽니다. 여기어때 업체 화면만 다시 복사하세요.");
    error.statusCode = 413;
    throw error;
  }

  const master = await readCompanyMaster();
  const company = master.companies?.[companyId];
  if (!company) {
    const error = new Error("여기어때 자료를 저장할 업체를 찾지 못했습니다.");
    error.statusCode = 404;
    throw error;
  }
  const currentExposure = sanitizeCompanyChannelExposure(
    "yeogi",
    company.channelExposures?.yeogi || company.channelExposure?.yeogi || {}
  );
  if (!currentExposure?.appliedToSummary || currentExposure.status !== "directly_verified") {
    const error = new Error("먼저 채널 보정에서 여기어때 연동 여부와 URL을 적용하세요.");
    error.statusCode = 400;
    throw error;
  }

  const rows = yeogiImportParser.parseYeogiImport(sourceText);
  if (!rows.length) {
    const error = new Error("여기어때 업체명·가격 행을 찾지 못했습니다. 업체 화면 전체를 다시 복사하세요.");
    error.statusCode = 400;
    throw error;
  }
  const candidates = rows
    .map((row, index) => ({
      row,
      index,
      score: companyChannelCandidateScore(company, {
        name: row.name || row["업체명"] || "",
        location: row.location || row.address || row["주소"] || row["지역"] || ""
      })
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index);
  const best = candidates[0] || null;
  if (!best || best.score < 82) {
    const error = new Error(`붙여넣은 내용에서 ${company.primaryName || "선택 업체"}를 확정하지 못했습니다.`);
    error.statusCode = 400;
    throw error;
  }
  const availability = yeogiCompanyPasteAvailability(best.row.reservationAvailable);
  const matchedUrl = externalHttpUrl(best.row.url || "") || currentExposure.url;
  return {
    master,
    company,
    currentExposure,
    matchedRow: best.row,
    preview: {
      companyId,
      companyName: company.primaryName || "업체명 확인",
      parsedCount: rows.length,
      matchedName: sanitizeCompanyChannelText(best.row.name || best.row["업체명"] || "", 120),
      location: sanitizeCompanyChannelText(best.row.location || best.row.address || best.row["주소"] || best.row["지역"] || "", 160),
      price: sanitizeCompanyChannelText(best.row.price || "", 80),
      availability: availability.value,
      availabilityLabel: availability.label,
      url: matchedUrl,
      score: best.score,
      canApply: Boolean(matchedUrl)
    }
  };
}

async function saveYeogiCompanyPaste(...args) {
  return sharedWrite(() => saveYeogiCompanyPasteUnlocked(...args));
}

async function saveYeogiCompanyPasteUnlocked(payload = {}) {
  const action = String(payload.action || "preview").trim();
  const resolved = await resolveYeogiCompanyPaste(payload);
  if (action !== "apply") return { preview: resolved.preview };
  if (!resolved.preview.canApply) {
    const error = new Error("저장할 여기어때 URL이 없습니다. 채널 보정에서 URL을 먼저 입력하세요.");
    error.statusCode = 400;
    throw error;
  }

  const now = new Date().toISOString();
  const availabilityNote = [
    resolved.preview.availabilityLabel,
    resolved.preview.price ? `대표가 ${resolved.preview.price}` : "가격 미확인",
    resolved.preview.location || ""
  ].filter(Boolean).join(" · ");
  const exposure = sanitizeCompanyChannelExposure("yeogi", {
    ...resolved.currentExposure,
    status: "directly_verified",
    url: resolved.currentExposure.url || resolved.preview.url,
    price: resolved.preview.price || resolved.currentExposure.price,
    source: "manual",
    method: resolved.currentExposure.method || "yeogi_manual_paste",
    inventoryMode: resolved.currentExposure.inventoryMode || "unknown",
    appliedToSummary: true,
    routineMode: "manual_paste",
    lastRoutineStatus: "exposed",
    lastRoutineCheckedAt: now,
    lastRoutineNote: availabilityNote,
    lastRoutineAvailability: resolved.preview.availability,
    checkedAt: now,
    updatedAt: now
  });
  resolved.company.channelExposures = {
    ...publicCompanyChannelExposures(resolved.company.channelExposures || resolved.company.channelExposure || {}),
    yeogi: exposure
  };
  resolved.company.channelExposureHistory = [
    ...(resolved.company.channelExposureHistory || []),
    {
      at: now,
      action: "yeogi_manual_paste",
      channels: [{
        channel: "yeogi",
        label: "여기어때",
        status: exposure.status,
        statusLabel: exposure.statusLabel,
        url: exposure.url,
        price: exposure.price,
        inventoryMode: exposure.inventoryMode,
        appliedToSummary: true,
        routineMode: exposure.routineMode,
        lastRoutineAvailability: exposure.lastRoutineAvailability,
        checkedAt: exposure.checkedAt,
        note: exposure.lastRoutineNote
      }]
    }
  ].slice(-80);
  resolved.company.duplicateNotes = [
    ...(resolved.company.duplicateNotes || []),
    { at: now, reason: "여기어때 업체 화면 붙여넣기 수동 수집" }
  ].slice(-40);
  await writeCompanyMaster(resolved.master);
  return {
    ...(await summarizeCompanyMaster()),
    company: companyRecordSummary(resolved.company),
    preview: resolved.preview,
    resolved: { action: "yeogi_manual_paste", companyId: resolved.company.companyId }
  };
}

async function importYeogiSupplement(payload) {
  const runId = String(payload.runId || "").trim();
  const sourceText = String(payload.sourceText || "").trim();
  const dirPath = resolveRunDir(runId);
  if (!runId || !dirPath || !fs.existsSync(dirPath)) throw new Error("선택한 실행 결과를 찾을 수 없습니다.");
  if (!sourceText) throw new Error("붙여넣기 데이터가 비어 있습니다.");

  const stat = await fsp.stat(dirPath);
  const files = await fsp.readdir(dirPath);
  const manifest = (await readManifest(dirPath)) || {};
  const collectedAt = runCollectedAt(runId, manifest, stat);
  const collectedAtSource = runCollectedAtSource(manifest);
  if (collectedAt && ![
    manifest.completedAt,
    manifest.finishedAt,
    manifest.collectedAt,
    manifest.startedAt,
    manifest.createdAt
  ].some((value) => Number.isFinite(Date.parse(String(value || ""))))) {
    manifest.collectedAt = collectedAt;
    manifest.collectedAtSource = collectedAtSource;
  }
  const platformFile = manifestFile(manifest, "platform", files, (file) => file.endsWith("_glamping_crawl_test.csv"));
  if (!platformFile) throw new Error("플랫폼 결과 CSV를 찾을 수 없습니다.");

  const platformPath = path.join(dirPath, platformFile);
  const platformText = (await fsp.readFile(platformPath, "utf8")).replace(/^\uFEFF/, "");
  const originalRows = parseCsv(platformText);
  const originalHeaders = csvHeaderLine(platformText);
  const parsedRows = yeogiImportParser.parseYeogiImport(sourceText);
  if (!parsedRows.length) {
    throw new Error("여기어때 숙소 행을 찾지 못했습니다. CSV 헤더 또는 페이지 텍스트를 다시 확인하세요.");
  }

  const importedAtIso = new Date().toISOString();
  const importedAt = new Date(importedAtIso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });
  const importedRows = normalizeYeogiManualRows(parsedRows.map((row, index) => ({
    channel: "여기어때",
    section: row.section,
    rank_or_order: row.rank || index + 1,
    name: row.name,
    category: row.category,
    location: row.location,
    rating: row.rating,
    reviews: row.reviews,
    price: row.price,
    ad_flag: row.adFlag,
    url: row.url,
    "실패 원인": "",
    "수집 방향": "사용자 브라우저 세션 또는 수동 가져오기 기반 보완 수집",
    "수집방식": "브라우저/수동 가져오기",
    "수집일시": importedAt,
    "예약가능추정": row.reservationAvailable || "확인불가",
    "예약가능근거": row.availabilityStatus || "",
    "예약가능률대체지표": row.reservationAvailable === "Y" ? 1 : row.reservationAvailable === "N" ? 0 : "",
    "원문": row.raw || ""
  })));
  if (!importedRows.length) {
    throw new Error("여기어때 숙소 행을 찾지 못했습니다. 안내문이 아닌 실제 숙소명/가격이 포함된 결과 텍스트를 붙여넣으세요.");
  }

  const remainingRows = originalRows.filter((row) => String(row.channel || row["플랫폼"] || "") !== "여기어때");
  const mergedRows = [...remainingRows, ...importedRows];
  const columns = orderedColumns(mergedRows, originalHeaders);
  await writeCsv(platformPath, mergedRows, columns);

  const prefix = safeFilePart(manifest.keyword || manifest.searchKeyword || platformFile.replace(/\.[^.]+$/, ""));
  const importFile = `${prefix}_여기어때수동보완.csv`;
  await writeCsv(path.join(dirPath, importFile), importedRows, orderedColumns(importedRows, columns));

  const companyLink = await applyYeogiImportToCompanyMaster(importedRows, {
    runId,
    keyword: manifest.keyword || manifest.searchKeyword || "",
    checkedAt: importedAtIso
  }).catch((error) => ({ matched: 0, ambiguous: 0, unmatched: importedRows.length, preserved: 0, error: error.message || String(error) }));

  manifest.files = Array.from(new Set([...(manifest.files || []), importFile]));
  manifest.fileRoles = { ...(manifest.fileRoles || {}), yeogiManual: importFile };
  manifest.counts = { ...(manifest.counts || {}), yeogiManual: importedRows.length };
  manifest.yeogiImport = {
    importedAt,
    importedAtIso,
    count: importedRows.length,
    method: "browser_or_manual",
    companyMatched: companyLink.matched,
    companyAmbiguous: companyLink.ambiguous,
    companyUnmatched: companyLink.unmatched,
    companyPreserved: companyLink.preserved,
    companyLinkError: companyLink.error || ""
  };
  await fsp.writeFile(path.join(dirPath, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");
  await invalidateIndustryAnalysis("run_manual_import");

  return {
    importedCount: importedRows.length,
    companyMatchedCount: companyLink.matched,
    companyAmbiguousCount: companyLink.ambiguous,
    companyUnmatchedCount: companyLink.unmatched,
    companyPreservedCount: companyLink.preserved,
    companyLinkError: companyLink.error || "",
    data: await loadRun(runId, { skipCompanyMaster: true, skipHistory: true, applyCompanyMaster: true })
  };
}

function minPrice(value) {
  const match = String(value || "").match(/[\d,]+/);
  if (!match) return null;
  const parsed = Number(match[0].replace(/,/g, ""));
  return parsed > 0 ? parsed : null;
}

function increment(map, key, by = 1) {
  const safeKey = normalizeClusterName(key);
  map[safeKey] = (map[safeKey] || 0) + by;
}

function incrementRaw(map, key, by = 1) {
  const safeKey = String(key || "").trim();
  if (!safeKey) return;
  map[safeKey] = (map[safeKey] || 0) + by;
}

function topKey(map) {
  return Object.entries(map).sort((a, b) => b[1] - a[1])[0]?.[0] || "확인불가";
}

function topRawKey(map) {
  return Object.entries(map).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
}

function compactKeyword(keyword) {
  return String(keyword || "").replace(/\s+/g, "");
}

const LODGING_SEARCH_SUFFIXES = [
  "글램핑장",
  "오토캠핑장",
  "캠핑장",
  "야영장",
  "풀빌라",
  "카라반",
  "글램핑",
  "펜션",
  "리조트",
  "호텔",
  "모텔",
  "캠핑",
  "스테이",
  "숙박",
  "숙소"
];

function lodgingSearchSuffix(keyword = "") {
  const compact = compactKeyword(keyword);
  return LODGING_SEARCH_SUFFIXES.find((suffix) => compact.endsWith(suffix)) || "";
}

function lodgingSearchSuffixInKeyword(keyword = "") {
  const compact = compactKeyword(keyword);
  return LODGING_SEARCH_SUFFIXES.find((suffix) => compact.includes(suffix)) || "";
}

const REGIONAL_KEYWORD_ALIASES = {
  gyeongnam: ["경남", "경상남도"],
  gyeongbuk: ["경북", "경상북도"],
  gyeonggi: ["경기", "경기도"],
  jeonbuk: ["전북", "전라북도", "전북특별자치도"],
  jeonnam: ["전남", "전라남도"],
  chungnam: ["충남", "충청남도"],
  chungbuk: ["충북", "충청북도"],
  gangwon: ["강원", "강원도", "강원특별자치도"],
  jeju: ["제주", "제주도", "제주특별자치도"],
  seoul: ["서울", "서울시", "서울특별시"],
  busan: ["부산", "부산시", "부산광역시"],
  daegu: ["대구", "대구시", "대구광역시"],
  incheon: ["인천", "인천시", "인천광역시"],
  gwangju: ["광주", "광주시", "광주광역시"],
  daejeon: ["대전", "대전시", "대전광역시"],
  ulsan: ["울산", "울산시", "울산광역시"],
  sejong: ["세종", "세종시", "세종특별자치시"]
};

const ADMIN_REGION_GROUPS = {
  seoul: { label: "서울", aliases: ["서울", "서울시", "서울특별시"], children: ["종로", "중", "용산", "성동", "광진", "동대문", "중랑", "성북", "강북", "도봉", "노원", "은평", "서대문", "마포", "양천", "강서", "구로", "금천", "영등포", "동작", "관악", "서초", "강남", "송파", "강동"] },
  busan: { label: "부산", aliases: ["부산", "부산시", "부산광역시"], children: ["중", "서", "동", "영도", "부산진", "동래", "남", "북", "해운대", "사하", "금정", "강서", "연제", "수영", "사상", "기장"] },
  daegu: { label: "대구", aliases: ["대구", "대구시", "대구광역시"], children: ["중", "동", "서", "남", "북", "수성", "달서", "달성", "군위"] },
  incheon: { label: "인천", aliases: ["인천", "인천시", "인천광역시"], children: ["중", "동", "미추홀", "연수", "남동", "부평", "계양", "서", "강화", "옹진"] },
  gwangju: { label: "광주", aliases: ["광주", "광주시", "광주광역시"], children: ["동", "서", "남", "북", "광산"] },
  daejeon: { label: "대전", aliases: ["대전", "대전시", "대전광역시"], children: ["동", "중", "서", "유성", "대덕"] },
  ulsan: { label: "울산", aliases: ["울산", "울산시", "울산광역시"], children: ["중", "남", "동", "북", "울주"] },
  sejong: { label: "세종", aliases: ["세종", "세종시", "세종특별자치시"], children: ["세종"] },
  gyeonggi: { label: "경기", aliases: ["경기", "경기도"], children: ["수원", "성남", "의정부", "안양", "부천", "광명", "평택", "동두천", "안산", "고양", "과천", "구리", "남양주", "오산", "시흥", "군포", "의왕", "하남", "용인", "파주", "이천", "안성", "김포", "화성", "광주", "양주", "포천", "여주", "연천", "가평", "양평"] },
  gangwon: { label: "강원", aliases: ["강원", "강원도", "강원특별자치도"], children: ["춘천", "원주", "강릉", "동해", "태백", "속초", "삼척", "홍천", "횡성", "영월", "평창", "정선", "철원", "화천", "양구", "인제", "고성", "양양"] },
  chungbuk: { label: "충북", aliases: ["충북", "충청북도"], children: ["청주", "충주", "제천", "보은", "옥천", "영동", "증평", "진천", "괴산", "음성", "단양"] },
  chungnam: { label: "충남", aliases: ["충남", "충청남도"], children: ["천안", "공주", "보령", "아산", "서산", "논산", "계룡", "당진", "금산", "부여", "서천", "청양", "홍성", "예산", "태안"] },
  jeonbuk: { label: "전북", aliases: ["전북", "전라북도", "전북특별자치도"], children: ["전주", "군산", "익산", "정읍", "남원", "김제", "완주", "진안", "무주", "장수", "임실", "순창", "고창", "부안"] },
  jeonnam: { label: "전남", aliases: ["전남", "전라남도"], children: ["목포", "여수", "순천", "나주", "광양", "담양", "곡성", "구례", "고흥", "보성", "화순", "장흥", "강진", "해남", "영암", "무안", "함평", "영광", "장성", "완도", "진도", "신안"] },
  gyeongbuk: { label: "경북", aliases: ["경북", "경상북도"], children: ["포항", "경주", "김천", "안동", "구미", "영주", "영천", "상주", "문경", "경산", "의성", "청송", "영양", "영덕", "청도", "고령", "성주", "칠곡", "예천", "봉화", "울진", "울릉"] },
  gyeongnam: { label: "경남", aliases: ["경남", "경상남도"], children: ["창원", "진주", "통영", "사천", "김해", "밀양", "거제", "양산", "의령", "함안", "창녕", "고성", "남해", "하동", "산청", "함양", "거창", "합천"] },
  jeju: { label: "제주", aliases: ["제주", "제주도", "제주특별자치도"], children: ["제주", "서귀포"] }
};

function adminRegionToken(value = "") {
  return compactKeyword(value)
    .normalize("NFKC")
    .replace(/(특별자치도|특별자치시|특별시|광역시|자치시|자치구|도|시|군|구)$/u, "");
}

const ADMIN_REGION_ALIAS_TO_KEY = (() => {
  const map = new Map();
  for (const [key, group] of Object.entries(ADMIN_REGION_GROUPS)) {
    map.set(adminRegionToken(group.label), key);
    for (const alias of group.aliases || []) map.set(adminRegionToken(alias), key);
  }
  return map;
})();

const ADMIN_REGION_CHILD_SETS = (() => {
  const map = {};
  for (const [key, group] of Object.entries(ADMIN_REGION_GROUPS)) {
    map[key] = new Set((group.children || []).map(adminRegionToken));
  }
  return map;
})();

function normalizeAdminRegionName(value = "") {
  const token = adminRegionToken(value);
  return ADMIN_REGION_ALIAS_TO_KEY.get(token) || token;
}

function adminRegionContains(parentKey, childName) {
  const childToken = adminRegionToken(childName);
  const childKey = normalizeAdminRegionName(childName);
  if (!parentKey || (!childKey && !childToken)) return false;
  if (parentKey === childKey) return true;
  const children = ADMIN_REGION_CHILD_SETS[parentKey];
  return Boolean(children?.has(childKey) || children?.has(childToken));
}

function topicParticle(value = "") {
  const text = String(value || "").trim();
  const last = text[text.length - 1] || "";
  const code = last.charCodeAt(0);
  if (code < 0xac00 || code > 0xd7a3) return "는";
  return ((code - 0xac00) % 28) ? "은" : "는";
}

function regionBoundaryInfo(searchRegion = "", addressRegion = "", address = "") {
  const searchLabel = String(searchRegion || "").trim();
  const addressLabel = String(addressRegion || "").trim();
  const search = adminRegionClassification(searchLabel);
  const actual = adminRegionClassification(addressLabel, address);
  if (search.level === "unknown" || actual.level === "unknown") {
    return { status: "unknown", label: "", detail: "", outside: false };
  }
  const actualLabel = actual.level === "local"
    ? `${actual.provinceLabel} ${actual.localityLabel}`
    : actual.provinceLabel;
  if (search.regionKey === actual.regionKey) {
    return { status: "same", label: "동일지역", detail: `${actualLabel} 소재`, outside: false };
  }
  if (search.provinceKey === actual.provinceKey && search.level === "province") {
    return {
      status: "within",
      label: "권역 내 노출",
      detail: `${actualLabel}${topicParticle(actualLabel)} ${search.provinceLabel} 권역에 포함됩니다.`,
      outside: false
    };
  }
  if (search.provinceKey === actual.provinceKey && actual.level === "province") {
    return {
      status: "parent",
      label: "상위권역 확인",
      detail: `${searchLabel} 검색 결과가 ${actual.provinceLabel} 상위권역으로만 확인됩니다.`,
      outside: false
    };
  }
  return {
    status: "outside",
    label: "권역 밖 노출",
    detail: `${searchLabel} 검색권 결과이나 실제 소재지는 ${actualLabel}입니다.`,
    outside: true
  };
}

function keywordLayerCore(keyword) {
  return compactKeyword(keyword)
    .normalize("NFKC")
    .replace(/[·ㆍ|].*$/u, "")
    .replace(/\d{4}-?\d{2}-?\d{2}.*/u, "")
    .replace(/(글램핑|캠핑|카라반|펜션|숙박|숙소)$/u, "")
    .toLowerCase();
}

function keywordLayerFromRunLike(value = {}) {
  const searchMode = String(value.searchMode || "").trim();
  const keywordType = String(value.keywordType || "").trim();
  if (searchMode === "company" || keywordType === "company") {
    return { type: "company", label: "업체명 확인", note: "업체명 검색 기준" };
  }
  const core = keywordLayerCore(value.keyword || value.label || "");
  if (!core) return { type: "unknown", label: "분류 대기", note: "키워드 확인 필요" };
  for (const aliases of Object.values(REGIONAL_KEYWORD_ALIASES)) {
    if (aliases.map((alias) => keywordLayerCore(alias)).includes(core)) {
      return { type: "regional", label: "광역 노출", note: "권역 키워드 기준" };
    }
  }
  return { type: "local", label: "로컬 노출", note: "지역 키워드 기준" };
}

function companyPlatformKey(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}]+/gu, "")
    .toLowerCase();
}

function normalizeSearchKeyword(keyword) {
  const compact = compactKeyword(keyword);
  if (!compact) return "";
  return lodgingSearchSuffix(compact) ? compact : `${compact}글램핑`;
}

function uniqueTexts(values) {
  return Array.from(new Set(values.map((value) => String(value || "").trim()).filter(Boolean)));
}

function spacedLodgingKeyword(keyword = "") {
  const compact = compactKeyword(keyword);
  const suffix = lodgingSearchSuffix(compact);
  if (!compact || !suffix) return compact;
  const prefix = compact.slice(0, -suffix.length);
  return prefix ? `${prefix} ${suffix}` : compact;
}

function normalizeCompanyIdentityName(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/\(주\)|㈜|주식회사|유한회사|농업회사법인|영농조합법인|사단법인|재단법인/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, "")
    .toLowerCase();
}

function normalizeCompanyLooseName(value) {
  return normalizeCompanyIdentityName(value)
    .replace(/글램핑장|오토캠핑장|카라반캠핑장|야영장|캠핑장|글램핑|카라반|캠핑|펜션|리조트|호텔|스테이|빌리지|지점|본점/gu, "");
}

function normalizeAddressKey(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/\([^)]*\)/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "")
    .toLowerCase();
}

const COMPANY_CHANNEL_DEFINITIONS = {
  yanolja: { key: "yanolja", label: "야놀자", automatic: true },
  yeogi: { key: "yeogi", label: "여기어때", automatic: false },
  tteonayo: { key: "tteonayo", label: "떠나요", automatic: true },
  onda: { key: "onda", label: "ONDA", automatic: false },
  airbnb: { key: "airbnb", label: "Airbnb", automatic: false }
};

function normalizeCompanyChannelKey(value = "") {
  const text = String(value || "").trim().toLowerCase();
  if (["yanolja", "nol", "야놀자"].includes(text)) return "yanolja";
  if (["yeogi", "goodchoice", "여기어때"].includes(text)) return "yeogi";
  if (["tteonayo", "ddnayo", "떠나요"].includes(text)) return "tteonayo";
  if (["onda", "온다"].includes(text)) return "onda";
  if (["airbnb", "에어비앤비"].includes(text)) return "airbnb";
  return COMPANY_CHANNEL_DEFINITIONS[text] ? text : "";
}

function companyChannelStatusLabel(status = "") {
  const key = String(status || "").trim();
  if (key === "exposed") return "OTA 노출 확인";
  if (key === "observed_on_naver") return "네이버 화면 노출 확인";
  if (key === "partner_observed") return "예약 연동 파트너 관측";
  if (key === "not_observed_on_naver") return "네이버에서 미확인";
  if (key === "directly_verified") return "직접 확인 완료";
  if (key === "broken_link") return "연결 오류";
  if (key === "mismatch") return "업체 동일성 확인";
  if (key === "not_found") return "외부 OTA 미확인";
  if (key === "not_linked") return "연동 없음";
  if (key === "similar_name") return "유사명 확인 필요";
  if (key === "onda_manual") return "ONDA 별도 확인";
  if (key === "auto_failed" || key === "blocked") return "자동확인 실패";
  if (key === "needs_manual" || key === "manual_only") return "수동 확인";
  return "미확인";
}

function companyChannelStatusTone(status = "") {
  if (["exposed", "observed_on_naver", "directly_verified"].includes(status)) return "good";
  if (["partner_observed", "not_found", "not_linked", "not_observed_on_naver", "manual_only", "onda_manual"].includes(status)) return "neutral";
  return "watch";
}

function companyChannelSearchKeyword(company = {}) {
  return companyChannelSearchKeywords(company)[0] || "";
}

function companyChannelNameSearchVariants(name = "") {
  const raw = String(name || "").normalize("NFKC").replace(/\s+/g, " ").trim();
  const compact = compactKeyword(raw);
  if (!compact) return [];
  const stripped = compact
    .replace(/글램핑캠핑장$/u, "글램핑")
    .replace(/카라반캠핑장$/u, "카라반")
    .replace(/오토캠핑장$/u, "캠핑장")
    .replace(/글램핑장$/u, "글램핑")
    .replace(/캠핑장$/u, "")
    .replace(/야영장$/u, "")
    .replace(/펜션$/u, "")
    .replace(/리조트$/u, "")
    .replace(/호텔$/u, "")
    .replace(/스테이$/u, "")
    .replace(/숙소$/u, "");
  return uniqueTexts([
    raw,
    compact,
    stripped && stripped.length >= 2 ? stripped : ""
  ]).slice(0, 5);
}

function companyChannelRegionSearchVariants(company = {}) {
  const broad = new Set([
    "서울", "서울특별시", "부산", "부산광역시", "대구", "대구광역시", "인천", "인천광역시",
    "광주", "광주광역시", "대전", "대전광역시", "울산", "울산광역시", "세종", "세종특별자치시",
    "경기", "경기도", "강원", "강원도", "충북", "충청북도", "충남", "충청남도",
    "전북", "전라북도", "전남", "전라남도", "경북", "경상북도", "경남", "경상남도",
    "제주", "제주도", "제주특별자치도"
  ]);
  const sourceTexts = [
    ...(Array.isArray(company.regions) ? company.regions : []),
    ...(Array.isArray(company.addresses) ? company.addresses : []),
    company.region,
    company.address
  ].filter(Boolean);
  const values = [];
  for (const source of sourceTexts) {
    const text = String(source || "").normalize("NFKC").replace(/[^\p{L}\p{N}\s]+/gu, " ");
    const tokens = text.split(/\s+/).map((token) => token.trim()).filter(Boolean);
    for (const token of tokens) {
      const clean = token.replace(/[^\p{L}\p{N}]/gu, "");
      if (!clean || broad.has(clean)) continue;
      const cityCounty = clean.match(/^([가-힣A-Za-z0-9]{2,}(?:시|군|구))$/u)?.[1] || "";
      if (cityCounty && !broad.has(cityCounty)) {
        values.push(cityCounty);
        const short = cityCounty.replace(/(?:시|군|구)$/u, "");
        if (short.length >= 2 && !broad.has(short)) values.push(short);
        continue;
      }
      if (clean.length >= 2 && clean.length <= 6 && !/(?:읍|면|동|리)$/u.test(clean)) values.push(clean);
    }
    for (const match of text.matchAll(/([가-힣A-Za-z0-9]{2,}(?:시|군|구))/gu)) {
      const region = match[1];
      if (!region || broad.has(region)) continue;
      values.push(region);
      const short = region.replace(/(?:시|군|구)$/u, "");
      if (short.length >= 2 && !broad.has(short)) values.push(short);
    }
  }
  return uniqueTexts(values).slice(0, 6);
}

function companyChannelSearchKeywords(company = {}) {
  const names = boundedUnique([company.primaryName, ...(company.aliases || [])], 8);
  const nameVariants = boundedUnique(names.flatMap(companyChannelNameSearchVariants), 10);
  const regions = companyChannelRegionSearchVariants(company);
  const variants = [...nameVariants];
  const regionalNameVariants = [...nameVariants].sort((a, b) => compactKeyword(a).length - compactKeyword(b).length);
  for (const region of regions) {
    const regionCompact = compactKeyword(region);
    if (!regionCompact) continue;
    for (const name of regionalNameVariants) {
      const nameCompact = compactKeyword(name);
      if (!nameCompact || nameCompact.startsWith(regionCompact)) continue;
      variants.push(`${regionCompact}${nameCompact}`);
      variants.push(`${region} ${name}`);
    }
  }
  return uniqueTexts(variants).slice(0, 8);
}

function companyChannelPreferredFallbackKeyword(company = {}, keywords = companyChannelSearchKeywords(company)) {
  const regions = companyChannelRegionSearchVariants(company).map(compactKeyword).filter(Boolean);
  return keywords.find((keyword) => regions.some((region) => compactKeyword(keyword).startsWith(region))) || keywords[0] || "";
}

function companyChannelFallbackUrl(channelKey = "", company = {}, keywordOverride = "") {
  const key = normalizeCompanyChannelKey(channelKey);
  const keyword = String(keywordOverride || companyChannelSearchKeyword(company) || "").trim();
  if (!keyword) return "";
  if (key === "yanolja") {
    const url = new URL("https://nol.yanolja.com/discovery/s/results");
    url.searchParams.set("keyword", keyword);
    return url.toString();
  }
  if (key === "yeogi") {
    const url = new URL("https://www.yeogi.com/domestic-accommodations");
    url.searchParams.set("keyword", keyword);
    return url.toString();
  }
  if (key === "tteonayo") {
    const url = new URL("https://trip.ddnayo.com/searchResult");
    url.searchParams.set("searchKeyword", keyword);
    return url.toString();
  }
  if (key === "airbnb") {
    return `https://www.airbnb.co.kr/s/${encodeURIComponent(keyword)}/homes`;
  }
  return "";
}

function sanitizeCompanyChannelText(value = "", max = 220) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function externalHttpUrl(value = "") {
  const text = String(value || "").trim();
  return /^https?:\/\//i.test(text) ? text.slice(0, 500) : "";
}

function isDdnayoChannelUrl(value = "") {
  try {
    const url = new URL(String(value || "").trim());
    return /(?:^|\.)ddnayo\.com$/i.test(url.hostname);
  } catch {
    return false;
  }
}

function sanitizeCompanyChannelProduct(entry = {}) {
  const productName = sanitizeCompanyChannelText(entry.productName || entry.name || "", 120);
  const roomType = sanitizeCompanyChannelText(entry.roomType || entry.room || "", 120);
  const stayType = sanitizeCompanyChannelText(entry.stayType || entry.type || "", 40);
  const rawTotalQuantity = entry.totalQuantity ?? entry.total ?? entry.quantity;
  const totalQuantity = Number.isFinite(Number(rawTotalQuantity)) && Number(rawTotalQuantity) >= 0 ? Math.round(Number(rawTotalQuantity)) : null;
  const soldQuantity = Number.isFinite(Number(entry.soldQuantity ?? entry.sold)) && Number(entry.soldQuantity ?? entry.sold) >= 0
    ? Math.round(Number(entry.soldQuantity ?? entry.sold))
    : null;
  const quantity = totalQuantity;
  const weekdayPrice = sanitizeCompanyChannelText(entry.weekdayPrice || entry.weekday || "", 80);
  const fridayPrice = sanitizeCompanyChannelText(entry.fridayPrice || entry.friday || "", 80);
  const saturdayPrice = sanitizeCompanyChannelText(entry.saturdayPrice || entry.saturday || "", 80);
  const sundayPrice = sanitizeCompanyChannelText(entry.sundayPrice || entry.sunday || "", 80);
  const basisPeriod = sanitizeCompanyChannelText(entry.basisPeriod || entry.period || "", 80);
  const note = sanitizeCompanyChannelText(entry.note || entry.memo || "", 180);
  const hasValue = [
    productName,
    roomType,
    stayType,
    weekdayPrice,
    fridayPrice,
    saturdayPrice,
    sundayPrice,
    basisPeriod,
    note
  ].some(Boolean) || totalQuantity !== null || soldQuantity !== null || entry.priceConfirmed || entry.quantityConfirmed;
  if (!hasValue) return null;
  return {
    productName,
    roomType,
    stayType,
    quantity,
    totalQuantity,
    soldQuantity,
    weekdayPrice,
    fridayPrice,
    saturdayPrice,
    sundayPrice,
    basisPeriod,
    priceConfirmed: Boolean(entry.priceConfirmed),
    quantityConfirmed: Boolean(entry.quantityConfirmed),
    note
  };
}

function sanitizeCompanyChannelExposure(channelKey = "", entry = {}) {
  const key = normalizeCompanyChannelKey(channelKey || entry.channel || entry.channelKey);
  if (!key) return null;
  const allowedStatuses = [
    "exposed",
    "observed_on_naver",
    "partner_observed",
    "not_observed_on_naver",
    "directly_verified",
    "broken_link",
    "mismatch",
    "not_found",
    "not_linked",
    "needs_manual",
    "manual_only",
    "onda_manual",
    "similar_name",
    "auto_failed",
    "blocked",
    "unknown"
  ];
  const status = allowedStatuses.includes(String(entry.status || ""))
    ? String(entry.status || "")
    : "unknown";
  const rawUrl = externalHttpUrl(entry.url || entry.link || entry.href || "");
  const isOndaDdnayoProxy = key === "onda" && (isDdnayoChannelUrl(rawUrl) || String(entry.method || "") === "ddnayo_onda_proxy");
  const normalizedStatus = isOndaDdnayoProxy ? "onda_manual" : status;
  const checkedAt = sanitizeCompanyChannelText(entry.checkedAt || entry.updatedAt || "", 40);
  const updatedAt = sanitizeCompanyChannelText(entry.updatedAt || checkedAt || "", 40);
  const productEntries = [
    ...(Array.isArray(entry.products) ? entry.products : []),
    entry.product || null
  ].filter(Boolean);
  const products = productEntries
    .map((product) => sanitizeCompanyChannelProduct(product))
    .filter(Boolean)
    .slice(0, 12);
  const rawConfidence = Number(entry.confidence);
  const confidence = Number.isFinite(rawConfidence)
    ? Math.max(0, Math.min(100, Math.round(rawConfidence > 0 && rawConfidence <= 1 ? rawConfidence * 100 : rawConfidence)))
    : null;
  const inventoryMode = ["pooled", "split", "unknown"].includes(String(entry.inventoryMode || ""))
    ? String(entry.inventoryMode || "")
    : "unknown";
  const hasAppliedFlag = Object.prototype.hasOwnProperty.call(entry, "appliedToSummary");
  const appliedToSummary = normalizedStatus === "directly_verified"
    && (hasAppliedFlag ? entry.appliedToSummary === true || entry.appliedToSummary === "true" : true);
  const lastRoutineStatus = allowedStatuses.includes(String(entry.lastRoutineStatus || ""))
    ? String(entry.lastRoutineStatus || "")
    : "";
  const lastRoutineAvailability = ["Y", "N", "unknown"].includes(String(entry.lastRoutineAvailability || ""))
    ? String(entry.lastRoutineAvailability || "")
    : "unknown";
  return {
    channel: key,
    label: COMPANY_CHANNEL_DEFINITIONS[key].label,
    status: normalizedStatus,
    statusLabel: companyChannelStatusLabel(normalizedStatus),
    tone: companyChannelStatusTone(normalizedStatus),
    url: isOndaDdnayoProxy ? "" : rawUrl,
    price: isOndaDdnayoProxy ? "" : sanitizeCompanyChannelText(entry.price, 80),
    rank: isOndaDdnayoProxy ? null : (Number.isFinite(Number(entry.rank)) && Number(entry.rank) > 0 ? Math.round(Number(entry.rank)) : null),
    confidence: isOndaDdnayoProxy ? 0 : confidence,
    source: isOndaDdnayoProxy ? "manual" : sanitizeCompanyChannelText(entry.source || "manual", 60),
    method: isOndaDdnayoProxy ? "onda_separate_required" : sanitizeCompanyChannelText(entry.method || "", 80),
    inventoryMode: isOndaDdnayoProxy ? "unknown" : inventoryMode,
    appliedToSummary: isOndaDdnayoProxy ? false : appliedToSummary,
    routineMode: isOndaDdnayoProxy ? "" : sanitizeCompanyChannelText(entry.routineMode || "", 60),
    lastRoutineStatus: isOndaDdnayoProxy ? "" : lastRoutineStatus,
    lastRoutineCheckedAt: isOndaDdnayoProxy ? "" : sanitizeCompanyChannelText(entry.lastRoutineCheckedAt || "", 40),
    lastRoutineNote: isOndaDdnayoProxy ? "" : sanitizeCompanyChannelText(entry.lastRoutineNote || "", 220),
    lastRoutineAvailability: isOndaDdnayoProxy ? "unknown" : lastRoutineAvailability,
    evidenceUrl: isOndaDdnayoProxy ? "" : externalHttpUrl(entry.evidenceUrl || entry.sourceUrl || ""),
    searchKeyword: sanitizeCompanyChannelText(entry.searchKeyword || entry.keyword || "", 120),
    searchedKeywords: boundedUnique(Array.isArray(entry.searchedKeywords) ? entry.searchedKeywords : [], 8)
      .map((value) => sanitizeCompanyChannelText(value, 120))
      .filter(Boolean),
    note: isOndaDdnayoProxy ? "떠나요 링크는 ONDA 노출로 저장하지 않습니다. ONDA 공개 링크를 별도로 입력하세요." : sanitizeCompanyChannelText(entry.note, 220),
    products: isOndaDdnayoProxy ? [] : products,
    checkedAt,
    updatedAt
  };
}

function publicCompanyChannelExposures(exposures = {}) {
  return Object.fromEntries(
    Object.keys(COMPANY_CHANNEL_DEFINITIONS)
      .filter((key) => exposures && exposures[key])
      .map((key) => [key, sanitizeCompanyChannelExposure(key, exposures[key])])
      .filter(([, value]) => value)
  );
}

function mergeCompanyChannelExposures(target = {}, source = {}) {
  const merged = { ...(target || {}) };
  for (const [key, value] of Object.entries(source || {})) {
    const channelKey = normalizeCompanyChannelKey(key);
    const next = sanitizeCompanyChannelExposure(channelKey, value);
    if (!channelKey || !next) continue;
    const current = merged[channelKey]
      ? sanitizeCompanyChannelExposure(channelKey, merged[channelKey])
      : null;
    const currentTime = Date.parse(current?.updatedAt || current?.checkedAt || "") || 0;
    const nextTime = Date.parse(next.updatedAt || next.checkedAt || "") || 0;
    const automaticNaverObservation = next.source === "naver_place";
    const currentVerified = ["exposed", "observed_on_naver", "directly_verified"].includes(current?.status);
    const currentHumanDecision = current?.source === "manual" || current?.status === "directly_verified";
    const currentDirectDecision = current?.source !== "naver_place"
      && ["exposed", "directly_verified", "broken_link", "mismatch"].includes(current?.status);
    const preserveCurrent = automaticNaverObservation && (
      currentHumanDecision
      || currentDirectDecision
      || (next.status === "not_observed_on_naver" && currentVerified)
    );
    if (!current || (!preserveCurrent && nextTime >= currentTime)) merged[channelKey] = next;
  }
  return merged;
}

const NAVER_CHANNEL_OBSERVATION_STATUSES = new Set([
  "observed_on_naver",
  "partner_observed",
  "not_observed_on_naver",
  "blocked",
  "auto_failed",
  "not_collected",
  "unknown"
]);

function naverChannelObservationStatusLabel(status = "") {
  if (status === "observed_on_naver") return "네이버 화면 OTA 노출 확인";
  if (status === "partner_observed") return "예약 연동 파트너 관측";
  if (status === "not_observed_on_naver") return "네이버에서 외부 OTA 미확인";
  if (status === "blocked" || status === "auto_failed") return "네이버 채널 자동확인 실패";
  if (status === "not_collected") return "관측 기록 없음";
  return "확인 필요";
}

function observationBoolean(value) {
  if (value === true || value === 1 || String(value || "").trim().toUpperCase() === "Y") return true;
  if (value === false || value === 0 || String(value || "").trim().toUpperCase() === "N") return false;
  return null;
}

function sanitizeNaverChannelObservation(entry = {}) {
  if (!entry || typeof entry !== "object") return null;
  const rawStatus = String(entry.status || entry.observationStatus || "").trim();
  const hasEvidence = rawStatus
    || entry.observedAt
    || entry.checkedAt
    || entry.evidenceUrl
    || entry.sourceUrl
    || entry.agencyName
    || entry.agencyId
    || entry.operationSignal
    || entry.partnerSignal
    || (entry.bookingEvidence && typeof entry.bookingEvidence === "object")
    || Array.isArray(entry.externalChannels)
    || Array.isArray(entry.channels);
  if (!hasEvidence) return null;
  const status = NAVER_CHANNEL_OBSERVATION_STATUSES.has(rawStatus) ? rawStatus : "unknown";
  const observedAt = sanitizeCompanyChannelText(entry.observedAt || entry.checkedAt || entry.updatedAt || "", 40);
  const bookingEvidence = entry.bookingEvidence && typeof entry.bookingEvidence === "object" ? entry.bookingEvidence : {};
  const externalChannelSource = Array.isArray(entry.externalChannels)
    ? entry.externalChannels
    : Array.isArray(entry.channels)
      ? entry.channels.map((value) => value?.channel || value?.channelKey || value)
      : [];
  const externalChannels = externalChannelSource
    ? externalChannelSource.map((value) => normalizeCompanyChannelKey(value)).filter(Boolean)
    : [];
  const agencyName = sanitizeCompanyChannelText(entry.agencyName || entry.partnerName || bookingEvidence.agencyName || "", 100);
  const agencyId = sanitizeCompanyChannelText(entry.agencyId || entry.rawAgencyId || bookingEvidence.agencyId || "", 60);
  return {
    status,
    statusLabel: sanitizeCompanyChannelText(entry.statusLabel || entry.label || naverChannelObservationStatusLabel(status), 100),
    tone: ["observed_on_naver"].includes(status) ? "good" : ["not_observed_on_naver", "not_collected"].includes(status) ? "neutral" : "watch",
    observedAt,
    evidenceUrl: externalHttpUrl(entry.evidenceUrl || entry.sourceUrl || ""),
    source: sanitizeCompanyChannelText(entry.source || "naver_place", 60),
    method: sanitizeCompanyChannelText(entry.method || "", 80),
    checkIn: sanitizeCompanyChannelText(entry.checkIn || "", 20),
    checkOut: sanitizeCompanyChannelText(entry.checkOut || "", 20),
    naverBookingObserved: observationBoolean(entry.naverBookingObserved ?? entry.hasBooking ?? bookingEvidence.hasBooking),
    naverPayObserved: observationBoolean(entry.naverPayObserved ?? entry.hasNPay ?? bookingEvidence.hasNPay),
    agencyName,
    agencyId,
    operationSignal: sanitizeCompanyChannelText(entry.operationSignal || entry.partnerSignal || bookingEvidence.operationSignal || "", 120),
    externalChannels: boundedUnique(externalChannels, 8),
    externalChannelCount: boundedUnique(externalChannels, 8).length,
    note: sanitizeCompanyChannelText(entry.note || bookingEvidence.note || "", 220),
    runId: sanitizeCompanyChannelText(entry.runId || "", 120)
  };
}

function naverChannelObservationFromItem(item = {}, run = {}) {
  const direct = item.naverChannelObservation || item.naverOtaObservation || null;
  const validatedExternalChannels = Object.keys(naverChannelExposuresFromItem(item));
  if (direct && typeof direct === "object") {
    const invalidObservedClaim = direct.status === "observed_on_naver" && !validatedExternalChannels.length;
    return sanitizeNaverChannelObservation({
      ...direct,
      status: invalidObservedClaim ? "auto_failed" : direct.status,
      statusLabel: invalidObservedClaim ? "외부 예약 URL 검증 실패" : direct.statusLabel,
      externalChannels: validatedExternalChannels,
      checkIn: direct.checkIn || run.checkIn || "",
      checkOut: direct.checkOut || run.checkOut || "",
      note: invalidObservedClaim
        ? [direct.note, "명시적 외부 예약 URL과 채널 도메인이 일치하지 않아 노출 확정에서 제외했습니다."].filter(Boolean).join(" · ")
        : direct.note,
      runId: direct.runId || run.id || ""
    });
  }
  const status = String(item.naverOtaObservationStatus || item["네이버OTA관측상태"] || "").trim();
  const hasAnyEvidence = status
    || item["네이버OTA관측시각"]
    || item["네이버OTA관측메모"]
    || item["네이버예약노출상태"]
    || item["네이버예약대행사명"]
    || item["네이버예약대행사ID"]
    || item["네이버예약운영신호"];
  if (!hasAnyEvidence) return null;
  const invalidObservedClaim = status === "observed_on_naver" && !validatedExternalChannels.length;
  return sanitizeNaverChannelObservation({
    status: invalidObservedClaim ? "auto_failed" : (status || "unknown"),
    statusLabel: invalidObservedClaim ? "외부 예약 URL 검증 실패" : (item["네이버OTA관측라벨"] || ""),
    observedAt: item["네이버OTA관측시각"] || "",
    evidenceUrl: item["네이버OTA근거URL"] || item.url || "",
    source: "naver_place",
    method: item["네이버OTA관측방식"] || "",
    checkIn: run.checkIn || "",
    checkOut: run.checkOut || "",
    naverBookingObserved: /^노출/.test(String(item["네이버예약노출상태"] || ""))
      ? true
      : /미노출|미확인/.test(String(item["네이버예약노출상태"] || ""))
        ? false
        : null,
    naverPayObserved: item["네이버페이노출"],
    agencyName: item["네이버예약대행사명"] || "",
    agencyId: item["네이버예약대행사ID"] || "",
    operationSignal: item["네이버예약운영신호"] || "",
    externalChannels: validatedExternalChannels,
    note: invalidObservedClaim
      ? [item["네이버OTA관측메모"], "명시적 외부 예약 URL과 채널 도메인이 일치하지 않아 노출 확정에서 제외했습니다."].filter(Boolean).join(" · ")
      : (item["네이버OTA관측메모"] || ""),
    runId: run.id || ""
  });
}

function naverChannelExposuresFromItem(item = {}) {
  const rows = Array.isArray(item.naverOtaExposures)
    ? item.naverOtaExposures
    : jsonArrayField(item, ["네이버OTA노출JSON", "naverOtaExposures"]);
  const exposures = {};
  for (const row of rows) {
    const key = normalizeCompanyChannelKey(row?.channel || row?.channelKey || row?.label || "");
    if (!key) continue;
    const explicitUrl = externalHttpUrl(row?.url || row?.link || row?.href || "");
    const provider = otaProviderFromUrl(explicitUrl);
    if (!explicitUrl || !provider || normalizeCompanyChannelKey(provider.channel) !== key) continue;
    const value = sanitizeCompanyChannelExposure(key, {
      ...row,
      url: provider.url,
      status: row.status || "observed_on_naver",
      source: row.source || "naver_place",
      method: row.method || "naver_place_outbound_link"
    });
    if (value) exposures[key] = value;
  }
  return exposures;
}

function companyChannelCandidateScore(company = {}, candidate = {}) {
  const candidateName = String(candidate.name || candidate.title || "").trim();
  const candidateNameKey = normalizeCompanyIdentityName(candidateName);
  const candidateLooseKey = normalizeCompanyLooseName(candidateName);
  const regionKeys = companyChannelRegionSearchVariants(company).map(normalizeCompanyIdentityName).filter(Boolean);
  const candidateNameKeys = uniqueTexts([
    candidateNameKey,
    ...regionKeys
      .filter((region) => region && candidateNameKey.startsWith(region))
      .map((region) => candidateNameKey.slice(region.length))
  ]).filter((value) => value && value.length >= 2);
  const candidateLooseKeys = uniqueTexts([
    candidateLooseKey,
    ...regionKeys
      .filter((region) => region && candidateLooseKey.startsWith(region))
      .map((region) => candidateLooseKey.slice(region.length))
  ]).filter((value) => value && value.length >= 2);
  const identityNames = boundedUnique([company.primaryName, ...(company.aliases || [])], 20)
    .map(normalizeCompanyIdentityName)
    .filter(Boolean);
  const searchIdentityNames = boundedUnique([company.primaryName, ...(company.aliases || [])], 20)
    .flatMap(companyChannelNameSearchVariants)
    .map(normalizeCompanyIdentityName)
    .filter((value) => value && value.length >= 2);
  const looseNames = boundedUnique([company.primaryName, ...(company.aliases || [])], 20)
    .map(normalizeCompanyLooseName)
    .filter((value) => value && value.length >= 2);
  let score = 0;
  if (identityNames.some((name) => name && name === candidateNameKey)) score = Math.max(score, 96);
  if (searchIdentityNames.some((name) => candidateNameKeys.includes(name))) score = Math.max(score, 94);
  if (searchIdentityNames.some((name) => name.length >= 3 && candidateNameKeys.some((candidateKey) => candidateKey.includes(name)))) score = Math.max(score, 86);
  if (looseNames.some((name) => candidateLooseKeys.includes(name))) score = Math.max(score, 90);
  if (looseNames.some((name) => name.length >= 3 && candidateLooseKeys.some((candidateKey) => candidateKey.includes(name)))) score = Math.max(score, 82);
  if (looseNames.some((name) => name.length >= 3 && candidateLooseKeys.some((candidateKey) => name.includes(candidateKey)))) score = Math.max(score, 76);
  const locationText = normalizeAddressKey([candidate.location, candidate.address].filter(Boolean).join(" "));
  const regionMatch = (company.regions || []).some((region) => {
    const regionKey = normalizeAddressKey(region);
    return regionKey && locationText.includes(regionKey);
  });
  if (regionMatch && score) score += 6;
  return Math.max(0, Math.min(100, score));
}

function nextChannelCheckDates() {
  const checkIn = new Date();
  checkIn.setDate(checkIn.getDate() + 7);
  const checkOut = new Date(checkIn);
  checkOut.setDate(checkOut.getDate() + 1);
  const fmt = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return { checkIn: fmt(checkIn), checkOut: fmt(checkOut) };
}

function companyChannelPriceText(value) {
  const number = Number(value);
  if (Number.isFinite(number) && number > 0) return `${number.toLocaleString("ko-KR")}원`;
  return sanitizeCompanyChannelText(value, 80);
}

function companyChannelExposureResult(channelKey, company, result = {}) {
  const key = normalizeCompanyChannelKey(channelKey);
  const checkedAt = new Date().toISOString();
  const status = result.status || "unknown";
  return sanitizeCompanyChannelExposure(key, {
    ...result,
    status,
    url: result.url || companyChannelFallbackUrl(key, company, result.searchKeyword || result.keyword || ""),
    checkedAt,
    updatedAt: checkedAt
  });
}

async function checkYanoljaCompanyExposure(company = {}) {
  const keywords = companyChannelSearchKeywords(company);
  if (!keywords.length) return companyChannelExposureResult("yanolja", company, { status: "auto_failed", source: "automatic", note: "업체명이 없어 자동 확인을 실행하지 못했습니다." });
  const { checkIn, checkOut } = nextChannelCheckDates();
  let bestOverall = null;
  let bestKeyword = "";
  let lastFailure = "";
  let requestSucceeded = false;
  try {
    for (const keyword of keywords) {
      const body = {
        keyword,
        category: "LOCAL_ACCOMMODATION",
        filters: [],
        sort: "RECOMMEND",
        userLocation: { latitude: 37.5665, longitude: 126.978, locationType: "DEFAULT", locationTime: 0 },
        localAccommodation: { checkInDate: checkIn, checkOutDate: checkOut, capacityAdults: 2, childrenAges: [] },
        page: 1
      };
      const headers = {
        accept: "application/json, text/plain, */*",
        "content-type": "application/json",
        origin: "https://nol.yanolja.com",
        referer: companyChannelFallbackUrl("yanolja", company, keyword)
      };
      const response = await requestJson("https://nol.yanolja.com/discovery/api/list/universal-search/v1/list", {
        method: "POST",
        headers,
        body: JSON.stringify(body)
      });
      if (!response.ok) {
        lastFailure = `야놀자 응답 ${response.status}`;
        await sleep(80);
        continue;
      }
      requestSucceeded = true;
      const candidates = (Array.isArray(response.data?.items) ? response.data.items : [])
        .filter((item) => item.type === "PRODUCT_ITEM")
        .slice(0, 30)
        .map((entry, index) => {
          const data = entry.data || {};
          const price = data.prices?.[0] || {};
          return {
            rank: index + 1,
            name: data.title || "",
            location: (data.locationDetails || []).join(" "),
            price: companyChannelPriceText(price.discountPrice || price.sellingPrice || price.price || ""),
            url: data.action?.web || "",
            score: companyChannelCandidateScore(company, {
              name: data.title || "",
              location: (data.locationDetails || []).join(" ")
            })
          };
        })
        .sort((a, b) => b.score - a.score || a.rank - b.rank);
      const best = candidates[0] || null;
      if (best && (!bestOverall || best.score > bestOverall.score || (best.score === bestOverall.score && best.rank < bestOverall.rank))) {
        bestOverall = best;
        bestKeyword = keyword;
      }
      if (best && best.score >= 82) break;
      await sleep(120);
    }
    if (!requestSucceeded) {
      return companyChannelExposureResult("yanolja", company, {
        status: "auto_failed",
        source: "automatic",
        method: "yanolja_universal_search",
        confidence: 0,
        searchKeyword: companyChannelPreferredFallbackKeyword(company, keywords),
        searchedKeywords: keywords,
        note: lastFailure || "야놀자 자동 확인 요청이 실패했습니다."
      });
    }
    const best = bestOverall || null;
    if (!best || best.score < 62) {
      const fallbackKeyword = companyChannelPreferredFallbackKeyword(company, keywords);
      return companyChannelExposureResult("yanolja", company, {
        status: "not_found",
        source: "automatic",
        method: "yanolja_universal_search",
        confidence: best?.score || 0,
        searchKeyword: fallbackKeyword,
        searchedKeywords: keywords,
        note: `야놀자 검색 결과에서 동일 업체를 찾지 못했습니다. 검색어 ${keywords.slice(0, 4).join(" / ")}`
      });
    }
    return companyChannelExposureResult("yanolja", company, {
      status: best.score >= 82 ? "exposed" : "similar_name",
      source: "automatic",
      method: "yanolja_universal_search",
      confidence: best.score,
      rank: best.rank,
      url: best.url,
      price: best.price,
      searchKeyword: bestKeyword || companyChannelPreferredFallbackKeyword(company, keywords),
      searchedKeywords: keywords,
      note: best.score >= 82 ? `${best.name} 자동 매칭 · 검색어 ${bestKeyword}` : `${best.name} 유사 매칭 · 검색어 ${bestKeyword}`
    });
  } catch (error) {
    return companyChannelExposureResult("yanolja", company, {
      status: "auto_failed",
      source: "automatic",
      method: "yanolja_universal_search",
      confidence: 0,
      searchKeyword: companyChannelPreferredFallbackKeyword(company, keywords),
      searchedKeywords: keywords,
      note: `자동 확인 실패: ${error.message || String(error)}`
    });
  }
}

async function checkDdnayoCompanyExposure(company = {}, channelKey = "tteonayo") {
  const key = normalizeCompanyChannelKey(channelKey) || "tteonayo";
  if (key === "onda") {
    return companyChannelExposureResult("onda", company, {
      status: "onda_manual",
      source: "manual",
      method: "onda_separate_required",
      confidence: 0,
      searchKeyword: companyChannelPreferredFallbackKeyword(company, companyChannelSearchKeywords(company)),
      note: "ONDA는 떠나요 검색 결과로 확정하지 않습니다. ONDA 공개 링크와 상품 기준을 별도로 입력하세요."
    });
  }
  const keywords = companyChannelSearchKeywords(company);
  if (!keywords.length) return companyChannelExposureResult(key, company, { status: "auto_failed", source: "automatic", note: "업체명이 없어 자동 확인을 실행하지 못했습니다." });
  let bestOverall = null;
  let bestKeyword = "";
  let lastFailure = "";
  let requestSucceeded = false;
  try {
    for (const keyword of keywords) {
      const query = compactKeyword(keyword);
      const url = `https://trip.ddnayo.com/web-api/total-search?searchKeyword=${encodeURIComponent(query)}&pageNumber=1&pageSize=24&orderBy=recommend`;
      const response = await requestJson(url, {
        headers: {
          accept: "application/json, text/plain, */*",
          referer: companyChannelFallbackUrl("tteonayo", company, keyword)
        }
      });
      if (!response.ok) {
        lastFailure = `떠나요 응답 ${response.status}`;
        await sleep(80);
        continue;
      }
      requestSucceeded = true;
      const candidates = (response.data?.data?.contents || [])
        .slice(0, 30)
        .map((item, index) => ({
          rank: index + 1,
          name: item.accommodationName || "",
          location: item.address || "",
          price: companyChannelPriceText(item.price || ""),
          url: item.productUrl || "",
          score: companyChannelCandidateScore(company, {
            name: item.accommodationName || "",
            location: item.address || ""
          })
        }))
        .sort((a, b) => b.score - a.score || a.rank - b.rank);
      const best = candidates[0] || null;
      if (best && (!bestOverall || best.score > bestOverall.score || (best.score === bestOverall.score && best.rank < bestOverall.rank))) {
        bestOverall = best;
        bestKeyword = keyword;
      }
      if (best && best.score >= 82) break;
      await sleep(120);
    }
    if (!requestSucceeded) {
      return companyChannelExposureResult(key, company, {
        status: "auto_failed",
        source: "automatic",
        method: "ddnayo_total_search",
        confidence: 0,
        searchKeyword: companyChannelPreferredFallbackKeyword(company, keywords),
        searchedKeywords: keywords,
        note: lastFailure || "떠나요 자동 확인 요청이 실패했습니다."
      });
    }
    const best = bestOverall || null;
    if (!best || best.score < 62) {
      const fallbackKeyword = companyChannelPreferredFallbackKeyword(company, keywords);
      return companyChannelExposureResult(key, company, {
        status: "not_found",
        source: "automatic",
        method: "ddnayo_total_search",
        confidence: best?.score || 0,
        searchKeyword: fallbackKeyword,
        searchedKeywords: keywords,
        note: `떠나요 검색 결과에서 동일 업체를 찾지 못했습니다. 검색어 ${keywords.slice(0, 4).join(" / ")}`
      });
    }
    return companyChannelExposureResult(key, company, {
      status: best.score >= 82 ? "exposed" : "similar_name",
      source: "automatic",
      method: "ddnayo_total_search",
      confidence: best.score,
      rank: best.rank,
      url: best.url,
      price: best.price,
      searchKeyword: bestKeyword || companyChannelPreferredFallbackKeyword(company, keywords),
      searchedKeywords: keywords,
      note: best.score >= 82 ? `${best.name} 자동 매칭 · 검색어 ${bestKeyword}` : `${best.name} 유사 매칭 · 검색어 ${bestKeyword}`
    });
  } catch (error) {
    return companyChannelExposureResult(key, company, {
      status: "auto_failed",
      source: "automatic",
      method: "ddnayo_total_search",
      confidence: 0,
      searchKeyword: companyChannelPreferredFallbackKeyword(company, keywords),
      searchedKeywords: keywords,
      note: `자동 확인 실패: ${error.message || String(error)}`
    });
  }
}

async function autoCheckCompanyChannel(company = {}, channelKey = "") {
  const key = normalizeCompanyChannelKey(channelKey);
  if (key === "yanolja") return checkYanoljaCompanyExposure(company);
  if (key === "tteonayo") return checkDdnayoCompanyExposure(company, key);
  if (key === "onda") {
    return companyChannelExposureResult(key, company, {
      status: "onda_manual",
      source: "manual",
      method: "onda_separate_required",
      confidence: 0,
      searchKeyword: companyChannelPreferredFallbackKeyword(company, companyChannelSearchKeywords(company)),
      note: "ONDA는 떠나요와 분리해 확인합니다. 공개 링크와 상품 기준을 직접 저장하세요."
    });
  }
  if (key === "yeogi") {
    return companyChannelExposureResult(key, company, {
      status: "manual_only",
      source: "manual",
      method: "manual_link",
      confidence: 0,
      note: "여기어때는 검색 링크로 수동 확인합니다."
    });
  }
  if (key === "airbnb") {
    return companyChannelExposureResult(key, company, {
      status: "manual_only",
      source: "manual",
      method: "manual_link",
      confidence: 0,
      note: "Airbnb는 검색 링크로 수동 확인합니다."
    });
  }
  return null;
}

function extractNaverPlaceId(value = {}) {
  const explicit = value.placeId || value.place_id || value["place_id"] || value.naverPlaceId;
  if (explicit) return String(explicit).trim();
  const text = `${value.url || ""} ${value["url"] || ""} ${value.naverUrl || ""} ${value["네이버예약URL"] || ""}`;
  return text.match(/\/accommodation\/(\d+)/)?.[1] || text.match(/[?&]entry=pll[^0-9]*(\d+)/)?.[1] || "";
}

function extractBookingBusinessId(value = {}) {
  const explicit = value.bookingBusinessId || value.businessId || value.naverBookingBusinessId;
  if (explicit) return String(explicit).trim();
  const text = `${value.url || ""} ${value["url"] || ""} ${value.naverBookingUrl || ""} ${value["네이버예약URL"] || ""}`;
  return text.match(/\/bizes\/(\d+)/)?.[1] || "";
}

function boundedUnique(values = [], limit = 20) {
  return uniqueTexts(values).slice(0, limit);
}

function datalabKeywordVariants(keyword) {
  const raw = String(keyword || "").trim();
  const compact = compactKeyword(raw);
  return uniqueTexts([
    raw,
    compact,
    spacedLodgingKeyword(compact)
  ]).slice(0, 5);
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function dateDaysAgo(days) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - days);
  return date;
}

function datalabTrendRange(monthCount = 12) {
  const now = new Date();
  now.setUTCHours(0, 0, 0, 0);
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0));
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - Math.max(1, monthCount - 1), 1));
  return { startDate: isoDate(start), endDate: isoDate(end), timeUnit: "month" };
}

function demandKeywordForRun(manifest, conditions, regions) {
  const raw = manifest?.keyword || conditions?.keyword || regions?.[0]?.trafficKeyword || "";
  if (!raw) return "";
  const searchMode = manifest?.searchMode || (manifest?.keywordType === "company" ? "company" : "keyword");
  return searchMode === "company" ? compactKeyword(raw) : normalizeSearchKeyword(raw);
}

function trafficKeywordForRegion(keyword, region) {
  const compact = compactKeyword(keyword);
  const regionName = adminRegionToken(region);
  const suffix = lodgingSearchSuffixInKeyword(compact) || "글램핑";
  if (regionName) return normalizeSearchKeyword(`${regionName}${suffix}`);
  return normalizeSearchKeyword(compact);
}

function normalizeClusterName(value) {
  const name = String(value || "").trim();
  if (!name) return "확인불가";
  if (name === "프리미엄") return "프리미엄형";
  return name;
}

function normalizeInventoryMemo(memo, listType = "") {
  const text = String(memo || "");
  if (!text) return "";
  if (!String(listType || "").includes("객실 묶음 상품리스트")) return text;
  return text.replace(
    "객실번호 범위형 묶음 상품은 상품 단위로 계산",
    "객실번호 범위형 묶음 상품은 내부 stock 수량 합산"
  );
}

function inventoryConfidenceLabel(grade) {
  return {
    A: "A 신뢰",
    B: "B 양호",
    C: "C 참고",
    D: "D 검증",
    E: "E 수동확인"
  }[grade] || "C 참고";
}

function inventoryStructureMeta(type) {
  return {
    room_unit: {
      label: "객실별 노출형",
      tone: "good",
      summary: "객실/상품이 개별로 노출되어 기준일 재고 해석이 비교적 단순합니다."
    },
    room_type_stock: {
      label: "종류별 수량형",
      tone: "watch",
      summary: "객실 종류별 stock 합산값입니다. 판매 가능 수량으로 보되 실제 전체 보유 객실수와 구분합니다."
    },
    grouped_stock: {
      label: "묶음·범위형",
      tone: "bad",
      summary: "객실번호 범위나 묶음 상품의 내부 stock 합산값입니다. 상품명 구조 검증이 필요합니다."
    },
    stock_only: {
      label: "재고 합산형",
      tone: "watch",
      summary: "예약 상품의 stock 합산값입니다. 객실 단위인지 상품 단위인지 추가 확인이 필요합니다."
    },
    dayuse_only: {
      label: "당일상품 중심",
      tone: "watch",
      summary: "숙박보다 데이유즈/캠프닉 상품 수량 해석이 중요합니다."
    },
    unknown: {
      label: "구조 확인필요",
      tone: "bad",
      summary: "예약 리스트 구조가 명확하지 않아 수동 검증이 필요합니다."
    }
  }[type] || {
    label: "구조 확인필요",
    tone: "bad",
    summary: "예약 리스트 구조가 명확하지 않아 수동 검증이 필요합니다."
  };
}

function evaluateInventoryStructure(context = {}) {
  const listType = String(context.listType || "");
  const memo = String(context.inventoryMemo || "");
  const flags = [];
  const notes = [];
  let type = "unknown";

  if (listType.includes("객실별")) {
    type = "room_unit";
    notes.push("객실별 예약리스트");
  } else if (listType.includes("객실 종류별")) {
    type = "room_type_stock";
    notes.push("객실 종류별 stock 합산");
  } else if (listType.includes("묶음")) {
    type = "grouped_stock";
    notes.push("객실 범위/묶음 상품");
  } else if (context.totalRooms > 0) {
    type = "stock_only";
    notes.push("예약 stock 합산");
  }

  if (!context.totalRooms && context.dayUseTotalStock > 0) {
    type = "dayuse_only";
  }

  if (context.dayUseTotalStock > 0 || context.dayUseItemCount > 0) {
    flags.push("dayuse_rotation");
    notes.push("데이유즈/캠프닉 별도 분리");
  }

  if (context.weeklyRawStockVariance || context.dayUseWeeklyRawStockVariance) {
    flags.push("dynamic_capacity");
    notes.push("날짜별 총량 변동은 오프라인·타 채널 판매 신호로 분리");
  }

  if (context.rawTotalStock && context.totalRooms && context.rawTotalStock !== context.totalRooms) {
    flags.push("raw_calc_gap");
    notes.push("원시 stock과 계산값 차이");
  }

  if (context.groupedRoomCount > 0 || memo.includes("묶음 상품")) {
    if (!flags.includes("grouped_range")) flags.push("grouped_range");
  }

  if (memo.includes("과거 확인 ID 재사용")) {
    flags.push("booking_id_reused");
    notes.push("예약ID 과거값 재사용");
  }

  if (memo.includes("전체 객실수와 다를 수 있음")) {
    flags.push("not_total_rooms");
  }

  const meta = inventoryStructureMeta(type);
  const action = flags.includes("booking_id_reused")
    ? "네이버 예약ID 재확인"
    : flags.includes("dynamic_capacity")
      ? "오프라인·타 채널 판매 신호로 기록"
      : type === "grouped_stock"
        ? "상품명 범위와 stock 대조"
        : type === "room_type_stock"
          ? "종류별 수량과 실제 객실수 구분"
          : "표본 날짜 재검증";

  return {
    type,
    label: meta.label,
    tone: meta.tone,
    summary: meta.summary,
    flags,
    notes: [...new Set(notes)].slice(0, 5),
    action
  };
}

function evaluateInventoryConfidence(context = {}) {
  const reasons = [];
  const alerts = [];
  const structure = evaluateInventoryStructure(context);
  let score = 45;

  if (context.totalRooms > 0 && context.availableRooms >= 0) {
    score += 16;
    reasons.push("기준일 전체/잔여 수량 확인");
  } else {
    score -= 24;
    alerts.push("기준 수량 확인 불가");
  }

  if (context.weeklyDays >= 6 && context.weeklyDetail) {
    score += 22;
    reasons.push("기간 대부분 날짜별 재고 확인");
  } else if (context.weeklyDays >= 2 && context.weeklyDetail) {
    score += 12;
    reasons.push("일부 날짜별 재고 확인");
  } else {
    score -= 12;
    alerts.push("날짜별 상세 부족");
  }

  const weeklyBasisTotal = Number(context.weeklyBasisTotal);
  const weeklyOperatingTotal = Number(context.weeklyOperatingTotal);
  const weeklyStructuralBlockedTotal = Number(context.weeklyStructuralBlockedTotal);
  const weeklyOfflineReservedTotal = Number(context.weeklyOfflineReservedTotal);
  if (Number.isFinite(weeklyBasisTotal) && weeklyBasisTotal > 0 && context.weeklyDays >= 2) {
    score += 7;
    reasons.push("날짜별 숙박 총량 최대값을 전체 객실수 후보로 적용");
  }
  if (Number.isFinite(weeklyStructuralBlockedTotal) && weeklyStructuralBlockedTotal > 0) {
    reasons.push("반복 낮은 총량은 상시 차단/운영 축소로 분리");
    score += Number.isFinite(weeklyOperatingTotal) && weeklyOperatingTotal > 0 ? 2 : 0;
  }

  if (context.countedItemCount > 0) {
    score += 6;
    reasons.push("예약 상품 단위 확인");
  }

  const listType = String(context.listType || "");
  if (listType.includes("객실별")) {
    score += 8;
    reasons.push("객실별 노출형");
  } else if (listType.includes("객실 종류별")) {
    score += 3;
    reasons.push("종류별 수량형");
  } else if (listType.includes("묶음")) {
    score -= 7;
    alerts.push("묶음/범위형 상품 해석 필요");
  } else if (!listType) {
    score -= 8;
    alerts.push("예약 리스트 유형 미확인");
  }

  if (context.weeklyRawStockVariance) {
    const hasOfflineEstimate = Number.isFinite(weeklyOfflineReservedTotal) && weeklyOfflineReservedTotal > 0;
    reasons.push(hasOfflineEstimate
      ? "운영 기준 미만 날짜는 오프라인·타 채널 판매로 추정"
      : "날짜별 총량 변동은 오프라인·타 채널 판매 신호로 기록");
  }

  if (context.rawTotalStock && context.totalRooms && context.rawTotalStock !== context.totalRooms) {
    score -= 4;
    alerts.push("원시 재고와 계산 재고 차이");
  }

  if (context.dayUseTotalStock > 0) {
    reasons.push("당일 회전형 별도 분리");
  }

  if (structure.flags.includes("booking_id_reused")) {
    score -= 8;
    alerts.push("예약ID 과거값 재사용");
  }

  if (structure.flags.includes("dynamic_capacity")) {
    reasons.push("오프라인·타 채널 판매 가능성");
  }

  if (alerts.length) score = Math.min(score, 86);
  if (structure.type === "room_unit" && !alerts.length) score += 3;
  const grade = score >= 88 ? "A" : score >= 74 ? "B" : score >= 58 ? "C" : score >= 42 ? "D" : "E";
  const summary = alerts.length
    ? `${inventoryConfidenceLabel(grade)} · ${alerts[0]}`
    : `${inventoryConfidenceLabel(grade)} · ${structure.label}`;

  return {
    grade,
    score: Math.max(0, Math.min(100, Math.round(score))),
    label: inventoryConfidenceLabel(grade),
    summary,
    structure,
    reasons: reasons.slice(0, 4),
    alerts: alerts.slice(0, 4)
  };
}

function metricNumber(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const text = String(value || "").replace(/,/g, "").trim();
  if (!text) return 0;
  if (/^<\s*10$/.test(text)) return 5;
  const parsed = Number(text.replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function searchAdSignature(timestamp, method, uri, secretKey) {
  return crypto
    .createHmac("sha256", secretKey)
    .update(`${timestamp}.${method}.${uri}`)
    .digest("base64");
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  return { ok: response.ok, status: response.status, data };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeSearchAdRelatedRows(rows = [], baseKeyword = "") {
  const baseCompact = compactKeyword(baseKeyword).toLowerCase();
  const seen = new Set();
  return rows
    .map((row) => {
      const keyword = compactKeyword(row?.relKeyword || "");
      const compact = compactKeyword(keyword).toLowerCase();
      if (!keyword || seen.has(compact)) return null;
      seen.add(compact);
      const monthlyPc = metricNumber(row.monthlyPcQcCnt);
      const monthlyMobile = metricNumber(row.monthlyMobileQcCnt);
      const totalSearchVolume = monthlyPc + monthlyMobile;
      const monthlyPcClicks = metricNumber(row.monthlyAvePcClkCnt);
      const monthlyMobileClicks = metricNumber(row.monthlyAveMobileClkCnt);
      const totalClicks = monthlyPcClicks + monthlyMobileClicks;
      return {
        keyword,
        relKeyword: row.relKeyword || keyword,
        monthlyPc,
        monthlyMobile,
        totalSearchVolume,
        totalClicks,
        combinedCtr: totalSearchVolume ? Number(((totalClicks / totalSearchVolume) * 100).toFixed(2)) : null,
        competition: row.compIdx || "확인불가",
        exact: Boolean(baseCompact && compact === baseCompact)
      };
    })
    .filter(Boolean)
    .sort((a, b) => Number(b.exact) - Number(a.exact) || b.totalSearchVolume - a.totalSearchVolume)
    .slice(0, 20);
}

function normalizeSearchAdRow(keyword, row, status = 200, relatedRows = []) {
  if (!row) {
    return {
      keyword,
      collectable: false,
      status,
      reason: "검색광고 키워드 도구에 일치 데이터가 없습니다."
    };
  }

  const monthlyPc = metricNumber(row.monthlyPcQcCnt);
  const monthlyMobile = metricNumber(row.monthlyMobileQcCnt);
  const monthlyPcClicks = metricNumber(row.monthlyAvePcClkCnt);
  const monthlyMobileClicks = metricNumber(row.monthlyAveMobileClkCnt);
  const totalSearchVolume = monthlyPc + monthlyMobile;
  const totalClicks = monthlyPcClicks + monthlyMobileClicks;

  return {
    keyword,
    relKeyword: row.relKeyword || keyword,
    collectable: true,
    status,
    monthlyPc,
    monthlyMobile,
    totalSearchVolume,
    monthlyPcClicks,
    monthlyMobileClicks,
    totalClicks,
    pcCtr: metricNumber(row.monthlyAvePcCtr),
    mobileCtr: metricNumber(row.monthlyAveMobileCtr),
    combinedCtr: totalSearchVolume ? Number(((totalClicks / totalSearchVolume) * 100).toFixed(2)) : null,
    competition: row.compIdx || "확인불가",
    relatedKeywords: normalizeSearchAdRelatedRows(relatedRows, keyword)
  };
}

async function collectSearchAdMetric(keyword, keys, attempt = 0) {
  if (!keys.searchadApiKey || !keys.searchadSecretKey || !keys.searchadCustomerId) {
    return {
      keyword,
      collectable: false,
      configured: false,
      reason: "검색광고 API 키가 필요합니다."
    };
  }

  const method = "GET";
  const uri = "/keywordstool";
  const timestamp = Date.now().toString();
  const url = `https://api.searchad.naver.com${uri}?hintKeywords=${encodeURIComponent(keyword)}&showDetail=1`;
  const result = await requestJson(url, {
    method,
    headers: {
      "X-Timestamp": timestamp,
      "X-API-KEY": keys.searchadApiKey,
      "X-Customer": keys.searchadCustomerId,
      "X-Signature": searchAdSignature(timestamp, method, uri, keys.searchadSecretKey)
    }
  });

  if (result.status === 429 && attempt < 2) {
    await sleep(1200 * (attempt + 1));
    return collectSearchAdMetric(keyword, keys, attempt + 1);
  }

  if (!result.ok) {
    return {
      keyword,
      collectable: false,
      configured: true,
      status: result.status,
      reason: result.data?.message || result.data?.title || result.data?.errorMessage || "검색광고 API 호출 실패"
    };
  }

  const list = Array.isArray(result.data?.keywordList) ? result.data.keywordList : [];
  const exact = list.find((row) => compactKeyword(row.relKeyword) === compactKeyword(keyword));
  const close = exact || list[0] || null;
  return normalizeSearchAdRow(keyword, close, result.status, list);
}

function normalizeDatalabTrend(keyword, result, range) {
  const group = Array.isArray(result?.results) ? result.results[0] : null;
  const rows = Array.isArray(group?.data) ? group.data : [];
  const series = rows.map((row) => {
    const ratio = Number(row.ratio);
    return {
      period: row.period || "",
      month: row.period || "",
      ratio: Number.isFinite(ratio) ? ratio : null,
      value: Number.isFinite(ratio) ? ratio : null
    };
  });

  return {
    source: "naver_datalab_search",
    keyword,
    configured: true,
    collectable: series.some((entry) => Number.isFinite(entry.ratio)),
    status: 200,
    startDate: range.startDate,
    endDate: range.endDate,
    timeUnit: range.timeUnit,
    note: "Naver DataLab returns relative trend ratios, not absolute search volume.",
    series,
    rawTitle: group?.title || keyword,
    collectedAt: new Date().toISOString()
  };
}

function datalabTrendCacheKey(keyword) {
  return compactKeyword(keyword).toLowerCase();
}

async function readDatalabTrendStore() {
  try {
    const parsed = JSON.parse((await fsp.readFile(HISTORY_DATALAB_TRENDS_FILE, "utf8")).replace(/^\uFEFF/, ""));
    return {
      source: "naver_datalab_trend_store",
      version: 1,
      ...parsed,
      keywords: parsed.keywords || {}
    };
  } catch {
    return { source: "naver_datalab_trend_store", version: 1, updatedAt: "", keywords: {} };
  }
}

async function writeDatalabTrendStore(store) {
  await fsp.mkdir(HISTORY_DIR, { recursive: true });
  const next = { ...store, updatedAt: new Date().toISOString() };
  const tempPath = `${HISTORY_DATALAB_TRENDS_FILE}.${process.pid}.tmp`;
  await fsp.writeFile(tempPath, JSON.stringify(next, null, 2), "utf8");
  await fsp.rename(tempPath, HISTORY_DATALAB_TRENDS_FILE);
}

function datalabTrendSnapshot(trend = {}) {
  return {
    source: trend.source || "naver_datalab_search",
    ...(["developers", "ncp_apihub"].includes(trend.connectionProvider) ? { connectionProvider: trend.connectionProvider } : {}),
    keyword: trend.keyword || "",
    configured: Boolean(trend.configured),
    collectable: Boolean(trend.collectable),
    status: trend.status || null,
    startDate: trend.startDate || "",
    endDate: trend.endDate || "",
    timeUnit: trend.timeUnit || "month",
    note: trend.note || "",
    reason: trend.reason || "",
    series: Array.isArray(trend.series) ? trend.series.slice(-24) : [],
    rawTitle: trend.rawTitle || trend.keyword || "",
    collectedAt: trend.collectedAt || new Date().toISOString()
  };
}

function freshDatalabTrendFromStore(entry = {}, range = {}) {
  const latest = entry.latest || null;
  if (!latest?.collectable) return null;
  if (latest.startDate !== range.startDate || latest.endDate !== range.endDate || latest.timeUnit !== range.timeUnit) return null;
  return {
    ...latest,
    cache: datalabTrendCacheMeta(entry, true)
  };
}

function datalabTrendCacheMeta(entry = {}, hit = false) {
  const observations = Array.isArray(entry.observations) ? entry.observations : [];
  return {
    hit: Boolean(hit),
    policy: DATALAB_TREND_CACHE_POLICY,
    file: "history/datalab_trends.json",
    startDate: entry.latest?.startDate || "",
    endDate: entry.latest?.endDate || "",
    timeUnit: entry.latest?.timeUnit || "month",
    observationCount: Number(entry.observationCount || observations.length || (entry.latest ? 1 : 0)),
    firstCollectedAt: entry.firstCollectedAt || entry.firstSeenAt || observations[0]?.collectedAt || "",
    lastCollectedAt: entry.lastCollectedAt || entry.lastSeenAt || entry.latest?.collectedAt || observations[observations.length - 1]?.collectedAt || "",
    lastUsedAt: entry.lastUsedAt || ""
  };
}

async function decorateDatalabTrendWithCache(keyword, trend = {}) {
  if (!trend?.collectable) return trend;
  const key = datalabTrendCacheKey(keyword || trend.keyword);
  if (!key) return trend;
  const store = await readDatalabTrendStore();
  const entry = store.keywords?.[key];
  if (!entry && trend?.configured) return rememberDatalabTrend(keyword || trend.keyword, trend);
  if (!entry) return trend;
  return {
    ...trend,
    cache: {
      ...datalabTrendCacheMeta(entry, Boolean(trend.cache?.hit)),
      ...(trend.cache || {})
    }
  };
}

async function rememberDatalabTrend(keyword, trend = {}, { cacheHit = false } = {}) {
  const key = datalabTrendCacheKey(keyword || trend.keyword);
  if (!key || !trend?.configured) return trend;
  const store = await readDatalabTrendStore();
  const current = store.keywords[key] || {
    keyword: trend.keyword || compactKeyword(keyword),
    keywordKey: key,
    firstCollectedAt: trend.collectedAt || new Date().toISOString(),
    useCount: 0,
    observations: []
  };
  const now = new Date().toISOString();
  current.keyword = current.keyword || trend.keyword || compactKeyword(keyword);
  current.keywordKey = key;
  current.lastUsedAt = now;
  current.useCount = Number(current.useCount || 0) + 1;
  if (!cacheHit) {
    const snapshot = datalabTrendSnapshot(trend);
    current.latest = snapshot;
    current.observations = [
      ...(current.observations || []),
      snapshot
    ].slice(-80);
    current.firstCollectedAt = current.firstCollectedAt || snapshot.collectedAt;
    current.lastCollectedAt = snapshot.collectedAt;
  }
  current.observationCount = (current.observations || []).length;
  store.keywords[key] = current;
  await writeDatalabTrendStore(store);
  return {
    ...trend,
    cache: {
      ...(trend.cache || {}),
      ...datalabTrendCacheMeta(current, cacheHit || Boolean(trend.cache?.hit))
    }
  };
}

async function collectDatalabTrend(keyword, keys, attempt = 0, range = datalabTrendRange(12)) {
  const compact = compactKeyword(keyword);
  if (!compact) return null;
  const connection = resolveDatalabConnection(keys);

  if (!connection.configured) {
    return {
      source: "naver_datalab_search",
      connectionProvider: connection.provider,
      keyword: compact,
      configured: false,
      collectable: false,
      reason: connection.provider === "ncp_apihub" ? "NAVER API HUB 연결 키가 설정되지 않았습니다." : "Naver DataLab API keys are not configured.",
      series: []
    };
  }

  const result = await requestJson(connection.endpoint, {
    method: "POST",
    redirect: "error",
    headers: connection.headers,
    body: JSON.stringify({
      ...range,
      keywordGroups: [
        {
          groupName: compact,
          keywords: datalabKeywordVariants(compact)
        }
      ]
    })
  });

  if (result.status === 429 && attempt < 2) {
    await sleep(1200 * (attempt + 1));
    return collectDatalabTrend(keyword, keys, attempt + 1, range);
  }

  if (!result.ok) {
    return {
      source: "naver_datalab_search",
      connectionProvider: connection.provider,
      keyword: compact,
      configured: true,
      collectable: false,
      status: result.status,
      startDate: range.startDate,
      endDate: range.endDate,
      timeUnit: range.timeUnit,
      reason: connection.provider === "ncp_apihub" ? "NAVER API HUB의 인증·권한·요청 한도와 응답 상태를 확인해 주세요." : result.data?.errorMessage || result.data?.message || result.data?.title || "Naver DataLab API request failed.",
      series: [],
      collectedAt: new Date().toISOString()
    };
  }

  return { ...normalizeDatalabTrend(compact, result.data, range), connectionProvider: connection.provider };
}

async function collectDatalabTrendCached(keyword, keys) {
  const compact = compactKeyword(keyword);
  if (!compact) return null;

  const range = datalabTrendRange(12);
  const store = await readDatalabTrendStore();
  const key = datalabTrendCacheKey(compact);
  const cached = freshDatalabTrendFromStore(store.keywords?.[key], range);
  if (cached) {
    return rememberDatalabTrend(compact, cached, { cacheHit: true });
  }
  if (!resolveDatalabConnection(keys).configured) return collectDatalabTrend(keyword, keys, 0, range);

  const trend = await collectDatalabTrend(compact, keys, 0, range);
  if (trend) return rememberDatalabTrend(compact, trend);
  return trend;
}

function createTrafficAggregate() {
  return {
    keywordCount: 0,
    collectableCount: 0,
    monthlyPc: 0,
    monthlyMobile: 0,
    totalSearchVolume: 0,
    totalClicks: 0,
    combinedCtr: null
  };
}

function addTrafficMetric(aggregate, metric) {
  aggregate.keywordCount += 1;
  if (!metric?.collectable) return aggregate;
  aggregate.collectableCount += 1;
  aggregate.monthlyPc += metric.monthlyPc || 0;
  aggregate.monthlyMobile += metric.monthlyMobile || 0;
  aggregate.totalSearchVolume += metric.totalSearchVolume || 0;
  aggregate.totalClicks += metric.totalClicks || 0;
  aggregate.combinedCtr = aggregate.totalSearchVolume
    ? Number(((aggregate.totalClicks / aggregate.totalSearchVolume) * 100).toFixed(2))
    : null;
  return aggregate;
}

async function readTrafficCache(cachePath) {
  try {
    return JSON.parse((await fsp.readFile(cachePath, "utf8")).replace(/^\uFEFF/, ""));
  } catch {
    return { source: "naver_traffic_sources", metrics: {}, trends: {} };
  }
}

async function enrichRegionsWithTraffic(regions, dirPath, demandKeyword = "") {
  const keys = await readTrafficKeys();
  const cachePath = path.join(dirPath, "traffic_metrics.json");
  const cache = await readTrafficCache(cachePath);
  const metrics = cache.metrics || {};
  const trends = cache.trends || {};
  let changed = false;

  for (const region of regions) {
    const keyword = normalizeSearchKeyword(region.trafficKeyword || region.region);
    region.trafficKeyword = keyword;

    if (!metrics[keyword]?.collectable) {
      const metric = await collectSearchAdMetric(keyword, keys);
      metrics[keyword] = metric;
      changed = true;
      await sleep(350);
    }

    region.traffic = metrics[keyword];
  }

  const datalabKeyword = compactKeyword(demandKeyword || regions[0]?.trafficKeyword || "");
  let datalabTrend = datalabKeyword ? trends[datalabKeyword] : null;
  if (datalabKeyword && datalabTrend?.collectable && !datalabTrend.cache) {
    const decoratedTrend = await decorateDatalabTrendWithCache(datalabKeyword, datalabTrend);
    if (decoratedTrend?.cache) {
      datalabTrend = decoratedTrend;
      trends[datalabKeyword] = datalabTrend;
      changed = true;
    }
  }
  if (datalabKeyword && !datalabTrend?.collectable) {
    datalabTrend = await collectDatalabTrendCached(datalabKeyword, keys);
    if (datalabTrend) {
      trends[datalabKeyword] = datalabTrend;
      changed = true;
      await sleep(350);
    }
  }

  const canPersistTraffic = keys.searchadApiKey && keys.searchadSecretKey && keys.searchadCustomerId;
  const canPersistTrend = resolveDatalabConnection(keys).configured;
  if (changed && (canPersistTraffic || canPersistTrend)) {
    await fsp.writeFile(
      cachePath,
      JSON.stringify({ source: "naver_traffic_sources", updatedAt: new Date().toISOString(), metrics, trends }, null, 2),
      "utf8"
    );
  }

  return datalabTrend || null;
}

function defaultProfile(region, provinceKey, index) {
  const province = PROVINCES[provinceKey] || PROVINCES.local;
  const bounds = province.mapBounds;
  const angle = (index / 12) * Math.PI * 2;
  return {
    lat: (bounds.minLat + bounds.maxLat) / 2 + Math.sin(angle) * 0.3,
    lon: (bounds.minLon + bounds.maxLon) / 2 + Math.cos(angle) * 0.3,
    primary: "복합형",
    secondary: "확인필요",
    resources: ["확인필요"],
    target: "확인필요",
    note: `${region} 지역의 본질 클러스터 기준 보정 필요`
  };
}

function summarizeRegionalRows(rows, provinceKey, fallbackKeyword = "") {
  const province = PROVINCES[provinceKey] || PROVINCES.local;
  const regions = new Map();
  let unknownIndex = 0;

  for (const row of rows) {
    const region = row["지역"] || row["검색클러스터"] || row["소재지클러스터"] || "기타";
    if (!regions.has(region)) {
      const profile = province.profiles[region] || defaultProfile(region, provinceKey, unknownIndex++);
      regions.set(region, {
        region,
        ...profile,
        count: 0,
        adCount: 0,
        dualCount: 0,
        organicCount: 0,
        priceSum: 0,
        priceCount: 0,
        priceBuckets: {},
        typeBuckets: {},
        adBuckets: {},
        keywordBuckets: {},
        places: []
      });
    }

    const item = regions.get(region);
    item.count += 1;
    incrementRaw(
      item.keywordBuckets,
      trafficKeywordForRegion(row["검색키워드"] || row["기준키워드"] || fallbackKeyword || `${region}글램핑`, region)
    );
    increment(item.priceBuckets, row["가격대클러스터"]);
    increment(item.typeBuckets, row["숙박유형클러스터"] || row["상품유형클러스터"]);
    increment(item.adBuckets, row["광고집행클러스터"]);

    const adCluster = normalizeClusterName(row["광고집행클러스터"]);
    if (adCluster.includes("광고+비광고")) item.dualCount += 1;
    else if (adCluster.includes("광고")) item.adCount += 1;
    else if (adCluster.includes("비광고")) item.organicCount += 1;

    const price = minPrice(row["금액"] || row["가격"]);
    if (price) {
      item.priceSum += price;
      item.priceCount += 1;
    }

    item.places.push({
      rank: Number(row["순위"] || 999),
      name: row["업체명"] || "",
      category: row["카테고리"] || "",
      address: row["주소"] || row["주소 또는 지역"] || "",
      price: row["금액"] || row["가격"] || "",
      roomNamePreview: row["객실명(일부)"] || row.roomNamePreview || row.roomNames || "",
      ad: normalizeClusterName(row["광고집행클러스터"]),
      type: normalizeClusterName(row["숙박유형클러스터"] || row["상품유형클러스터"]),
      productTypeSummary: row["네이버상품구성"] || "",
      nightItemCount: row["숙박상품수"] || "",
      dayUseItemCount: row["데이유즈상품수"] || "",
      dayUseMode: row.dayUseMode || "detail",
      dayUsePresence: row.dayUsePresence || (row.dayUseMode ? "unknown" : undefined),
      dayUseScheduleStatus: row.dayUseScheduleStatus || "",
      dayUseSharingStatus: row.dayUseSharingStatus || "",
      countedItemCount: row["예약계산대상상품수"] || "",
      availableRooms: row["숙박예약가능수"] || row["예약가능객실수"] || "",
      totalRooms: row["숙박확인재고수"] || row["확인객실수"] || "",
      availabilityRate: row["숙박예약가능률"] || row["예약가능률"] || "",
      nightAvailableStock: row["숙박예약가능수"] || row["예약가능객실수"] || "",
      nightTotalStock: row["숙박확인재고수"] || row["확인객실수"] || "",
      dayUseAvailableStock: row["데이유즈예약가능수"] || "",
      dayUseTotalStock: row["데이유즈확인재고수"] || "",
      inventoryScope: row["네이버재고범위"] || "네이버예약 채널/날짜 기준 재고",
      inventoryMemo: normalizeInventoryMemo(row["객실수검증메모"], row["예약리스트유형"]),
      availabilityBasis: row["예약가능근거"] || row["네이버예약재고수집상태"] || "",
      url: row["url"] || row["상품 URL"] || ""
    });
  }

  return [...regions.values()]
    .map((item) => ({
      ...item,
      avgPrice: item.priceCount ? Math.round(item.priceSum / item.priceCount) : null,
      dominantPrice: topKey(item.priceBuckets),
      dominantType: topKey(item.typeBuckets),
      dominantAd: topKey(item.adBuckets),
      trafficKeyword: normalizeSearchKeyword(topRawKey(item.keywordBuckets) || fallbackKeyword || `${item.region}글램핑`),
      places: item.places.sort((a, b) => a.rank - b.rank).slice(0, 10)
    }))
    .sort((a, b) => a.region.localeCompare(b.region, "ko"));
}

function summarizeStats(regions) {
  const stats = {
    totalRegionalRows: 0,
    byCore: {},
    byType: {},
    byPrice: {},
    byAd: {},
    byCoreTraffic: {},
    traffic: createTrafficAggregate(),
    maxRegionCount: 0,
    avgPrice: null
  };
  let priceSum = 0;
  let priceCount = 0;

  for (const region of regions) {
    stats.totalRegionalRows += region.count;
    stats.maxRegionCount = Math.max(stats.maxRegionCount, region.count);
    increment(stats.byCore, region.primary, region.count);
    if (!stats.byCoreTraffic[region.primary]) stats.byCoreTraffic[region.primary] = createTrafficAggregate();
    addTrafficMetric(stats.byCoreTraffic[region.primary], region.traffic);
    addTrafficMetric(stats.traffic, region.traffic);

    for (const [key, value] of Object.entries(region.typeBuckets)) increment(stats.byType, key, value);
    for (const [key, value] of Object.entries(region.priceBuckets)) increment(stats.byPrice, key, value);
    for (const [key, value] of Object.entries(region.adBuckets)) increment(stats.byAd, key, value);

    if (region.priceCount) {
      priceSum += region.priceSum;
      priceCount += region.priceCount;
    }
  }

  stats.avgPrice = priceCount ? Math.round(priceSum / priceCount) : null;
  return stats;
}

function clampScore(value, min = 0, max = 100) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.max(min, Math.min(max, Math.round(number)));
}

function demandMonthFromConditions(conditions = {}) {
  const dateText = conditions.checkIn || kstDate(0);
  const match = String(dateText).match(/^\d{4}-(\d{1,2})-/);
  const month = match ? Number(match[1]) : new Date().getMonth() + 1;
  return Number.isFinite(month) && month >= 1 && month <= 12 ? month : new Date().getMonth() + 1;
}

function demandSegmentMatches(segment, monthInfo) {
  const targets = (monthInfo.targets || []).join(" ");
  const keywords = [...(monthInfo.keywords || []), monthInfo.weekdaySignal || "", monthInfo.content || ""].join(" ");
  if (targets.includes(segment.name) || targets.includes(segment.group)) return true;
  if (segment.keywords.some((keyword) => keywords.includes(keyword))) return true;
  if ((monthInfo.season && segment.seasons.includes(monthInfo.season)) && segment.priority >= 4) return true;
  return false;
}

function demandTopSegments(monthInfo, limit = 3) {
  return DEMAND_SEGMENTS
    .map((segment) => ({
      ...segment,
      fitScore:
        (demandSegmentMatches(segment, monthInfo) ? 42 : 0) +
        segment.priority * 8 +
        segment.conversion * 6 +
        segment.weight * 0.8 +
        (segment.seasons.includes(monthInfo.season) || segment.seasons.includes("연중") ? 12 : 0)
    }))
    .sort((a, b) => b.fitScore - a.fitScore)
    .slice(0, limit);
}

function demandTrendMomentum(datalabTrend) {
  const series = (datalabTrend?.series || datalabTrend?.data || [])
    .map((entry) => Number(entry.ratio ?? entry.value ?? entry.score))
    .filter(Number.isFinite);
  if (series.length < 2) return { score: 50, label: "트렌드 확인필요", change: null };
  const first = series[0] || 0;
  const last = series[series.length - 1] || 0;
  const change = first ? (last - first) / first : 0;
  const score = clampScore(55 + change * 100);
  return {
    score,
    change,
    label: change >= 0.15 ? "트렌드 상승" : change <= -0.15 ? "트렌드 하락" : "트렌드 보합"
  };
}

function demandRiskScore(monthInfo, regions = []) {
  const riskCount = (monthInfo.risks || []).length;
  const weatherRisk = (monthInfo.risks || []).some((risk) => /장마|폭염|태풍|한파|날씨|비/.test(risk));
  const naturalShare = regions.length
    ? regions.filter((region) => /자연|메인 관광/.test(region.primary || "")).length / regions.length
    : 0.5;
  const raw = 100 - riskCount * 10 - (weatherRisk ? 8 : 0) + naturalShare * 8;
  return clampScore(raw, 35, 95);
}

function demandContentScore(monthInfo, topSegments, datalabTrend) {
  const aiFrequency = DEMAND_AI_SIGNALS
    .filter((signal) => topSegments.some((segment) => segment.name === signal.segment || segment.group === signal.segment))
    .reduce((sum, signal) => sum + signal.frequency, 0);
  const trend = demandTrendMomentum(datalabTrend);
  return clampScore(58 + Math.min(18, aiFrequency) + (trend.score - 50) * 0.25);
}

function demandPriceDefenseScore(monthInfo, availability) {
  const base = DEMAND_LEVEL_SCORES[monthInfo.level] || 55;
  const soldRate = Number(availability?.stats?.weightedSoldOutRate);
  const saleSignal = Number.isFinite(soldRate) ? soldRate * 22 : 8;
  const priceSignal = /단가 유지|단가 최적화|보합/.test(monthInfo.price || "") ? 9 : -4;
  return clampScore(base * 0.72 + saleSignal + priceSignal);
}

const DEMAND_VISITOR_OUTLOOK_MAX_WEIGHT = 0.15;
const DEMAND_BASE_METRIC_WEIGHTS = Object.freeze({
  monthlyDemand: 0.2125,
  targetFit: 0.17,
  weekday: 0.1275,
  price: 0.1275,
  content: 0.085,
  risk: 0.085,
  aiSignal: 0.0425
});

function demandRegionToken(value = "") {
  return adminRegionToken(value).replace(/(?:권역|권)$/u, "");
}

function demandVisitorHistoryMetric(tourismVisitorHistory, regions = []) {
  const historyRegions = Array.isArray(tourismVisitorHistory?.regions)
    ? tourismVisitorHistory.regions
    : [];
  const primaryRegionName = String(
    regions[0]?.region || regions[0]?.name || regions[0]?.sigungu || ""
  ).trim();
  const primaryToken = demandRegionToken(primaryRegionName);
  const historyRegion = historyRegions.find((item) => {
    const values = [item.regionKey, item.sigungu, item.name, item.region].filter(Boolean);
    return primaryToken && values.some((value) => demandRegionToken(value) === primaryToken);
  }) || historyRegions[0] || null;
  const outlook = historyRegion?.visitorOutlookScore || null;
  const coverage = historyRegion?.coverage || {};
  const minimums = tourismVisitorHistory?.quality?.scoreMinimums || {};
  const score = outlook?.score === null || outlook?.score === undefined || outlook?.score === ""
    ? Number.NaN
    : Number(outlook.score);
  const coverageRate = Number(coverage.coverageRate);
  const completeMonths = Number(coverage.completeMonths);
  const minimumCompleteMonths = Number(minimums.minimumCompleteMonths);
  const recentCompleteMonths = Number(coverage.recent12?.completeMonths);
  const minimumRecentCompleteMonths = Number(minimums.minimumRecentCompleteMonths);
  const previousCompleteMonths = Number(coverage.previous12?.completeMonths);
  const minimumPreviousCompleteMonths = Number(minimums.minimumPreviousCompleteMonths);
  const comparableMonthPairs = Number(historyRegion?.recent12VsPrevious12?.comparableMonthPairs);
  const minimumComparableMonthPairs = Number(minimums.minimumComparableMonthPairs);
  const qualityChecks = {
    historyOk: tourismVisitorHistory?.ok === true,
    outlookReady: outlook?.eligible === true && outlook?.status === "ready",
    scoreFinite: Number.isFinite(score),
    completeMonths: !Number.isFinite(minimumCompleteMonths)
      || (Number.isFinite(completeMonths) && completeMonths >= minimumCompleteMonths),
    recentWindow: !Number.isFinite(minimumRecentCompleteMonths)
      || (Number.isFinite(recentCompleteMonths) && recentCompleteMonths >= minimumRecentCompleteMonths),
    previousWindow: !Number.isFinite(minimumPreviousCompleteMonths)
      || (Number.isFinite(previousCompleteMonths) && previousCompleteMonths >= minimumPreviousCompleteMonths),
    comparableMonthPairs: !Number.isFinite(minimumComparableMonthPairs)
      || (Number.isFinite(comparableMonthPairs) && comparableMonthPairs >= minimumComparableMonthPairs)
  };
  const eligible = Object.values(qualityChecks).every(Boolean);
  const period = tourismVisitorHistory?.period || null;
  const reason = eligible
    ? ""
    : String(
        outlook?.reason
        || tourismVisitorHistory?.reason
        || (historyRegions.length ? "quality_gate_failed" : "visitor_history_not_collected")
      );
  const periodLabel = period?.startYearMonth && period?.endYearMonth
    ? `${period.startYearMonth}~${period.endYearMonth}`
    : "최근 12개월";
  const completeLabel = Number.isFinite(completeMonths) && Number.isFinite(Number(coverage.expectedMonths))
    ? `${completeMonths}/${Number(coverage.expectedMonths)}개월 완전관측`
    : "반복수집 자료 없음";

  return {
    key: "visitorOutlook",
    label: "방문자 수요전망 보조점수",
    score: eligible ? clampScore(score) : null,
    rawScore: eligible ? score : null,
    value: eligible ? (outlook.label || `${clampScore(score)}점`) : "자료 부족",
    note: eligible
      ? `${periodLabel} · ${completeLabel} · 관측기반(예측값 아님) · 반영 15%`
      : Number.isFinite(completeMonths) && completeMonths > 0
        ? `${periodLabel} · 반복수집 자료 부족 · ${completeLabel} · 관측기반(예측값 아님) · 반영 0%`
        : `${periodLabel} · 해당 기간 관측 없음 · 관측기반(예측값 아님) · 반영 0%`,
    eligible,
    status: eligible ? "ready" : "insufficient_data",
    isForecast: false,
    reason,
    reasons: Array.isArray(outlook?.reasons) ? outlook.reasons : [],
    region: historyRegion
      ? {
          regionKey: historyRegion.regionKey || "",
          sido: historyRegion.sido || "",
          sigungu: historyRegion.sigungu || historyRegion.name || historyRegion.region || ""
        }
      : null,
    period,
    coverage: Number.isFinite(coverageRate) ? coverageRate : null,
    coverageDetail: {
      expectedMonths: Number.isFinite(Number(coverage.expectedMonths)) ? Number(coverage.expectedMonths) : null,
      completeMonths: Number.isFinite(completeMonths) ? completeMonths : null,
      partialMonths: Number.isFinite(Number(coverage.partialMonths)) ? Number(coverage.partialMonths) : null,
      missingMonths: Number.isFinite(Number(coverage.missingMonths)) ? Number(coverage.missingMonths) : null,
      recent12: coverage.recent12 || null,
      previous12: coverage.previous12 || null,
      comparableMonthPairs: Number.isFinite(comparableMonthPairs) ? comparableMonthPairs : null
    },
    qualityGate: {
      passed: eligible,
      checks: qualityChecks,
      minimums,
      missingIsNotZero: true
    },
    modelVersion: outlook?.modelVersion || "",
    components: Array.isArray(outlook?.components) ? outlook.components : [],
    source: {
      key: "visitors",
      label: "한국관광공사 지역별 방문자수",
      referenceUrl: "https://www.data.go.kr/data/15101972/openapi.do",
      metric: "완전월 일평균 순방문자"
    },
    requestedWeight: DEMAND_VISITOR_OUTLOOK_MAX_WEIGHT
  };
}

function demandWeightedMetrics(metrics = []) {
  const available = metrics.filter((metric) => Number.isFinite(Number(metric.score)) && metric.eligible !== false);
  const availableWeight = available.reduce((sum, metric) => sum + Number(metric.requestedWeight || 0), 0);
  const weighted = metrics.map((metric) => {
    const appliedRatio = availableWeight > 0 && available.includes(metric)
      ? Number(metric.requestedWeight || 0) / availableWeight
      : 0;
    return {
      ...metric,
      requestedWeight: Number((Number(metric.requestedWeight || 0) * 100).toFixed(2)),
      weightRatio: Number(appliedRatio.toFixed(4)),
      weightApplied: Number((appliedRatio * 100).toFixed(2))
    };
  });
  const score = availableWeight > 0
    ? weighted.reduce((sum, metric) => sum + (Number.isFinite(Number(metric.score)) ? Number(metric.score) * metric.weightRatio : 0), 0)
    : null;
  return {
    metrics: weighted,
    score: Number.isFinite(score) ? clampScore(score) : null,
    availableWeight: Number(availableWeight.toFixed(4))
  };
}

function buildDemandStructure({ manifest, conditions, regions, availability, datalabTrend, tourismVisitorHistory }) {
  const month = demandMonthFromConditions(conditions);
  const monthInfo = MONTHLY_DEMAND_MAP.find((entry) => entry.month === month) || MONTHLY_DEMAND_MAP[0];
  const topSegments = demandTopSegments(monthInfo, 3);
  const demandScore = DEMAND_LEVEL_SCORES[monthInfo.level] || 55;
  const targetFitScore = clampScore(
    topSegments.reduce((sum, segment) => sum + Math.min(100, segment.fitScore), 0) / Math.max(1, topSegments.length)
  );
  const weekdayScore = clampScore(
    topSegments.reduce((sum, segment) => sum + segment.weekday * 20, 0) / Math.max(1, topSegments.length)
  );
  const priceScore = demandPriceDefenseScore(monthInfo, availability);
  const contentScore = demandContentScore(monthInfo, topSegments, datalabTrend);
  const riskScore = demandRiskScore(monthInfo, regions);
  const aiSignalScore = clampScore(50 + Math.min(30, DEMAND_AI_SIGNALS.reduce((sum, signal) => sum + signal.frequency, 0)));
  const visitorOutlookMetric = demandVisitorHistoryMetric(tourismVisitorHistory, regions);
  const weightedDemand = demandWeightedMetrics([
    { key: "monthlyDemand", label: "월 수요강도", score: demandScore, value: monthInfo.level, note: `${monthInfo.season} · ${monthInfo.operation}`, requestedWeight: DEMAND_BASE_METRIC_WEIGHTS.monthlyDemand },
    { key: "targetFit", label: "핵심타겟 적합도", score: targetFitScore, value: topSegments.map((item) => item.group).join("·"), note: topSegments.map((item) => item.name).join(" · "), requestedWeight: DEMAND_BASE_METRIC_WEIGHTS.targetFit },
    { key: "weekday", label: "평일 확장성", score: weekdayScore, value: weekdayScore >= 70 ? "높음" : weekdayScore >= 50 ? "보통" : "낮음", note: monthInfo.weekdaySignal, requestedWeight: DEMAND_BASE_METRIC_WEIGHTS.weekday },
    { key: "price", label: "가격 방어력", score: priceScore, value: priceScore >= 80 ? "높음" : priceScore >= 60 ? "보통" : "낮음", note: monthInfo.price, requestedWeight: DEMAND_BASE_METRIC_WEIGHTS.price },
    { key: "content", label: "콘텐츠 반응", score: contentScore, value: contentScore >= 75 ? "강함" : contentScore >= 55 ? "보통" : "약함", note: monthInfo.content, requestedWeight: DEMAND_BASE_METRIC_WEIGHTS.content },
    { key: "risk", label: "운영 리스크 보정", score: riskScore, value: riskScore >= 75 ? "안정" : riskScore >= 55 ? "주의" : "위험", note: (monthInfo.risks || []).join(" · ") || "특이 리스크 없음", requestedWeight: DEMAND_BASE_METRIC_WEIGHTS.risk },
    { key: "aiSignal", label: "AI 신호 반영", score: aiSignalScore, value: `${DEMAND_AI_SIGNALS.length}개 신호`, note: DEMAND_AI_SIGNALS.map((signal) => signal.keyword).join(" · "), requestedWeight: DEMAND_BASE_METRIC_WEIGHTS.aiSignal },
    visitorOutlookMetric
  ]);
  const overallScore = weightedDemand.score ?? 0;
  const overallLabel = overallScore >= 82
    ? "강한 수요"
    : overallScore >= 68
      ? "선별 공략"
      : overallScore >= 55
        ? "보통 수요"
        : "주의 필요";
  const targetKeywords = Array.from(new Set([
    ...(monthInfo.keywords || []),
    ...topSegments.flatMap((segment) => segment.keywords || [])
  ])).slice(0, 8);

  return {
    source: "숙박업 메인터넌스 + 한국관광공사 지역별 방문자수",
    sourceVersion: visitorOutlookMetric.modelVersion
      ? `2026-03-08 사전 기준 + ${visitorOutlookMetric.modelVersion}`
      : "2026-03-08 사전 기준",
    keyword: manifest?.keyword || conditions?.keyword || "",
    month,
    monthLabel: `${month}월`,
    season: monthInfo.season,
    overallScore,
    overallLabel,
    summary: `${monthInfo.month || month}월은 ${monthInfo.level} 수요 구간이며 ${topSegments.map((item) => item.name).join(", ")} 중심으로 판단합니다.${visitorOutlookMetric.eligible ? ` 최근 12개월 방문수요 보조점수 ${visitorOutlookMetric.score}점을 15% 반영했습니다.` : " 방문자 이력은 품질기준 충족 전까지 점수에 반영하지 않습니다."}`,
    metrics: weightedDemand.metrics,
    visitorOutlook: weightedDemand.metrics.find((metric) => metric.key === "visitorOutlook") || visitorOutlookMetric,
    weighting: {
      method: "available-metric-renormalization-v1",
      visitorOutlookMaximumWeight: DEMAND_VISITOR_OUTLOOK_MAX_WEIGHT * 100,
      visitorOutlookApplied: visitorOutlookMetric.eligible,
      missingValuesTreatedAsZero: false,
      metrics: weightedDemand.metrics.map((metric) => ({
        key: metric.key,
        eligible: metric.eligible !== false,
        requestedWeight: metric.requestedWeight,
        weightApplied: metric.weightApplied
      }))
    },
    radar: [
      { label: "월수요", score: demandScore },
      { label: "타겟", score: targetFitScore },
      { label: "평일", score: weekdayScore },
      { label: "가격", score: priceScore },
      { label: "콘텐츠", score: contentScore },
      { label: "리스크", score: riskScore }
    ],
    topSegments: topSegments.map((segment) => ({
      name: segment.name,
      group: segment.group,
      score: clampScore(segment.fitScore),
      priority: segment.priority,
      operation: segment.operation,
      caution: segment.caution,
      message: segment.message,
      keywords: segment.keywords
    })),
    recommendedOperations: [
      monthInfo.action,
      monthInfo.interpretation,
      ...topSegments.map((segment) => segment.operation)
    ].filter(Boolean).slice(0, 5),
    contentKeywords: targetKeywords,
    risks: monthInfo.risks || [],
    priceStrategy: monthInfo.price,
    interpretation: monthInfo.interpretation,
    aiSignals: DEMAND_AI_SIGNALS
  };
}

function numericField(row, keys) {
  for (const key of keys) {
    const value = row[key];
    if (value === null || value === undefined || value === "") continue;
    const parsed = Number(String(value).replace(/,/g, ""));
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function jsonArrayFromFileReference(text = "", baseDir = "") {
  if (!baseDir || !String(text || "").startsWith("@json-file:")) return [];
  const relativePath = String(text || "").replace(/^@json-file:/, "").trim();
  if (!relativePath) return [];
  const filePath = safeJoin(baseDir, relativePath);
  if (!filePath || !fs.existsSync(filePath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, ""));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function jsonArrayField(row, keys, baseDir = "") {
  for (const key of keys) {
    const value = row[key];
    if (value === null || value === undefined || value === "") continue;
    if (Array.isArray(value)) return value;
    const text = String(value || "").trim();
    if (!text) continue;
    if (text.startsWith("@json-file:")) {
      const fromFile = jsonArrayFromFileReference(text, baseDir);
      if (fromFile.length) return fromFile;
      continue;
    }
    try {
      const parsed = JSON.parse(text.replace(/^\uFEFF/, ""));
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Older result rows do not carry structured product details.
    }
  }
  return [];
}

function dateDiffDays(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  return Math.round((end - start) / 86400000);
}

function bookingDaysFromRange(checkIn, checkOut) {
  const diff = dateDiffDays(checkIn, checkOut);
  return diff > 1 ? Math.min(31, diff + 1) : 1;
}

function resolveBookingRangePlaceLimit(value, bookingRangeDays, fallbackLimit = 10) {
  const text = String(value ?? "").trim();
  const fallback = Math.max(0, Math.min(ADMIN_COLLECTION_RANK_SAFETY_MAX, Math.floor(Number(fallbackLimit) || 0)));
  if (!text) return Number(bookingRangeDays) > 1 ? fallback : 0;
  const number = Number(text);
  if (!Number.isFinite(number)) return Number(bookingRangeDays) > 1 ? fallback : 0;
  return Math.max(0, Math.min(ADMIN_COLLECTION_RANK_SAFETY_MAX, Math.floor(number)));
}

function formatRate(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "";
  return `${Math.round(number * 100)}%`;
}

function parseWeeklyReservationRates(detail) {
  const matches = String(detail || "").matchAll(/(\d{2}\/\d{2})\s+(\d+)\/(\d+)/g);
  const rows = [];
  for (const match of matches) {
    const date = match[1];
    const available = Number(match[2]);
    const total = Number(match[3]);
    if (!Number.isFinite(available) || !Number.isFinite(total) || total <= 0) continue;
    const soldOut = Math.max(0, total - available);
    const rate = soldOut / total;
    rows.push({ date, soldOut, total, rate });
  }
  if (!rows.length) return { average: null, detail: "", totalSoldOut: null, totalStock: null };
  const average = Number((rows.reduce((sum, row) => sum + row.rate, 0) / rows.length).toFixed(3));
  const totalSoldOut = rows.reduce((sum, row) => sum + row.soldOut, 0);
  const totalStock = rows.reduce((sum, row) => sum + row.total, 0);
  const rateDetail = rows.map((row) => `${row.date} ${formatRate(row.rate)}(${row.soldOut}/${row.total})`).join(", ");
  return { average, detail: rateDetail, totalSoldOut, totalStock };
}

function parseStockVarianceDetail(detail) {
  const rows = [];
  const matches = String(detail || "").matchAll(/(\d{1,2}\/\d{1,2}).*?원시\s+(\d+)\/(\d+)(?:.*?오프라인예약\s+(\d+))?/g);
  for (const match of matches) {
    const rawAvailable = Number(match[2]);
    const rawTotal = Number(match[3]);
    const offlineReserved = Number(match[4] || 0);
    if (!Number.isFinite(rawAvailable) || !Number.isFinite(rawTotal) || rawTotal <= 0) continue;
    rows.push({
      label: match[1],
      rawAvailable,
      rawTotal,
      offlineReserved: Number.isFinite(offlineReserved) ? offlineReserved : 0
    });
  }
  const totals = rows.map((row) => row.rawTotal).filter((value) => value > 0);
  const minTotal = totals.length ? Math.min(...totals) : null;
  const maxTotal = totals.length ? Math.max(...totals) : null;
  const maxTotalDays = maxTotal ? totals.filter((value) => value === maxTotal).length : null;
  const normalizedRows = rows.map((row) => ({
    ...row,
    offlineReserved: row.offlineReserved || (maxTotal ? Math.max(0, maxTotal - row.rawTotal) : 0)
  }));
  return {
    rows: normalizedRows,
    minTotal,
    maxTotal,
    maxTotalDays,
    totalVarianceGap: minTotal !== null && maxTotal !== null ? Math.max(0, maxTotal - minTotal) : null,
    totalOfflineReserved: normalizedRows.reduce((sum, row) => sum + Number(row.offlineReserved || 0), 0) || null
  };
}

function maxPositiveNumber(...values) {
  const numbers = values
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value) && value > 0);
  return numbers.length ? Math.max(...numbers) : null;
}

function parseBasisTotalFromRule(rule) {
  const text = String(rule || "");
  // Only an immediately stated capacity is evidence. The same description can
  // contain a period sum such as "운영기준 미만 103개", which is not room capacity.
  const matches = Array.from(text.matchAll(/(?:후보|보정값|기준)\s*(?:[=:：]\s*)?(\d{1,5})(?=\s*(?:(?:개|실|회|동)(?![가-힣])|$|[()·;]))/g))
    .map((match) => Number(match[1]))
    .filter((value) => Number.isFinite(value) && value > 0);
  return matches.length ? Math.max(...matches) : null;
}

function basisRuleForTotal(storedRule, basisTotal, fallbackBuilder) {
  const parsedTotal = parseBasisTotalFromRule(storedRule);
  if (storedRule && (!basisTotal || !parsedTotal || parsedTotal === basisTotal)) return storedRule;
  return basisTotal ? fallbackBuilder(basisTotal) : "";
}

function operatingTotalFromVarianceRows(rows = [], basisTotal = null) {
  const total = Number(basisTotal);
  if (!Number.isFinite(total) || total <= 0) return { operatingTotal: null, operatingTotalDays: null };
  const totals = rows
    .map((row) => Number(row.rawTotal))
    .filter((value) => Number.isFinite(value) && value > 0);
  if (!totals.length) return { operatingTotal: total, operatingTotalDays: null };
  const frequency = new Map();
  totals.forEach((value) => frequency.set(value, (frequency.get(value) || 0) + 1));
  const maxTotalDays = frequency.get(total) || 0;
  const lower = [...frequency.entries()]
    .filter(([value]) => value > 0 && value < total)
    .sort((left, right) => {
      if (right[1] !== left[1]) return right[1] - left[1];
      return right[0] - left[0];
    });
  const stableLower = lower.find(([, count]) => (
    count >= Math.max(2, Math.ceil(totals.length * 0.5)) &&
    count > maxTotalDays
  ));
  if (!stableLower) return { operatingTotal: total, operatingTotalDays: maxTotalDays || null };
  return { operatingTotal: stableLower[0], operatingTotalDays: stableLower[1] };
}

function resolvedStockBasis({ basisTotal, explicitBasisTotal, storedRule, variance, operatingTotal, operatingTotalDays, structuralBlockedTotal, stockBasisType } = {}) {
  const candidateTotal = maxPositiveNumber(basisTotal, parseBasisTotalFromRule(storedRule));
  let resolvedOperating = Number(operatingTotal);
  let resolvedOperatingDays = Number(operatingTotalDays);
  if (!Number.isFinite(resolvedOperating) || resolvedOperating <= 0) {
    const inferred = operatingTotalFromVarianceRows(variance?.rows || [], candidateTotal);
    resolvedOperating = inferred.operatingTotal;
    resolvedOperatingDays = inferred.operatingTotalDays;
  }
  const explicit = Number(explicitBasisTotal);
  if (
    Number.isFinite(explicit) &&
    explicit > 0 &&
    candidateTotal &&
    explicit < candidateTotal &&
    (!resolvedOperating || resolvedOperating >= candidateTotal)
  ) {
    resolvedOperating = explicit;
  }
  if (!Number.isFinite(resolvedOperating) || resolvedOperating <= 0) resolvedOperating = candidateTotal;
  if (!Number.isFinite(resolvedOperatingDays) || resolvedOperatingDays < 0) resolvedOperatingDays = null;
  const resolvedStructural = Number.isFinite(Number(structuralBlockedTotal)) && Number(structuralBlockedTotal) >= 0
    ? Number(structuralBlockedTotal)
    : Math.max(0, Number(candidateTotal || 0) - Number(resolvedOperating || 0));
  return {
    basisTotal: candidateTotal,
    operatingTotal: resolvedOperating || null,
    operatingTotalDays: resolvedOperatingDays,
    structuralBlockedTotal: resolvedStructural || null,
    stockBasisType: stockBasisType || (resolvedStructural > 0 ? "operating_reduced" : candidateTotal ? "max_total" : "")
  };
}

function offlineReservedTotalForOperating(variance = {}, operatingTotal = null) {
  const operating = Number(operatingTotal);
  if (!Number.isFinite(operating) || operating <= 0 || !Array.isArray(variance.rows) || !variance.rows.length) {
    return variance.totalOfflineReserved;
  }
  const total = variance.rows.reduce((sum, row) => {
    const rawTotal = Number(row.rawTotal);
    return sum + (Number.isFinite(rawTotal) ? Math.max(0, operating - rawTotal) : 0);
  }, 0);
  return total || null;
}

function stockBasisRule(storedRule, basisTotal, operatingTotal, structuralBlockedTotal, offlineReservedTotal, unitLabel = "개", totalLabel = "숙박") {
  const parsedTotal = parseBasisTotalFromRule(storedRule);
  if (storedRule && basisTotal && parsedTotal === basisTotal && !structuralBlockedTotal) return storedRule;
  if (!basisTotal) return "";
  return `전체객실수후보=${basisTotal}${unitLabel}(날짜별 ${totalLabel} 총량 최대값)` +
    (structuralBlockedTotal ? ` · 운영판매기준=${operatingTotal}${unitLabel} · 상시차단/운영축소 ${structuralBlockedTotal}${unitLabel}` : "") +
    (offlineReservedTotal ? ` · 운영기준 미만 ${offlineReservedTotal}${unitLabel} 오프라인/차단 추정` : "");
}

function stableHash(value) {
  return crypto.createHash("sha1").update(String(value || "")).digest("hex").slice(0, 16);
}

function runDateFromId(runId) {
  const match = String(runId || "").match(/(\d{4})(\d{2})(\d{2})/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : "";
}

function normalizeObservationNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function dateFromMonthDay(label, checkIn) {
  const match = String(label || "").match(/(\d{1,2})\/(\d{1,2})/);
  if (!match) return "";
  const base = String(checkIn || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const year = base ? Number(base[1]) : new Date().getFullYear();
  const baseMonth = base ? Number(base[2]) : Number(match[1]);
  const month = Number(match[1]);
  const day = Number(match[2]);
  const resolvedYear = month < baseMonth && baseMonth >= 11 ? year + 1 : year;
  return `${resolvedYear}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function parseAvailabilityDetail(detail, checkIn) {
  const rows = [];
  const matches = String(detail || "").matchAll(/(\d{1,2}\/\d{1,2})\s+(\d+)\/(\d+)/g);
  for (const match of matches) {
    const available = Number(match[2]);
    const total = Number(match[3]);
    if (!Number.isFinite(available) || !Number.isFinite(total) || total <= 0) continue;
    rows.push({
      stayDate: dateFromMonthDay(match[1], checkIn),
      label: match[1],
      available,
      total
    });
  }
  return rows.filter((row) => row.stayDate);
}

function parseReservationRateDetail(detail, checkIn) {
  const rows = [];
  const matches = String(detail || "").matchAll(/(\d{1,2}\/\d{1,2})\s+\d+%\((\d+)\/(\d+)\)/g);
  for (const match of matches) {
    const sold = Number(match[2]);
    const total = Number(match[3]);
    if (!Number.isFinite(sold) || !Number.isFinite(total) || total <= 0) continue;
    rows.push({
      stayDate: dateFromMonthDay(match[1], checkIn),
      label: match[1],
      available: Math.max(0, total - sold),
      total
    });
  }
  return rows.filter((row) => row.stayDate);
}

function manualCorrectionHasValue(correction = {}) {
  if (!correction || correction.active === false) return false;
  const note = String(correction.note || "").trim();
  return manualCorrectionHasBasis(correction)
    || (Array.isArray(correction.productStockCorrections) && correction.productStockCorrections.length > 0)
    || manualCorrectionRoomSegments(correction).length > 0
    || manualCorrectionMetaHasValue(correction)
    || note.length > 0;
}

function manualCorrectionHasBasis(correction = {}) {
  if (!correction || correction.active === false) return false;
  const lodging = manualCorrectionLodgingBasisTotal(correction);
  const dayUse = Number(correction.dayUseBasisTotal);
  return lodging > 0
    || (Number.isFinite(dayUse) && dayUse > 0);
}

function hasActiveManualCorrection(item = {}) {
  const correction = item.companyManualCorrection || item.companyProfile?.manualCorrection || item.manualCorrection || null;
  return manualCorrectionHasBasis(correction);
}

function applyOfflineReservationBasis(rows, basisTotal, options = {}) {
  const resolvedBasis = Number(basisTotal);
  if (!Number.isFinite(resolvedBasis) || resolvedBasis <= 0) return rows;
  const authoritative = Boolean(options.authoritative);
  return rows.map((row) => {
    const rawTotal = Number(row.total || 0);
    const rawAvailable = Number(row.available || 0);
    if (!Number.isFinite(rawTotal) || rawTotal <= 0 || !Number.isFinite(rawAvailable)) return row;
    if (!authoritative && rawTotal >= resolvedBasis) return row;
    const correctedTotal = authoritative ? resolvedBasis : Math.max(rawTotal, resolvedBasis);
    if (!Number.isFinite(correctedTotal) || correctedTotal <= 0) return row;
    const rawSold = Math.max(0, rawTotal - Math.max(0, Math.min(rawAvailable, rawTotal)));
    const offlineReserved = Math.max(0, correctedTotal - rawTotal);
    const correctedSold = Math.max(0, Math.min(correctedTotal, rawSold + offlineReserved));
    return {
      ...row,
      rawTotal,
      rawAvailable: Math.max(0, Math.min(rawAvailable, rawTotal)),
      rawSold,
      offlineReserved,
      stockBasisAdjusted: authoritative && rawTotal !== correctedTotal,
      total: correctedTotal,
      available: Math.max(0, correctedTotal - correctedSold)
    };
  });
}

function singleAvailabilityRow(stayDate, available, total) {
  const resolvedAvailable = normalizeObservationNumber(available);
  const resolvedTotal = normalizeObservationNumber(total);
  if (resolvedAvailable === null || resolvedTotal === null || resolvedTotal <= 0) return [];
  return [{
    stayDate,
    label: stayDate,
    available: Math.max(0, resolvedAvailable),
    total: resolvedTotal
  }];
}

function inventoryEstimateBreakdown(row = {}) {
  const fields = ["rawTotal", "publicBookings", "phoneBookings", "sharedDayUseExcluded", "unknownUnavailable", "publicRevenue", "phoneRevenue", "phonePricedBookings", "phoneMissingPriceBookings", "phoneFallbackRevenue", "phoneFallbackBookings", "explicitBlockedBookings", "explicitBlockedRevenue", "phoneAllocatedBookings", "phoneAllocatedRevenue", "phoneRevenueLow", "phoneRevenueHigh"];
  const causeCodes = ["explicit_product_price_missing", "inferred_product_price_missing", "product_maxima_exceed_company_capacity",
    "proportional_price_evidence_incomplete", "company_capacity_unallocated_to_products", "public_product_price_missing", "dayuse_unverified", "invalid_product_response"];
  const causes = Array.isArray(row.priceUnknownCauses) && row.priceUnknownCauses.every(value => value && causeCodes.includes(value.code)
    && ["public", "other"].includes(value.channel)
    && Number.isSafeInteger(value.quantity) && value.quantity > 0 && Array.isArray(value.productKeys)
    && value.productKeys.every(key => typeof key === "string" && /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,179}$/.test(key)))
    ? row.priceUnknownCauses.map(value => ({ code: value.code, channel: value.channel, quantity: value.quantity, productKeys: [...new Set(value.productKeys)] })) : null;
  return {
    ...Object.fromEntries(fields.filter((field) => Object.hasOwn(row, field)).map((field) => [field, productSnapshotNumber(row[field])])),
    ...(Array.isArray(row.phonePriceEstimates) ? { phonePriceEstimates: row.phonePriceEstimates.map(value => ({
      productKey: value?.productKey === null && Array.isArray(value.productKeys) ? null : String(value?.productKey || "").slice(0, 160),
      ...(Array.isArray(value?.productKeys) ? { productKeys: [...new Set(value.productKeys.filter(key => typeof key === "string" && /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,179}$/.test(key)))] } : {}),
      quantity: productSnapshotNumber(value?.quantity), unitPrice: productSnapshotNumber(value?.unitPrice),
      revenue: productSnapshotNumber(value?.revenue), source: value?.source,
      sourceDate: String(value?.sourceDate || ""),
      ...(value?.quantitySource ? { quantitySource: value.quantitySource } : {}),
      ...(value?.allocationSource ? { allocationSource: value.allocationSource } : {}),
      ...(typeof value?.recoveryPolicy === "string" && /^[a-z][a-z0-9_]{0,99}$/.test(value.recoveryPolicy) ? { recoveryPolicy: value.recoveryPolicy } : {}),
      ...(Object.hasOwn(value || {}, "estimatedQuantity") ? { estimatedQuantity: Boolean(value.estimatedQuantity) } : {})
    })).filter(value => value.quantity > 0 && value.unitPrice > 0 && value.revenue > 0
      && ["same_product_same_date", "same_product_same_weekday", "same_product_nearest_date"].includes(value.source)
      && /^\d{4}-\d{2}-\d{2}$/.test(value.sourceDate)) } : {}),
    ...(["same_product_observed_price_v1", "proportional_product_shortfall_v2"].includes(row.phoneValuationPolicy) ? { phoneValuationPolicy: row.phoneValuationPolicy } : {}),
    ...(row.phoneValuation ? { phoneValuation: row.phoneValuation } : {}),
    ...(row.priceRecoveryPolicy === "inventory_price_recovery_v1" ? { priceRecoveryPolicy: row.priceRecoveryPolicy } : {}),
    ...(row.sharedDayUseEvidence ? { sharedDayUseEvidence: row.sharedDayUseEvidence } : {}),
    ...(Array.isArray(row.capacityWitnesses) ? { capacityWitnesses: row.capacityWitnesses } : {}),
    ...(causes !== null ? { priceUnknownCauses: causes } : {}),
    ...(Object.hasOwn(row, "explicitBlockedDayUseUnverified") ? { explicitBlockedDayUseUnverified: Boolean(row.explicitBlockedDayUseUnverified) } : {}),
    ...(Object.hasOwn(row, "capacityConflict") ? { capacityConflict: Boolean(row.capacityConflict) } : {}),
    ...(row.capacityBasis ? { capacityBasis: row.capacityBasis } : {}),
    ...(row.capacityReview ? { capacityReview: row.capacityReview } : {}),
    ...(row.recalculationUnavailable ? { recalculationUnavailable: true } : {}),
    ...(Object.hasOwn(row, "sharedDayUseIncomplete") ? { sharedDayUseIncomplete: Boolean(row.sharedDayUseIncomplete) } : {})
  };
}

function historySeriesForItem(item, productType, checkIn) {
  if (item.inventoryEvidence?.version >= 2) {
    const evidence = productType === "dayuse" ? item.inventoryEvidence.dayUse : item.inventoryEvidence.lodging;
    return (Array.isArray(evidence?.rows) ? evidence.rows : []).map((row) => ({
      ...row,
      stayDate: row.date,
      label: row.date,
      offlineReserved: Number(row.phoneBookings || 0),
      capacityBasis: item.inventoryEvidence.capacityBasis || null,
      capacityReview: item.inventoryEvidence.capacityReview || null,
      capacityWitnesses: evidence.productCapacityEvidence || [],
      phoneValuationPolicy: item.inventoryEvidence.phoneValuationPolicy || null,
      inventoryEvidenceVersion: item.inventoryEvidence.version
    }));
  }
  if (productType === "dayuse") {
    const rows = parseAvailabilityDetail(item.dayUseWeeklyDetail, checkIn)
      .concat(parseReservationRateDetail(item.dayUseWeeklyReservationRateDetail, checkIn))
      .reduce((rows, row) => rows.some((itemRow) => itemRow.stayDate === row.stayDate) ? rows : [...rows, row], [])
      .concat(
        !item.dayUseWeeklyDetail && !item.dayUseWeeklyReservationRateDetail
          ? singleAvailabilityRow(checkIn, item.dayUseAvailableStock, item.dayUseTotalStock)
          : []
      );
    return applyOfflineReservationBasis(rows, item.dayUseWeeklyBasisTotal, { authoritative: hasActiveManualCorrection(item) });
  }

  const rows = parseAvailabilityDetail(item.weeklyDetail, checkIn)
    .concat(parseReservationRateDetail(item.weeklyReservationRateDetail, checkIn))
    .reduce((rows, row) => rows.some((itemRow) => itemRow.stayDate === row.stayDate) ? rows : [...rows, row], [])
    .concat(
      !item.weeklyDetail && !item.weeklyReservationRateDetail
        ? singleAvailabilityRow(checkIn, item.nightAvailableStock ?? item.availableRooms, item.nightTotalStock ?? item.totalRooms)
        : []
    );
  return applyOfflineReservationBasis(rows, item.weeklyBasisTotal, { authoritative: hasActiveManualCorrection(item) });
}

function dayOfWeekFromDate(dateText) {
  const match = String(dateText || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  const day = date.getUTCDay();
  return Number.isFinite(day) ? day : null;
}

function toNullableRate(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Number(number.toFixed(3)) : null;
}

function normalizeSignalRows(rows = []) {
  return rows
    .map((row) => {
      if (row.inventoryEvidenceVersion >= 2) {
        if (row.missing && row.inventoryEvidenceVersion < 3) return null;
        if (row.missing && row.inventoryEvidenceVersion >= 3) return {
          ...row, stayDate: row.stayDate || row.date || "", dayOfWeek: dayOfWeekFromDate(row.stayDate || row.date),
          total: productSnapshotNumber(row.total) || 0, available: null, sold: 0, rate: null
        };
        const total = productSnapshotNumber(row.total);
        const available = productSnapshotNumber(row.available);
        const sold = productSnapshotNumber(row.sold);
        if (total === null || total < 0 || sold === null || sold < 0) return null;
        return {
          ...row,
          stayDate: row.stayDate || row.date || "",
          dayOfWeek: dayOfWeekFromDate(row.stayDate || row.date),
          total,
          available,
          sold,
          rate: total > 0 && sold <= total && !row.inventoryConflict && !row.capacityConflict && !(row.inventoryEvidenceVersion >= 3 && (row.partial || row.unknownUnavailable > 0)) ? sold / total : null
        };
      }
      const total = Number(row.total);
      const available = Number(row.available);
      if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(available)) return null;
      const resolvedAvailable = Math.max(0, Math.min(available, total));
      const sold = Math.max(0, total - resolvedAvailable);
      return {
        stayDate: row.stayDate || "",
        dayOfWeek: dayOfWeekFromDate(row.stayDate),
        total,
        available: resolvedAvailable,
        sold,
        rate: total ? sold / total : 0
      };
    })
    .filter(Boolean);
}

function averageSignalRate(rows = []) {
  const valid = rows.filter((row) => Number.isFinite(row.rate));
  if (!valid.length) return null;
  return toNullableRate(valid.reduce((sum, row) => sum + row.rate, 0) / valid.length);
}

function summarizeProductSalesSignal(rows = []) {
  const normalized = normalizeSignalRows(rows);
  const byDay = (day) => normalized.filter((row) => row.dayOfWeek === day);
  const weekdayRows = normalized.filter((row) => row.dayOfWeek >= 1 && row.dayOfWeek <= 4);
  const totals = normalized.map((row) => row.total).filter((value) => value > 0);
  const minTotal = totals.length ? Math.min(...totals) : null;
  const maxTotal = totals.length ? Math.max(...totals) : null;
  const fridayRate = averageSignalRate(byDay(5));
  const saturdayRate = averageSignalRate(byDay(6));
  const sundayRate = averageSignalRate(byDay(0));
  const weekdayRate = averageSignalRate(weekdayRows);
  const evidenceBased = rows.some((row) => row.inventoryEvidenceVersion >= 2);
  const totalSupply = normalized.reduce((sum, row) => sum + row.total, 0);
  const totalSold = normalized.reduce((sum, row) => sum + row.sold, 0);
  const overallRate = evidenceBased
    ? (totalSupply > 0 && totalSold <= totalSupply && !normalized.some((row) => row.inventoryConflict || (row.inventoryEvidenceVersion >= 3 && (row.partial || row.missing || row.unknownUnavailable > 0)))
      ? toNullableRate(totalSold / totalSupply) : null)
    : averageSignalRate(normalized);
  const anchorRate = saturdayRate ?? overallRate ?? null;
  return {
    days: normalized.length,
    totalSupply,
    totalSold,
    publicBookings: normalized.reduce((sum, row) => sum + Number(row.publicBookings ?? row.sold ?? 0), 0),
    phoneBookings: normalized.reduce((sum, row) => sum + Number(row.phoneBookings || 0), 0),
    sharedDayUseExcluded: normalized.reduce((sum, row) => sum + Number(row.sharedDayUseExcluded || 0), 0),
    partial: normalized.some((row) => row.partial || row.missing || row.inventoryConflict || (row.inventoryEvidenceVersion >= 3 && row.unknownUnavailable > 0)),
    averageRate: overallRate,
    fridayRate,
    saturdayRate,
    sundayRate,
    weekdayRate,
    fridayWeak: fridayRate !== null && (fridayRate <= 0.25 || (anchorRate !== null && anchorRate >= 0.55 && fridayRate + 0.25 < anchorRate)),
    sundayWeak: sundayRate !== null && (sundayRate <= 0.22 || (anchorRate !== null && anchorRate >= 0.55 && sundayRate + 0.28 < anchorRate)),
    weekdayWeak: weekdayRows.length >= 2 && weekdayRate !== null && (weekdayRate <= 0.22 || (anchorRate !== null && anchorRate >= 0.55 && weekdayRate + 0.30 < anchorRate)),
    stockVariance: minTotal !== null && maxTotal !== null && maxTotal > minTotal,
    stockVarianceRatio: minTotal ? toNullableRate(maxTotal / minTotal) : null,
    minTotal,
    maxTotal
  };
}

function companySalesSignalFromItem(item = {}, run = {}) {
  const checkIn = run.checkIn || runDateFromId(run.id) || kstDate(0);
  const lodging = summarizeProductSalesSignal(historySeriesForItem(item, "lodging", checkIn));
  const dayUseUnobserved = Boolean(item.dayUseScheduleStatus)
    && (item.dayUseScheduleStatus !== "requested" || item.dayUsePresence === "absent");
  const dayUse = dayUseUnobserved ? {
    ...summarizeProductSalesSignal([]), totalSupply: null, totalSold: null,
    publicBookings: null, phoneBookings: null, sharedDayUseExcluded: null,
    partial: true, observed: false,
    missingReason: item.dayUsePresence === "absent" ? "no_day_use_product" : item.dayUseScheduleStatus
  } : summarizeProductSalesSignal(historySeriesForItem(item, "dayuse", checkIn));
  const structureFlags = Array.isArray(item.inventoryStructureFlags) ? item.inventoryStructureFlags : [];
  const manualApplied = hasActiveManualCorrection(item);
  const confidenceGrade = String(item.inventoryConfidenceGrade || "").toUpperCase();
  const structureWeak = Boolean(confidenceGrade && !["A", "B"].includes(confidenceGrade));
  const dayUseHasSupply = dayUse.totalSupply > 0 || Number(item.dayUseTotalStock || 0) > 0 || Number(item.dayUseItemCount || 0) > 0;
  const couponSignal = naverCouponSignalFromItem(item);
  return {
    checkIn,
    dayUseMode: item.dayUseMode || "detail",
    dayUsePresence: item.dayUsePresence,
    dayUseScheduleStatus: item.dayUseScheduleStatus || "",
    dayUseSharingStatus: item.dayUseSharingStatus || "",
    lodging,
    dayUse,
    lodgingDays: lodging.days,
    dayUseDays: dayUse.days,
    dayUseMissing: dayUseUnobserved || !dayUseHasSupply,
    lodgingBasisTotal: snapshotNumber(item.weeklyBasisTotal),
    lodgingOperatingTotal: snapshotNumber(item.weeklyOperatingTotal),
    lodgingStructuralBlockedTotal: snapshotNumber(item.weeklyStructuralBlockedTotal),
    lodgingMaxTotalDays: snapshotNumber(item.weeklyMaxTotalDays),
    lodgingTotalVarianceGap: snapshotNumber(item.weeklyTotalVarianceGap),
    lodgingOfflineReservedTotal: snapshotNumber(item.weeklyOfflineReservedTotal),
    lodgingBasisRule: item.weeklyBasisRule || "",
    dayUseBasisTotal: snapshotNumber(item.dayUseWeeklyBasisTotal),
    dayUseOperatingTotal: snapshotNumber(item.dayUseWeeklyOperatingTotal),
    dayUseStructuralBlockedTotal: snapshotNumber(item.dayUseWeeklyStructuralBlockedTotal),
    dayUseOfflineReservedTotal: snapshotNumber(item.dayUseWeeklyOfflineReservedTotal),
    dayUseBasisRule: item.dayUseWeeklyBasisRule || "",
    structureWeak,
    stockVariance: Boolean(lodging.stockVariance || dayUse.stockVariance || structureFlags.includes("dynamic_capacity")),
    bookingIdReused: structureFlags.includes("booking_id_reused"),
    groupedStock: structureFlags.includes("grouped_range") || ["grouped_stock", "stock_only", "unknown"].includes(String(item.inventoryStructureType || "")),
    manualCorrectionApplied: manualApplied,
    couponSignal,
    naverCouponVisible: couponSignal.visible,
    naverCouponStatus: couponSignal.status,
    naverCouponNames: couponSignal.names,
    naverCouponChannel: couponSignal.channel,
    naverCouponDetail: couponSignal.detail,
    structureFlags: boundedUnique([
      ...structureFlags,
      manualApplied ? "manual_correction" : ""
    ], 10)
  };
}

function naverCouponDisplayNames(value = "") {
  const generic = new Set([
    "네이버",
    "네이버 상품",
    "상품",
    "일정",
    "숙박상품",
    "데이유즈상품",
    "숙박일정",
    "데이유즈일정",
    "예약페이지"
  ]);
  return [...new Set(String(value || "")
    .split(/\s*(?:·|ㆍ|\||,|\n|\r)\s*/)
    .map((part) => part.trim())
    .filter((part) => {
      if (!part || generic.has(part)) return false;
      if (/^근거\s*/.test(part)) return false;
      if (/^네이버\s*공개\s*노출\s*쿠폰/.test(part)) return false;
      return true;
    }))]
    .slice(0, 5)
    .join(" · ");
}

function naverCouponSignalFromItem(item = {}) {
  const status = String(item.naverCouponStatus || item["네이버쿠폰노출상태"] || "").trim();
  const rawNames = String(item.naverCouponNames || item["네이버쿠폰명"] || "").trim();
  const names = naverCouponDisplayNames(rawNames);
  const channel = String(item.naverCouponChannel || item["네이버쿠폰확인채널"] || "").trim();
  const detail = String(item.naverCouponDetail || item["네이버쿠폰상세"] || "").trim();
  const visible = /^(?:있음|노출|exposed|visible|yes|true)$/i.test(status) || Boolean(names);
  return {
    visible,
    named: Boolean(names),
    status: status || (visible ? "있음" : ""),
    names,
    rawNames,
    channel: channel || (visible ? "네이버" : ""),
    detail: detail || (visible ? (names ? `네이버 공개 노출 쿠폰: ${names}` : "네이버 쿠폰 노출 신호 확인 · 쿠폰명 미확인") : "")
  };
}

function snapshotNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function companyRevenueSnapshotPart(item = {}, config = {}) {
  if (config.weeklyRevenue === "dayUseWeeklyEstimatedRevenue" && item.dayUseScheduleStatus
    && (item.dayUseScheduleStatus !== "requested" || item.dayUsePresence === "absent")) {
    return { revenue: null, adjustedRevenue: null, missingPriceEstimatedRevenue: null,
      revenuePrecisionRate: null, pricedSoldOut: null, missingPriceSoldOut: null, avgSoldUnitPrice: null,
      byDayType: "", detail: "", offlineDetail: "", basis: "unobserved", observed: false,
      missingReason: item.dayUsePresence === "absent" ? "no_day_use_product" : item.dayUseScheduleStatus };
  }
  const weeklyRevenue = snapshotNumber(item[config.weeklyRevenue]);
  const basisRevenue = snapshotNumber(item[config.basisRevenue]);
  const weeklyAdjusted = snapshotNumber(item[config.weeklyAdjusted]);
  const basisAdjusted = snapshotNumber(item[config.basisAdjusted]);
  const weeklyGap = snapshotNumber(item[config.weeklyGap]);
  const basisGap = snapshotNumber(item[config.basisGap]);
  const weeklyPrecisionRate = snapshotNumber(item[config.weeklyPrecisionRate]);
  const basisPrecisionRate = snapshotNumber(item[config.basisPrecisionRate]);
  const weeklyPriced = snapshotNumber(item[config.weeklyPriced]);
  const basisPriced = snapshotNumber(item[config.basisPriced]);
  const weeklyMissing = snapshotNumber(item[config.weeklyMissing]);
  const basisMissing = snapshotNumber(item[config.basisMissing]);
  const weeklyAvg = snapshotNumber(item[config.weeklyAvg]);
  const basisAvg = snapshotNumber(item[config.basisAvg]);
  const hasWeekly = [
    weeklyRevenue,
    weeklyAdjusted,
    weeklyGap,
    weeklyPrecisionRate,
    weeklyPriced,
    weeklyMissing,
    weeklyAvg
  ].some((value) => value !== null);
  return {
    revenue: hasWeekly ? weeklyRevenue : basisRevenue,
    adjustedRevenue: hasWeekly ? weeklyAdjusted : basisAdjusted,
    missingPriceEstimatedRevenue: hasWeekly ? weeklyGap : basisGap,
    revenuePrecisionRate: hasWeekly ? weeklyPrecisionRate : basisPrecisionRate,
    pricedSoldOut: hasWeekly ? weeklyPriced : basisPriced,
    missingPriceSoldOut: hasWeekly ? weeklyMissing : basisMissing,
    avgSoldUnitPrice: hasWeekly ? weeklyAvg : basisAvg,
    byDayType: item[config.byDayType] || "",
    detail: item[config.detail] || "",
    offlineDetail: item[config.offlineDetail] || "",
    ...(item.inventoryEvidence?.version >= 3 ? inventoryEstimateBreakdown(config.weeklyRevenue === "dayUseWeeklyEstimatedRevenue" ? item.inventoryEvidence.dayUse || {} : item.inventoryEvidence.lodging || {}) : {}),
    basis: hasWeekly ? "range" : "basis"
  };
}

function companyRevenueSnapshotFromItem(item = {}) {
  return {
    lodging: companyRevenueSnapshotPart(item, {
      weeklyRevenue: "weeklyEstimatedRevenue",
      basisRevenue: "basisLodgingRevenue",
      weeklyAdjusted: "weeklyAdjustedRevenue",
      basisAdjusted: "basisLodgingAdjustedRevenue",
      weeklyGap: "weeklyMissingPriceEstimatedRevenue",
      basisGap: "basisLodgingMissingPriceEstimatedRevenue",
      weeklyPrecisionRate: "weeklyRevenuePrecisionRate",
      basisPrecisionRate: "basisLodgingRevenuePrecisionRate",
      weeklyPriced: "weeklyPricedSoldOut",
      basisPriced: "basisLodgingPricedSoldOut",
      weeklyMissing: "weeklyMissingPriceSoldOut",
      basisMissing: "basisLodgingMissingPriceSoldOut",
      weeklyAvg: "weeklyAvgSoldUnitPrice",
      basisAvg: "basisLodgingAvgSoldUnitPrice",
      byDayType: "weeklyRevenueByDayType",
      detail: "weeklyRevenueDetail",
      offlineDetail: "weeklyOfflineReservationDetail"
    }),
    dayUse: companyRevenueSnapshotPart(item, {
      weeklyRevenue: "dayUseWeeklyEstimatedRevenue",
      basisRevenue: "basisDayUseRevenue",
      weeklyAdjusted: "dayUseWeeklyAdjustedRevenue",
      basisAdjusted: "basisDayUseAdjustedRevenue",
      weeklyGap: "dayUseWeeklyMissingPriceEstimatedRevenue",
      basisGap: "basisDayUseMissingPriceEstimatedRevenue",
      weeklyPrecisionRate: "dayUseWeeklyRevenuePrecisionRate",
      basisPrecisionRate: "basisDayUseRevenuePrecisionRate",
      weeklyPriced: "dayUseWeeklyPricedSoldOut",
      basisPriced: "basisDayUsePricedSoldOut",
      weeklyMissing: "dayUseWeeklyMissingPriceSoldOut",
      basisMissing: "basisDayUseMissingPriceSoldOut",
      weeklyAvg: "dayUseWeeklyAvgSoldUnitPrice",
      basisAvg: "basisDayUseAvgSoldUnitPrice",
      byDayType: "dayUseWeeklyRevenueByDayType",
      detail: "dayUseWeeklyRevenueDetail",
      offlineDetail: "dayUseWeeklyOfflineReservationDetail"
    })
  };
}

const COMPANY_PRODUCT_SNAPSHOT_SOURCE_LIMIT = 5200;
const COMPANY_PRODUCT_SNAPSHOT_PRODUCT_LIMIT = 100;
const COMPANY_PRODUCT_SNAPSHOT_PRICE_DATE_LIMIT = 31;
const COMPANY_PRODUCT_SNAPSHOT_DAILY_LIMIT = 64;

function productSnapshotNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const normalized = String(value).replace(/,/g, "").replace(/[^\d.-]/g, "");
  if (!normalized || normalized === "-" || normalized === ".") return null;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

function productSnapshotType(row = {}) {
  const explicit = [row.saleType, row.bizItemSubType, row.productType]
    .filter(Boolean)
    .join(" ");
  if (/숙박|lodging|overnight|night/i.test(explicit)) return "lodging";
  if (/데이유즈|당일|대실|campnic|camp_nic|dayuse|day_use/i.test(explicit)) return "dayuse";
  const name = String(row.name || row.productName || row.itemName || row.roomName || "");
  return /데이유즈|당일|대실|캠프닉|campnic|camp_nic|dayuse|day_use/i.test(name) ? "dayuse" : "lodging";
}

function productSnapshotDate(value = "", fallbackDate = "") {
  const text = String(value || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  return /^\d{4}-\d{2}-\d{2}$/.test(String(fallbackDate || "")) ? fallbackDate : "";
}

function productSnapshotObservation(row = {}, fallbackDate = "", index = 0) {
  if (!row || typeof row !== "object") return null;
  const name = String(row.name || row.productName || row.itemName || row.roomName || "").replace(/\s+/g, " ").trim().slice(0, 160);
  const bizItemId = String(row.bizItemId || row.productId || "").trim().slice(0, 100);
  const rawKey = String(row.key || "").trim().slice(0, 180);
  if (!name && !bizItemId && !rawKey) return null;
  const productType = productSnapshotType(row);
  const date = productSnapshotDate(row.date || row.stayDate, fallbackDate);
  const totalValue = productSnapshotNumber(row.total ?? row.stock ?? row.totalQuantity);
  const availableValue = productSnapshotNumber(row.available ?? row.availableQuantity);
  const observedBookingCount = productSnapshotNumber(row.bookingCount);
  const bookingCount = observedBookingCount !== null ? Math.max(0, Math.round(observedBookingCount)) : null;
  const occupiedBookingCount = productSnapshotNumber(row.occupiedBookingCount);
  const unverifiedOccupied = Math.max(0, Math.round(occupiedBookingCount || 0));
  const total = totalValue !== null && totalValue >= 0 ? Math.round(totalValue) : null;
  const available = total !== null && availableValue !== null
    ? Math.max(0, Math.min(total, Math.round(availableValue)))
    : (availableValue !== null && availableValue >= 0 ? Math.round(availableValue) : null);
  const explicitSold = productSnapshotNumber(row.soldOut ?? row.sold ?? row.soldQuantity);
  const closed = row.open === false || row.isBusinessDay === false || row.isSaleDay === false;
  const sold = bookingCount !== null
    ? bookingCount
    : (closed ? null : (explicitSold !== null
      ? Math.max(0, total !== null ? Math.min(total, Math.round(explicitSold)) : Math.round(explicitSold))
      : (total !== null && available !== null ? Math.max(0, total - available) : null)));
  const priceValue = productSnapshotNumber(row.price);
  const price = priceValue !== null && priceValue > 0 ? Math.round(priceValue) : null;
  const identity = bizItemId
    ? `id:${bizItemId}`
    : (rawKey || `name:${normalizeCompanyIdentityName(name) || index}`);
  return {
    date,
    key: identity,
    bizItemId,
    name: name || "상품명 확인",
    productType,
    saleType: String(row.saleType || "").trim().slice(0, 80),
    bizItemSubType: String(row.bizItemSubType || "").trim().slice(0, 80),
    listType: String(row.listType || "").trim().slice(0, 100),
    availabilityUnit: String(row.availabilityUnit || "").trim().slice(0, 60),
    total,
    available,
    sold,
    bookingCount,
    unverifiedOccupied,
    price,
    open: !closed
  };
}

function productSnapshotObservationScore(row = {}) {
  return [row.date, row.bizItemId, row.name, row.total, row.available, row.sold, row.price]
    .filter((value) => value !== null && value !== undefined && value !== "").length;
}

function compactProductSnapshotObservations(item = {}, run = {}) {
  const fallbackDate = String(run.checkIn || runDateFromId(run.id) || "").slice(0, 10);
  const sourceRows = [
    ...(Array.isArray(item.weeklyProductDetails) ? item.weeklyProductDetails : []),
    ...(Array.isArray(item.itemDetails) ? item.itemDetails : [])
  ].slice(0, COMPANY_PRODUCT_SNAPSHOT_SOURCE_LIMIT);
  const byKey = new Map();
  sourceRows.forEach((row, index) => {
    const observation = productSnapshotObservation(row, fallbackDate, index);
    if (!observation) return;
    const key = [observation.productType, observation.date || fallbackDate || "basis", observation.key].join("|");
    const current = byKey.get(key);
    if (!current || productSnapshotObservationScore(observation) > productSnapshotObservationScore(current)) {
      byKey.set(key, observation);
    }
  });
  return [...byKey.values()].sort((a, b) =>
    String(a.date || "").localeCompare(String(b.date || ""))
    || String(a.productType || "").localeCompare(String(b.productType || ""))
    || String(a.name || "").localeCompare(String(b.name || ""), "ko")
  );
}

function representativeProductSnapshotPrice(values = []) {
  const prices = values
    .map(productSnapshotNumber)
    .filter((value) => Number.isFinite(value) && value > 0)
    .map((value) => Math.round(value))
    .sort((a, b) => a - b);
  if (!prices.length) return null;
  const frequency = new Map();
  prices.forEach((price) => frequency.set(price, (frequency.get(price) || 0) + 1));
  const median = prices[Math.floor(prices.length / 2)];
  return [...frequency.entries()]
    .sort((a, b) => b[1] - a[1] || Math.abs(a[0] - median) - Math.abs(b[0] - median))[0][0];
}

function productSnapshotDayPriceKey(dateText = "") {
  const day = dayOfWeekFromDate(dateText);
  if (day === 5) return "friday";
  if (day === 6) return "saturday";
  if (day === 0) return "sunday";
  return day !== null ? "weekday" : "unknown";
}

function compactProductSnapshotProducts(observations = []) {
  const byProduct = new Map();
  for (const row of observations) {
    const key = `${row.productType}:${row.key}`;
    const current = byProduct.get(key) || {
      key,
      bizItemId: row.bizItemId || "",
      name: row.name || "상품명 확인",
      productType: row.productType || "lodging",
      saleType: row.saleType || "",
      bizItemSubType: row.bizItemSubType || "",
      listType: row.listType || "",
      availabilityUnit: row.availabilityUnit || "",
      observations: []
    };
    current.observations.push(row);
    byProduct.set(key, current);
  }

  const products = [...byProduct.values()].map((product) => {
    const dated = product.observations
      .filter((row) => row.date)
      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const latest = dated.at(-1) || product.observations.at(-1) || {};
    const prices = product.observations.map((row) => row.price).filter((value) => Number.isFinite(value) && value > 0);
    const pricesByDay = { weekday: [], friday: [], saturday: [], sunday: [], unknown: [] };
    dated.forEach((row) => {
      if (Number.isFinite(row.price) && row.price > 0) pricesByDay[productSnapshotDayPriceKey(row.date)].push(row.price);
    });
    const priceByDate = dated
      .slice(-COMPANY_PRODUCT_SNAPSHOT_PRICE_DATE_LIMIT)
      .map((row) => ({ date: row.date, price: row.price }));
    const priceDateTotalCount = new Set(dated.map((row) => row.date)).size;
    const priceDateStoredCount = new Set(priceByDate.map((row) => row.date)).size;
    const priceMissingDateCount = new Set(
      dated.filter((row) => !Number.isFinite(row.price) || row.price <= 0).map((row) => row.date)
    ).size;
    const priceMissingStoredDateCount = new Set(
      priceByDate.filter((row) => !Number.isFinite(row.price) || row.price <= 0).map((row) => row.date)
    ).size;
    const totalValues = product.observations.map((row) => row.total).filter(Number.isFinite);
    return {
      key: product.key,
      bizItemId: product.bizItemId,
      name: product.name,
      productType: product.productType,
      saleType: product.saleType,
      bizItemSubType: product.bizItemSubType,
      listType: product.listType,
      availabilityUnit: product.availabilityUnit,
      observedDateCount: new Set(dated.map((row) => row.date)).size,
      total: totalValues.length ? Math.max(...totalValues) : null,
      latestTotal: latest.total ?? null,
      latestAvailable: latest.available ?? null,
      latestSold: latest.sold ?? null,
      minPrice: prices.length ? Math.min(...prices) : null,
      maxPrice: prices.length ? Math.max(...prices) : null,
      priceDateTotalCount,
      priceDateStoredCount,
      priceDateTruncated: priceDateTotalCount > priceDateStoredCount,
      priceMissingDateCount,
      priceMissingStoredDateCount,
      prices: {
        weekday: representativeProductSnapshotPrice(pricesByDay.weekday),
        friday: representativeProductSnapshotPrice(pricesByDay.friday),
        saturday: representativeProductSnapshotPrice(pricesByDay.saturday),
        sunday: representativeProductSnapshotPrice(pricesByDay.sunday)
      },
      priceByDate
    };
  }).sort((a, b) => String(a.productType).localeCompare(String(b.productType)) || String(a.name).localeCompare(String(b.name), "ko"));
  const observedProductCount = products.length;
  products.splice(COMPANY_PRODUCT_SNAPSHOT_PRODUCT_LIMIT);

  const priceGroups = new Map();
  for (const product of products) {
    const datedPrices = product.priceByDate || [];
    if (!datedPrices.some((row) => Number.isFinite(row.price) && row.price > 0)) {
      product.priceGroupId = "";
      continue;
    }
    const signature = datedPrices.map((row) => `${row.date}:${Number.isFinite(row.price) && row.price > 0 ? row.price : "missing"}`).join("|");
    const priceGroupId = `price_${stableHash(signature)}`;
    product.priceGroupId = priceGroupId;
    const group = priceGroups.get(priceGroupId) || {
      priceGroupId,
      productKeys: [],
      productNames: [],
      productCount: 0,
      minPrice: product.minPrice,
      maxPrice: product.maxPrice,
      prices: product.prices,
      priceByDate: product.priceByDate
    };
    group.productKeys.push(product.key);
    group.productNames.push(product.name);
    group.productCount += 1;
    priceGroups.set(priceGroupId, group);
  }

  return {
    products,
    priceGroups: [...priceGroups.values()],
    observedProductCount,
    productTruncated: observedProductCount > products.length,
    unconfirmedProductCount: products.filter((product) => !product.priceGroupId).length
  };
}

function parseProductSnapshotRevenueDetail(detail = "", checkIn = "", productType = "lodging") {
  const rows = [];
  const matches = String(detail || "").matchAll(/(\d{1,2}\/\d{1,2})\s+([\d,]+)\s*원\(([^)]*)\)/g);
  for (const match of matches) {
    const date = dateFromMonthDay(match[1], checkIn);
    if (!date) continue;
    const body = match[3] || "";
    const pricedMatch = body.match(/([\d,]+)\s*(?:개|회)/);
    const offlineMatch = body.match(/오프라인\s+([\d,]+)/);
    const missingMatch = body.match(/가격누락\s+([\d,]+)/);
    rows.push({
      date,
      productType,
      estimatedRevenue: Number(String(match[2] || "0").replace(/,/g, "")) || 0,
      pricedSoldOut: pricedMatch ? Number(pricedMatch[1].replace(/,/g, "")) || 0 : null,
      offlineReserved: offlineMatch ? Number(offlineMatch[1].replace(/,/g, "")) || 0 : 0,
      missingPriceSoldOut: missingMatch ? Number(missingMatch[1].replace(/,/g, "")) || 0 : 0
    });
  }
  return rows;
}

function compactProductSnapshotDaily(item = {}, run = {}, observations = []) {
  if (item.inventoryEvidence?.version >= 2) {
    return ["lodging", "dayuse"].flatMap((productType) => {
      const part = productType === "dayuse" ? item.inventoryEvidence.dayUse : item.inventoryEvidence.lodging;
      return (Array.isArray(part?.rows) ? part.rows : []).map((row) => {
        const date = productSnapshotDate(row.date);
        if (!date) return null;
        const productRows = observations.filter((observation) => observation.date === date && observation.productType === productType);
        const prices = productRows.map((observation) => observation.price).filter((price) => Number.isFinite(price) && price > 0);
        const total = row.missing && item.inventoryEvidence.version < 3 ? null : productSnapshotNumber(row.total);
        const sold = row.missing ? null : productSnapshotNumber(row.sold);
        return {
          date,
          ...(item.dayUseScheduleStatus ? { dayUseMode: item.dayUseMode, dayUsePresence: item.dayUsePresence,
            dayUseScheduleStatus: item.dayUseScheduleStatus, dayUseSharingStatus: item.dayUseSharingStatus } : {}),
          dayOfWeek: dayOfWeekFromDate(date),
          productType,
          productCount: new Set(productRows.map((observation) => observation.key)).size,
          total,
          available: row.missing ? null : productSnapshotNumber(row.available),
          sold,
          reservationRate: total !== null && total > 0 && sold !== null && sold >= 0 && sold <= total && !row.inventoryConflict && !row.capacityConflict && !(item.inventoryEvidence.version >= 3 && (row.partial || row.unknownUnavailable > 0))
            ? Number((sold / total).toFixed(4)) : null,
          minPrice: prices.length ? Math.min(...prices) : null,
          maxPrice: prices.length ? Math.max(...prices) : null,
          estimatedRevenue: row.missing ? null : productSnapshotNumber(row.estimatedRevenue),
          actualRevenue: null,
          pricedSoldOut: row.missing ? null : productSnapshotNumber(row.pricedSoldOut),
          missingPriceSoldOut: row.missing ? null : productSnapshotNumber(row.missingPriceSoldOut),
          unverifiedOccupied: productSnapshotNumber(row.unverifiedOccupied),
          inventoryShortfall: productSnapshotNumber(row.inventoryShortfall),
          inventoryConflict: Boolean(row.inventoryConflict),
          partial: Boolean(row.partial),
          missing: Boolean(row.missing),
          offlineReserved: Number(row.phoneBookings || 0),
          ...inventoryEstimateBreakdown(row),
          inventoryEvidenceVersion: item.inventoryEvidence.version,
          capacityBasis: item.inventoryEvidence.capacityBasis || null,
          capacityReview: item.inventoryEvidence.capacityReview || null,
          phoneValuationPolicy: item.inventoryEvidence.phoneValuationPolicy || null,
          revenueType: "estimated"
        };
      }).filter(Boolean);
    }).sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.productType).localeCompare(String(b.productType)))
      .slice(-COMPANY_PRODUCT_SNAPSHOT_DAILY_LIMIT);
  }
  const checkIn = String(run.checkIn || runDateFromId(run.id) || "").slice(0, 10);
  const byDate = new Map();
  for (const row of observations) {
    if (!row.date) continue;
    const key = `${row.productType}:${row.date}`;
    const bucket = byDate.get(key) || {
      date: row.date,
      productType: row.productType,
      productKeys: new Set(),
      total: 0,
      totalObserved: false,
      available: 0,
      availableObserved: false,
      sold: 0,
      soldObserved: false,
      pricedSoldOut: 0,
      missingPriceSoldOut: 0,
      estimatedRevenue: 0,
      estimatedRevenueObserved: false,
      prices: []
    };
    bucket.productKeys.add(row.key);
    if (Number.isFinite(row.total)) {
      bucket.total += row.total;
      bucket.totalObserved = true;
    }
    if (Number.isFinite(row.available)) {
      bucket.available += row.available;
      bucket.availableObserved = true;
    }
    if (Number.isFinite(row.sold)) {
      bucket.sold += row.sold;
      bucket.soldObserved = true;
      if (Number.isFinite(row.price) && row.price > 0) {
        bucket.pricedSoldOut += row.sold;
        bucket.estimatedRevenue += row.sold * row.price;
        bucket.estimatedRevenueObserved = true;
      } else {
        bucket.missingPriceSoldOut += row.sold;
      }
    }
    if (Number.isFinite(row.price) && row.price > 0) bucket.prices.push(row.price);
    byDate.set(key, bucket);
  }

  for (const productType of ["lodging", "dayuse"]) {
    for (const row of historySeriesForItem(item, productType, checkIn)) {
      if (!row.stayDate) continue;
      const key = `${productType}:${row.stayDate}`;
      const bucket = byDate.get(key) || {
        date: row.stayDate,
        productType,
        productKeys: new Set(),
        total: 0,
        totalObserved: false,
        available: 0,
        availableObserved: false,
        sold: 0,
        soldObserved: false,
        pricedSoldOut: 0,
        missingPriceSoldOut: 0,
        estimatedRevenue: 0,
        estimatedRevenueObserved: false,
        prices: []
      };
      const total = productSnapshotNumber(row.total);
      const available = productSnapshotNumber(row.available);
      if (total !== null && total > 0 && available !== null) {
        bucket.total = Math.round(total);
        bucket.totalObserved = true;
        bucket.available = Math.max(0, Math.min(bucket.total, Math.round(available)));
        bucket.availableObserved = true;
        bucket.sold = Math.max(0, bucket.total - bucket.available);
        bucket.soldObserved = true;
      }
      bucket.offlineReserved = Math.max(0, Math.round(productSnapshotNumber(row.offlineReserved) || 0));
      byDate.set(key, bucket);
    }
  }

  const revenueRows = [
    ...parseProductSnapshotRevenueDetail(item.weeklyRevenueDetail, checkIn, "lodging"),
    ...parseProductSnapshotRevenueDetail(item.dayUseWeeklyRevenueDetail, checkIn, "dayuse")
  ];
  for (const row of revenueRows) {
    const key = `${row.productType}:${row.date}`;
    const bucket = byDate.get(key) || {
      date: row.date,
      productType: row.productType,
      productKeys: new Set(),
      total: 0,
      totalObserved: false,
      available: 0,
      availableObserved: false,
      sold: 0,
      soldObserved: false,
      pricedSoldOut: 0,
      missingPriceSoldOut: 0,
      estimatedRevenue: 0,
      estimatedRevenueObserved: false,
      prices: []
    };
    bucket.estimatedRevenue = row.estimatedRevenue;
    bucket.estimatedRevenueObserved = true;
    if (row.pricedSoldOut !== null) bucket.pricedSoldOut = row.pricedSoldOut;
    bucket.missingPriceSoldOut = row.missingPriceSoldOut;
    bucket.offlineReserved = row.offlineReserved;
    byDate.set(key, bucket);
  }

  return [...byDate.values()].map((bucket) => ({
    date: bucket.date,
    dayOfWeek: dayOfWeekFromDate(bucket.date),
    productType: bucket.productType,
    productCount: bucket.productKeys.size,
    total: bucket.totalObserved ? bucket.total : null,
    available: bucket.availableObserved ? bucket.available : null,
    sold: bucket.soldObserved ? bucket.sold : null,
    reservationRate: bucket.totalObserved && bucket.total > 0 && bucket.soldObserved
      ? Number((bucket.sold / bucket.total).toFixed(4))
      : null,
    minPrice: bucket.prices.length ? Math.min(...bucket.prices) : null,
    maxPrice: bucket.prices.length ? Math.max(...bucket.prices) : null,
    estimatedRevenue: bucket.estimatedRevenueObserved && Number.isFinite(bucket.estimatedRevenue)
      ? Math.round(bucket.estimatedRevenue)
      : null,
    actualRevenue: null,
    pricedSoldOut: Number.isFinite(bucket.pricedSoldOut) ? bucket.pricedSoldOut : null,
    missingPriceSoldOut: Number.isFinite(bucket.missingPriceSoldOut) ? bucket.missingPriceSoldOut : null,
    offlineReserved: Number.isFinite(bucket.offlineReserved) ? bucket.offlineReserved : 0,
    revenueType: "estimated"
  }))
    .sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.productType).localeCompare(String(b.productType)))
    .slice(-COMPANY_PRODUCT_SNAPSHOT_DAILY_LIMIT);
}

function compactCompanyProductSnapshot(item = {}, run = {}, collectedAt = "") {
  const observations = compactProductSnapshotObservations(item, run);
  const daily = compactProductSnapshotDaily(item, run, observations);
  if (!observations.length && !daily.length) return null;
  const productProfile = compactProductSnapshotProducts(observations);
  const revenue = companyRevenueSnapshotFromItem(item);
  const revenuePartValue = (part = {}, field = "revenue") => {
    const value = snapshotNumber(part[field]);
    return value === null ? 0 : value;
  };
  const confirmedEstimatedRevenue = revenuePartValue(revenue.lodging) + revenuePartValue(revenue.dayUse);
  const adjustedEstimatedRevenue = (
    snapshotNumber(revenue.lodging?.adjustedRevenue) ?? snapshotNumber(revenue.lodging?.revenue) ?? 0
  ) + (
    snapshotNumber(revenue.dayUse?.adjustedRevenue) ?? snapshotNumber(revenue.dayUse?.revenue) ?? 0
  );
  const dates = daily.map((row) => row.date).filter(Boolean).sort();
  const detailOrigin = item.naverBookingDetailOrigin;
  const detailObservedAt = detailOrigin?.observedAt || collectedAt || "";
  return {
    schemaVersion: 1,
    ...(detailOrigin ? { detailSourceRunId: detailOrigin.sourceRunId, detailSourceWorkerKey: detailOrigin.workerKey } : {}),
    inventoryEvidenceVersion: item.inventoryEvidence?.version >= 2 ? item.inventoryEvidence.version : null,
    phoneValuationPolicy: item.inventoryEvidence?.phoneValuationPolicy || null,
    exclusionEvidence: item.inventoryEvidence?.exclusionEvidence || [],
    normalizationEvidence: item.inventoryEvidence?.normalizationEvidence || [],
    excludedNonRoomProductCount: Number(item.inventoryEvidence?.excludedNonRoomProductCount || 0),
    capacityBasis: item.inventoryEvidence?.capacityBasis || null,
    capacityReview: item.inventoryEvidence?.capacityReview || item.capacityReview || null,
    roomGuideReference: item.inventoryEvidence?.roomGuideReference || null,
    source: "naver_public_observation",
    revenueType: "estimated",
    actualRevenueAvailable: false,
    runId: run.id || "",
    collectedAt: detailObservedAt,
    productsRunId: run.id || "",
    productsCollectedAt: detailObservedAt,
    productCapacityCorrectionSignature: typeof productCapacityCorrectionSignature === "function" ? productCapacityCorrectionSignature({ manualCorrection: item.companyManualCorrection }) : "",
    productCapacityEvidence: typeof observedProductCapacityEvidence === "function" ? observedProductCapacityEvidence(item,
      { companyId: item.companyId || (item.placeId || item.place_id ? `cmp_place_${item.placeId || item.place_id}` : ""), manualCorrection: item.companyManualCorrection },
      { runId: detailOrigin?.sourceRunId || run.id || "", collectedAt: detailObservedAt }) : [],
    dailyRunId: run.id || "",
    dailyCollectedAt: detailObservedAt,
    dateRange: { start: dates[0] || "", end: dates.at(-1) || "" },
    summary: {
      productCount: productProfile.products.length,
      observedProductCount: productProfile.observedProductCount,
      productTruncated: productProfile.productTruncated,
      lodgingProductCount: productProfile.products.filter((row) => row.productType === "lodging").length,
      dayUseProductCount: productProfile.products.filter((row) => row.productType === "dayuse").length,
      priceGroupCount: productProfile.priceGroups.length,
      unconfirmedProductCount: productProfile.unconfirmedProductCount,
      dailyCount: daily.length,
      confirmedEstimatedRevenue,
      adjustedEstimatedRevenue,
      actualRevenue: null
    },
    products: productProfile.products,
    priceGroups: productProfile.priceGroups,
    daily
  };
}

function legacyProductPreviewPrice(value = "") {
  const raw = String(value || "").trim().slice(0, 120);
  const amounts = [...raw.matchAll(/\d[\d,]*/g)]
    .map((match) => Number(String(match[0] || "").replace(/,/g, "")))
    .filter((amount) => Number.isFinite(amount) && amount > 0);
  if (!amounts.length) return { raw, min: null, max: null };
  return {
    raw,
    min: Math.min(...amounts),
    max: Math.max(...amounts)
  };
}

function legacyProductPreviewFromItem(item = {}, run = {}, observedAt = "") {
  const previewNames = boundedUnique(
    String(item.roomNamePreview || "")
      .split(/\s*,\s*/)
      .map((name) => String(name || "").trim().slice(0, 160))
      .filter(Boolean),
    12
  );
  const productCountValue = productSnapshotNumber(item.nightItemCount);
  const productCount = productCountValue !== null && productCountValue > 0
    ? Math.round(productCountValue)
    : null;
  const listedPriceRange = legacyProductPreviewPrice(item.listedPriceRangeText || "");
  const representativeMinimum = legacyProductPreviewPrice(item.representativeMinimumPriceText || "");
  const hasPriceRange = listedPriceRange.min !== null || listedPriceRange.max !== null;
  const hasRepresentativePrice = representativeMinimum.min !== null;
  if (!previewNames.length && !productCount && !hasPriceRange && !hasRepresentativePrice) return null;
  const dates = Array.isArray(item.weeklyProductDetails)
    ? item.weeklyProductDetails.map((row) => productSnapshotDate(row?.date || row?.stayDate)).filter(Boolean).sort()
    : [];
  return {
    schemaVersion: 1,
    source: "legacy_output_summary",
    sourceLabel: "과거 수집 요약",
    structured: false,
    runId: String(run.id || "").trim(),
    observedAt: String(observedAt || "").trim(),
    stayDateRange: {
      start: dates[0] || String(run.checkIn || "").slice(0, 10),
      end: dates.at(-1) || String(run.checkOut || "").slice(0, 10)
    },
    productCount,
    previewNames,
    previewCount: previewNames.length,
    previewComplete: false,
    missingNameCount: productCount !== null ? Math.max(0, productCount - previewNames.length) : null,
    listedPriceRange,
    representativeMinimum: {
      raw: representativeMinimum.raw,
      amount: representativeMinimum.min
    },
    publicStockBasisTotal: productSnapshotNumber(item.weeklyBasisTotal ?? item.weeklyMaxTotal),
    individualQuantityAvailable: false,
    perDatePriceAvailable: false,
    priceGroupAvailable: false,
    seasonPriceAvailable: false
  };
}

function emptyCompanyMaster() {
  return {
    schemaVersion: 1,
    updatedAt: "",
    companies: {},
    sourceIndex: {},
    duplicateResolutions: {},
    regionReviews: {},
    regionReviewHistory: []
  };
}

async function readCompanyMaster() {
  try {
    const parsed = JSON.parse((await fsp.readFile(COMPANY_MASTER_FILE, "utf8")).replace(/^\uFEFF/, ""));
    return {
      ...emptyCompanyMaster(),
      ...parsed,
      companies: parsed.companies || {},
      sourceIndex: parsed.sourceIndex || {},
      duplicateResolutions: parsed.duplicateResolutions || {},
      regionReviews: parsed.regionReviews || {},
      regionReviewHistory: Array.isArray(parsed.regionReviewHistory) ? parsed.regionReviewHistory : []
    };
  } catch {
    return emptyCompanyMaster();
  }
}

async function readStoredCompanyIntegrationSignatures() {
  let sourceStampBefore = null, monthlySourceError = null;
  try { sourceStampBefore = await readKeywordMonthlySourceStamp(COMPANY_MASTER_FILE, true); }
  catch (error) { monthlySourceError = keywordMonthlyDeltaReason(error); }
  let stored;
  try {
    stored = JSON.parse((await fsp.readFile(COMPANY_MASTER_FILE, "utf8")).replace(/^\uFEFF/, ""));
  } catch (error) {
    if (error.code === "ENOENT") {
      const empty = new Map();
      // A verified absent file can seed the first delta. A failed stamp read or
      // disappearance during the existing read is an independent monthly hold.
      Object.defineProperty(empty, "monthlySource", { value: { allSignatures: new Map(), order: [], sourceStampBefore,
        errorCode: monthlySourceError || (sourceStampBefore === null ? null : "KEYWORD_DELTA_SOURCE_CHANGED") } });
      return empty;
    }
    throw Object.assign(new Error("저장된 업체 자료의 변경 여부를 확인하지 못했습니다."), { code: "COMPANY_INTEGRATION_SOURCE_UNAVAILABLE" });
  }
  if (!stored?.companies || typeof stored.companies !== "object" || Array.isArray(stored.companies)) {
    throw Object.assign(new Error("저장된 업체 자료의 변경 여부를 확인하지 못했습니다."), { code: "COMPANY_INTEGRATION_SOURCE_UNAVAILABLE" });
  }
  // Compare the durable before/after values. A process-local signature map is
  // empty after every restart and would enqueue every company on its first save.
  const signatures = new Map(Object.values(stored.companies).filter(company => company?.companyId && !company.deletedAt && !company.mergedIntoCompanyId)
    .map(company => [company.companyId, crypto.createHash("sha256").update(stableJson(company)).digest("hex")]));
  let monthlySource;
  try {
    if (monthlySourceError) throw Object.assign(new Error(monthlySourceError), { code: monthlySourceError });
    const afterRead = await readKeywordMonthlySourceStamp(COMPANY_MASTER_FILE);
    if (JSON.stringify(afterRead) !== JSON.stringify(sourceStampBefore)) throw Object.assign(new Error("KEYWORD_DELTA_SOURCE_CHANGED"), { code: "KEYWORD_DELTA_SOURCE_CHANGED" });
    monthlySource = { allSignatures: new Map(Object.entries(stored.companies).map(([id, company]) => [id, crypto.createHash("sha256").update(JSON.stringify(company)).digest("hex")])),
      order: Object.keys(stored.companies), sourceStampBefore, errorCode: null };
  } catch (error) { monthlySource = { allSignatures: null, order: null, sourceStampBefore, errorCode: keywordMonthlyDeltaReason(error) }; }
  Object.defineProperty(signatures, "monthlySource", { value: monthlySource });
  return signatures;
}

function keywordMonthlyDeltaReason(error) {
  return /^(?:KEYWORD_[A-Z0-9_]{1,110}|E[A-Z0-9]{1,30})$/.test(error?.errorCode || error?.code || "")
    ? error.errorCode || error.code : "KEYWORD_DELTA_SOURCE_UNAVAILABLE";
}

async function readKeywordMonthlySourceStamp(file, optional = false) {
  try {
    const stat = await fsp.lstat(file, { bigint: true });
    if (!stat.isFile() || stat.isSymbolicLink() || stat.nlink !== 1n) throw Object.assign(new Error("KEYWORD_DELTA_SOURCE_UNSAFE"), { code: "KEYWORD_DELTA_SOURCE_UNSAFE" });
    return keywordMonthlySourceStamp(stat);
  } catch (error) { if (optional && error.code === "ENOENT") return null; throw error; }
}

async function writeCompanyMaster(master) {
  const previousSignatures = await readStoredCompanyIntegrationSignatures();
  await fsp.mkdir(COMPANY_MASTER_DIR, { recursive: true });
  const next = { ...master, updatedAt: new Date().toISOString() };
  master.updatedAt = next.updatedAt;
  const tempPath = `${COMPANY_MASTER_FILE}.${process.pid}.tmp`;
  await fsp.writeFile(tempPath, JSON.stringify(next, null, 2), "utf8");
  await fsp.rename(tempPath, COMPANY_MASTER_FILE);
  try {
    const previous = previousSignatures.monthlySource;
    if (!previous || previous.errorCode || !(previous.allSignatures instanceof Map) || !Array.isArray(previous.order)) {
      throw Object.assign(new Error("KEYWORD_DELTA_SOURCE_UNAVAILABLE"), { code: previous?.errorCode || "KEYWORD_DELTA_SOURCE_UNAVAILABLE" });
    }
    const sourceStampAfter = await readKeywordMonthlySourceStamp(COMPANY_MASTER_FILE);
    // Inspect the already serialized in-memory input one member at a time. Only
    // changed members are cloned; no second full master string/graph is held.
    const companies = next.companies || {}, order = Object.keys(companies), changes = [];
    for (const [orderIndex, companyId] of order.entries()) {
      const raw = JSON.stringify(companies[companyId]), signature = crypto.createHash("sha256").update(raw).digest("hex");
      if (previous.allSignatures.get(companyId) !== signature) changes.push({ companyId, company: JSON.parse(raw), orderIndex });
    }
    for (const [orderIndex, companyId] of previous.order.entries()) if (!Object.hasOwn(companies, companyId)) changes.push({ companyId, company: null, orderIndex });
    const delta = await keywordMonthlySourceDelta.recordCompanyDelta({ changes, order, sourceStamp: { before: previous.sourceStampBefore, after: sourceStampAfter } });
    if (delta.status !== "complete") console.error("keyword_monthly_source_delta_needs_verification", keywordMonthlyDeltaReason(delta));
  } catch (error) { console.error("keyword_monthly_source_delta_needs_verification", keywordMonthlyDeltaReason(error)); }
  companyBootstrapStore.invalidate();
  // Deletion, merging and changes to actual regions affect past cohorts too.
  await invalidateIndustryAnalysis("company_saved");
  const changed = [];
  for (const company of Object.values(next.companies || {})) {
    if (!company?.companyId || company.deletedAt || company.mergedIntoCompanyId) continue;
    const signature = crypto.createHash("sha256").update(stableJson(company)).digest("hex");
    if (previousSignatures.get(company.companyId) !== signature) changed.push(company.companyId);
  }
  await queueIntegratedCompanies(changed, "company_saved");
}

function companySourceKeys(entity = {}) {
  const keys = [];
  if (entity.placeId) keys.push(`place:${entity.placeId}`);
  if (entity.bookingBusinessId) keys.push(`booking:${entity.bookingBusinessId}`);
  if (entity.nameKey && entity.addressKey) keys.push(`name_addr:${entity.nameKey}:${entity.addressKey}`);
  if (entity.nameKey && entity.regionKey) keys.push(`name_region:${entity.nameKey}:${entity.regionKey}`);
  return boundedUnique(keys, 10);
}

function companyEntityFromItem(item = {}, run = {}, collectedAt = "") {
  const name = String(item.name || "").trim();
  const region = String(item.region || "").trim();
  const address = String(item.address || "").trim();
  const placeId = extractNaverPlaceId(item);
  const bookingBusinessId = extractBookingBusinessId(item);
  const nameKey = normalizeCompanyIdentityName(name);
  const looseNameKey = normalizeCompanyLooseName(name);
  const addressKey = normalizeAddressKey(address);
  const regionKey = normalizeCompanyIdentityName(region);
  const sourceKeys = companySourceKeys({ placeId, bookingBusinessId, nameKey, addressKey, regionKey });
  const keywordLayer = keywordLayerFromRunLike(run);
  const salesSignal = companySalesSignalFromItem(item, run);
  const couponSignal = salesSignal.couponSignal || naverCouponSignalFromItem(item);
  const revenueSnapshot = companyRevenueSnapshotFromItem(item);
  const productSnapshot = compactCompanyProductSnapshot(item, run, collectedAt);
  const dbRoute = runCollectionDbRoute(run);
  const naverChannelObservation = naverChannelObservationFromItem(item, run);
  const channelExposures = naverChannelExposuresFromItem(item);
  return {
    name,
    nameKey,
    looseNameKey,
    region,
    regionKey,
    address,
    addressKey,
    placeId,
    bookingBusinessId,
    hasInventoryEvidence: item.hasInventory !== false,
    naverChannelObservation,
    channelExposures,
    sourceKeys,
    url: item.url || "",
    rank: item.rank ?? null,
    overallRank: item.overallRank ?? item.rank ?? null,
    regionalRank: item.regionalRank ?? null,
    adRank: item.adRank ?? null,
    keyword: run.keyword || run.label || "",
    keywordKey: compactKeyword(run.keyword || run.label || "").toLowerCase(),
    searchIntent: run.searchIntent || "",
    searchRegion: run.searchRegion || "",
    searchScope: run.searchScope || "",
    searchScopeLabel: run.searchScopeLabel || "",
    detailRankRanges: run.detailRankRanges || "",
    lodgingType: item.lodgingType || item.accommodationMarketType || item["숙박유형클러스터"] || "",
    keywordLayer: keywordLayer.type,
    keywordLayerLabel: keywordLayer.label,
    keywordLayerNote: keywordLayer.note,
    provinceKey: run.province || "",
    searchMode: run.searchMode || "",
    productMode: run.productMode || "",
    sourceRole: sourceRoleForCollectionSource(run.collectionSource, run.sourceRole || USER_ROLES.admin),
    collectionSource: normalizeCollectionSource(run.collectionSource, run.sourceRole || USER_ROLES.admin),
    collectionSourceLabel: run.collectionSourceLabel || collectionSourceLabel(normalizeCollectionSource(run.collectionSource, run.sourceRole || USER_ROLES.admin)),
    collectionPurpose: normalizeCollectionPurpose(run.collectionPurpose || "revenue_detail"),
    collectionPurposeLabel: run.collectionPurposeLabel || COLLECTION_PURPOSES[normalizeCollectionPurpose(run.collectionPurpose || "revenue_detail")] || COLLECTION_PURPOSES.revenue_detail,
    collectionProfile: run.collectionProfile || "",
    collectionProfileLabel: run.collectionProfileLabel || "",
    collectionProfileNote: run.collectionProfileNote || "",
    collectionDbRoute: dbRoute,
    runId: run.id || "",
    collectedAt,
    collectedDate: collectedAt ? kstDayKeyFromValue(collectedAt) : "",
    listType: item.listType || "",
    inventoryStructureType: item.inventoryStructureType || "",
    inventoryStructureLabel: item.inventoryStructureLabel || "",
    inventoryConfidenceGrade: item.inventoryConfidenceGrade || "",
    inventoryStructureFlags: Array.isArray(item.inventoryStructureFlags) ? item.inventoryStructureFlags : [],
    stockBasis: {
      lodgingBasisTotal: snapshotNumber(item.weeklyBasisTotal),
      lodgingOperatingTotal: snapshotNumber(item.weeklyOperatingTotal),
      lodgingOperatingTotalDays: snapshotNumber(item.weeklyOperatingTotalDays),
      lodgingStructuralBlockedTotal: snapshotNumber(item.weeklyStructuralBlockedTotal),
      lodgingStockBasisType: item.weeklyStockBasisType || "",
      lodgingMinTotal: snapshotNumber(item.weeklyMinTotal),
      lodgingMaxTotal: snapshotNumber(item.weeklyMaxTotal),
      lodgingMaxTotalDays: snapshotNumber(item.weeklyMaxTotalDays),
      lodgingTotalVarianceGap: snapshotNumber(item.weeklyTotalVarianceGap),
      lodgingOfflineReservedTotal: snapshotNumber(item.weeklyOfflineReservedTotal),
      lodgingBasisRule: item.weeklyBasisRule || "",
      dayUseBasisTotal: snapshotNumber(item.dayUseWeeklyBasisTotal),
      dayUseOperatingTotal: snapshotNumber(item.dayUseWeeklyOperatingTotal),
      dayUseOperatingTotalDays: snapshotNumber(item.dayUseWeeklyOperatingTotalDays),
      dayUseStructuralBlockedTotal: snapshotNumber(item.dayUseWeeklyStructuralBlockedTotal),
      dayUseStockBasisType: item.dayUseWeeklyStockBasisType || "",
      dayUseMinTotal: snapshotNumber(item.dayUseWeeklyMinTotal),
      dayUseMaxTotal: snapshotNumber(item.dayUseWeeklyMaxTotal),
      dayUseMaxTotalDays: snapshotNumber(item.dayUseWeeklyMaxTotalDays),
      dayUseTotalVarianceGap: snapshotNumber(item.dayUseWeeklyTotalVarianceGap),
      dayUseOfflineReservedTotal: snapshotNumber(item.dayUseWeeklyOfflineReservedTotal),
      dayUseBasisRule: item.dayUseWeeklyBasisRule || ""
    },
    salesSignal,
    couponSignal,
    revenueSnapshot,
    productSnapshot,
    price: item.price || ""
  };
}

function createCompanyRecord(companyId, entity) {
  const now = entity.collectedAt || new Date().toISOString();
  return {
    companyId,
    primaryName: entity.name || "업체명 확인",
    nameKey: entity.nameKey || "",
    looseNameKey: entity.looseNameKey || "",
    aliases: boundedUnique([entity.name]),
    placeIds: boundedUnique([entity.placeId]),
    bookingBusinessIds: boundedUnique([entity.bookingBusinessId]),
    lodgingTypes: boundedUnique([entity.lodgingType]),
    regions: boundedUnique([entity.region]),
    addresses: boundedUnique([entity.address]),
    urls: boundedUnique([entity.url]),
    firstSeenAt: now,
    lastSeenAt: now,
    firstRunId: entity.runId || "",
    lastRunId: entity.runId || "",
    runIds: boundedUnique([entity.runId], 120),
    sourceRoles: boundedUnique([entity.sourceRole], 6),
    collectionSources: boundedUnique([entity.collectionSource], 12),
    sourceStats: {},
    collectionRouteStats: {},
    latestCollection: null,
    collectionRouteHistory: [],
    keywords: {},
    inventory: {
      latest: {},
      structureCounts: {},
      confidenceCounts: {}
    },
    demandSignals: {
      latest: {},
      snapshots: []
    },
    naverChannelObservation: null,
    naverChannelObservationHistory: [],
    channelExposures: {},
    channelExposureHistory: [],
    adminProfile: null,
    adminProfileHistory: [],
    manualCorrection: null,
    duplicateNotes: []
  };
}

function mergeCompanyFieldArrays(company, entity) {
  company.aliases = boundedUnique([...(company.aliases || []), entity.name], 30);
  company.placeIds = boundedUnique([...(company.placeIds || []), entity.placeId], 20);
  company.bookingBusinessIds = boundedUnique([...(company.bookingBusinessIds || []), entity.bookingBusinessId], 20);
  company.lodgingTypes = boundedUnique([...(company.lodgingTypes || []), entity.lodgingType], 12);
  company.regions = boundedUnique([...(company.regions || []), entity.region], 20);
  company.addresses = boundedUnique([...(company.addresses || []), entity.address], 20);
  company.urls = boundedUnique([...(company.urls || []), entity.url], 30);
  company.runIds = boundedUnique([...(company.runIds || []), entity.runId], 120);
  if (!company.primaryName || company.primaryName === "업체명 확인") company.primaryName = entity.name || company.primaryName;
  if (!company.nameKey) company.nameKey = entity.nameKey || "";
  if (!company.looseNameKey) company.looseNameKey = entity.looseNameKey || "";
}

function updateCompanySourceStats(company, entity) {
  const collectionSource = normalizeCollectionSource(entity.collectionSource, entity.sourceRole);
  const sourceRole = sourceRoleForCollectionSource(collectionSource, entity.sourceRole);
  const sourceLabel = entity.collectionSourceLabel || collectionSourceLabel(collectionSource);
  company.sourceRoles = boundedUnique([...(company.sourceRoles || []), sourceRole], 6);
  company.collectionSources = boundedUnique([...(company.collectionSources || []), collectionSource], 12);
  company.sourceStats = company.sourceStats || {};
  const stat = company.sourceStats[collectionSource] || {
    collectionSource,
    sourceRole,
    label: sourceLabel,
    firstSeenAt: entity.collectedAt || "",
    lastSeenAt: "",
    lastRunId: "",
    runIds: [],
    keywords: [],
    observationCount: 0,
    runCount: 0
  };
  const alreadySeenRun = entity.runId && (stat.runIds || []).includes(entity.runId);
  const replacesLatestRun = !stat.lastSeenAt
    || String(entity.collectedAt || "").localeCompare(String(stat.lastSeenAt || "")) >= 0;
  stat.sourceRole = sourceRole;
  stat.label = sourceLabel;
  stat.firstSeenAt = [stat.firstSeenAt, entity.collectedAt].filter(Boolean).sort()[0] || entity.collectedAt || "";
  stat.lastSeenAt = [stat.lastSeenAt, entity.collectedAt].filter(Boolean).sort().at(-1) || entity.collectedAt || "";
  if (replacesLatestRun) stat.lastRunId = entity.runId || stat.lastRunId || "";
  stat.runIds = boundedUnique([...(stat.runIds || []), entity.runId], 80);
  stat.keywords = boundedUnique([...(stat.keywords || []), entity.keyword], 40);
  if (!alreadySeenRun || !entity.runId) stat.observationCount = Number(stat.observationCount || 0) + 1;
  stat.runCount = stat.runIds.length || Number(stat.runCount || 0);
  company.sourceStats[collectionSource] = stat;
}

function updateCompanyCollectionRoute(company, entity) {
  const route = entity.collectionDbRoute || collectionDbRouteProfile(entity.collectionPurpose, entity.collectionProfile);
  const routeKey = route.key || "revenue_detail";
  company.collectionRouteStats = company.collectionRouteStats || {};
  const stat = company.collectionRouteStats[routeKey] || {
    key: routeKey,
    label: route.label || routeKey,
    firstSeenAt: entity.collectedAt || "",
    lastSeenAt: "",
    lastRunId: "",
    runIds: [],
    keywords: [],
    observationCount: 0,
    runCount: 0,
    targets: route.targets || []
  };
  const alreadySeenRun = entity.runId && (stat.runIds || []).includes(entity.runId);
  const replacesLatestRun = !stat.lastSeenAt
    || String(entity.collectedAt || "").localeCompare(String(stat.lastSeenAt || "")) >= 0;
  stat.label = route.label || stat.label || routeKey;
  stat.note = route.note || stat.note || "";
  stat.firstSeenAt = [stat.firstSeenAt, entity.collectedAt].filter(Boolean).sort()[0] || entity.collectedAt || "";
  stat.lastSeenAt = [stat.lastSeenAt, entity.collectedAt].filter(Boolean).sort().at(-1) || entity.collectedAt || "";
  if (replacesLatestRun) stat.lastRunId = entity.runId || stat.lastRunId || "";
  stat.runIds = boundedUnique([...(stat.runIds || []), entity.runId], 80);
  stat.keywords = boundedUnique([...(stat.keywords || []), entity.keyword], 40);
  stat.targets = boundedUnique([...(stat.targets || []), ...(route.targets || [])], 12);
  if (!alreadySeenRun || !entity.runId) stat.observationCount = Number(stat.observationCount || 0) + 1;
  stat.runCount = stat.runIds.length || Number(stat.runCount || 0);
  company.collectionRouteStats[routeKey] = stat;

  const latest = {
    runId: entity.runId || "",
    collectedAt: entity.collectedAt || "",
    collectionPurpose: entity.collectionPurpose || "",
    collectionPurposeLabel: entity.collectionPurposeLabel || "",
    collectionProfile: entity.collectionProfile || "",
    collectionProfileLabel: entity.collectionProfileLabel || "",
    collectionProfileNote: entity.collectionProfileNote || "",
    routeKey,
    routeLabel: route.label || routeKey,
    routeNote: route.note || "",
    appliedTargets: route.targets || []
  };
  const shouldReplaceLatest = !company.latestCollection?.collectedAt
    || String(latest.collectedAt || "").localeCompare(String(company.latestCollection.collectedAt || "")) >= 0;
  if (shouldReplaceLatest) company.latestCollection = latest;
  company.collectionRouteHistory = [
    latest,
    ...(company.collectionRouteHistory || []).filter((row) => row.runId !== latest.runId || row.routeKey !== latest.routeKey)
  ]
    .filter((row) => row.runId || row.collectedAt)
    .sort((a, b) => String(b.collectedAt || "").localeCompare(String(a.collectedAt || "")))
    .slice(0, 20);
}

function updateCompanyDemandSignals(company, entity) {
  const signals = company.demandSignals || { latest: {}, snapshots: [] };
  const currentLatest = signals.latest || {};
  const isSameRun = Boolean(entity.runId && currentLatest.runId && entity.runId === currentLatest.runId);
  const next = {
    runId: entity.runId || "",
    collectedAt: entity.collectedAt || "",
    keyword: entity.keyword || "",
    keywordKey: entity.keywordKey || "",
    rank: Number(entity.rank) || null,
    region: entity.region || "",
    provinceKey: entity.provinceKey || "",
    keywordLayer: entity.keywordLayer || "",
    keywordLayerLabel: entity.keywordLayerLabel || "",
    collectionProfile: entity.collectionProfile || "",
    collectionProfileLabel: entity.collectionProfileLabel || ""
  };
  const replacesLatest = isSameRun
    || !(currentLatest.runId || currentLatest.collectedAt)
    || String(next.collectedAt || "").localeCompare(String(currentLatest.collectedAt || "")) >= 0;
  const archived = replacesLatest ? currentLatest : next;
  const archivedKey = archived.runId || archived.collectedAt || "";
  const retainedLatestKey = replacesLatest ? (next.runId || next.collectedAt || "") : (currentLatest.runId || currentLatest.collectedAt || "");
  if (archivedKey && archivedKey !== retainedLatestKey) {
    signals.snapshots = [
      archived,
      ...(signals.snapshots || []).filter((row) => row.runId !== archived.runId)
    ]
      .filter((row) => row.runId || row.collectedAt)
      .sort((a, b) => String(b.collectedAt || "").localeCompare(String(a.collectedAt || "")))
      .slice(0, 12);
  }
  if (replacesLatest) signals.latest = next;
  company.demandSignals = signals;
}

function upsertCompanyKeywordExposure(company, entity) {
  if (!entity.keywordKey) return;
  const keyword = company.keywords[entity.keywordKey] || {
    keyword: entity.keyword || entity.keywordKey,
    keywordKey: entity.keywordKey,
    firstSeenAt: entity.collectedAt,
    lastSeenAt: entity.collectedAt,
    bestRank: null,
    latestRank: null,
    latestRunId: "",
    runs: []
  };
  const existingIndex = keyword.runs.findIndex((row) => row.runId === entity.runId);
  const exposure = {
    runId: entity.runId,
    collectedAt: entity.collectedAt,
    collectedDate: entity.collectedDate,
    rank: Number(entity.rank) || null,
    overallRank: Number(entity.overallRank) || Number(entity.rank) || null,
    regionalRank: Number(entity.regionalRank) || null,
    adRank: Number(entity.adRank) || null,
    searchMode: entity.searchMode || "",
    productMode: entity.productMode || "",
    sourceRole: entity.sourceRole || "",
    collectionSource: entity.collectionSource || "",
    collectionSourceLabel: entity.collectionSourceLabel || "",
    keywordLayer: entity.keywordLayer || "",
    keywordLayerLabel: entity.keywordLayerLabel || "",
    searchIntent: entity.searchIntent || "",
    searchRegion: entity.searchRegion || "",
    searchScope: entity.searchScope || "",
    searchScopeLabel: entity.searchScopeLabel || "",
    detailRankRanges: entity.detailRankRanges || "",
    lodgingType: entity.lodgingType || "",
    provinceKey: entity.provinceKey || ""
  };
  if (existingIndex >= 0) keyword.runs[existingIndex] = { ...keyword.runs[existingIndex], ...exposure };
  else keyword.runs.push(exposure);
  keyword.runs = keyword.runs
    .filter((row) => row.runId)
    .sort((a, b) => String(b.collectedAt || "").localeCompare(String(a.collectedAt || "")))
    .slice(0, 80);
  keyword.firstSeenAt = [keyword.firstSeenAt, entity.collectedAt].filter(Boolean).sort()[0] || entity.collectedAt;
  keyword.lastSeenAt = [keyword.lastSeenAt, entity.collectedAt].filter(Boolean).sort().at(-1) || entity.collectedAt;
  const newestExposure = keyword.runs[0] || exposure;
  keyword.latestRank = newestExposure.rank;
  keyword.latestRunId = newestExposure.runId || "";
  keyword.keywordLayer = newestExposure.keywordLayer || keyword.keywordLayer || "";
  keyword.keywordLayerLabel = newestExposure.keywordLayerLabel || keyword.keywordLayerLabel || "";
  keyword.searchIntent = newestExposure.searchIntent || keyword.searchIntent || "";
  keyword.searchRegion = newestExposure.searchRegion || keyword.searchRegion || "";
  keyword.searchScope = newestExposure.searchScope || keyword.searchScope || "";
  keyword.searchScopeLabel = newestExposure.searchScopeLabel || keyword.searchScopeLabel || "";
  keyword.detailRankRanges = newestExposure.detailRankRanges || keyword.detailRankRanges || "";
  keyword.provinceKey = newestExposure.provinceKey || keyword.provinceKey || "";
  const ranks = keyword.runs.map((row) => Number(row.rank)).filter((rank) => Number.isFinite(rank) && rank > 0);
  keyword.bestRank = ranks.length ? Math.min(...ranks) : null;
  keyword.runCount = keyword.runs.length;
  company.keywords[entity.keywordKey] = keyword;
}

function updateCompanyInventory(company, entity) {
  const inventory = company.inventory || { latest: {}, structureCounts: {}, confidenceCounts: {}, runIds: [] };
  const alreadyCounted = entity.runId && (inventory.runIds || []).includes(entity.runId);
  const currentLatest = inventory.latest || {};
  const isSameRun = Boolean(entity.runId && currentLatest.runId && entity.runId === currentLatest.runId);
  const nextLatest = {
    runId: entity.runId,
    collectedAt: entity.productSnapshot?.detailSourceRunId ? entity.productSnapshot.collectedAt : entity.collectedAt,
    sourceRole: entity.sourceRole || "",
    collectionSource: entity.collectionSource || "",
    collectionSourceLabel: entity.collectionSourceLabel || "",
    listType: entity.listType,
    structureType: entity.inventoryStructureType,
    structureLabel: entity.inventoryStructureLabel,
    confidenceGrade: entity.inventoryConfidenceGrade,
    structureFlags: boundedUnique(entity.inventoryStructureFlags || [], 10),
    stockBasis: entity.stockBasis || {},
    salesSignal: entity.salesSignal || {},
    couponSignal: entity.couponSignal || entity.salesSignal?.couponSignal || {},
    revenue: entity.revenueSnapshot || {},
    productSnapshot: entity.productSnapshot || null,
    price: entity.price
  };
  const hasCurrentLatest = Boolean(currentLatest.runId || currentLatest.collectedAt);
  const incomingIsLatest = !hasCurrentLatest
    || isSameRun
    || String(nextLatest.collectedAt || "").localeCompare(String(currentLatest.collectedAt || "")) >= 0;
  if (incomingIsLatest) {
    nextLatest.productSnapshot = mergeCompanyProductSnapshots(
      currentLatest.productSnapshot,
      nextLatest.productSnapshot
    );
    if (hasCurrentLatest && !isSameRun) {
      inventory.snapshots = mergeInventorySnapshots([currentLatest, ...(inventory.snapshots || [])]);
    }
    inventory.latest = nextLatest;
  } else {
    inventory.snapshots = mergeInventorySnapshots([nextLatest, ...(inventory.snapshots || [])]);
  }
  inventory.previousLatest = inventory.snapshots?.[0] || null;
  if (!alreadyCounted && entity.inventoryStructureLabel) {
    inventory.structureCounts[entity.inventoryStructureLabel] = (inventory.structureCounts[entity.inventoryStructureLabel] || 0) + 1;
  }
  if (!alreadyCounted && entity.inventoryConfidenceGrade) {
    inventory.confidenceCounts[entity.inventoryConfidenceGrade] = (inventory.confidenceCounts[entity.inventoryConfidenceGrade] || 0) + 1;
  }
  inventory.runIds = boundedUnique([...(inventory.runIds || []), entity.runId], 120);
  company.inventory = inventory;
}

function companyInventorySnapshot(latest = {}) {
  return {
    runId: latest.runId || "",
    collectedAt: latest.collectedAt || "",
    sourceRole: latest.sourceRole || "",
    collectionSource: latest.collectionSource || "",
    collectionSourceLabel: latest.collectionSourceLabel || "",
    listType: latest.listType || "",
    structureType: latest.structureType || "",
    structureLabel: latest.structureLabel || "",
    confidenceGrade: latest.confidenceGrade || "",
    structureFlags: Array.isArray(latest.structureFlags) ? boundedUnique(latest.structureFlags, 12) : [],
    stockBasis: latest.stockBasis || {},
    salesSignal: latest.salesSignal || {},
    couponSignal: latest.couponSignal || latest.salesSignal?.couponSignal || {},
    revenue: latest.revenue || {},
    productSnapshot: companyProductSnapshotSummary(latest.productSnapshot),
    price: latest.price || "",
    manualCorrectionApplied: Boolean(latest.manualCorrectionApplied),
    correctionBasis: latest.correctionBasis || null
  };
}

function mergeInventorySnapshots(rows = []) {
  const byKey = new Map();
  for (const row of rows) {
    if (!row || !(row.runId || row.collectedAt)) continue;
    const snapshot = companyInventorySnapshot(row);
    const key = snapshot.runId || snapshot.collectedAt;
    const current = byKey.get(key);
    if (!current || String(snapshot.collectedAt || "").localeCompare(String(current.collectedAt || "")) > 0) {
      byKey.set(key, snapshot);
    }
  }
  return [...byKey.values()]
    .sort((a, b) => String(b.collectedAt || "").localeCompare(String(a.collectedAt || "")))
    .slice(0, 8);
}

function keywordExposureLayer(keyword = {}) {
  const latestRun = (keyword.runs || [])[0] || {};
  if (keyword.keywordLayer) {
    return {
      type: keyword.keywordLayer,
      label: keyword.keywordLayerLabel || keywordLayerFromRunLike(keyword).label,
      note: keywordLayerFromRunLike(keyword).note
    };
  }
  if (latestRun.keywordLayer) {
    return {
      type: latestRun.keywordLayer,
      label: latestRun.keywordLayerLabel || keywordLayerFromRunLike({ ...keyword, ...latestRun }).label,
      note: keywordLayerFromRunLike({ ...keyword, ...latestRun }).note
    };
  }
  return keywordLayerFromRunLike({
    keyword: keyword.keyword,
    searchMode: latestRun.searchMode || keyword.searchMode || "",
    keywordType: keyword.keywordType || ""
  });
}

function companyExposureLayerFromKeywords(keywords = []) {
  const regional = keywords.filter((row) => row.layer?.type === "regional");
  const local = keywords.filter((row) => row.layer?.type === "local");
  const company = keywords.filter((row) => row.layer?.type === "company");
  if (regional.length && local.length) {
    return {
      type: "regional_local",
      label: "광역+로컬 장악형",
      note: "권역 키워드와 지역 키워드에 동시에 노출"
    };
  }
  if (local.length && !regional.length) {
    return {
      type: "local_only",
      label: "로컬 전용형",
      note: "지역 키워드에는 노출되나 광역 키워드 노출은 미확인"
    };
  }
  if (regional.length && !local.length) {
    return {
      type: "local_match_pending",
      label: "로컬 매칭 대기",
      note: "광역 노출 업체이며, 대응 로컬 키워드 수집/매칭이 필요"
    };
  }
  if (company.length) {
    return {
      type: "company_only",
      label: "업체명 확인형",
      note: "업체명 검색으로 확인, 키워드 노출 구조 검증 필요"
    };
  }
  return {
    type: "unknown",
    label: "분류 대기",
    note: "노출 키워드 추가 수집 필요"
  };
}

function adjustedRateForBasis(rate, rawDailyTotal, basisTotal) {
  const numericRate = Number(rate);
  const rawTotal = Number(rawDailyTotal);
  const basis = Number(basisTotal);
  if (!Number.isFinite(numericRate) || !Number.isFinite(rawTotal) || rawTotal <= 0 || !Number.isFinite(basis) || basis <= 0) return rate ?? null;
  const rawSold = Math.max(0, rawTotal * numericRate);
  const offlineReserved = Math.max(0, basis - rawTotal);
  const correctedSold = Math.max(0, Math.min(basis, rawSold + offlineReserved));
  return toNullableRate(correctedSold / basis);
}

function applyManualBasisToSalesSummary(summary = {}, basisTotal) {
  const basis = Number(basisTotal);
  const days = Number(summary.days || 0);
  const rawTotalSupply = productSnapshotNumber(summary.totalSupply);
  const rawTotalSold = productSnapshotNumber(summary.totalSold);
  if (!Number.isFinite(basis) || basis <= 0 || !Number.isFinite(days) || days <= 0 || !Number.isFinite(rawTotalSupply) || rawTotalSupply <= 0) {
    return Number.isFinite(basis) && basis > 0
      ? { ...summary, manualBasisTotal: Math.round(basis), manualCorrectionApplied: false }
      : summary;
  }
  const roundedBasis = Math.round(basis);
  const potentialSupply = roundedBasis * days;
  return {
    ...summary,
    rawTotalSupply,
    rawTotalSold,
    rawAverageRate: summary.averageRate ?? null,
    manualBasisTotal: roundedBasis,
    manualOfflineReserved: 0,
    manualPotentialSupply: potentialSupply,
    manualInventoryGap: Math.max(0, potentialSupply - rawTotalSupply),
    manualBasisUsedForSales: false,
    manualCorrectionApplied: true,
    totalSupply: rawTotalSupply,
    totalSold: rawTotalSold
  };
}

function salesSignalWithManualCorrection(signal = {}, correction = {}) {
  if (!manualCorrectionHasBasis(correction)) return signal || {};
  const lodgingBasisTotal = manualCorrectionLodgingBasisTotal(correction);
  const dayUseBasisTotal = Number(correction.dayUseBasisTotal);
  const dayUseBasis = Number.isFinite(dayUseBasisTotal) && dayUseBasisTotal > 0 ? Math.round(dayUseBasisTotal) : 0;
  const lodging = applyManualBasisToSalesSummary(signal.lodging || {}, lodgingBasisTotal);
  const dayUse = applyManualBasisToSalesSummary(signal.dayUse || {}, dayUseBasis);
  const applied = Boolean(lodging.manualCorrectionApplied || dayUse.manualCorrectionApplied);
  return {
    ...signal,
    lodging,
    dayUse,
    lodgingDays: lodging.days || signal.lodgingDays || 0,
    dayUseDays: dayUse.days || signal.dayUseDays || 0,
    dayUseMissing: dayUse.totalSupply > 0 ? false : signal.dayUseMissing,
    stockVariance: Boolean(signal.stockVariance || lodging.stockVariance || dayUse.stockVariance),
    manualCorrectionApplied: applied,
    manualCorrection: {
      lodgingBasisTotal: lodgingBasisTotal || null,
      dayUseBasisTotal: dayUseBasis || null,
      roomSegments: manualCorrectionRoomSegments(correction),
      ...sanitizeManualCorrectionMeta(correction),
      note: correction.note || "",
      updatedAt: correction.updatedAt || ""
    },
    structureFlags: boundedUnique([
      ...(Array.isArray(signal.structureFlags) ? signal.structureFlags : []),
      "manual_correction"
    ], 12)
  };
}

function companyInventorySnapshotWithCurrentCapacity(snapshot, company = {}) {
  if (!snapshot) return snapshot;
  const productSnapshot = snapshot.productSnapshot;
  const previousBasis = productSnapshot?.capacityBasis || snapshot.capacityBasis;
  const correction = manualCorrectionLodgingBasisTotal(company.manualCorrection);
  const observedMaximum = companyMaximumRoomCapacity(company);
  const version = Number(productSnapshot?.inventoryEvidenceVersion || snapshot.inventoryEvidenceVersion || 0);
  const outdatedCapacity = version >= 3 && observedMaximum > 0 && (
    version < 4 || previousBasis?.count !== observedMaximum
    || (productSnapshot?.daily || []).some((row) => row.productType === "lodging" && row.total !== observedMaximum)
  );
  if (!correction && previousBasis?.source !== "db_correction" && !snapshot.manualCorrectionApplied && !outdatedCapacity) return snapshot;
  const count = correction || observedMaximum || null;
  const source = correction ? "db_correction" : "observed_maximum";
  if (previousBasis?.count === count && previousBasis.source === source && Number(productSnapshot?.inventoryEvidenceVersion || snapshot.inventoryEvidenceVersion || 0) >= 4) return snapshot;
  const message = "현재 객실 수 기준을 반영했습니다. 저장 원문이 없어 전화·타채널 예약과 예약률을 다시 계산할 수 없습니다.";
  const capacityBasis = { count, source, label: correction ? "DB 수정/보정값" : "관측 최대 객실 수", observedMaximum: companyMaximumRoomCapacity(company) };
  const capacityReview = { required: true, codes: ["correction_recalculation_unavailable"], message };
  const daily = (productSnapshot?.daily || []).map((row) => {
    if (row.productType !== "lodging") return row;
    const publicBookings = productSnapshotNumber(row.publicBookings ?? (row.inventoryEvidenceVersion === 2 ? row.sold : null));
    const publicRevenue = productSnapshotNumber(row.publicRevenue ?? (row.inventoryEvidenceVersion === 2 ? row.estimatedRevenue : null));
    const capacityConflict = count !== null && (Number(row.rawTotal || 0) > count || Number(row.available || 0) + Number(publicBookings || 0) > count);
    return {
      ...row, total: count, sold: publicBookings, publicBookings, phoneBookings: 0, offlineReserved: 0,
      phoneRevenue: 0, phonePricedBookings: 0, phoneMissingPriceBookings: 0,
      phoneFallbackRevenue: 0, phoneFallbackBookings: 0, phonePriceEstimates: [],
      // This basis cannot revalue phone estimates. Retire their allocation
      // metadata too, or stale bounds reject an independently known public sum.
      phoneAllocatedBookings: 0, phoneAllocatedRevenue: 0, phoneRevenueLow: null, phoneRevenueHigh: null,
      phoneRevenueRangeComplete: false, phoneValuation: null, priceRecoveryPolicy: null,
      ...(Array.isArray(row.priceUnknownCauses) ? { priceUnknownCauses: row.priceUnknownCauses.filter(cause => cause?.channel === "public") } : {}),
      explicitBlockedBookings: 0, explicitBlockedRevenue: 0, explicitBlockedDayUseUnverified: false,
      estimatedRevenue: publicRevenue, publicRevenue, reservationRate: null,
      pricedSoldOut: null, missingPriceSoldOut: null,
      unknownUnavailable: count === null ? null : Math.max(0, count - Number(row.available || 0) - Number(publicBookings || 0)),
      partial: true, capacityConflict, inventoryConflict: Boolean(row.inventoryConflict || capacityConflict),
      recalculationUnavailable: true, capacityBasis, capacityReview
    };
  });
  const lodgingDaily = daily.filter((row) => row.productType === "lodging");
  const signal = snapshot.salesSignal || {};
  const lodging = signal.lodging || {};
  const days = lodgingDaily.length || Number(lodging.days || 0);
  const publicBookings = lodgingDaily.length && lodgingDaily.every((row) => row.publicBookings !== null)
    ? lodgingDaily.reduce((sum, row) => sum + row.publicBookings, 0) : productSnapshotNumber(lodging.publicBookings);
  return {
    ...snapshot, capacityBasis, capacityReview, recalculationUnavailable: true,
    stockBasis: { ...(snapshot.stockBasis || {}), lodgingBasisTotal: count, lodgingOperatingTotal: count, lodgingMaxTotal: count },
    salesSignal: {
      ...signal, lodgingBasisTotal: count, lodgingOperatingTotal: count, lodgingOfflineReservedTotal: 0,
      lodging: { ...lodging, days, totalSupply: count === null ? null : count * days, totalSold: publicBookings,
        publicBookings, phoneBookings: 0, minTotal: count, maxTotal: count, partial: true,
        averageRate: null, fridayRate: null, saturdayRate: null, sundayRate: null, weekdayRate: null,
        fridayWeak: false, sundayWeak: false, weekdayWeak: false }
    },
    revenue: { ...(snapshot.revenue || {}), lodging: {
      ...(snapshot.revenue?.lodging || {}), revenue: null, adjustedRevenue: null,
      missingPriceEstimatedRevenue: null, offlineRevenue: null, phoneRevenue: null, precisionRate: null,
      phoneFallbackRevenue: null, phoneFallbackBookings: null, phonePriceEstimates: [],
      phoneAllocatedBookings: null, phoneAllocatedRevenue: null, phoneRevenueLow: null, phoneRevenueHigh: null,
      phoneRevenueRangeComplete: false, phoneValuation: null, priceRecoveryPolicy: null,
      ...(Array.isArray(snapshot.revenue?.lodging?.priceUnknownCauses) ? { priceUnknownCauses: snapshot.revenue.lodging.priceUnknownCauses.filter(cause => cause?.channel === "public") } : {}),
      explicitBlockedBookings: null, explicitBlockedRevenue: null, explicitBlockedDayUseUnverified: false,
      pricedSoldOut: null, missingPriceSoldOut: null,
      recalculationUnavailable: true
    } },
    productSnapshot: productSnapshot ? {
      ...productSnapshot, daily, capacityBasis, capacityReview, recalculationUnavailable: true,
      summary: { ...(productSnapshot.summary || {}), confirmedEstimatedRevenue: null, adjustedEstimatedRevenue: null }
    } : productSnapshot
  };
}

function companyInventoryWithManualCorrection(company = {}, { bootstrap = false } = {}) {
  const storedInventory = company.inventory || {};
  const previousLatest = bootstrap
    ? storedInventory.previousLatest || (storedInventory.snapshots || []).find(row =>
      (row?.runId || row?.collectedAt) !== (storedInventory.latest?.runId || storedInventory.latest?.collectedAt))
    : storedInventory.previousLatest;
  const project = (snapshot) => companyInventorySnapshotWithCurrentCapacity(snapshot, company);
  const inventory = {
    ...storedInventory, latest: project(storedInventory.latest), previousLatest: project(previousLatest),
    snapshots: bootstrap ? [] : (storedInventory.snapshots || []).map(project)
  };
  const correction = company.manualCorrection;
  if (!manualCorrectionHasBasis(correction)) return inventory;
  const latest = inventory.latest || {};
  const correctedSignal = salesSignalWithManualCorrection(latest.salesSignal || {}, correction);
  return {
    ...inventory,
    latest: {
      ...latest,
      salesSignal: correctedSignal,
      manualCorrectionApplied: true,
      correctionBasis: {
        lodgingBasisTotal: manualCorrectionLodgingBasisTotal(correction) || null,
        dayUseBasisTotal: correction.dayUseBasisTotal || null,
        roomSegments: manualCorrectionRoomSegments(correction),
        ...sanitizeManualCorrectionMeta(correction),
        note: correction.note || "",
        updatedAt: correction.updatedAt || ""
      },
      structureFlags: boundedUnique([
        ...(Array.isArray(latest.structureFlags) ? latest.structureFlags : []),
        "manual_correction"
      ], 12)
    }
  };
}

function companyProductSnapshotSummary(snapshot = null) {
  if (!snapshot || typeof snapshot !== "object") return null;
  return {
    schemaVersion: snapshot.schemaVersion || 1,
    inventoryEvidenceVersion: snapshot.inventoryEvidenceVersion >= 2 ? snapshot.inventoryEvidenceVersion : null,
    phoneValuationPolicy: snapshot.phoneValuationPolicy || null,
    exclusionEvidence: snapshot.exclusionEvidence || [],
    normalizationEvidence: snapshot.normalizationEvidence || [],
    excludedNonRoomProductCount: Number(snapshot.excludedNonRoomProductCount || 0),
    capacityBasis: snapshot.capacityBasis || null,
    capacityReview: snapshot.capacityReview || null,
    roomGuideReference: snapshot.roomGuideReference || null,
    source: snapshot.source || "",
    revenueType: snapshot.revenueType || "estimated",
    actualRevenueAvailable: Boolean(snapshot.actualRevenueAvailable),
    runId: snapshot.runId || "",
    collectedAt: snapshot.collectedAt || "",
    dateRange: snapshot.dateRange || { start: "", end: "" },
    summary: snapshot.summary || null
  };
}

function mergeCompanyProductSnapshots(previous = null, incoming = null) {
  if (!incoming || typeof incoming !== "object") return previous || null;
  if (!previous || typeof previous !== "object") return incoming;
  const incomingProducts = Array.isArray(incoming.products) && incoming.products.length;
  const incomingDaily = Array.isArray(incoming.daily) && incoming.daily.length;
  const productSource = incomingProducts ? incoming : previous;
  const dailySource = incomingDaily ? incoming : previous;
  const previousSummary = previous.summary || {};
  const incomingSummary = incoming.summary || {};
  const summary = { ...previousSummary, ...incomingSummary };
  if (!incomingProducts) {
    for (const key of [
      "productCount",
      "observedProductCount",
      "productTruncated",
      "lodgingProductCount",
      "dayUseProductCount",
      "priceGroupCount",
      "unconfirmedProductCount"
    ]) {
      if (Object.hasOwn(previousSummary, key)) summary[key] = previousSummary[key];
    }
  }
  if (!incomingDaily && Object.hasOwn(previousSummary, "dailyCount")) {
    summary.dailyCount = previousSummary.dailyCount;
  }
  return {
    ...previous,
    ...incoming,
    products: Array.isArray(productSource.products) ? productSource.products : [],
    priceGroups: Array.isArray(productSource.priceGroups) ? productSource.priceGroups : [],
    daily: Array.isArray(dailySource.daily) ? dailySource.daily : [],
    productCapacityEvidence: typeof compactProductCapacityEvidence === "function" ? compactProductCapacityEvidence([
      ...(previous.productCapacityCorrectionSignature === incoming.productCapacityCorrectionSignature ? previous.productCapacityEvidence || [] : []),
      ...(incoming.productCapacityEvidence || [])]) : incoming.productCapacityEvidence || previous.productCapacityEvidence || [],
    phoneValuationPolicy: dailySource.phoneValuationPolicy || null,
    productsRunId: productSource.productsRunId || productSource.runId || "",
    productsCollectedAt: productSource.productsCollectedAt || productSource.collectedAt || "",
    dailyRunId: dailySource.dailyRunId || dailySource.runId || "",
    dailyCollectedAt: dailySource.dailyCollectedAt || dailySource.collectedAt || "",
    dateRange: incomingDaily ? incoming.dateRange : (previous.dateRange || incoming.dateRange),
    summary
  };
}

function companySnapshotCapacityReview(snapshot = {}, company = {}) {
  return buildStoredCapacityReview(snapshot || {}, {
    name: company.primaryName || "",
    keyword: Object.values(company.keywords || {}).map((row) => row.keyword || "").join(" "),
    businessType: (company.lodgingTypes || []).join(" "),
    baseline: {
      lodging: companyMaximumRoomCapacity(company),
      lodgingOverride: manualCorrectionLodgingBasisTotal(company.manualCorrection) || null
    }
  });
}

function companyInventorySummaryView(inventory = {}, company = {}) {
  const summarizeSnapshot = (snapshot) => {
    if (!snapshot || typeof snapshot !== "object") return snapshot || null;
    const capacityReview = companySnapshotCapacityReview(snapshot.productSnapshot || {}, company);
    const productSnapshot = companyProductSnapshotSummary(snapshot.productSnapshot);
    return {
      ...snapshot,
      capacityReview,
      productSnapshot: productSnapshot ? { ...productSnapshot, capacityReview } : productSnapshot
    };
  };
  return {
    ...inventory,
    latest: summarizeSnapshot(inventory.latest || {}),
    previousLatest: summarizeSnapshot(inventory.previousLatest),
    snapshots: (inventory.snapshots || []).map(summarizeSnapshot)
  };
}

function companyRegionsWithManualCorrection(company = {}) {
  const regions = Array.isArray(company.regions) ? company.regions : [];
  const override = sanitizeManualCorrectionMeta(company.manualCorrection || {}).regionOverride;
  if (!override) return regions;
  const overrideKey = normalizeCompanyIdentityName(override);
  return [
    override,
    ...regions.filter((region) => normalizeCompanyIdentityName(region) !== overrideKey)
  ];
}

function companyCorrectionStatus(company = {}, inventory = null) {
  const correction = company.manualCorrection;
  const latest = (inventory || company.inventory || {}).latest || {};
  if (manualCorrectionHasValue(correction)) {
    const parts = [];
    const lodgingBasisTotal = manualCorrectionLodgingBasisTotal(correction);
    const roomSegmentCount = manualCorrectionRoomSegments(correction).length;
    const meta = sanitizeManualCorrectionMeta(correction);
    if (lodgingBasisTotal) parts.push(`숙박 운영 ${lodgingBasisTotal}개`);
    if (correction.dayUseBasisTotal) parts.push(`데이유즈 운영 ${correction.dayUseBasisTotal}회`);
    if (roomSegmentCount) parts.push(`객실종류 ${roomSegmentCount}개`);
    if (meta.regionOverride) parts.push(`지역 ${meta.regionOverride}`);
    if (meta.naverBookingStatus) parts.push("네이버 예약");
    if (meta.otaChannels.length) parts.push(`OTA ${meta.otaChannels.length}개`);
    if (meta.facilityTags.length) parts.push(`시설 ${meta.facilityTags.length}개`);
    if (meta.channelNote) parts.push("채널 확인");
    if (meta.couponVisible || meta.couponNames || meta.couponNote) parts.push("쿠폰 확인");
    return {
      key: "admin_override",
      label: "관리자 보정",
      detail: parts.join(" · ") || "보정 기준 저장",
      note: [
        correction.note,
        meta.channelNote,
        meta.otaChannels.length ? `OTA ${meta.otaChannels.join(", ")}` : "",
        meta.facilityTags.length ? `시설 ${meta.facilityTags.join(", ")}` : "",
        meta.couponNames,
        meta.couponNote
      ].filter(Boolean).join(" · ") || "관리자 보정값 기준",
      updatedAt: correction.updatedAt || ""
    };
  }
  return {
    key: "auto_estimate",
    label: "자동추정",
    detail: latest.confidenceGrade ? `내부 신뢰도 ${latest.confidenceGrade}` : "추정 대기",
    note: latest.confidenceSummary || "수집값 기반 자동추정",
    updatedAt: latest.collectedAt || ""
  };
}

function companyKeywordRecentRuns(keyword = {}, limit = 12, observedTimesByRunId = null) {
  return (Array.isArray(keyword.runs) ? keyword.runs : [])
    .filter((row) => row && (row.runId || row.collectedAt))
    .map((row) => {
      const observed = observedTimesByRunId?.get(String(row.runId || "")) || null;
      if (!observed) return row;
      const collectedAt = observed.collectedAt || observed.collectedDate || row.collectedAt || "";
      return {
        ...row,
        collectedAt,
        collectedDate: observed.collectedDate || String(collectedAt).slice(0, 10) || row.collectedDate || ""
      };
    })
    .sort((a, b) => String(b.collectedAt || "").localeCompare(String(a.collectedAt || "")))
    .slice(0, Math.max(1, Math.min(40, Number(limit) || 12)))
    .map((row) => ({
      runId: row.runId || "",
      collectedAt: row.collectedAt || "",
      collectedDate: row.collectedDate || String(row.collectedAt || "").slice(0, 10),
      rank: Number(row.rank) || null,
      overallRank: Number(row.overallRank) || Number(row.rank) || null,
      regionalRank: Number(row.regionalRank) || null,
      adRank: Number(row.adRank) || null,
      searchMode: row.searchMode || "",
      productMode: row.productMode || "",
      collectionSource: row.collectionSource || "",
      collectionSourceLabel: row.collectionSourceLabel || "",
      keywordLayer: row.keywordLayer || "",
      keywordLayerLabel: row.keywordLayerLabel || "",
      searchIntent: row.searchIntent || "",
      searchRegion: row.searchRegion || "",
      searchScope: row.searchScope || "",
      searchScopeLabel: row.searchScopeLabel || "",
      detailRankRanges: row.detailRankRanges || "",
      lodgingType: row.lodgingType || "",
      provinceKey: row.provinceKey || ""
    }));
}

function companyRecordSummary(company = {}, activeKeywordKey = "", { bootstrap = false } = {}) {
  const projectedInventory = companyInventorySummaryView(companyInventoryWithManualCorrection(company, { bootstrap }), company);
  const inventory = bootstrap ? compactCompanyInventory(projectedInventory) : projectedInventory;
  const manualCorrection = manualCorrectionHasValue(company.manualCorrection) ? company.manualCorrection : null;
  const regions = companyRegionsWithManualCorrection(company);
  const keywords = Object.values(company.keywords || {})
    .sort((a, b) => (a.bestRank || 9999) - (b.bestRank || 9999) || String(b.lastSeenAt || "").localeCompare(String(a.lastSeenAt || "")))
    .map((row) => {
      const layer = keywordExposureLayer(row);
      return {
        keyword: row.keyword,
        keywordKey: row.keywordKey,
        runCount: row.runCount || row.runs?.length || 0,
        bestRank: row.bestRank,
        latestRank: row.latestRank,
        lastSeenAt: row.lastSeenAt,
        latestRunId: row.latestRunId,
        searchIntent: row.searchIntent || "",
        searchRegion: row.searchRegion || "",
        searchScope: row.searchScope || "",
        searchScopeLabel: row.searchScopeLabel || "",
        detailRankRanges: row.detailRankRanges || "",
        ...(bootstrap ? {} : { recentRuns: companyKeywordRecentRuns(row) }),
        layer
      };
    });
  const best = keywords.find((row) => row.bestRank) || keywords[0] || null;
  const activeKeyword = activeKeywordKey ? keywords.find((row) => row.keywordKey === activeKeywordKey) : null;
  const exposureLayer = companyExposureLayerFromKeywords(keywords);
  return {
    companyId: company.companyId,
    primaryName: company.primaryName,
    aliases: (company.aliases || []).slice(0, 6),
    placeIds: company.placeIds || [],
    bookingBusinessIds: company.bookingBusinessIds || [],
    lodgingTypes: company.lodgingTypes || [],
    regions,
    addresses: (company.addresses || []).slice(0, 3),
    firstSeenAt: company.firstSeenAt,
    lastSeenAt: company.lastSeenAt,
    lastRunId: company.lastRunId || "",
    runCount: (company.runIds || []).length,
    sourceRoles: company.sourceRoles || [],
    collectionSources: company.collectionSources || [],
    latestCollection: company.latestCollection || null,
    collectionRouteStats: Object.values(company.collectionRouteStats || {})
      .sort((a, b) => String(b.lastSeenAt || "").localeCompare(String(a.lastSeenAt || "")))
      .slice(0, 8),
    ...(bootstrap ? {} : { collectionRouteHistory: (company.collectionRouteHistory || []).slice(0, 8) }),
    sourceStats: Object.values(company.sourceStats || {})
      .sort((a, b) => String(b.lastSeenAt || "").localeCompare(String(a.lastSeenAt || "")))
      .slice(0, 8),
    keywordCount: keywords.length,
    keywords: keywords.slice(0, 8),
    bestRank: best?.bestRank || null,
    bestKeyword: best?.keyword || "",
    latestKeyword: keywords.sort((a, b) => String(b.lastSeenAt || "").localeCompare(String(a.lastSeenAt || "")))[0]?.keyword || "",
    activeKeyword,
    exposureLayer,
    inventory,
    demandSignals: bootstrap ? companyBootstrapAggregateFields(company.demandSignals || null) : company.demandSignals || null,
    naverChannelObservation: sanitizeNaverChannelObservation(company.naverChannelObservation || {}),
    ...(bootstrap ? {} : { naverChannelObservationHistory: (company.naverChannelObservationHistory || [])
      .map((row) => sanitizeNaverChannelObservation(row))
      .filter(Boolean)
      .slice(-8) }),
    channelExposures: publicCompanyChannelExposures(company.channelExposures || company.channelExposure || {}),
    ...(bootstrap ? {} : { channelExposureHistory: (company.channelExposureHistory || []).slice(-12) }),
    adminProfile: company.adminProfile || null,
    ...(bootstrap ? {} : { adminProfileHistory: (company.adminProfileHistory || []).slice(-8) }),
    correctionStatus: companyCorrectionStatus(company, inventory),
    manualCorrection,
    ...(bootstrap ? {} : { manualCorrectionHistory: (company.manualCorrectionHistory || []).slice(-8) }),
    manualCorrectionRevision: company.manualCorrectionRevision || 0,
    adminReview: company.adminReview || null,
    ...(bootstrap ? {} : { adminReviewHistory: (company.adminReviewHistory || []).slice(-8) }),
    salesContact: company.salesContact || null,
    ...(bootstrap ? {} : { salesContactHistory: (company.salesContactHistory || []).slice(-12) }),
    identityConfidence: companyIdentityConfidence(company),
    ...(bootstrap ? { detailLoaded: false } : {})
  };
}

function companyIdSetsOverlap(first = [], second = []) {
  const left = new Set((first || []).map((value) => String(value || "").trim()).filter(Boolean));
  return (second || []).some((value) => left.has(String(value || "").trim()));
}

function companiesHaveDistinctStrongIds(companies = [], field = "") {
  if (!companies.length || !companies.every((company) => (company[field] || []).length)) return false;
  for (let i = 0; i < companies.length; i += 1) {
    for (let j = i + 1; j < companies.length; j += 1) {
      if (companyIdSetsOverlap(companies[i][field], companies[j][field])) return false;
    }
  }
  return true;
}

function shouldSuppressDuplicateCandidate(companies = []) {
  return companiesHaveDistinctStrongIds(companies, "placeIds")
    || companiesHaveDistinctStrongIds(companies, "bookingBusinessIds");
}

function findCompanyDuplicateCandidates(master, summarize = companyRecordSummary) {
  const buckets = new Map();
  for (const company of Object.values(master.companies || {})) {
    const loose = company.looseNameKey || normalizeCompanyLooseName(company.primaryName);
    const region = normalizeCompanyIdentityName((company.regions || [])[0] || "");
    if (!loose || loose.length < 2) continue;
    const key = `${loose}:${region}`;
    const bucket = buckets.get(key) || [];
    bucket.push(company);
    buckets.set(key, bucket);
  }
  return [...buckets.entries()]
    .filter(([key, companies]) => companies.length > 1 && master.duplicateResolutions?.[key] !== "separate")
    .filter(([, companies]) => !shouldSuppressDuplicateCandidate(companies))
    .map(([candidateKey, companies]) => ({
      candidateKey,
      reason: "유사 업체명 + 지역",
      companies: companies.map((company) => summarize(company)).slice(0, 6)
    }))
    .slice(0, 20);
}

function summarizeCompanyCrossKeyword(master, summarizedCompanies = null) {
  const companies = summarizedCompanies || Object.values(master.companies || {}).map((company) => companyRecordSummary(company));
  const byLayer = (type) => companies.filter((company) => company.exposureLayer?.type === type);
  const regionalLocalCompanies = byLayer("regional_local")
    .sort((a, b) => (a.bestRank || 9999) - (b.bestRank || 9999) || (b.keywordCount || 0) - (a.keywordCount || 0));
  const localOnlyCompanies = byLayer("local_only")
    .sort((a, b) => (a.bestRank || 9999) - (b.bestRank || 9999) || (b.runCount || 0) - (a.runCount || 0));
  const pendingCompanies = byLayer("local_match_pending")
    .sort((a, b) => (a.bestRank || 9999) - (b.bestRank || 9999) || (b.runCount || 0) - (a.runCount || 0));
  const companyOnlyCompanies = byLayer("company_only")
    .sort((a, b) => (b.runCount || 0) - (a.runCount || 0));
  const confidenceCounts = companies.reduce((acc, company) => {
    const label = company.identityConfidence?.label || "검토 필요";
    acc[label] = (acc[label] || 0) + 1;
    return acc;
  }, {});
  const layerCounts = companies.reduce((acc, company) => {
    const type = company.exposureLayer?.type || "unknown";
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});
  const mapCompany = (company) => ({
    companyId: company.companyId,
    primaryName: company.primaryName,
    runCount: company.runCount,
    keywordCount: company.keywordCount,
    bestRank: company.bestRank,
    bestKeyword: company.bestKeyword,
    exposureLayer: company.exposureLayer,
    identityConfidence: company.identityConfidence,
    keywords: (company.keywords || []).slice(0, 8)
  });
  return {
    totalCompanies: companies.length,
    regionalLocalCompanyCount: regionalLocalCompanies.length,
    localOnlyCompanyCount: localOnlyCompanies.length,
    localMatchPendingCompanyCount: pendingCompanies.length,
    companyOnlyCompanyCount: companyOnlyCompanies.length,
    regionalExposureCompanyCount: companies.filter((company) => (company.keywords || []).some((row) => row.layer?.type === "regional")).length,
    localExposureCompanyCount: companies.filter((company) => (company.keywords || []).some((row) => row.layer?.type === "local")).length,
    keywordLinks: companies.reduce((sum, company) => sum + Number(company.keywordCount || 0), 0),
    confidenceCounts,
    layerCounts,
    regionalLocalCompanies: regionalLocalCompanies.slice(0, 12).map(mapCompany),
    localOnlyCompanies: localOnlyCompanies.slice(0, 12).map(mapCompany),
    localMatchPendingCompanies: pendingCompanies.slice(0, 12).map(mapCompany),
    companyOnlyCompanies: companyOnlyCompanies.slice(0, 12).map(mapCompany),
    reviewNeededCompanies: companies
      .filter((company) => company.identityConfidence?.level === "review" || company.identityConfidence?.level === "medium")
      .sort((a, b) => (b.runCount || 0) - (a.runCount || 0))
      .slice(0, 12)
      .map((company) => ({
        companyId: company.companyId,
        primaryName: company.primaryName,
        runCount: company.runCount,
        keywordCount: company.keywordCount,
        exposureLayer: company.exposureLayer,
        identityConfidence: company.identityConfidence,
        keywords: (company.keywords || []).slice(0, 4)
      }))
  };
}

function adminRegionClassification(value = "", address = "") {
  const rawLabel = String(value || "").trim();
  const normalizedKey = normalizeAdminRegionName(rawLabel);
  const canonicalLocality = (provinceKey, text) => {
    const token = compactKeyword(text).normalize("NFKC");
    const children = ADMIN_REGION_GROUPS[provinceKey]?.children || [];
    if (children.includes(token)) return token;
    const withoutSuffix = token.replace(/[시군구]$/u, "");
    return children.includes(withoutSuffix) ? withoutSuffix : "";
  };
  const classified = (provinceKey, localityLabel = "") => {
    const group = ADMIN_REGION_GROUPS[provinceKey];
    const localityKey = canonicalLocality(provinceKey, localityLabel);
    return {
      regionKey: localityKey ? `${provinceKey}:${localityKey}` : provinceKey,
      regionLabel: localityLabel || group.label,
      provinceKey,
      provinceLabel: group.label,
      localityKey,
      localityLabel,
      level: localityKey ? "local" : "province"
    };
  };
  const fromQualifiedText = (text) => {
    const tokens = String(text || "").normalize("NFKC").trim().split(/\s+/).filter(Boolean);
    let first = tokens[0] || "";
    let provinceKey = normalizeAdminRegionName(first);
    let group = ADMIN_REGION_GROUPS[provinceKey];
    let localityText = tokens[1] || "";
    if (!group || (first !== provinceKey && !(group.aliases || []).includes(first))) {
      const joined = Object.entries(ADMIN_REGION_GROUPS)
        .flatMap(([key, candidate]) => (candidate.aliases || []).map((alias) => ({ key, alias })))
        .find(({ key, alias }) => first.startsWith(alias)
          && first.length > alias.length
          && canonicalLocality(key, first.slice(alias.length)));
      if (!joined) return null;
      localityText = first.slice(joined.alias.length);
      first = joined.alias;
      provinceKey = joined.key;
      group = ADMIN_REGION_GROUPS[provinceKey];
    }
    const localityKey = canonicalLocality(provinceKey, localityText);
    const hasLocality = Boolean(localityKey);
    const ambiguousProvinceAlias = Object.keys(ADMIN_REGION_GROUPS)
      .some((key) => key !== provinceKey && canonicalLocality(key, first));
    const explicitProvinceSuffix = /(특별자치도|특별자치시|특별시|광역시|도)$/u.test(first);
    if (ambiguousProvinceAlias && !explicitProvinceSuffix && !hasLocality) return null;
    return classified(provinceKey, hasLocality ? localityKey : "");
  };

  // Keep the address's province: locality names such as 고성 and 중구 are not unique.
  const qualified = fromQualifiedText(address) || fromQualifiedText(rawLabel);
  if (qualified) return qualified;
  const candidates = Object.keys(ADMIN_REGION_GROUPS)
    .filter((provinceKey) => canonicalLocality(provinceKey, rawLabel));
  const directGroup = ADMIN_REGION_GROUPS[normalizedKey];
  if (candidates.length === 1 && (!directGroup || candidates[0] === normalizedKey)) {
    return classified(candidates[0], rawLabel);
  }
  if (directGroup && candidates.length === 0) {
    return classified(normalizedKey);
  }

  const fallbackKey = normalizedKey || adminRegionToken(rawLabel) || "unknown";
  const ambiguous = candidates.length > 1 || Boolean(directGroup && candidates.length);
  return {
    regionKey: ambiguous ? `unknown:${adminRegionToken(rawLabel)}` : fallbackKey,
    regionLabel: rawLabel || "지역 미확인",
    provinceKey: "unknown",
    provinceLabel: "기타",
    localityKey: fallbackKey === "unknown" ? "" : fallbackKey,
    localityLabel: rawLabel,
    level: "unknown"
  };
}

function regionOpsEntityKey(item = {}) {
  return [
    item.companyId ? `company:${item.companyId}` : "",
    item.sourceKey || "",
    item.placeId ? `place:${item.placeId}` : "",
    item.place_id ? `place:${item.place_id}` : "",
    item.bookingBusinessId ? `booking:${item.bookingBusinessId}` : "",
    item.name ? `name:${compactKeyword(item.name)}:${compactKeyword(item.address || item.region || item.addressRegion || "")}` : ""
  ].find(Boolean) || `row:${stableHash(JSON.stringify({
    name: item.name || "",
    region: item.region || item.addressRegion || "",
    rank: item.rank || ""
  }))}`;
}

function regionOpsItemName(item = {}) {
  return String(item.name || item.primaryName || item.companyProfile?.primaryName || "").trim();
}

function firstPositiveNumber(...values) {
  for (const value of values) {
    const number = Number(value);
    if (Number.isFinite(number) && number > 0) return number;
  }
  return 0;
}

function regionOpsRevenueValue(item = {}) {
  const lodging = firstPositiveNumber(
    item.weeklyAdjustedRevenue,
    item.basisLodgingAdjustedRevenue,
    item.weeklyEstimatedRevenue,
    item.basisLodgingRevenue,
    item.companyProfile?.inventory?.latest?.revenue?.lodging?.adjustedRevenue,
    item.companyProfile?.inventory?.latest?.revenue?.lodging?.revenue
  );
  const dayUse = firstPositiveNumber(
    item.dayUseWeeklyAdjustedRevenue,
    item.basisDayUseAdjustedRevenue,
    item.dayUseWeeklyEstimatedRevenue,
    item.basisDayUseRevenue,
    item.companyProfile?.inventory?.latest?.revenue?.dayUse?.adjustedRevenue,
    item.companyProfile?.inventory?.latest?.revenue?.dayUse?.revenue
  );
  return lodging + dayUse;
}

function regionOpsReservationRate(item = {}) {
  const sold = firstPositiveNumber(item.weeklyTotalSoldOut, item.soldOutRooms);
  const total = firstPositiveNumber(item.weeklyTotalStock, item.weeklyBasisTotal, item.totalRooms);
  if (total > 0) return Number((sold / total).toFixed(4));
  const average = Number(item.weeklyAvgReservationRate ?? item.companyProfile?.inventory?.latest?.salesSignal?.lodging?.averageRate);
  return Number.isFinite(average) ? Number(average.toFixed(4)) : null;
}

function regionOpsHasReservationSample(item = {}) {
  return firstPositiveNumber(item.weeklyTotalStock, item.weeklyBasisTotal, item.totalRooms) > 0
    || Number.isFinite(Number(item.weeklyAvgReservationRate))
    || Number.isFinite(Number(item.companyProfile?.inventory?.latest?.salesSignal?.lodging?.averageRate));
}

function regionOpsInventoryFlags(item = {}) {
  return boundedUnique([
    ...(Array.isArray(item.inventoryStructureFlags) ? item.inventoryStructureFlags : []),
    ...(Array.isArray(item.companyProfile?.inventory?.latest?.structureFlags) ? item.companyProfile.inventory.latest.structureFlags : []),
    ...(Array.isArray(item.companyProfile?.inventory?.latest?.salesSignal?.structureFlags) ? item.companyProfile.inventory.latest.salesSignal.structureFlags : [])
  ], 20);
}

function regionOpsConfidenceGrade(item = {}) {
  return String(
    item.inventoryConfidenceGrade
    || item.companyProfile?.inventory?.latest?.confidenceGrade
    || item.companyProfile?.inventory?.latest?.inventoryConfidenceGrade
    || ""
  ).toUpperCase();
}

function regionOpsAddress(item = {}) {
  const addresses = boundedUnique([
    item.address,
    ...(Array.isArray(item.companyProfile?.addresses) ? item.companyProfile.addresses : [])
  ], 20);
  const first = addresses[0] || "";
  const firstRegion = adminRegionClassification("", first);
  if (firstRegion.level !== "province") return first;
  // A broad address can be refined only by another address in that same province.
  return addresses.slice(1).find((address) => {
    const region = adminRegionClassification("", address);
    return region.level === "local" && region.provinceKey === firstRegion.provinceKey;
  }) || first;
}

function regionOpsActualRegionText(item = {}) {
  const address = regionOpsAddress(item);
  const region = adminRegionClassification("", address);
  return String(
    (region.level === "local" ? region.localityLabel : "")
    || addressRegionFromAddress(address)
    || item.addressRegion
    || item.region
    || item.companyProfile?.regions?.[0]
    || item.searchRegion
    || ""
  ).trim();
}

function regionOpsSearchRegionText(item = {}, run = {}) {
  return String(item.searchRegion || item.searchCluster || run.provinceLabel || "").trim();
}

function createRegionalOpsBucket(classification = {}) {
  return {
    regionKey: classification.regionKey,
    regionLabel: classification.regionLabel,
    provinceKey: classification.provinceKey,
    provinceLabel: classification.provinceLabel,
    localityKey: classification.localityKey,
    localityLabel: classification.localityLabel,
    level: classification.level,
    companyKeys: new Set(),
    companyNames: new Set(),
    companyCount: 0,
    exposureCount: 0,
    inRegionExposureCount: 0,
    outsideExposureCount: 0,
    reservationSampleCount: 0,
    revenueSampleCount: 0,
    revenueTotal: 0,
    lowConfidenceCount: 0,
    stockVarianceCount: 0,
    offlineReservationCount: 0,
    structuralBlockedCount: 0,
    manualCorrectionCount: 0,
    adminReviewCount: 0,
    reviewStatusCounts: {},
    couponVisibleCount: 0,
    bestRank: null,
    reservationRateSum: 0,
    reservationRateCount: 0,
    sampleCompanies: []
  };
}

function regionalOpsMaintenanceProfile(bucket = {}, status = {}) {
  const companyCount = Number(bucket.companyCount || bucket.companyKeys?.size || 0);
  const reservationGap = Math.max(0, 5 - Number(bucket.reservationSampleCount || 0));
  const revenueGap = Math.max(0, 3 - Number(bucket.revenueSampleCount || 0));
  const reviewGap = Math.max(0, Math.min(companyCount, 5) - Number(bucket.adminReviewCount || 0));
  const riskCount = Number(bucket.lowConfidenceCount || 0)
    + Number(bucket.structuralBlockedCount || 0)
    + Number(bucket.outsideExposureCount || 0);
  const sampleScore = Math.min(42, Number(bucket.reservationSampleCount || 0) * 4 + Number(bucket.revenueSampleCount || 0) * 5);
  const reviewScore = Math.min(22, Number(bucket.adminReviewCount || 0) * 3 + Number(bucket.manualCorrectionCount || 0) * 5);
  const scaleScore = Math.min(14, companyCount * 1.4);
  const riskPenalty = Math.min(44,
    Number(bucket.lowConfidenceCount || 0) * 7
    + Number(bucket.structuralBlockedCount || 0) * 5
    + Number(bucket.outsideExposureCount || 0) * 2
  );
  const readinessScore = Math.max(0, Math.min(100, Math.round(32 + sampleScore + reviewScore + scaleScore - riskPenalty)));
  const actions = [];
  const addAction = (key, label, detail, priority, tone = "watch") => {
    actions.push({ key, label, detail, priority, tone });
  };

  if (reservationGap > 0) {
    addAction("reservation_sample", "예약 표본 보강", `네이버 예약 기준 ${reservationGap}곳 이상 추가 확인`, 96, "hot");
  }
  if (revenueGap > 0) {
    addAction("revenue_sample", "매출 표본 보강", `가격/판매 기준 ${revenueGap}곳 이상 보강`, 92, "hot");
  }
  if (bucket.lowConfidenceCount) {
    addAction("quantity_correction", "수량 신뢰도 보정", `수량 신뢰도 낮은 업체 ${bucket.lowConfidenceCount}곳`, 86, "watch");
  }
  if (bucket.structuralBlockedCount) {
    addAction("maintenance_check", "미오픈/차단 확인", `오프라인 예약 또는 운영 차단 의심 ${bucket.structuralBlockedCount}곳`, 76, "watch");
  }
  if (bucket.outsideExposureCount) {
    addAction("boundary_check", "검색권 경계 확인", `지역 밖 노출 ${bucket.outsideExposureCount}곳`, 66, "neutral");
  }
  if (reviewGap > 0) {
    addAction("admin_review", "관리자 사전 검수", `상위 표본 ${reviewGap}곳 추가 판단`, 62, "neutral");
  }
  if (!actions.length) {
    addAction("weekly_maintenance", "주간 유지 점검", "주 1회 표본 유지와 신규 노출 업체만 확인", 30, "good");
  }
  actions.sort((a, b) => b.priority - a.priority);

  let preflightStatus = { key: "blocked", label: "공개 보류", tone: "hot" };
  if (readinessScore >= 82 && reservationGap === 0 && revenueGap === 0 && riskCount === 0) {
    preflightStatus = { key: "ready", label: "공개 준비", tone: "good" };
  } else if (readinessScore >= 68 && reservationGap === 0 && revenueGap === 0) {
    preflightStatus = { key: "review", label: "검수 후 공개", tone: "watch" };
  } else if (readinessScore >= 50) {
    preflightStatus = { key: "sample_needed", label: "표본 보강", tone: "watch" };
  }

  const maintenancePriority = Math.max(0, Math.min(100, Math.round(
    100 - readinessScore
    + reservationGap * 9
    + revenueGap * 10
    + Number(bucket.lowConfidenceCount || 0) * 5
    + Number(bucket.structuralBlockedCount || 0) * 3
  )));
  const nextCycle = maintenancePriority >= 80
    ? "즉시 보강"
    : (maintenancePriority >= 58 ? "이번 주 검수" : (preflightStatus.key === "ready" ? "주 1회 유지" : "3일 내 재확인"));

  return {
    readinessScore,
    preflightStatus,
    maintenancePriority,
    nextCycle,
    primaryAction: actions[0] || null,
    actions: actions.slice(0, 6),
    coverage: {
      reservationSampleGoal: 5,
      reservationSampleGap: reservationGap,
      revenueSampleGoal: 3,
      revenueSampleGap: revenueGap,
      adminReviewGoal: Math.min(companyCount, 5),
      adminReviewGap: reviewGap,
      riskCount,
      publicStatus: status.key || ""
    }
  };
}

function regionalOpsStatus(bucket = {}) {
  const sampleScore = Math.min(40, (bucket.reservationSampleCount * 3) + (bucket.revenueSampleCount * 4) + (bucket.companyCount * 1.5));
  const correctionScore = Math.min(12, bucket.manualCorrectionCount * 3);
  const riskPenalty = Math.min(35, (bucket.lowConfidenceCount * 5) + (bucket.outsideExposureCount * 2));
  const score = Math.max(0, Math.min(100, Math.round(45 + sampleScore + correctionScore - riskPenalty)));
  if (score >= 78 && bucket.reservationSampleCount >= 5 && bucket.revenueSampleCount >= 3) {
    return { key: "public_ready", label: "공개 가능", score };
  }
  if (score >= 58) return { key: "review_needed", label: "검수 필요", score };
  return { key: "collect_needed", label: "수집 보강", score };
}

function finalizeRegionalOpsBucket(bucket = {}) {
  const status = regionalOpsStatus(bucket);
  const maintenance = regionalOpsMaintenanceProfile(bucket, status);
  const averageRevenue = bucket.revenueSampleCount ? Math.round(bucket.revenueTotal / bucket.revenueSampleCount) : 0;
  const averageReservationRate = bucket.reservationRateCount
    ? Number((bucket.reservationRateSum / bucket.reservationRateCount).toFixed(4))
    : null;
  const reviewReasons = [
    bucket.lowConfidenceCount ? `수량 신뢰도 낮음 ${bucket.lowConfidenceCount}곳` : "",
    bucket.outsideExposureCount ? `지역 밖 노출 ${bucket.outsideExposureCount}곳` : "",
    bucket.structuralBlockedCount ? `메인터넌스/차단 의심 ${bucket.structuralBlockedCount}곳` : "",
    bucket.reservationSampleCount < 5 ? "예약 표본 보강 필요" : "",
    bucket.revenueSampleCount < 3 ? "매출 표본 보강 필요" : ""
  ].filter(Boolean);
  return {
    regionKey: bucket.regionKey,
    regionLabel: bucket.regionLabel,
    provinceKey: bucket.provinceKey,
    provinceLabel: bucket.provinceLabel,
    localityKey: bucket.localityKey,
    localityLabel: bucket.localityLabel,
    level: bucket.level,
    companyCount: bucket.companyCount,
    exposureCount: bucket.exposureCount,
    inRegionExposureCount: bucket.inRegionExposureCount,
    outsideExposureCount: bucket.outsideExposureCount,
    reservationSampleCount: bucket.reservationSampleCount,
    revenueSampleCount: bucket.revenueSampleCount,
    revenueTotal: bucket.revenueTotal,
    averageRevenue,
    averageReservationRate,
    lowConfidenceCount: bucket.lowConfidenceCount,
    stockVarianceCount: bucket.stockVarianceCount,
    offlineReservationCount: bucket.offlineReservationCount,
    structuralBlockedCount: bucket.structuralBlockedCount,
    manualCorrectionCount: bucket.manualCorrectionCount,
    adminReviewCount: bucket.adminReviewCount,
    reviewStatusCounts: bucket.reviewStatusCounts,
    couponVisibleCount: bucket.couponVisibleCount,
    bestRank: bucket.bestRank,
    status,
    preflight: {
      status: maintenance.preflightStatus,
      readinessScore: maintenance.readinessScore,
      coverage: maintenance.coverage
    },
    maintenance,
    reviewReasons,
    marketSignals: [
      bucket.stockVarianceCount ? `오프라인·타 채널 판매 신호 ${bucket.stockVarianceCount}곳` : ""
    ].filter(Boolean),
    sampleCompanies: bucket.sampleCompanies.slice(0, 8)
  };
}

function adminRegionReviewMeta(status = "") {
  return {
    public_ready: { label: "공개 가능", tone: "good", statusKey: "public_ready", scoreFloor: 82, nextCycle: "주 1회 유지" },
    review_needed: { label: "검수 후 공개", tone: "watch", statusKey: "review_needed", scoreFloor: 68, nextCycle: "이번 주 검수" },
    collect_needed: { label: "보강 필요", tone: "hot", statusKey: "collect_needed", scoreCap: 58, nextCycle: "즉시 보강" },
    hold: { label: "보류", tone: "hot", statusKey: "collect_needed", scoreCap: 50, nextCycle: "보류 사유 재검토" }
  }[String(status || "").trim()] || null;
}

function regionReviewKey(value = "") {
  return String(value || "")
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}:_-]+/gu, "")
    .trim()
    .slice(0, 120);
}

function applyAdminRegionReviewsToOperations(ops = {}, master = {}) {
  const reviews = master.regionReviews || {};
  const histories = Array.isArray(master.regionReviewHistory) ? master.regionReviewHistory : [];
  const reviewValues = Object.values(reviews || {}).filter(Boolean);
  const regionLookupKeys = (region = {}) => {
    return [
      region.regionKey,
      regionReviewKey(region.regionLabel),
      regionReviewKey(`${region.provinceKey || ""}:${region.localityKey || ""}`),
      regionReviewKey(`${region.provinceLabel || ""}:${region.regionLabel || ""}`),
      regionReviewKey(`${region.provinceLabel || ""}:${region.localityLabel || ""}`)
    ].filter(Boolean);
  };
  const reviewFor = (region = {}) => {
    const keys = regionLookupKeys(region);
    const direct = keys.map((key) => reviews[key]).find(Boolean);
    if (direct) return direct;
    const labelKey = regionReviewKey(region.regionLabel);
    const provinceLabelKey = regionReviewKey(`${region.provinceLabel || ""}:${region.regionLabel || ""}`);
    return reviewValues.find((review) => {
      const reviewKeys = [
        review.regionKey,
        regionReviewKey(review.regionLabel),
        regionReviewKey(`${review.provinceLabel || ""}:${review.regionLabel || ""}`)
      ].filter(Boolean);
      return reviewKeys.some((key) => keys.includes(key))
        || (labelKey && reviewKeys.includes(labelKey))
        || (provinceLabelKey && reviewKeys.includes(provinceLabelKey));
    }) || null;
  };
  const regions = (ops.regions || []).map((region) => {
    const review = reviewFor(region);
    const historyKeys = regionLookupKeys(region);
    const regionHistory = histories
      .filter((row) => {
        const rowKeys = [
          row.regionKey,
          regionReviewKey(row.regionLabel),
          regionReviewKey(`${row.provinceLabel || ""}:${row.regionLabel || ""}`)
        ].filter(Boolean);
        return rowKeys.some((key) => historyKeys.includes(key));
      })
      .slice(-20);
    if (!review) return regionHistory.length ? { ...region, adminReviewHistory: regionHistory } : region;
    const meta = adminRegionReviewMeta(review.status);
    const score = Number(region.status?.score || 0);
    const nextScore = meta?.scoreFloor ? Math.max(score, meta.scoreFloor) : (meta?.scoreCap ? Math.min(score, meta.scoreCap) : score);
    const nextStatus = meta ? {
      ...(region.status || {}),
      key: meta.statusKey,
      label: meta.label,
      score: nextScore,
      adminOverride: true
    } : region.status;
    const nextMaintenance = {
      ...(region.maintenance || {}),
      preflightStatus: meta ? { key: review.status, label: meta.label, tone: meta.tone, adminOverride: true } : region.maintenance?.preflightStatus,
      nextCycle: meta?.nextCycle || region.maintenance?.nextCycle,
      adminReview: review
    };
    return {
      ...region,
      status: nextStatus,
      preflight: {
        ...(region.preflight || {}),
        status: meta ? { key: review.status, label: meta.label, tone: meta.tone, adminOverride: true } : region.preflight?.status,
        readinessScore: Math.max(Number(region.preflight?.readinessScore || 0), meta?.scoreFloor || 0)
      },
      maintenance: nextMaintenance,
      adminReview: review,
      adminReviewHistory: regionHistory
    };
  });
  const summary = { ...(ops.summary || {}) };
  summary.regionReviewCount = Object.keys(reviews).length;
  summary.adminPublicReadyRegionCount = regions.filter((region) => region.adminReview?.status === "public_ready").length;
  summary.adminReviewNeededRegionCount = regions.filter((region) => region.adminReview?.status === "review_needed").length;
  summary.adminCollectNeededRegionCount = regions.filter((region) => ["collect_needed", "hold"].includes(region.adminReview?.status)).length;
  summary.preflightReadyRegionCount = Math.max(Number(summary.preflightReadyRegionCount || 0), summary.adminPublicReadyRegionCount);
  summary.publicReadyRegionCount = Math.max(Number(summary.publicReadyRegionCount || 0), summary.adminPublicReadyRegionCount);
  return { ...ops, regions, summary };
}

function b2bRegionKeywordBases(value = "") {
  const raw = String(value || "").normalize("NFKC").trim();
  const compact = compactKeyword(raw);
  const stripped = compact
    .replace(/(글램핑장|글램핑|풀빌라|펜션|캠핑장|야영장|카라반|캠핑|숙소|리조트|호텔|모텔|민박)$/u, "")
    .trim();
  return [...new Set([raw, compact, stripped].filter((item) => item && item.length >= 2))];
}

function publicB2BRegionReviewCopy(review = null) {
  const status = String(review?.status || "").trim();
  if (!status) return null;
  const map = {
    public_ready: {
      status: "verified",
      label: "지역 기준 확인",
      tone: "good",
      headline: "사전 확인된 지역 기준으로 입지와 경쟁권을 해석합니다.",
      summary: "지역카드와 주요 표본 기준이 확인된 상태입니다. 예약율, 매출 표본, 검색수요를 함께 비교해도 되는 기준입니다.",
      sourceLabel: "확인된 지역 기준"
    },
    review_needed: {
      status: "review_needed",
      label: "기준 검토 중",
      tone: "watch",
      headline: "지역 기준은 연결됐지만 일부 표본 확인이 남아 있습니다.",
      summary: "입지 점수는 참고할 수 있으나, 예약율·매출 표본을 함께 보고 보수적으로 판단하는 것이 좋습니다.",
      sourceLabel: "검토 중인 지역 기준"
    },
    collect_needed: {
      status: "limited",
      label: "기준 보강 중",
      tone: "hot",
      headline: "지역 기준 보강이 필요한 상태입니다.",
      summary: "현재 입지 해석은 참고용입니다. 표본이 더 쌓인 뒤 예약율과 매출 비교를 다시 확인하세요.",
      sourceLabel: "보강 중인 지역 기준"
    },
    hold: {
      status: "limited",
      label: "기준 보류",
      tone: "hot",
      headline: "현재 지역 기준은 공개 판단을 보류한 상태입니다.",
      summary: "입지 점수보다 실제 예약율, 매출 표본, 노출 순위를 우선 확인하세요.",
      sourceLabel: "보류된 지역 기준"
    }
  };
  const copy = map[status];
  if (!copy) return null;
  return {
    ...copy,
    regionKey: regionReviewKey(review.regionKey),
    regionLabel: sanitizeMemberText(review.regionLabel, 80),
    provinceLabel: sanitizeMemberText(review.provinceLabel, 80),
    updatedAt: review.updatedAt || ""
  };
}

function publicB2BRegionReviewSummary(data = {}, master = {}) {
  const baseOps = data.adminRegionalOperations || buildRunRegionalOperations(data, new Date().toISOString());
  const ops = applyAdminRegionReviewsToOperations(baseOps, master);
  const reviewedRegions = (ops.regions || []).filter((region) => region.adminReview?.status);
  if (!reviewedRegions.length) return null;
  const run = data.run || {};
  const searchLabels = [
    run.keyword,
    run.label,
    ...(data.regions || []).map((region) => region.region || region.name || "")
  ].flatMap(b2bRegionKeywordBases);
  const candidateKeys = new Set();
  for (const label of searchLabels) {
    const classified = adminRegionClassification(label);
    [
      classified.regionKey,
      regionReviewKey(classified.regionLabel),
      regionReviewKey(`${classified.provinceLabel || ""}:${classified.regionLabel || ""}`),
      regionReviewKey(label)
    ].filter(Boolean).forEach((key) => candidateKeys.add(key));
  }
  const matched = reviewedRegions.find((region) => {
    const keys = [
      region.regionKey,
      regionReviewKey(region.regionLabel),
      regionReviewKey(`${region.provinceLabel || ""}:${region.regionLabel || ""}`)
    ].filter(Boolean);
    return keys.some((key) => candidateKeys.has(key));
  }) || reviewedRegions.find((region) => region.adminReview?.status === "public_ready") || reviewedRegions[0];
  const reviewCopy = publicB2BRegionReviewCopy(matched.adminReview);
  if (!reviewCopy) return null;
  return {
    ...reviewCopy,
    sampleRegionCount: reviewedRegions.length,
    basis: "region_review"
  };
}

function buildRegionalOperationsFromItems({ basis = "run", items = [], run = {}, collectedAt = "" } = {}) {
  const entities = new Map();
  for (const item of items) {
    const key = regionOpsEntityKey(item);
    const previous = entities.get(key) || {};
    entities.set(key, {
      ...previous,
      ...item,
      hasInventory: Boolean(previous.hasInventory || item.hasInventory || regionOpsHasReservationSample(item))
    });
  }

  const buckets = new Map();
  const outsideExposureItems = [];
  for (const item of entities.values()) {
    const actualRegion = regionOpsActualRegionText(item);
    const searchRegion = regionOpsSearchRegionText(item, run);
    const address = regionOpsAddress(item);
    const classification = adminRegionClassification(actualRegion || searchRegion || run.provinceLabel, address);
    const boundary = regionBoundaryInfo(searchRegion, actualRegion, address);
    const bucket = buckets.get(classification.regionKey) || createRegionalOpsBucket(classification);
    const companyKey = regionOpsEntityKey(item);
    const companyName = regionOpsItemName(item);
    const rank = Number(item.rank || item.bestRank || 0);
    const revenue = regionOpsRevenueValue(item);
    const reservationRate = regionOpsReservationRate(item);
    const flags = regionOpsInventoryFlags(item);
    const grade = regionOpsConfidenceGrade(item);
    const hasReservation = regionOpsHasReservationSample(item);
    const hasRevenue = revenue > 0;
    const manualCorrection = Boolean(
      item.manualCorrectionApplied
      || item.companyProfile?.manualCorrection
      || item.companyProfile?.inventory?.latest?.manualCorrectionApplied
    );
    const adminReviewStatus = String(item.companyProfile?.adminReview?.status || item.adminReview?.status || "").trim();
    const adminReview = Boolean(adminReviewStatus);
    const structuralBlocked = firstPositiveNumber(
      item.weeklyStructuralBlockedTotal,
      item.dayUseWeeklyStructuralBlockedTotal,
      item.companyProfile?.inventory?.latest?.salesSignal?.lodgingStructuralBlockedTotal,
      item.companyProfile?.inventory?.latest?.salesSignal?.dayUseStructuralBlockedTotal
    ) > 0;
    const offlineReservation = firstPositiveNumber(
      item.weeklyOfflineReservedTotal,
      item.dayUseWeeklyOfflineReservedTotal,
      item.companyProfile?.inventory?.latest?.salesSignal?.lodgingOfflineReservedTotal,
      item.companyProfile?.inventory?.latest?.salesSignal?.dayUseOfflineReservedTotal
    ) > 0;
    const couponSignal = naverCouponSignalFromItem({
      ...item,
      naverCouponNames: item.naverCouponNames
        || item.companyProfile?.inventory?.latest?.couponSignal?.names
        || item.companyProfile?.inventory?.latest?.salesSignal?.couponSignal?.names
        || "",
      naverCouponStatus: item.naverCouponStatus
        || item.companyProfile?.inventory?.latest?.couponSignal?.status
        || item.companyProfile?.inventory?.latest?.salesSignal?.couponSignal?.status
        || ""
    });
    const couponVisible = Boolean(couponSignal.named);

    bucket.companyKeys.add(companyKey);
    if (companyName) bucket.companyNames.add(companyName);
    bucket.exposureCount += 1;
    if (boundary.outside) bucket.outsideExposureCount += 1;
    else bucket.inRegionExposureCount += 1;
    if (hasReservation) bucket.reservationSampleCount += 1;
    if (hasRevenue) {
      bucket.revenueSampleCount += 1;
      bucket.revenueTotal += revenue;
    }
    if (["D", "E"].includes(grade)) bucket.lowConfidenceCount += 1;
    if (flags.includes("dynamic_capacity")) bucket.stockVarianceCount += 1;
    if (offlineReservation) bucket.offlineReservationCount += 1;
    if (structuralBlocked) bucket.structuralBlockedCount += 1;
    if (manualCorrection) bucket.manualCorrectionCount += 1;
    if (adminReview) {
      bucket.adminReviewCount += 1;
      bucket.reviewStatusCounts[adminReviewStatus] = Number(bucket.reviewStatusCounts[adminReviewStatus] || 0) + 1;
    }
    if (couponVisible) bucket.couponVisibleCount += 1;
    if (Number.isFinite(rank) && rank > 0) bucket.bestRank = bucket.bestRank ? Math.min(bucket.bestRank, rank) : rank;
    if (reservationRate !== null) {
      bucket.reservationRateSum += reservationRate;
      bucket.reservationRateCount += 1;
    }
    if (bucket.sampleCompanies.length < 12) {
      bucket.sampleCompanies.push({
        companyId: item.companyId || item.companyProfile?.companyId || "",
        name: companyName || "업체명 확인",
        rank: Number.isFinite(rank) && rank > 0 ? rank : null,
        addressRegion: actualRegion,
        searchRegion,
        boundaryStatus: boundary.status,
        boundaryLabel: boundary.label,
        reservationRate,
        revenue,
        confidenceGrade: grade || "",
        flags
      });
    }
    if (boundary.outside && outsideExposureItems.length < 30) {
      outsideExposureItems.push({
        companyId: item.companyId || item.companyProfile?.companyId || "",
        name: companyName || "업체명 확인",
        rank: Number.isFinite(rank) && rank > 0 ? rank : null,
        searchRegion,
        addressRegion: actualRegion,
        boundaryLabel: boundary.label,
        boundaryDetail: boundary.detail
      });
    }
    buckets.set(classification.regionKey, bucket);
  }

  const regions = [...buckets.values()]
    .map((bucket) => {
      bucket.companyCount = bucket.companyKeys.size;
      return finalizeRegionalOpsBucket(bucket);
    })
    .sort((a, b) => b.companyCount - a.companyCount || (a.bestRank || 9999) - (b.bestRank || 9999) || a.regionLabel.localeCompare(b.regionLabel, "ko"));
  const summary = {
    basis,
    regionCount: regions.length,
    companyCount: regions.reduce((sum, region) => sum + region.companyCount, 0),
    exposureCount: regions.reduce((sum, region) => sum + region.exposureCount, 0),
    outsideExposureCount: regions.reduce((sum, region) => sum + region.outsideExposureCount, 0),
    reservationSampleCount: regions.reduce((sum, region) => sum + region.reservationSampleCount, 0),
    revenueSampleCount: regions.reduce((sum, region) => sum + region.revenueSampleCount, 0),
    lowConfidenceCount: regions.reduce((sum, region) => sum + region.lowConfidenceCount, 0),
    manualCorrectionCount: regions.reduce((sum, region) => sum + region.manualCorrectionCount, 0),
    adminReviewCount: regions.reduce((sum, region) => sum + region.adminReviewCount, 0),
    reviewStatusCounts: regions.reduce((acc, region) => {
      for (const [status, count] of Object.entries(region.reviewStatusCounts || {})) {
        acc[status] = Number(acc[status] || 0) + Number(count || 0);
      }
      return acc;
    }, {}),
    publicReadyRegionCount: regions.filter((region) => region.status.key === "public_ready").length,
    reviewNeededRegionCount: regions.filter((region) => region.status.key === "review_needed").length,
    collectNeededRegionCount: regions.filter((region) => region.status.key === "collect_needed").length,
    preflightReadyRegionCount: regions.filter((region) => region.preflight?.status?.key === "ready").length,
    preflightReviewRegionCount: regions.filter((region) => region.preflight?.status?.key === "review").length,
    urgentMaintenanceRegionCount: regions.filter((region) => Number(region.maintenance?.maintenancePriority || 0) >= 80).length,
    weeklyMaintenanceRegionCount: regions.filter((region) => region.maintenance?.nextCycle === "주 1회 유지").length,
    maintenanceActionCount: regions.reduce((sum, region) => {
      const actions = Array.isArray(region.maintenance?.actions) ? region.maintenance.actions : [];
      return sum + actions.filter((action) => action.key !== "weekly_maintenance").length;
    }, 0)
  };
  return {
    schemaVersion: 2,
    generatedAt: new Date().toISOString(),
    basis,
    search: {
      runId: run.id || "",
      keyword: run.keyword || "",
      provinceKey: run.province || "",
      provinceLabel: run.provinceLabel || "",
      detailRankRanges: run.detailRankRanges || "",
      checkIn: run.checkIn || "",
      checkOut: run.checkOut || ""
    },
    summary,
    regions,
    outsideExposureItems,
    rules: [
      "실제 주소 지역을 우선 적용하고 없으면 수집 지역, 검색 기준 지역 순서로 분류합니다.",
      "검색 기준과 실제 소재 지역이 다르면 지역 밖 노출로 별도 집계합니다.",
      "예약 표본, 매출 표본, 수량 신뢰도, 관리자 보정 여부를 지역 공개 품질의 기초 지표로 저장하고 총량 변동은 오프라인·타 채널 판매 신호로 분리합니다."
    ]
  };
}

function buildRunRegionalOperations(data = {}, collectedAt = "") {
  const run = data.run || {};
  const items = [
    ...(data.ranking?.items || []),
    ...(data.availability?.items || [])
  ];
  return buildRegionalOperationsFromItems({ basis: "run", items, run, collectedAt });
}

function summarizeCompanyMasterRegionalOperations(companies = [], master = {}) {
  const items = companies.map((company) => {
    const latest = company.inventory?.latest || {};
    const signal = latest.salesSignal || {};
    const lodging = signal.lodging || {};
    const dayUse = signal.dayUse || {};
    return {
      companyId: company.companyId,
      companyProfile: company,
      name: company.primaryName,
      primaryName: company.primaryName,
      rank: company.bestRank,
      bestRank: company.bestRank,
      region: company.regions?.[0] || "",
      address: company.addresses?.[0] || "",
      weeklyTotalStock: lodging.totalSupply || null,
      weeklyTotalSoldOut: lodging.totalSold || null,
      weeklyAvgReservationRate: lodging.averageRate ?? null,
      weeklyBasisTotal: signal.lodgingBasisTotal || null,
      weeklyStructuralBlockedTotal: signal.lodgingStructuralBlockedTotal || null,
      weeklyOfflineReservedTotal: signal.lodgingOfflineReservedTotal || null,
      dayUseWeeklyTotalStock: dayUse.totalSupply || null,
      dayUseWeeklyTotalSoldOut: dayUse.totalSold || null,
      dayUseWeeklyAvgReservationRate: dayUse.averageRate ?? null,
      dayUseWeeklyBasisTotal: signal.dayUseBasisTotal || null,
      dayUseWeeklyStructuralBlockedTotal: signal.dayUseStructuralBlockedTotal || null,
      dayUseWeeklyOfflineReservedTotal: signal.dayUseOfflineReservedTotal || null,
      inventoryConfidenceGrade: latest.confidenceGrade || "",
      inventoryStructureFlags: latest.structureFlags || signal.structureFlags || [],
      manualCorrectionApplied: Boolean(company.manualCorrection || latest.manualCorrectionApplied),
      adminReview: company.adminReview || null
    };
  });
  return applyAdminRegionReviewsToOperations(
    buildRegionalOperationsFromItems({ basis: "company_master", items, run: {}, collectedAt: "" }),
    master
  );
}

function salesTargetRankScore(bestRank) {
  const rank = Number(bestRank);
  if (!Number.isFinite(rank) || rank <= 0) return 6;
  if (rank <= 5) return 20;
  if (rank <= 10) return 16;
  if (rank <= 20) return 12;
  return 7;
}

function companySalesTargetSignals(company = {}) {
  const latestInventory = company.inventory?.latest || {};
  const signal = latestInventory.salesSignal || {};
  const lodging = signal.lodging || {};
  const dayUse = signal.dayUse || {};
  const couponSignal = latestInventory.couponSignal || signal.couponSignal || {};
  const latestFlags = Array.isArray(latestInventory.structureFlags) ? latestInventory.structureFlags : [];
  const signalFlags = Array.isArray(signal.structureFlags) ? signal.structureFlags : [];
  const structureFlags = boundedUnique([
    ...latestFlags,
    ...signalFlags
  ], 12);
  const confidenceGrade = String(latestInventory.confidenceGrade || "").toUpperCase();
  const structureWeak = Boolean(
    signal.structureWeak ||
    (confidenceGrade && !["A", "B"].includes(confidenceGrade)) ||
    signal.groupedStock ||
    structureFlags.includes("grouped_range")
  );
  const stockVariance = Boolean(signal.stockVariance || structureFlags.includes("dynamic_capacity"));
  const bookingIdReused = Boolean(signal.bookingIdReused || structureFlags.includes("booking_id_reused"));
  const productNamingReview = Boolean(structureWeak || bookingIdReused || signal.groupedStock);
  const dayUseMissing = Boolean(signal.dayUseMissing && (lodging.totalSupply || lodging.days));
  const otaReviewNeeded = Boolean(structureWeak || bookingIdReused);
  const normalizedCouponSignal = naverCouponSignalFromItem({
    naverCouponStatus: couponSignal.status || signal.naverCouponStatus || "",
    naverCouponNames: couponSignal.names || signal.naverCouponNames || "",
    naverCouponChannel: couponSignal.channel || signal.naverCouponChannel || "",
    naverCouponDetail: couponSignal.detail || signal.naverCouponDetail || ""
  });
  const couponVisible = Boolean(
    signal.naverCouponVisible ||
    normalizedCouponSignal.visible
  );
  return {
    fridayWeak: Boolean(lodging.fridayWeak),
    sundayWeak: Boolean(lodging.sundayWeak),
    weekdayWeak: Boolean(lodging.weekdayWeak),
    dayUseMissing,
    structureWeak,
    stockVariance,
    bookingIdReused,
    productNamingReview,
    otaReviewNeeded,
    couponVisible,
    couponNames: normalizedCouponSignal.names,
    couponStatus: normalizedCouponSignal.status,
    couponChannel: normalizedCouponSignal.channel,
    couponDetail: normalizedCouponSignal.detail,
    lodgingRate: lodging.averageRate ?? null,
    dayUseRate: dayUse.averageRate ?? null,
    fridayRate: lodging.fridayRate ?? null,
    saturdayRate: lodging.saturdayRate ?? null,
    sundayRate: lodging.sundayRate ?? null,
    weekdayRate: lodging.weekdayRate ?? null,
    lodgingDays: lodging.days || 0,
    dayUseDays: dayUse.days || 0
  };
}

function companySalesTargetSignalReasons(signals = {}) {
  const reasons = [];
  const tags = [];
  const scoreParts = [];
  const add = (flag, score, tag, reason) => {
    if (!flag) return;
    scoreParts.push(score);
    tags.push(tag);
    reasons.push(reason);
  };
  add(signals.fridayWeak, 8, "금요일 약함", "토요일 대비 금요일 판매 공백이 보여 금요일 상품/가격 개선 여지");
  add(signals.sundayWeak, 8, "일요일 약함", "주말 이후 일요일 판매가 약해 연박/퇴실일 상품 개선 여지");
  add(signals.weekdayWeak, 5, "평일 약함", "월~목 평균 판매가 낮아 평일 패키지/타깃 보완 여지");
  add(signals.dayUseMissing, 5, "당일상품 공백", "데이유즈/캠프닉 확인 수량이 없어 당일상품 확장 검토");
  add(signals.structureWeak, 6, "수량구조 확인", "객실 수량 구조가 흔들려 총량/상품 단위 검증 필요");
  add(signals.stockVariance, 5, "오프라인 판매 신호", "날짜별 총량 차이는 오프라인·타 채널 판매 가능성으로 분석에 반영");
  add(signals.bookingIdReused, 5, "예약ID 확인", "예약ID 또는 상품 구조 재사용 가능성이 있어 네이버 상품 구조 재확인 필요");
  add(signals.productNamingReview, 4, "상품명 검토", "네이버 예약 상품명/구성이 고객 관점에서 재정리될 여지");
  add(signals.otaReviewNeeded, 4, "OTA 확인", "판단이 흔들리는 업체로 OTA/채널 비교 확인 필요");
  add(signals.couponVisible, 3, "쿠폰 노출", `네이버 쿠폰 노출${signals.couponNames ? `(${signals.couponNames})` : ""}이 있어 가격/프로모션 전략 접근 가능`);
  return {
    score: scoreParts.reduce((sum, value) => sum + Number(value || 0), 0),
    tags: boundedUnique(tags, 8),
    reasons: boundedUnique(reasons, 8)
  };
}

function companyAdminReviewMeta(status) {
  return {
    confirmed: { label: "확인 완료", category: null, scoreDelta: 6, tag: "관리자 확인" },
    check_needed: { label: "확인 필요", category: "verify", scoreFloor: 45, tag: "확인 필요" },
    recrawl_needed: { label: "재수집 필요", category: "verify", scoreFloor: 50, tag: "재수집 필요" },
    contact_ready: { label: "컨택 가능", category: "contact", scoreFloor: 72, tag: "컨택 가능" },
    hold: { label: "보류", category: "observe", scoreCap: 50, tag: "보류" },
    exclude: { label: "제외", category: "exclude", scoreSet: 0, tag: "관리자 제외" },
    manual_needed: { label: "보정 필요", category: "verify", scoreFloor: 55, tag: "보정 필요" }
  }[status] || null;
}

function companySalesContactMeta(status) {
  return {
    not_contacted: { label: "미컨택", tone: "todo", order: 1 },
    first_contacted: { label: "1차 컨택", tone: "progress", order: 2 },
    waiting_reply: { label: "답변 대기", tone: "wait", order: 3 },
    interested: { label: "관심 있음", tone: "good", order: 4 },
    high_potential: { label: "계약 가능성 높음", tone: "strong", order: 5 },
    hold: { label: "보류", tone: "hold", order: 6 },
    excluded: { label: "제외", tone: "bad", order: 7 }
  }[status] || null;
}

function companySalesResponseMeta(status) {
  return {
    not_recorded: { label: "반응 미기록", tone: "todo", score: 0 },
    no_response: { label: "무응답", tone: "wait", score: -8 },
    replied: { label: "답변 있음", tone: "progress", score: 10 },
    requested_materials: { label: "자료 요청", tone: "good", score: 18 },
    meeting_scheduled: { label: "미팅 예정", tone: "strong", score: 28 },
    low_interest: { label: "관심 낮음", tone: "hold", score: -18 },
    price_rejected: { label: "가격 거절", tone: "bad", score: -16 },
    contract_review: { label: "계약 검토", tone: "strong", score: 34 },
    contract_excluded: { label: "계약 제외", tone: "bad", score: -45 }
  }[status] || null;
}

function companySalesResponseReasonMeta(reason) {
  return {
    none: { label: "사유 미기록", tone: "todo" },
    price_issue: { label: "가격 문제", tone: "bad" },
    ops_mismatch: { label: "운영 방식 불일치", tone: "hold" },
    using_ota: { label: "OTA 사용 중", tone: "progress" },
    direct_booking_pref: { label: "직접 예약 선호", tone: "wait" },
    low_room_count: { label: "객실 수 부족", tone: "hold" },
    after_peak: { label: "성수기 이후 재논의", tone: "progress" },
    needs_owner_review: { label: "대표 검토 필요", tone: "good" },
    product_fit: { label: "상품 적합", tone: "strong" },
    offline_booking_high: { label: "오프라인 예약 높음", tone: "good" }
  }[reason] || null;
}

function companyTargetCategoryLabelForServer(category) {
  return {
    contact: "컨택 후보",
    observe: "관찰 후보",
    verify: "검증 후보",
    benchmark: "벤치마크",
    exclude: "제외 후보"
  }[category] || "관찰 후보";
}

function companySalesTargetProfile(company = {}) {
  const layerType = company.exposureLayer?.type || "unknown";
  const scoreParts = [];
  const reasons = [];
  const adminTags = [];
  let category = "exclude";
  let categoryLabel = "제외 후보";

  if (layerType === "local_only") {
    scoreParts.push(48);
    reasons.push("로컬 키워드에는 노출되지만 광역 키워드 노출은 미확인");
    category = "contact";
    categoryLabel = "컨택 후보";
  } else if (layerType === "company_only") {
    scoreParts.push(34);
    reasons.push("업체명 검색으로만 확인되어 키워드 노출 구조 검증 필요");
    category = "observe";
    categoryLabel = "관찰 후보";
  } else if (layerType === "local_match_pending") {
    scoreParts.push(24);
    reasons.push("광역 노출 업체로 로컬 매칭 수집이 먼저 필요");
    category = "verify";
    categoryLabel = "검증 후보";
  } else if (layerType === "regional_local") {
    scoreParts.push(10);
    reasons.push("광역과 로컬에 함께 노출되는 권역 강자");
    category = "benchmark";
    categoryLabel = "벤치마크";
  }

  const rankScore = salesTargetRankScore(company.bestRank);
  scoreParts.push(rankScore);
  if (company.bestRank) reasons.push(`최고 노출 ${company.bestRank}위`);

  const localKeywordCount = (company.keywords || []).filter((row) => row.layer?.type === "local").length;
  const regionalKeywordCount = (company.keywords || []).filter((row) => row.layer?.type === "regional").length;
  if (localKeywordCount) {
    scoreParts.push(Math.min(12, localKeywordCount * 4));
    reasons.push(`로컬 키워드 ${localKeywordCount}개 확인`);
  }
  if (regionalKeywordCount) {
    reasons.push(`광역 키워드 ${regionalKeywordCount}개 확인`);
  }

  if (manualCorrectionHasValue(company.manualCorrection)) {
    scoreParts.push(4);
    reasons.push("수동 보정값 보유");
  }
  if (company.identityConfidence?.level === "certain" || company.identityConfidence?.level === "high") {
    scoreParts.push(6);
    reasons.push(company.identityConfidence.reason || "고유키 신뢰도 높음");
  }

  const latestInventory = company.inventory?.latest || {};
  if (latestInventory.structureLabel) reasons.push(`수량 구조: ${latestInventory.structureLabel}`);
  if (latestInventory.confidenceGrade && !["A", "B"].includes(String(latestInventory.confidenceGrade).toUpperCase())) {
    scoreParts.push(5);
    reasons.push("수량 구조 검증 여지");
  }
  const signals = companySalesTargetSignals(company);
  const signalProfile = companySalesTargetSignalReasons(signals);
  if (signalProfile.score) scoreParts.push(signalProfile.score);
  reasons.push(...signalProfile.reasons);
  const adminReview = company.adminReview || null;
  const adminMeta = companyAdminReviewMeta(adminReview?.status);
  if (adminMeta?.scoreDelta) scoreParts.push(adminMeta.scoreDelta);
  if (adminMeta?.tag) adminTags.push(adminMeta.tag);
  if (adminMeta?.label) reasons.unshift(`관리자 검증: ${adminMeta.label}`);

  let score = Math.min(100, Math.max(0, Math.round(scoreParts.reduce((sum, value) => sum + Number(value || 0), 0))));
  if (category === "contact" && score < 58) {
    category = "observe";
    categoryLabel = "관찰 후보";
  }
  if (category === "benchmark") score = Math.min(score, 45);
  if (category === "verify") score = Math.min(score, 55);
  if (adminMeta?.category) {
    category = adminMeta.category;
    categoryLabel = companyTargetCategoryLabelForServer(category);
  }
  if (Number.isFinite(adminMeta?.scoreSet)) score = adminMeta.scoreSet;
  if (Number.isFinite(adminMeta?.scoreCap)) score = Math.min(score, adminMeta.scoreCap);
  if (Number.isFinite(adminMeta?.scoreFloor)) score = Math.max(score, adminMeta.scoreFloor);

  return {
    ...company,
    salesTarget: {
      score,
      category,
      categoryLabel,
      signals,
      priorityTags: boundedUnique([...adminTags, ...signalProfile.tags], 8),
      reasons: boundedUnique(reasons, 8),
      recommendation: category === "contact"
        ? "광역 진입 여지가 있는 로컬 전용 업체로 우선 컨택"
        : category === "verify"
          ? "주소/지역 기준 로컬 키워드 수집 후 재판정"
          : category === "benchmark"
            ? "상품/리뷰/가격 벤치마크 대상으로 관찰"
            : "추가 수집 후 관찰"
    }
  };
}

function summarizeCompanySalesTargets(companies = []) {
  const profiled = companies.map((company) => company.salesTarget ? company : companySalesTargetProfile(company));
  const byCategory = (category) => profiled
    .filter((company) => company.salesTarget.category === category)
    .sort((a, b) => (b.salesTarget.score || 0) - (a.salesTarget.score || 0) || (a.bestRank || 9999) - (b.bestRank || 9999));
  const contactCandidates = byCategory("contact");
  const observeCandidates = byCategory("observe");
  const verificationQueue = byCategory("verify");
  const benchmarkCompanies = byCategory("benchmark");
  return {
    totalCompanies: profiled.length,
    contactCandidateCount: contactCandidates.length,
    observeCandidateCount: observeCandidates.length,
    verificationQueueCount: verificationQueue.length,
    benchmarkCount: benchmarkCompanies.length,
    topTargets: contactCandidates.slice(0, 20),
    observeCandidates: observeCandidates.slice(0, 12),
    verificationQueue: verificationQueue.slice(0, 12),
    benchmarkCompanies: benchmarkCompanies.slice(0, 12)
  };
}

function findCompanyRecordForEntity(master = {}, entity = {}) {
  const sourceKeys = entity.sourceKeys || [];
  const matchedId = sourceKeys.map((key) => master.sourceIndex?.[key]).find(Boolean);
  if (matchedId && master.companies?.[matchedId]) return master.companies[matchedId];
  const fallbackId = entity.placeId
    ? `cmp_place_${entity.placeId}`
    : `cmp_${stableHash([entity.nameKey, entity.addressKey, entity.regionKey, entity.bookingBusinessId].filter(Boolean).join("|"))}`;
  return master.companies?.[fallbackId] || null;
}

async function applyCompanyMasterOverridesForRun(data, collectedAt = "") {
  const master = await readCompanyMaster();
  const run = data?.run || {};
  const keywordKey = compactKeyword(run.keyword || run.label || "").toLowerCase();
  const items = data?.availability?.items || [];
  let matched = 0;
  let corrected = 0;
  for (let index = 0; index < items.length; index += 1) {
    const entity = companyEntityFromItem(items[index], run, collectedAt);
    if (!entity.nameKey || !entity.sourceKeys.length) continue;
    const company = findCompanyRecordForEntity(master, entity);
    if (!company) continue;
    matched += 1;
    const correctedItem = applyCompanyMasterIdentity(applyCompanyManualCorrection(items[index], company), company);
    if (correctedItem.manualCorrectionApplied) corrected += 1;
    items[index] = {
      ...correctedItem,
      companyId: company.companyId,
      companyProfile: companyRecordSummary(company, keywordKey)
    };
  }
  return {
    applied: matched,
    corrected,
    source: "company_master",
    updatedAt: master.updatedAt || ""
  };
}

function applyCompanyMasterIdentity(item = {}, company = {}) {
  if (!company) return item;
  const regions = companyRegionsWithManualCorrection(company);
  return {
    ...item,
    name: company.primaryName || item.name || "",
    region: regions.find(Boolean) || item.region || "",
    address: (company.addresses || []).find(Boolean) || item.address || ""
  };
}

function applyCompanyManualCorrection(item, company) {
  const correction = company?.manualCorrection;
  const projectedItem = applyInventoryEvidence(withCompanyInventoryCapacityRecord({
    ...item, companyManualCorrection: correction || null, manualCorrectionApplied: false
  }, company));
  if (!manualCorrectionHasValue(correction)) return projectedItem;
  const correctionMeta = sanitizeManualCorrectionMeta(correction);
  const next = {
    ...projectedItem,
    companyManualCorrection: correction,
    manualCorrectionApplied: false,
    rawWeeklyBasisTotal: item.rawWeeklyBasisTotal ?? item.weeklyBasisTotal ?? null,
    rawNightTotalStock: item.rawNightTotalStock ?? item.nightTotalStock ?? item.totalRooms ?? null,
    rawDayUseWeeklyBasisTotal: item.rawDayUseWeeklyBasisTotal ?? item.dayUseWeeklyBasisTotal ?? null,
    rawDayUseTotalStock: item.rawDayUseTotalStock ?? item.dayUseTotalStock ?? null
  };
  const lodgingBasis = manualCorrectionLodgingBasisTotal(correction);
  const dayUseBasis = Number(correction.dayUseBasisTotal);
  if (Number.isFinite(lodgingBasis) && lodgingBasis > 0) {
    const operating = Math.round(lodgingBasis);
    const candidate = maxPositiveNumber(item.weeklyBasisTotal, item.weeklyMaxTotal, operating) || operating;
    const structural = Math.max(0, candidate - operating);
    next.weeklyBasisTotal = projectedItem.inventoryEvidence?.version >= 4 ? projectedItem.weeklyBasisTotal : operating;
    next.weeklyOperatingTotal = projectedItem.inventoryEvidence?.version >= 4 ? projectedItem.weeklyOperatingTotal : operating;
    next.weeklyStructuralBlockedTotal = projectedItem.inventoryEvidence?.version >= 4 ? projectedItem.weeklyStructuralBlockedTotal : (structural || null);
    next.weeklyStockBasisType = projectedItem.inventoryEvidence?.version >= 4 ? projectedItem.weeklyStockBasisType : (structural ? "manual_operating_reduced" : "manual_operating");
    next.weeklyBasisRule = projectedItem.inventoryEvidence?.version >= 4 ? projectedItem.weeklyBasisRule : stockBasisRule(item.weeklyBasisRule || "", candidate, operating, structural, item.weeklyOfflineReservedTotal, "개");
    next.nightTotalStock = operating;
    next.totalRooms = operating;
    next.manualLodgingBasisTotal = operating;
    next.manualCorrectionApplied = true;
  }
  if (Number.isFinite(dayUseBasis) && dayUseBasis > 0) {
    const operating = Math.round(dayUseBasis);
    const candidate = maxPositiveNumber(item.dayUseWeeklyBasisTotal, item.dayUseWeeklyMaxTotal, operating) || operating;
    const structural = Math.max(0, candidate - operating);
    next.dayUseWeeklyBasisTotal = projectedItem.inventoryEvidence?.version >= 4 ? projectedItem.dayUseWeeklyBasisTotal : operating;
    next.dayUseWeeklyOperatingTotal = operating;
    next.dayUseWeeklyStructuralBlockedTotal = projectedItem.inventoryEvidence?.version >= 4 ? projectedItem.dayUseWeeklyStructuralBlockedTotal : (structural || null);
    next.dayUseWeeklyStockBasisType = projectedItem.inventoryEvidence?.version >= 4 ? projectedItem.dayUseWeeklyStockBasisType : (structural ? "manual_operating_reduced" : "manual_operating");
    next.dayUseWeeklyBasisRule = projectedItem.inventoryEvidence?.version >= 4 ? projectedItem.dayUseWeeklyBasisRule : stockBasisRule(item.dayUseWeeklyBasisRule || "", candidate, operating, structural, item.dayUseWeeklyOfflineReservedTotal, "회", "데이유즈/캠프닉");
    next.dayUseTotalStock = operating;
    next.manualDayUseBasisTotal = operating;
    next.manualCorrectionApplied = true;
  }
  if (correctionMeta.facilityTags.length) next.manualFacilityTags = correctionMeta.facilityTags;
  if (correctionMeta.otaChannels.length) next.manualOtaChannels = correctionMeta.otaChannels;
  if (correctionMeta.naverBookingStatus) next.manualNaverBookingStatus = correctionMeta.naverBookingStatus;
  if (correctionMeta.couponVisible || correctionMeta.couponNames) {
    next.naverCouponStatus = correctionMeta.couponVisible === "hidden" ? "미노출" : "있음";
    next.naverCouponNames = correctionMeta.couponNames || next.naverCouponNames || "";
    next.naverCouponChannel = "관리자 보정";
    next.naverCouponDetail = correctionMeta.couponNote || (correctionMeta.couponNames ? `관리자 확인 쿠폰: ${correctionMeta.couponNames}` : "관리자 확인 쿠폰 노출");
  }
  return next;
}

function companyIdentityConfidence(company = {}) {
  if ((company.placeIds || []).length) {
    return { level: "certain", label: "확실", reason: "네이버 place_id 기준" };
  }
  if ((company.bookingBusinessIds || []).length) {
    return { level: "high", label: "높음", reason: "네이버 예약ID 기준" };
  }
  if ((company.addresses || []).length) {
    return { level: "medium", label: "보통", reason: "업체명+주소 기준" };
  }
  return { level: "review", label: "검토 필요", reason: "업체명+지역 보조 기준" };
}

function upsertCompanyRecord(master, entity) {
  const sourceKeys = entity.sourceKeys || [];
  const matchedIds = boundedUnique(sourceKeys.map((key) => master.sourceIndex[key]).filter(Boolean), 10);
  let companyId = matchedIds[0];
  if (!companyId) {
    companyId = entity.placeId
      ? `cmp_place_${entity.placeId}`
      : `cmp_${stableHash([entity.nameKey, entity.addressKey, entity.regionKey, entity.bookingBusinessId].filter(Boolean).join("|"))}`;
  }
  let company = master.companies[companyId];
  if (!company) {
    company = createCompanyRecord(companyId, entity);
    master.companies[companyId] = company;
  }
  if (matchedIds.length > 1) {
    company.duplicateNotes = [
      ...(company.duplicateNotes || []),
      {
        at: entity.collectedAt,
        reason: "하나의 수집 업체가 여러 기존 companyId와 연결됨",
        matchedIds
      }
    ].slice(-20);
  }
  const replacesLatestRun = !company.lastSeenAt
    || String(entity.collectedAt || "").localeCompare(String(company.lastSeenAt || "")) >= 0;
  company.lastSeenAt = [company.lastSeenAt, entity.collectedAt].filter(Boolean).sort().at(-1) || entity.collectedAt;
  if (replacesLatestRun) company.lastRunId = entity.runId || company.lastRunId;
  mergeCompanyFieldArrays(company, entity);
  updateCompanySourceStats(company, entity);
  updateCompanyCollectionRoute(company, entity);
  upsertCompanyKeywordExposure(company, entity);
  updateCompanyChannelObservation(company, entity);
  const route = entity.collectionDbRoute || collectionDbRouteProfile(entity.collectionPurpose, entity.collectionProfile);
  if (route.appliesInventory && entity.hasInventoryEvidence !== false) updateCompanyInventory(company, entity);
  if (route.appliesDemandLocation) updateCompanyDemandSignals(company, entity);
  for (const key of sourceKeys) master.sourceIndex[key] = companyId;
  return company;
}

function mergeCompanyKeyword(targetKeyword = {}, sourceKeyword = {}) {
  const runsById = new Map();
  for (const row of [...(targetKeyword.runs || []), ...(sourceKeyword.runs || [])]) {
    if (!row?.runId) continue;
    runsById.set(row.runId, { ...(runsById.get(row.runId) || {}), ...row });
  }
  const runs = [...runsById.values()]
    .sort((a, b) => String(b.collectedAt || "").localeCompare(String(a.collectedAt || "")))
    .slice(0, 80);
  const ranks = runs.map((row) => Number(row.rank)).filter((rank) => Number.isFinite(rank) && rank > 0);
  const latest = runs[0] || {};
  return {
    ...targetKeyword,
    ...sourceKeyword,
    keyword: targetKeyword.keyword || sourceKeyword.keyword || "",
    keywordKey: targetKeyword.keywordKey || sourceKeyword.keywordKey || "",
    firstSeenAt: [targetKeyword.firstSeenAt, sourceKeyword.firstSeenAt].filter(Boolean).sort()[0] || "",
    lastSeenAt: [targetKeyword.lastSeenAt, sourceKeyword.lastSeenAt].filter(Boolean).sort().at(-1) || "",
    bestRank: ranks.length ? Math.min(...ranks) : null,
    latestRank: latest.rank || null,
    latestRunId: latest.runId || "",
    keywordLayer: targetKeyword.keywordLayer || sourceKeyword.keywordLayer || latest.keywordLayer || "",
    keywordLayerLabel: targetKeyword.keywordLayerLabel || sourceKeyword.keywordLayerLabel || latest.keywordLayerLabel || "",
    searchIntent: targetKeyword.searchIntent || sourceKeyword.searchIntent || latest.searchIntent || "",
    searchRegion: targetKeyword.searchRegion || sourceKeyword.searchRegion || latest.searchRegion || "",
    searchScope: targetKeyword.searchScope || sourceKeyword.searchScope || latest.searchScope || "",
    searchScopeLabel: targetKeyword.searchScopeLabel || sourceKeyword.searchScopeLabel || latest.searchScopeLabel || "",
    provinceKey: targetKeyword.provinceKey || sourceKeyword.provinceKey || latest.provinceKey || "",
    runCount: runs.length,
    runs
  };
}

function mergeCompanyInventory(targetInventory = {}, sourceInventory = {}) {
  const targetLatest = targetInventory.latest || {};
  const sourceLatest = sourceInventory.latest || {};
  const sourceIsNewer = String(sourceLatest.collectedAt || "").localeCompare(String(targetLatest.collectedAt || "")) > 0;
  const newestLatest = sourceIsNewer ? sourceLatest : targetLatest;
  const olderLatest = sourceIsNewer ? targetLatest : sourceLatest;
  const mergedLatest = {
    ...newestLatest,
    productSnapshot: mergeCompanyProductSnapshots(olderLatest.productSnapshot, newestLatest.productSnapshot)
  };
  const merged = {
    latest: mergedLatest,
    structureCounts: { ...(targetInventory.structureCounts || {}) },
    confidenceCounts: { ...(targetInventory.confidenceCounts || {}) },
    runIds: boundedUnique([...(targetInventory.runIds || []), ...(sourceInventory.runIds || [])], 120),
    snapshots: mergeInventorySnapshots([
      targetInventory.latest,
      sourceInventory.latest,
      targetInventory.previousLatest,
      sourceInventory.previousLatest,
      ...(targetInventory.snapshots || []),
      ...(sourceInventory.snapshots || [])
    ])
  };
  for (const [key, count] of Object.entries(sourceInventory.structureCounts || {})) {
    merged.structureCounts[key] = (merged.structureCounts[key] || 0) + Number(count || 0);
  }
  for (const [key, count] of Object.entries(sourceInventory.confidenceCounts || {})) {
    merged.confidenceCounts[key] = (merged.confidenceCounts[key] || 0) + Number(count || 0);
  }
  merged.previousLatest = merged.snapshots.find((row) => (row.runId || row.collectedAt) !== (merged.latest?.runId || merged.latest?.collectedAt)) || null;
  return merged;
}

function mergeCompanyRecords(master, companyIds = [], candidateKey = "") {
  const ids = boundedUnique(companyIds, 20).filter((id) => master.companies?.[id]);
  if (ids.length < 2) {
    const error = new Error("병합할 업체를 2개 이상 선택해야 합니다.");
    error.statusCode = 400;
    throw error;
  }
  const targetId = ids[0];
  const target = master.companies[targetId];
  for (const sourceId of ids.slice(1)) {
    const source = master.companies[sourceId];
    if (!source) continue;
    target.aliases = boundedUnique([...(target.aliases || []), ...(source.aliases || []), source.primaryName], 40);
    target.placeIds = boundedUnique([...(target.placeIds || []), ...(source.placeIds || [])], 30);
    target.bookingBusinessIds = boundedUnique([...(target.bookingBusinessIds || []), ...(source.bookingBusinessIds || [])], 30);
    target.lodgingTypes = boundedUnique([...(target.lodgingTypes || []), ...(source.lodgingTypes || [])], 20);
    target.regions = boundedUnique([...(target.regions || []), ...(source.regions || [])], 30);
    target.addresses = boundedUnique([...(target.addresses || []), ...(source.addresses || [])], 30);
    target.urls = boundedUnique([...(target.urls || []), ...(source.urls || [])], 40);
    target.runIds = boundedUnique([...(target.runIds || []), ...(source.runIds || [])], 160);
    target.sourceRoles = boundedUnique([...(target.sourceRoles || []), ...(source.sourceRoles || [])], 8);
    target.collectionSources = boundedUnique([...(target.collectionSources || []), ...(source.collectionSources || [])], 16);
    target.sourceStats = { ...(target.sourceStats || {}) };
    for (const [sourceKey, sourceStat] of Object.entries(source.sourceStats || {})) {
      const currentStat = target.sourceStats[sourceKey] || {};
      const runIds = boundedUnique([...(currentStat.runIds || []), ...(sourceStat.runIds || [])], 120);
      target.sourceStats[sourceKey] = {
        ...currentStat,
        ...sourceStat,
        firstSeenAt: [currentStat.firstSeenAt, sourceStat.firstSeenAt].filter(Boolean).sort()[0] || currentStat.firstSeenAt || sourceStat.firstSeenAt || "",
        lastSeenAt: [currentStat.lastSeenAt, sourceStat.lastSeenAt].filter(Boolean).sort().at(-1) || currentStat.lastSeenAt || sourceStat.lastSeenAt || "",
        runIds,
        runCount: runIds.length,
        observationCount: Number(currentStat.observationCount || 0) + Number(sourceStat.observationCount || 0),
        keywords: boundedUnique([...(currentStat.keywords || []), ...(sourceStat.keywords || [])], 60)
      };
    }
    target.firstSeenAt = [target.firstSeenAt, source.firstSeenAt].filter(Boolean).sort()[0] || target.firstSeenAt || "";
    target.lastSeenAt = [target.lastSeenAt, source.lastSeenAt].filter(Boolean).sort().at(-1) || target.lastSeenAt || "";
    target.keywords = target.keywords || {};
    for (const [keywordKey, sourceKeyword] of Object.entries(source.keywords || {})) {
      target.keywords[keywordKey] = mergeCompanyKeyword(target.keywords[keywordKey], sourceKeyword);
    }
    target.inventory = mergeCompanyInventory(target.inventory || {}, source.inventory || {});
    if (!manualCorrectionHasValue(target.manualCorrection) && manualCorrectionHasValue(source.manualCorrection)) {
      target.manualCorrection = source.manualCorrection;
    }
    target.channelExposures = mergeCompanyChannelExposures(target.channelExposures || {}, source.channelExposures || source.channelExposure || {});
    const targetObservation = sanitizeNaverChannelObservation(target.naverChannelObservation || {});
    const sourceObservation = sanitizeNaverChannelObservation(source.naverChannelObservation || {});
    const targetObservationTime = Date.parse(targetObservation?.observedAt || "") || 0;
    const sourceObservationTime = Date.parse(sourceObservation?.observedAt || "") || 0;
    if (!targetObservation || (sourceObservation && sourceObservationTime >= targetObservationTime)) {
      target.naverChannelObservation = sourceObservation;
    }
    const observationsByKey = new Map();
    for (const row of [
      ...(target.naverChannelObservationHistory || []),
      ...(source.naverChannelObservationHistory || [])
    ]) {
      const normalized = sanitizeNaverChannelObservation(row);
      if (!normalized) continue;
      observationsByKey.set([normalized.runId, normalized.observedAt, normalized.status, normalized.evidenceUrl].join("|"), normalized);
    }
    target.naverChannelObservationHistory = [...observationsByKey.values()]
      .sort((a, b) => String(a.observedAt || "").localeCompare(String(b.observedAt || "")))
      .slice(-40);
    target.channelExposureHistory = [
      ...(target.channelExposureHistory || []),
      ...(source.channelExposureHistory || [])
    ]
      .sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")))
      .slice(-80);
    const latestAdminProfile = [target.adminProfile, source.adminProfile]
      .filter(Boolean)
      .sort((a, b) => String(a.updatedAt || "").localeCompare(String(b.updatedAt || "")))
      .at(-1);
    if (latestAdminProfile) target.adminProfile = latestAdminProfile;
    target.adminProfileHistory = [
      ...(target.adminProfileHistory || []),
      ...(source.adminProfileHistory || [])
    ]
      .sort((a, b) => String(a.at || a.updatedAt || "").localeCompare(String(b.at || b.updatedAt || "")))
      .slice(-50);
    target.manualCorrectionHistory = [
      ...(target.manualCorrectionHistory || []),
      ...(source.manualCorrectionHistory || [])
    ]
      .sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")));
    target.manualCorrectionRevision = Math.max(target.manualCorrectionRevision || 0, source.manualCorrectionRevision || 0) + 1;
    if (!target.adminReview && source.adminReview) {
      target.adminReview = source.adminReview;
    }
    target.adminReviewHistory = [
      ...(target.adminReviewHistory || []),
      ...(source.adminReviewHistory || [])
    ]
      .sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")))
      .slice(-50);
    const latestSalesContact = [target.salesContact, source.salesContact]
      .filter(Boolean)
      .sort((a, b) => String(a.updatedAt || "").localeCompare(String(b.updatedAt || "")))
      .at(-1);
    if (latestSalesContact) target.salesContact = latestSalesContact;
    target.salesContactHistory = [
      ...(target.salesContactHistory || []),
      ...(source.salesContactHistory || [])
    ]
      .sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")))
      .slice(-80);
    target.duplicateNotes = [
      ...(target.duplicateNotes || []),
      {
        at: new Date().toISOString(),
        reason: "관리자 병합",
        mergedCompanyId: sourceId,
        candidateKey
      },
      ...(source.duplicateNotes || [])
    ].slice(-40);
    for (const [sourceKey, indexedCompanyId] of Object.entries(master.sourceIndex || {})) {
      if (indexedCompanyId === sourceId) master.sourceIndex[sourceKey] = targetId;
    }
    delete master.companies[sourceId];
  }
  if (candidateKey) master.duplicateResolutions[candidateKey] = `merged:${targetId}`;
  return target;
}

async function resolveCompanyMasterDuplicate(...args) {
  return sharedWrite(() => resolveCompanyMasterDuplicateUnlocked(...args));
}

async function resolveCompanyMasterDuplicateUnlocked(payload = {}) {
  const action = String(payload.action || "").trim();
  const candidateKey = String(payload.candidateKey || "").trim();
  const companyIds = Array.isArray(payload.companyIds) ? payload.companyIds.map((value) => String(value || "").trim()) : [];
  const master = await readCompanyMaster();
  if (action === "separate") {
    if (!candidateKey) {
      const error = new Error("분리 유지할 후보 키가 없습니다.");
      error.statusCode = 400;
      throw error;
    }
    master.duplicateResolutions[candidateKey] = "separate";
    await writeCompanyMaster(master);
    return { ...(await summarizeCompanyMaster()), resolved: { action, candidateKey } };
  }
  if (action === "merge") {
    const target = mergeCompanyRecords(master, companyIds, candidateKey);
    await writeCompanyMaster(master);
    return { ...(await summarizeCompanyMaster()), resolved: { action, candidateKey, companyId: target.companyId } };
  }
  const error = new Error("지원하지 않는 중복 처리 방식입니다.");
  error.statusCode = 400;
  throw error;
}

async function saveCompanyManualCorrection(...args) {
  return sharedWrite(() => saveCompanyManualCorrectionUnlocked(...args));
}

async function saveCompanyManualCorrectionUnlocked(payload = {}) {
  const companyId = String(payload.companyId || "").trim();
  const master = await readCompanyMaster();
  const company = master.companies?.[companyId];
  if (!company) {
    const error = new Error("수동 보정할 업체를 찾지 못했습니다.");
    error.statusCode = 404;
    throw error;
  }
  if (Object.hasOwn(payload, 'expectedRevision') && payload.expectedRevision !== (company.manualCorrectionRevision || 0)) {
    throw Object.assign(new Error('다른 화면에서 업체 검수값을 수정했습니다. 최신값을 확인해 주세요.'), { statusCode: 409, code: 'STALE_COMPANY_CORRECTION' });
  }
  const previousCorrection = company.manualCorrection ? structuredClone(company.manualCorrection) : null;
  // A partial edit must not erase room types, product corrections or price bases not submitted by this screen.
  payload = { ...(company.manualCorrection || {}), ...payload };
  const savedAt = new Date().toISOString();
  const lodgingBasisTotal = Number(payload.lodgingBasisTotal);
  const dayUseBasisTotal = Number(payload.dayUseBasisTotal);
  const roomSegments = sanitizeManualCorrectionRoomSegments(payload.roomSegments);
  const correctionMeta = sanitizeManualCorrectionMeta(payload);
  const productStockCorrections = sanitizeProductStockCorrections(
    Object.hasOwn(payload, "productStockCorrections") ? payload.productStockCorrections : (company.manualCorrection?.productStockCorrections || [])
  );
  const nextCorrection = {
    active: true,
    lodgingBasisTotal: Number.isFinite(lodgingBasisTotal) && lodgingBasisTotal > 0 ? Math.round(lodgingBasisTotal) : null,
    dayUseBasisTotal: Number.isFinite(dayUseBasisTotal) && dayUseBasisTotal > 0 ? Math.round(dayUseBasisTotal) : null,
    roomSegments,
    productStockCorrections,
    ...correctionMeta,
    note: String(payload.note || "").trim(),
    source: "admin",
    updatedAt: savedAt
  };
  const shouldClear = payload.active === false || !manualCorrectionHasValue(nextCorrection);
  if (shouldClear) {
    company.manualCorrection = null;
  } else {
    company.manualCorrection = nextCorrection;
  }
  company.manualCorrectionHistory = [
    ...(company.manualCorrectionHistory || []),
    {
      at: savedAt,
      action: shouldClear ? "clear" : "save",
      previousCorrection,
      correction: company.manualCorrection ? structuredClone(company.manualCorrection) : null,
      lodgingBasisTotal: company.manualCorrection?.lodgingBasisTotal || null,
      dayUseBasisTotal: company.manualCorrection?.dayUseBasisTotal || null,
      roomSegmentCount: company.manualCorrection?.roomSegments?.length || 0,
      productStockCorrections: company.manualCorrection?.productStockCorrections || [],
      regionOverride: company.manualCorrection?.regionOverride || "",
      channelNote: company.manualCorrection?.channelNote || "",
      couponNote: company.manualCorrection?.couponNote || "",
      naverBookingStatus: company.manualCorrection?.naverBookingStatus || "",
      otaChannels: company.manualCorrection?.otaChannels || [],
      facilityTags: company.manualCorrection?.facilityTags || [],
      couponVisible: company.manualCorrection?.couponVisible || "",
      couponNames: company.manualCorrection?.couponNames || "",
      note: company.manualCorrection?.note || ""
    }
  ];
  company.manualCorrectionRevision = (company.manualCorrectionRevision || 0) + 1;
  company.duplicateNotes = [
    ...(company.duplicateNotes || []),
    {
      at: savedAt,
      reason: shouldClear ? "수동 보정 해제" : "수동 보정 저장"
    }
  ].slice(-40);
  await writeCompanyMaster(master);
  return {
    ...(await summarizeCompanyMaster()),
    company: companyRecordSummary(company),
    resolved: { action: shouldClear ? "clearManualCorrection" : "saveManualCorrection", companyId }
  };
}

async function saveCompanyChannelExposure(...args) {
  return sharedWrite(() => saveCompanyChannelExposureUnlocked(...args));
}

async function saveCompanyChannelExposureUnlocked(payload = {}) {
  const companyId = String(payload.companyId || "").trim();
  const master = await readCompanyMaster();
  const company = master.companies?.[companyId];
  if (!company) {
    const error = new Error("채널 확인할 업체를 찾지 못했습니다.");
    error.statusCode = 404;
    throw error;
  }
  const action = String(payload.action || "save").trim();
  const now = new Date().toISOString();
  company.channelExposures = publicCompanyChannelExposures(company.channelExposures || company.channelExposure || {});
  const changed = [];

  if (action === "auto_check") {
    const channels = Array.isArray(payload.channels) && payload.channels.length
      ? payload.channels
      : ["yanolja", "tteonayo"];
    for (const rawChannel of channels) {
      const channel = normalizeCompanyChannelKey(rawChannel);
      if (!channel) continue;
      const checked = await autoCheckCompanyChannel(company, channel);
      if (!checked) continue;
      const current = company.channelExposures[channel]
        ? sanitizeCompanyChannelExposure(channel, company.channelExposures[channel])
        : null;
      const preserveAppliedRoutine = current?.status === "directly_verified" && current?.appliedToSummary === true;
      const saved = preserveAppliedRoutine
        ? sanitizeCompanyChannelExposure(channel, {
          ...current,
          status: current.status,
          url: current.url,
          source: current.source || "manual",
          method: current.method || "admin_manual_routine",
          inventoryMode: current.inventoryMode || "unknown",
          appliedToSummary: true,
          routineMode: current.routineMode || "manual_trigger_auto",
          price: checked.price || current.price,
          rank: checked.rank ?? current.rank,
          confidence: checked.confidence,
          evidenceUrl: checked.evidenceUrl || current.evidenceUrl,
          searchedKeywords: checked.searchedKeywords || current.searchedKeywords,
          searchKeyword: checked.searchKeyword || current.searchKeyword,
          products: checked.products?.length ? checked.products : current.products,
          lastRoutineStatus: checked.status,
          lastRoutineCheckedAt: checked.checkedAt || now,
          lastRoutineNote: checked.note || "",
          checkedAt: checked.checkedAt || now,
          updatedAt: now
        })
        : checked;
      company.channelExposures[channel] = saved;
      changed.push(saved);
      if (["yanolja", "tteonayo"].includes(channel)) await sleep(180);
    }
  } else if (action === "clear") {
    const channel = normalizeCompanyChannelKey(payload.channel);
    if (!channel) {
      const error = new Error("삭제할 채널을 선택하세요.");
      error.statusCode = 400;
      throw error;
    }
    delete company.channelExposures[channel];
    changed.push({ channel, label: COMPANY_CHANNEL_DEFINITIONS[channel].label, status: "clear", statusLabel: "삭제" });
  } else {
    const channel = normalizeCompanyChannelKey(payload.channel);
    if (!channel) {
      const error = new Error("저장할 채널을 선택하세요.");
      error.statusCode = 400;
      throw error;
    }
    const saved = sanitizeCompanyChannelExposure(channel, {
      ...payload,
      source: payload.source || "manual",
      method: payload.method || "admin_manual",
      checkedAt: payload.checkedAt || now,
      updatedAt: now
    });
    if (!saved) {
      const error = new Error("채널 저장값을 확인하세요.");
      error.statusCode = 400;
      throw error;
    }
    if (saved.appliedToSummary && !saved.url) {
      const error = new Error("B카드에 적용하려면 판매 업체 상세 URL을 입력하세요.");
      error.statusCode = 400;
      throw error;
    }
    company.channelExposures[channel] = saved;
    changed.push(saved);
  }

  company.channelExposureHistory = [
    ...(company.channelExposureHistory || []),
    {
      at: now,
      action,
      channels: changed.map((entry) => ({
        channel: entry.channel,
        label: entry.label,
        status: entry.status,
        statusLabel: entry.statusLabel,
        confidence: entry.confidence ?? null,
        url: entry.url || "",
        evidenceUrl: entry.evidenceUrl || "",
        source: entry.source || "",
        method: entry.method || "",
        inventoryMode: entry.inventoryMode || "unknown",
        appliedToSummary: Boolean(entry.appliedToSummary),
        routineMode: entry.routineMode || "",
        lastRoutineStatus: entry.lastRoutineStatus || "",
        lastRoutineCheckedAt: entry.lastRoutineCheckedAt || "",
        checkedAt: entry.checkedAt || "",
        searchKeyword: entry.searchKeyword || "",
        note: entry.note || ""
      }))
    }
  ].slice(-80);
  company.duplicateNotes = [
    ...(company.duplicateNotes || []),
    {
      at: now,
      reason: action === "auto_check" ? "채널 노출 자동 확인" : action === "clear" ? "채널 노출 삭제" : "채널 노출 수동 저장"
    }
  ].slice(-40);

  await writeCompanyMaster(master);
  return {
    ...(await summarizeCompanyMaster()),
    company: companyRecordSummary(company),
    resolved: { action, companyId, channels: changed.map((entry) => entry.channel).filter(Boolean) }
  };
}

function sanitizeAdminReviewContext(value = {}) {
  if (!value || typeof value !== "object") return null;
  const text = (input, max = 180) => String(input || "").replace(/\s+/g, " ").trim().slice(0, max);
  const numberOrZero = (input) => {
    const value = Number(input);
    return Number.isFinite(value) ? Math.round(value) : 0;
  };
  const list = (input, limit = 4, max = 180) => Array.isArray(input)
    ? input.map((item) => text(item, max)).filter(Boolean).slice(0, limit)
    : [];
  const recrawlSource = value.recrawlPlan && typeof value.recrawlPlan === "object" ? value.recrawlPlan : {};
  const comparisonSource = value.comparison && typeof value.comparison === "object" ? value.comparison : {};
  const revenueSource = value.revenue && typeof value.revenue === "object" ? value.revenue : {};
  const comparisonCells = Array.isArray(comparisonSource.cells)
    ? comparisonSource.cells.map((cell) => ({
        key: text(cell?.key, 40),
        label: text(cell?.label, 80),
        before: text(cell?.before, 100),
        after: text(cell?.after, 100),
        tone: text(cell?.tone, 20),
        note: text(cell?.note, 120)
      })).filter((cell) => cell.key || cell.label || cell.before || cell.after || cell.note).slice(0, 6)
    : [];
  const context = {
    source: text(value.source, 50),
    appliedStatus: text(value.appliedStatus, 40),
    appliedLabel: text(value.appliedLabel, 80),
    recommendationStatus: text(value.recommendationStatus, 40),
    recommendationLabel: text(value.recommendationLabel, 80),
    recommendationReasons: list(value.recommendationReasons, 4, 220),
    decisionLabel: text(value.decisionLabel, 100),
    decisionSummary: text(value.decisionSummary, 220),
    problemDateText: text(value.problemDateText, 220),
    quantityConfidence: text(value.quantityConfidence, 140),
    gapType: text(value.gapType, 120),
    channelText: text(value.channelText, 180),
    summary: text(value.summary, 260),
    recrawlPlan: {
      keyword: text(recrawlSource.keyword, 120),
      range: text(recrawlSource.range, 40),
      dateText: text(recrawlSource.dateText, 180),
      checkIn: text(recrawlSource.checkIn, 20),
      checkOut: text(recrawlSource.checkOut, 20)
    },
    comparison: {
      hasComparison: Boolean(comparisonSource.hasComparison),
      improved: numberOrZero(comparisonSource.improved),
      worsened: numberOrZero(comparisonSource.worsened),
      tone: text(comparisonSource.tone, 20),
      previousCollectedAt: text(comparisonSource.previousCollectedAt, 40),
      latestCollectedAt: text(comparisonSource.latestCollectedAt, 40),
      cells: comparisonCells
    },
    revenue: {
      totalRevenue: numberOrZero(revenueSource.totalRevenue),
      totalPricedSoldOut: numberOrZero(revenueSource.totalPricedSoldOut),
      totalMissingPriceSoldOut: numberOrZero(revenueSource.totalMissingPriceSoldOut),
      precisionLabel: text(revenueSource.precisionLabel, 80),
      precisionGrade: text(revenueSource.precisionGrade, 20)
    }
  };
  const hasText = [
    context.summary,
    context.recommendationLabel,
    context.decisionLabel,
    context.decisionSummary,
    context.problemDateText,
    context.quantityConfidence,
    context.channelText
  ].some(Boolean);
  const hasMetrics = context.comparison.hasComparison || context.revenue.totalRevenue || context.revenue.totalMissingPriceSoldOut;
  return hasText || hasMetrics ? context : null;
}

async function saveCompanyAdminReview(...args) {
  return sharedWrite(() => saveCompanyAdminReviewUnlocked(...args));
}

async function saveCompanyAdminReviewUnlocked(payload = {}) {
  const companyId = String(payload.companyId || "").trim();
  const status = String(payload.status || "").trim();
  const master = await readCompanyMaster();
  const company = master.companies?.[companyId];
  if (!company) {
    const error = new Error("검증할 업체를 찾지 못했습니다.");
    error.statusCode = 404;
    throw error;
  }
  const meta = companyAdminReviewMeta(status);
  const savedAt = new Date().toISOString();
  const reviewContext = sanitizeAdminReviewContext(payload.reviewContext);
  let historyEntry = null;
  if (!status || status === "clear") {
    historyEntry = {
      at: savedAt,
      action: "clear",
      previousStatus: company.adminReview?.status || "",
      previousLabel: company.adminReview?.label || "",
      label: "검증 해제",
      note: String(payload.note || "").trim(),
      ...(reviewContext ? { context: reviewContext } : {}),
      source: "admin"
    };
    company.adminReview = null;
  } else if (!meta) {
    const error = new Error("지원하지 않는 검증 상태입니다.");
    error.statusCode = 400;
    throw error;
  } else {
    company.adminReview = {
      status,
      label: meta.label,
      note: String(payload.note || "").trim(),
      source: "admin",
      ...(reviewContext ? { context: reviewContext } : {}),
      updatedAt: savedAt
    };
    historyEntry = {
      at: savedAt,
      action: "save",
      status,
      label: meta.label,
      category: meta.category || "",
      note: company.adminReview.note,
      ...(reviewContext ? { context: reviewContext } : {}),
      source: "admin"
    };
  }
  company.adminReviewHistory = [
    ...(company.adminReviewHistory || []),
    historyEntry
  ].filter(Boolean).slice(-50);
  company.duplicateNotes = [
    ...(company.duplicateNotes || []),
    {
      at: savedAt,
      reason: company.adminReview ? `관리자 검증: ${company.adminReview.label}` : "관리자 검증 해제"
    }
  ].slice(-40);
  await writeCompanyMaster(master);
  return {
    ...(await summarizeCompanyMaster()),
    company: companyRecordSummary(company),
    resolved: { action: "saveAdminReview", companyId, status: company.adminReview?.status || "clear" }
  };
}

async function saveAdminRegionReview(...args) {
  return sharedWrite(() => saveAdminRegionReviewUnlocked(...args));
}

async function saveAdminRegionReviewUnlocked(payload = {}, session = {}) {
  const regionKey = regionReviewKey(payload.regionKey || payload.key || payload.regionLabel);
  const regionLabel = sanitizeMemberText(payload.regionLabel || payload.label || regionKey, 80);
  const provinceLabel = sanitizeMemberText(payload.provinceLabel, 80);
  const status = String(payload.status || "").trim();
  const master = await readCompanyMaster();
  if (!regionKey) {
    const error = new Error("감수할 지역 키가 없습니다.");
    error.statusCode = 400;
    throw error;
  }
  const savedAt = new Date().toISOString();
  const previous = master.regionReviews?.[regionKey] || null;
  const note = sanitizeMemberText(payload.note, 260);
  const checklistSummary = sanitizeMemberText(payload.checklistSummary, 260);
  let review = null;
  let action = "save";
  if (!status || status === "clear") {
    action = "clear";
    delete master.regionReviews[regionKey];
  } else {
    const meta = adminRegionReviewMeta(status);
    if (!meta) {
      const error = new Error("지원하지 않는 지역 감수 상태입니다.");
      error.statusCode = 400;
      throw error;
    }
    review = {
      regionKey,
      regionLabel,
      provinceLabel,
      status,
      label: meta.label,
      tone: meta.tone,
      note,
      checklistSummary,
      source: "admin",
      updatedBy: sanitizeMemberText(session.username || session.memberId || "admin", 80),
      updatedAt: savedAt
    };
    master.regionReviews[regionKey] = review;
  }
  master.regionReviewHistory = [
    ...(master.regionReviewHistory || []),
    {
      at: savedAt,
      action,
      regionKey,
      regionLabel,
      provinceLabel,
      previousStatus: previous?.status || "",
      previousLabel: previous?.label || "",
      status: review?.status || "",
      label: review?.label || "감수 해제",
      note,
      checklistSummary,
      source: "admin",
      by: sanitizeMemberText(session.username || session.memberId || "admin", 80)
    }
  ].slice(-200);
  await writeCompanyMaster(master);
  return {
    ...(await summarizeCompanyMaster()),
    resolved: { action: action === "clear" ? "clearAdminRegionReview" : "saveAdminRegionReview", regionKey, status: review?.status || "clear" }
  };
}

async function saveCompanySalesContact(...args) {
  return sharedWrite(() => saveCompanySalesContactUnlocked(...args));
}

async function saveCompanySalesContactUnlocked(payload = {}) {
  const companyId = String(payload.companyId || "").trim();
  const status = String(payload.status || "not_contacted").trim();
  const responseStatus = String(payload.responseStatus || "not_recorded").trim();
  const responseReason = String(payload.responseReason || "none").trim();
  const master = await readCompanyMaster();
  const company = master.companies?.[companyId];
  if (!company) {
    const error = new Error("컨택 상태를 저장할 업체를 찾지 못했습니다.");
    error.statusCode = 404;
    throw error;
  }
  const meta = companySalesContactMeta(status);
  if (!meta) {
    const error = new Error("지원하지 않는 컨택 상태입니다.");
    error.statusCode = 400;
    throw error;
  }
  const responseMeta = companySalesResponseMeta(responseStatus);
  if (!responseMeta) {
    const error = new Error("지원하지 않는 영업 반응 상태입니다.");
    error.statusCode = 400;
    throw error;
  }
  const reasonMeta = companySalesResponseReasonMeta(responseReason);
  if (!reasonMeta) {
    const error = new Error("지원하지 않는 영업 반응 사유입니다.");
    error.statusCode = 400;
    throw error;
  }
  const savedAt = new Date().toISOString();
  const nextContact = {
    status,
    label: meta.label,
    tone: meta.tone,
    responseStatus,
    responseLabel: responseMeta.label,
    responseTone: responseMeta.tone,
    responseReason,
    responseReasonLabel: reasonMeta.label,
    channel: String(payload.channel || "").trim(),
    contactPerson: String(payload.contactPerson || "").trim(),
    proposal: String(payload.proposal || "").trim(),
    nextActionAt: String(payload.nextActionAt || "").trim(),
    note: String(payload.note || "").trim(),
    source: "sales",
    updatedAt: savedAt
  };
  company.salesContact = nextContact;
  company.salesContactHistory = [
    ...(company.salesContactHistory || []),
    {
      at: savedAt,
      action: "save",
      status,
      label: meta.label,
      responseStatus,
      responseLabel: responseMeta.label,
      responseReason,
      responseReasonLabel: reasonMeta.label,
      channel: nextContact.channel,
      contactPerson: nextContact.contactPerson,
      proposal: nextContact.proposal,
      nextActionAt: nextContact.nextActionAt,
      note: nextContact.note,
      source: "sales"
    }
  ].slice(-80);
  company.duplicateNotes = [
    ...(company.duplicateNotes || []),
    {
      at: savedAt,
      reason: responseStatus === "not_recorded" ? `영업 컨택 ${meta.label}` : `영업 컨택 ${meta.label} / 반응 ${responseMeta.label}`
    }
  ].slice(-50);
  await writeCompanyMaster(master);
  return {
    ...(await summarizeCompanyMaster()),
    company: companyRecordSummary(company),
    resolved: { action: "saveSalesContact", companyId, status }
  };
}

async function upsertCompanyMasterForRun(...args) {
  return sharedWrite(() => upsertCompanyMasterForRunUnlocked(...args));
}

async function upsertCompanyMasterForRunUnlocked(data, collectedAt, options = {}) {
  const master = options.master || await readCompanyMaster();
  const run = data?.run || {};
  const runDbRoute = runCollectionDbRoute(run);
  const keywordKey = compactKeyword(run.keyword || run.label || "").toLowerCase();
  const availabilityItems = data?.availability?.items || [];
  const rankingItems = data?.ranking?.items || [];
  const rankingRanges = parseRankRanges(run.detailRankRanges, collectionPurposeDefaultRange(run.collectionPurpose));
  const scopedRankingItems = rankingItems.filter((item, index) => {
    const rank = Number(item?.overallRank || item?.rank || index + 1);
    return rankIncludedInRanges(rank, rankingRanges);
  });
  const observedRankingItems = run.searchScope === "all_lodging"
    ? scopedRankingItems
    : scopedRankingItems.filter((item) => {
        const observation = sanitizeNaverChannelObservation(item?.naverChannelObservation || {});
        return item?.hasInventory || (observation && observation.status !== "not_collected");
      });
  const items = [];
  const seenItemKeys = new Set();
  for (const item of [...observedRankingItems, ...availabilityItems]) {
    const key = item?.sourceKey
      || (item?.placeId || item?.place_id ? `place:${item.placeId || item.place_id}` : "")
      || (item?.bookingBusinessId ? `booking:${item.bookingBusinessId}` : "")
      || `${normalizeCompanyIdentityName(item?.name || "")}:${normalizeAddressKey(item?.address || "")}`;
    if (!key || seenItemKeys.has(key)) continue;
    seenItemKeys.add(key);
    items.push(item);
  }
  const beforeSnapshot = JSON.stringify({
    companies: master.companies,
    sourceIndex: master.sourceIndex,
    duplicateResolutions: master.duplicateResolutions
  });
  let touched = 0;
  let inventoryAppliedCompanies = 0;
  let demandSignalCompanies = 0;
  const activeCompanyIds = new Set();

  for (let index = 0; index < items.length; index += 1) {
    const entity = companyEntityFromItem(items[index], run, collectedAt);
    if (!entity.nameKey || !entity.sourceKeys.length) continue;
    const company = upsertCompanyRecord(master, entity);
    if (!company.deletedAt && !company.mergedIntoCompanyId) activeCompanyIds.add(company.companyId);
    const dbRoute = entity.collectionDbRoute || collectionDbRouteProfile(entity.collectionPurpose, entity.collectionProfile);
    touched += 1;
    if (dbRoute.appliesInventory && entity.hasInventoryEvidence !== false) inventoryAppliedCompanies += 1;
    if (dbRoute.appliesDemandLocation) demandSignalCompanies += 1;
    const correctedItem = applyCompanyMasterIdentity(applyCompanyManualCorrection(items[index], company), company);
    if (correctedItem.manualCorrectionApplied && dbRoute.appliesInventory && entity.hasInventoryEvidence !== false) {
      const correctedEntity = companyEntityFromItem(correctedItem, run, collectedAt);
      updateCompanyInventory(company, {
        ...correctedEntity,
        inventoryStructureFlags: boundedUnique([
          ...(correctedEntity.inventoryStructureFlags || []),
          "manual_correction"
        ], 12)
      });
    }
    Object.assign(items[index], {
      ...correctedItem,
      companyId: company.companyId,
      companyProfile: companyRecordSummary(company, keywordKey)
    });
  }

  const afterSnapshot = JSON.stringify({
    companies: master.companies,
    sourceIndex: master.sourceIndex,
    duplicateResolutions: master.duplicateResolutions
  });
  if (touched && beforeSnapshot !== afterSnapshot) await writeCompanyMaster(master);
  const duplicateCandidates = findCompanyDuplicateCandidates(master);
  return {
    file: "company_master/companies.json",
    totalCompanies: Object.keys(master.companies || {}).length,
    currentRunCompanies: touched,
    activeCompanyIds: [...activeCompanyIds],
    dbRoute: runDbRoute,
    inventoryAppliedCompanies,
    demandSignalCompanies,
    historyEligible: Boolean(runDbRoute.appliesHistory),
    duplicateCandidateCount: duplicateCandidates.length,
    duplicateCandidates,
    updatedAt: master.updatedAt || "",
    principle: "네이버 place_id/예약ID 우선, 그 다음 업체명+주소/지역으로 동일 업체를 병합"
  };
}

function summarizeCompanyCollectionRoutes(companies = []) {
  const routeCounts = {};
  const latestRouteCounts = {};
  const targetCounts = {};
  for (const company of companies) {
    for (const stat of Object.values(company.collectionRouteStats || {})) {
      const key = stat.key || "unknown";
      routeCounts[key] = (routeCounts[key] || 0) + Number(stat.runCount || stat.observationCount || 0);
      for (const target of stat.targets || []) {
        targetCounts[target] = (targetCounts[target] || 0) + 1;
      }
    }
    const latestKey = company.latestCollection?.routeKey || "";
    if (latestKey) latestRouteCounts[latestKey] = (latestRouteCounts[latestKey] || 0) + 1;
  }
  const labels = {
    basic_db: "기본 DB",
    revenue_detail: "상세 매출",
    demand_location: "수요·입지",
    rank_probe: "순위 확인"
  };
  return {
    routeCounts,
    latestRouteCounts,
    targetCounts,
    rows: Object.keys({ ...routeCounts, ...latestRouteCounts }).map((key) => ({
      key,
      label: labels[key] || key,
      runCount: routeCounts[key] || 0,
      latestCompanyCount: latestRouteCounts[key] || 0
    })).sort((a, b) => (b.latestCompanyCount || 0) - (a.latestCompanyCount || 0) || (b.runCount || 0) - (a.runCount || 0))
  };
}

function summarizeCompanyMasterBootstrapFromMaster(master = {}) {
  const rawCompanies = Object.values(master.companies || {});
  const companies = rawCompanies.map(company => companySalesTargetProfile(companyRecordSummary(company, "", { bootstrap: true })))
    .sort((a, b) => String(b.lastSeenAt || "").localeCompare(String(a.lastSeenAt || "")));
  const byId = new Map(companies.map(company => [company.companyId, company]));
  const duplicateCandidates = findCompanyDuplicateCandidates(master, company => byId.get(company.companyId));
  const collectionSourceCounts = companies.reduce((acc, company) => {
    const sources = company.collectionSources?.length ? company.collectionSources : ["admin_search"];
    for (const source of sources) acc[source] = (acc[source] || 0) + 1;
    return acc;
  }, {});
  return {
    file: "company_master/companies.json",
    totalCompanies: companies.length,
    sourceKeyCount: Object.keys(master.sourceIndex || {}).length,
    duplicateCandidateCount: duplicateCandidates.length,
    duplicateCandidates,
    collectionSourceCounts,
    collectionRoutes: summarizeCompanyCollectionRoutes(rawCompanies),
    b2bSearchCompanyCount: collectionSourceCounts.b2b_search || 0,
    crossKeyword: summarizeCompanyCrossKeyword(master, companies),
    salesTargets: summarizeCompanySalesTargets(companies),
    adminRegionalOperations: summarizeCompanyMasterRegionalOperations(companies, master),
    updatedAt: master.updatedAt || "",
    principle: "네이버 place_id/예약ID 우선, 그 다음 업체명+주소/지역으로 동일 업체를 병합",
    companies
  };
}

async function summarizeCompanyMaster() {
  const master = await readCompanyMaster();
  const duplicateCandidates = findCompanyDuplicateCandidates(master);
  const rawCompanies = Object.values(master.companies || {});
  const companies = Object.values(master.companies || {})
    .map((company) => companyRecordSummary(company))
    .sort((a, b) => String(b.lastSeenAt || "").localeCompare(String(a.lastSeenAt || "")));
  const profiledCompanies = companies.map(companySalesTargetProfile);
  const collectionSourceCounts = profiledCompanies.reduce((acc, company) => {
    const sources = company.collectionSources?.length ? company.collectionSources : ["admin_search"];
    for (const source of sources) acc[source] = (acc[source] || 0) + 1;
    return acc;
  }, {});
  const salesTargets = summarizeCompanySalesTargets(profiledCompanies);
  return {
    file: "company_master/companies.json",
    totalCompanies: Object.keys(master.companies || {}).length,
    sourceKeyCount: Object.keys(master.sourceIndex || {}).length,
    duplicateCandidateCount: duplicateCandidates.length,
    duplicateCandidates,
    collectionSourceCounts,
    collectionRoutes: summarizeCompanyCollectionRoutes(rawCompanies),
    b2bSearchCompanyCount: collectionSourceCounts.b2b_search || 0,
    crossKeyword: summarizeCompanyCrossKeyword(master),
    salesTargets,
    adminRegionalOperations: summarizeCompanyMasterRegionalOperations(profiledCompanies, master),
    updatedAt: master.updatedAt || "",
    principle: "네이버 place_id/예약ID 우선, 그 다음 업체명+주소/지역으로 동일 업체를 병합",
    companies: profiledCompanies
  };
}

async function saveCompanyAdminProfile(...args) {
  return sharedWrite(() => saveCompanyAdminProfileUnlocked(...args));
}

async function saveCompanyAdminProfileUnlocked(payload = {}, session = {}) {
  const companyId = String(payload.companyId || "").trim();
  const master = await readCompanyMaster();
  const company = master.companies?.[companyId];
  if (!company) {
    const error = new Error("고정 기본정보를 저장할 업체를 찾지 못했습니다.");
    error.statusCode = 404;
    throw error;
  }
  const now = new Date().toISOString();
  const clear = payload.active === false || String(payload.action || "").trim() === "clear";
  if (clear) {
    company.adminProfile = null;
  } else {
    company.adminProfile = sanitizeCompanyAdminProfile(payload, company.adminProfile || {}, session);
  }
  company.adminProfileHistory = [
    ...(company.adminProfileHistory || []),
    {
      at: now,
      action: clear ? "clear" : "save",
      revision: company.adminProfile?.revision || null,
      updatedBy: sanitizeMemberText(session.username || session.memberId || "admin", 80),
      primaryName: company.adminProfile?.primaryName || "",
      businessVerificationStatus: company.adminProfile?.businessVerification?.status || "unconfirmed"
    }
  ].slice(-50);
  await writeCompanyMaster(master);
  return {
    ...(await summarizeCompanyMaster()),
    company: companyRecordSummary(company),
    resolved: { action: clear ? "clearAdminProfile" : "saveAdminProfile", companyId }
  };
}

function medianRank(values = []) {
  const rows = values
    .map(Number)
    .filter((value) => Number.isFinite(value) && value > 0)
    .sort((a, b) => a - b);
  if (!rows.length) return null;
  const middle = Math.floor(rows.length / 2);
  return rows.length % 2 ? rows[middle] : Number(((rows[middle - 1] + rows[middle]) / 2).toFixed(1));
}

function companyRankBenchmarkMap(master = {}) {
  const buckets = new Map();
  for (const company of Object.values(master.companies || {})) {
    for (const keyword of Object.values(company.keywords || {})) {
      const keywordKey = keyword.keywordKey || compactKeyword(keyword.keyword || "").toLowerCase();
      if (!keywordKey) continue;
      for (const row of keyword.runs || []) {
        const runId = String(row.runId || "").trim();
        const rank = Number(row.rank);
        if (!runId || !Number.isFinite(rank) || rank <= 0) continue;
        const key = `${keywordKey}|${runId}`;
        const bucket = buckets.get(key) || [];
        bucket.push(rank);
        buckets.set(key, bucket);
      }
    }
  }
  return new Map([...buckets.entries()].map(([key, ranks]) => [key, {
    medianRank: medianRank(ranks),
    sampleCount: ranks.length
  }]));
}

function companyRankObservationTimeMap(company = {}, observations = []) {
  const keys = companyHistoryKeys(company);
  const byRunId = new Map();
  for (const row of Array.isArray(observations) ? observations : []) {
    const runId = String(row?.runId || "").trim();
    if (!runId || !historyObservationMatchesCompany(row, company, keys)) continue;
    const collectedAt = String(row.collectedAt || "").trim();
    const collectedDate = String(row.collectedDate || collectedAt.slice(0, 10) || "").trim();
    if (!collectedAt && !collectedDate) continue;
    const candidate = { collectedAt, collectedDate };
    const current = byRunId.get(runId);
    if (!current) {
      byRunId.set(runId, candidate);
      continue;
    }
    const currentValue = current.collectedAt || current.collectedDate || "";
    const candidateValue = candidate.collectedAt || candidate.collectedDate || "";
    const currentHasTime = Boolean(current.collectedAt);
    const candidateHasTime = Boolean(candidate.collectedAt);
    if ((candidateHasTime && !currentHasTime) || (candidateHasTime === currentHasTime && candidateValue < currentValue)) {
      byRunId.set(runId, candidate);
    }
  }
  return byRunId;
}

function preferredCompanyRankKeyword(company = {}, observedTimesByRunId = null) {
  const rows = Object.values(company.keywords || {}).map((keyword) => ({
    keyword,
    layer: keywordExposureLayer(keyword),
    latestCollectedAt: companyKeywordRecentRuns(keyword, 1, observedTimesByRunId)[0]?.collectedAt || keyword.lastSeenAt || ""
  }));
  const layerPriority = { regional: 4, local: 3, company: 2, unknown: 1 };
  return rows.sort((a, b) =>
    (layerPriority[b.layer?.type] || 0) - (layerPriority[a.layer?.type] || 0)
    || String(b.latestCollectedAt).localeCompare(String(a.latestCollectedAt))
    || Number(b.keyword.runCount || b.keyword.runs?.length || 0) - Number(a.keyword.runCount || a.keyword.runs?.length || 0)
  )[0] || null;
}

function companyRankTrend(company = {}, master = {}, observations = []) {
  const observedTimesByRunId = companyRankObservationTimeMap(company, observations);
  const selected = preferredCompanyRankKeyword(company, observedTimesByRunId);
  const benchmarks = companyRankBenchmarkMap(master);
  const rankPointsForKeyword = (keyword = {}) => {
    const keywordKey = keyword.keywordKey || compactKeyword(keyword.keyword || "").toLowerCase();
    const rows = companyKeywordRecentRuns(keyword, 40, observedTimesByRunId)
      .filter((row) => Number.isFinite(Number(row.rank)) && Number(row.rank) > 0)
      .sort((a, b) => String(a.collectedAt || "").localeCompare(String(b.collectedAt || "")))
      .slice(-24);
    return rows.map((row, index) => {
      const previous = index > 0 ? rows[index - 1] : null;
      const rank = Number(row.rank);
      const previousRank = previous ? Number(previous.rank) : null;
      const delta = Number.isFinite(previousRank) ? previousRank - rank : null;
      const benchmark = benchmarks.get(`${keywordKey}|${row.runId}`) || {};
      return {
        runId: row.runId || "",
        collectedAt: row.collectedAt || "",
        rank,
        previousRank: Number.isFinite(previousRank) ? previousRank : null,
        delta,
        changeRate: Number.isFinite(previousRank) && previousRank > 0
          ? Number(((previousRank - rank) / previousRank).toFixed(4))
          : null,
        keyword: keyword.keyword || "",
        keywordKey,
        searchRegion: row.searchRegion || "",
        searchScope: row.searchScope || "",
        searchScopeLabel: row.searchScopeLabel || "",
        detailRankRanges: row.detailRankRanges || keyword.detailRankRanges || "",
        regionalMedianRank: benchmark.medianRank ?? null,
        regionalSampleCount: Number(benchmark.sampleCount || 0)
      };
    });
  };
  const availableKeywords = Object.values(company.keywords || {})
    .map((keyword) => {
      const layer = keywordExposureLayer(keyword);
      const recentRuns = companyKeywordRecentRuns(keyword, 40, observedTimesByRunId);
      const latestRun = recentRuns[0] || null;
      const previousRun = recentRuns[1] || null;
      const storedLatestRank = Number(keyword.latestRank);
      const points = rankPointsForKeyword(keyword);
      return {
        keyword: keyword.keyword || "",
        keywordKey: keyword.keywordKey || "",
        layer: layer.type,
        layerLabel: layer.label,
        runCount: Number(keyword.runCount || keyword.runs?.length || 0),
        lastSeenAt: keyword.lastSeenAt || "",
        latestRank: latestRun?.rank ?? (Number.isFinite(storedLatestRank) && storedLatestRank > 0 ? storedLatestRank : null),
        previousRank: previousRun?.rank ?? null,
        latestRunId: latestRun?.runId || keyword.latestRunId || "",
        latestCollectedAt: latestRun?.collectedAt || keyword.lastSeenAt || "",
        searchRegion: latestRun?.searchRegion || keyword.searchRegion || "",
        searchScope: latestRun?.searchScope || keyword.searchScope || "",
        searchScopeLabel: latestRun?.searchScopeLabel || keyword.searchScopeLabel || "",
        detailRankRanges: latestRun?.detailRankRanges || keyword.detailRankRanges || "",
        points
      };
    })
    .sort((a, b) => String(b.latestCollectedAt).localeCompare(String(a.latestCollectedAt)));
  if (!selected) {
    return {
      keyword: "",
      keywordKey: "",
      benchmarkBasis: "same_keyword_same_run_median",
      benchmarkLabel: "동일 키워드·회차 중앙값",
      availableKeywords,
      points: []
    };
  }
  const keyword = selected.keyword;
  const keywordKey = keyword.keywordKey || compactKeyword(keyword.keyword || "").toLowerCase();
  const points = availableKeywords.find((item) => item.keywordKey === keywordKey)?.points
    || rankPointsForKeyword(keyword);
  return {
    keyword: keyword.keyword || "",
    keywordKey,
    layer: selected.layer?.type || "unknown",
    layerLabel: selected.layer?.label || "",
    benchmarkBasis: "same_keyword_same_run_median",
    benchmarkLabel: "동일 키워드·회차 중앙값",
    availableKeywords,
    points
  };
}

function companySnapshotEstimatedRevenue(snapshot = {}) {
  if (snapshot.recalculationUnavailable) return {
    estimatedRevenue: null, confirmedPriceEstimatedRevenue: null, missingPriceEstimatedRevenue: null,
    pricedSoldOut: null, missingPriceSoldOut: null, priceCoverageRate: null, priceEvidenceObserved: false
  };
  const parts = [snapshot.revenue?.lodging || {}, snapshot.revenue?.dayUse || {}];
  const snapshotPriceGroupCount = snapshotNumber(snapshot.productSnapshot?.summary?.priceGroupCount);
  const snapshotPrice = snapshotNumber(snapshot.price);
  let hasPriceEvidence = (snapshotPriceGroupCount !== null && snapshotPriceGroupCount > 0)
    || (snapshotPrice !== null && snapshotPrice > 0);
  let hasRevenueFields = false;
  let estimatedRevenue = 0;
  let confirmedPriceEstimatedRevenue = 0;
  let missingPriceEstimatedRevenue = 0;
  let pricedSoldOut = 0;
  let missingPriceSoldOut = 0;
  for (const part of parts) {
    const base = snapshotNumber(part.revenue);
    const adjusted = snapshotNumber(part.adjustedRevenue);
    const missingRevenue = snapshotNumber(part.missingPriceEstimatedRevenue);
    const priced = snapshotNumber(part.pricedSoldOut);
    const missing = snapshotNumber(part.missingPriceSoldOut);
    if ([base, adjusted, missingRevenue, priced, missing].some((value) => value !== null)) {
      hasRevenueFields = true;
    }
    if ([base, adjusted, missingRevenue].some((value) => value !== null && value > 0) || (priced !== null && priced > 0)) {
      hasPriceEvidence = true;
    }
    confirmedPriceEstimatedRevenue += base || 0;
    estimatedRevenue += adjusted ?? base ?? 0;
    missingPriceEstimatedRevenue += missingRevenue || 0;
    pricedSoldOut += priced || 0;
    missingPriceSoldOut += missing || 0;
  }
  const pricedTotal = pricedSoldOut + missingPriceSoldOut;
  const hasEstimate = hasRevenueFields && hasPriceEvidence;
  return {
    estimatedRevenue: hasEstimate ? Math.round(estimatedRevenue) : null,
    confirmedPriceEstimatedRevenue: hasEstimate ? Math.round(confirmedPriceEstimatedRevenue) : null,
    missingPriceEstimatedRevenue: hasEstimate ? Math.round(missingPriceEstimatedRevenue) : null,
    pricedSoldOut: hasEstimate ? pricedSoldOut : null,
    missingPriceSoldOut: hasEstimate ? missingPriceSoldOut : null,
    priceCoverageRate: pricedTotal > 0 ? Number((pricedSoldOut / pricedTotal).toFixed(4)) : null,
    priceEvidenceObserved: hasEstimate
  };
}

function companyPerformanceTrend(company = {}, observations = []) {
  const inventory = company.inventory || {};
  const observedTimesByRunId = companyRankObservationTimeMap(company, observations);
  const performanceCollectedAt = (snapshot = {}) => {
    const observed = observedTimesByRunId.get(String(snapshot.runId || "").trim()) || {};
    return observed.collectedAt || observed.collectedDate || snapshot.collectedAt || "";
  };
  const byKey = new Map();
  for (const snapshot of [
    ...(inventory.snapshots || []),
    inventory.previousLatest,
    inventory.latest
  ]) {
    if (!snapshot || !(snapshot.runId || snapshot.collectedAt)) continue;
    const key = snapshot.runId || snapshot.collectedAt;
    const current = byKey.get(key);
    if (!current || String(snapshot.collectedAt || "").localeCompare(String(current.collectedAt || "")) >= 0) byKey.set(key, snapshot);
  }
  const points = [...byKey.values()]
    .sort((a, b) => String(performanceCollectedAt(a)).localeCompare(String(performanceCollectedAt(b))))
    .slice(-12)
    .map((snapshot) => {
      const signal = snapshot.salesSignal || {};
      const lodging = signal.lodging || {};
      const dayUse = signal.dayUse || {};
      const maximumPolicy = snapshot.inventoryEvidenceVersion >= 3 || snapshot.productSnapshot?.inventoryEvidenceVersion >= 3;
      const lodgingRate = snapshotNumber(lodging.averageRate);
      const dayUseRate = snapshotNumber(dayUse.averageRate);
      const observedTypes = (maximumPolicy ? [lodging] : [lodging, dayUse]).filter((part) =>
        Number(part.days || 0) > 0
        || Number(part.totalSupply || 0) > 0
        || Number(part.totalSold || 0) > 0
        || snapshotNumber(part.averageRate) !== null
      );
      const supplyValues = observedTypes.map((part) => snapshotNumber(part.totalSupply));
      const soldValues = observedTypes.map((part) => snapshotNumber(part.totalSold));
      const hasCompleteSupply = observedTypes.length > 0 && supplyValues.every((value) => value !== null);
      const hasCompleteSold = observedTypes.length > 0 && soldValues.every((value) => value !== null);
      const totalSupply = hasCompleteSupply
        ? supplyValues.reduce((sum, value) => sum + value, 0)
        : null;
      const totalSold = hasCompleteSold
        ? soldValues.reduce((sum, value) => sum + value, 0)
        : null;
      const incomplete = observedTypes.some((part) => part.partial);
      const combinedRate = incomplete ? null : totalSupply !== null
        && totalSupply > 0
        && totalSold !== null
        ? Number((totalSold / totalSupply).toFixed(4))
        : (observedTypes.length === 1 ? snapshotNumber(observedTypes[0].averageRate) : null);
      const revenue = companySnapshotEstimatedRevenue(snapshot);
      return {
        runId: snapshot.runId || "",
        collectedAt: performanceCollectedAt(snapshot),
        checkIn: signal.checkIn || "",
        checkOut: signal.checkOut || "",
        observedDays: Number(lodging.days || dayUse.days || 0),
        reservationRate: combinedRate,
        lodgingReservationRate: lodgingRate,
        dayUseReservationRate: dayUseRate,
        totalSupply,
        totalSold,
        ...(maximumPolicy ? {
          inventoryEvidenceVersion: 3,
          publicBookings: snapshotNumber(lodging.publicBookings),
          phoneBookings: snapshotNumber(lodging.phoneBookings),
          sharedDayUseExcluded: snapshotNumber(lodging.sharedDayUseExcluded),
          dayUseBookings: snapshotNumber(dayUse.totalSold),
          partial: incomplete,
          reservationRateType: "lodging_maximum_capacity_estimate"
        } : {}),
        estimatedRevenue: revenue.estimatedRevenue,
        confirmedPriceEstimatedRevenue: revenue.confirmedPriceEstimatedRevenue,
        missingPriceEstimatedRevenue: revenue.missingPriceEstimatedRevenue,
        priceCoverageRate: revenue.priceCoverageRate,
        priceEvidenceObserved: revenue.priceEvidenceObserved,
        actualRevenue: null,
        revenueType: "estimated"
      };
    });
  return {
    source: "company_master_inventory_snapshots",
    revenueType: "estimated",
    actualRevenueAvailable: false,
    points
  };
}

function companyHistoryKeys(company = {}) {
  return new Set([
    company.companyId,
    normalizeCompanyIdentityName(company.primaryName),
    ...(company.aliases || []).map(normalizeCompanyIdentityName)
  ].filter(Boolean).map((value) => String(value).toLowerCase()));
}

function historyObservationMatchesCompany(row = {}, company = {}, keys = companyHistoryKeys(company)) {
  const companyKey = String(row.companyKey || "").toLowerCase();
  if (companyKey && keys.has(companyKey)) return true;
  const nameKey = normalizeCompanyIdentityName(row.companyName || "").toLowerCase();
  return Boolean(nameKey && keys.has(nameKey));
}

function companyHistoryDailyIdentity(company = {}) {
  const companyIds = new Set([
    company.companyId,
    ...(company.duplicateNotes || []).map((row) => row?.mergedCompanyId)
  ]
    .map((value) => String(value || "").trim().toLowerCase())
    .filter(Boolean));
  const nameKeys = new Set([
    company.primaryName,
    company.nameKey,
    ...(company.aliases || [])
  ]
    .map((value) => normalizeCompanyIdentityName(value).toLowerCase())
    .filter(Boolean));
  return { companyIds, nameKeys };
}

function historyDailyObservationMatchesCompany(row = {}, identity = {}) {
  const companyKey = String(row.companyKey || "").trim().toLowerCase();
  if (companyKey && identity.companyIds?.has(companyKey)) return true;
  // A canonical company id is stronger than a display name. Never let an
  // unrelated same-name company leak into the selected company's daily series.
  if (/^cmp_/i.test(companyKey)) return false;
  const companyKeyAsName = normalizeCompanyIdentityName(companyKey).toLowerCase();
  const observationNameKey = normalizeCompanyIdentityName(row.companyName || "").toLowerCase();
  return Boolean(
    (companyKeyAsName && identity.nameKeys?.has(companyKeyAsName))
    || (observationNameKey && identity.nameKeys?.has(observationNameKey))
  );
}

function historyDailyObservationOrder(row = {}) {
  const collectedAt = String(row.collectedAt || "").trim();
  const parsed = Date.parse(collectedAt);
  return {
    timestamp: Number.isFinite(parsed) ? parsed : 0,
    collectedAt,
    collectedDate: String(row.collectedDate || collectedAt.slice(0, 10) || "").trim(),
    runId: String(row.runId || "").trim()
  };
}

function historyDailyObservationIsNewer(candidate = {}, current = {}) {
  const left = historyDailyObservationOrder(candidate);
  const right = historyDailyObservationOrder(current);
  if (left.timestamp !== right.timestamp) return left.timestamp > right.timestamp;
  const collectedAtOrder = left.collectedAt.localeCompare(right.collectedAt);
  if (collectedAtOrder) return collectedAtOrder > 0;
  const collectedDateOrder = left.collectedDate.localeCompare(right.collectedDate);
  if (collectedDateOrder) return collectedDateOrder > 0;
  return left.runId.localeCompare(right.runId) > 0;
}

function companyHistoryObservationWithCurrentCapacity(row = {}, company = {}) {
  if (row.productType !== "lodging") return row;
  const correction = manualCorrectionLodgingBasisTotal(company.manualCorrection);
  const count = correction || companyMaximumRoomCapacity(company);
  if (!count) return row;
  const total = productSnapshotNumber(row.supply ?? row.total);
  if (row.inventoryEvidenceVersion >= 4 && total === count && !row.recalculationUnavailable) return row;
  const snapshot = {
    inventoryEvidenceVersion: row.inventoryEvidenceVersion,
    capacityBasis: row.capacityBasis,
    productSnapshot: { inventoryEvidenceVersion: row.inventoryEvidenceVersion,
      capacityBasis: row.capacityBasis, daily: [{ ...row, total }] }
  };
  const projected = companyInventorySnapshotWithCurrentCapacity(snapshot, company);
  if (projected === snapshot) return row;
  const daily = projected.productSnapshot.daily[0];
  return { ...row, ...daily, supply: daily.total, saleRate: null };
}

function companyHistoryDailyFallback(company = {}, observations = []) {
  const identity = companyHistoryDailyIdentity(company);
  const latestByStayDate = new Map();
  for (const row of observations) {
    const productType = String(row?.productType || "").trim().toLowerCase();
    if (!(["lodging", "dayuse"].includes(productType))) continue;
    if (!historyDailyObservationMatchesCompany(row, identity)) continue;
    const date = productSnapshotDate(row.stayDate || row.date);
    if (!date) continue;
    const key = `${productType}:${date}`;
    const current = latestByStayDate.get(key);
    if (!current || historyDailyObservationIsNewer(row, current)) latestByStayDate.set(key, row);
  }

  const observedRows = [...latestByStayDate.entries()]
    .map(([key, originalRow]) => {
      const row = companyHistoryObservationWithCurrentCapacity(originalRow, company);
      const [productType, date] = key.split(":");
      const evidenceBased = row.inventoryEvidenceVersion >= 2;
      const supplyValue = productSnapshotNumber(row.supply ?? row.total);
      const total = supplyValue !== null && (supplyValue > 0 || (evidenceBased && supplyValue === 0)) ? Math.round(supplyValue) : null;
      const availableValue = productSnapshotNumber(row.available);
      const available = total !== null
        && availableValue !== null
        && availableValue >= 0
        && availableValue <= total
        ? Math.round(availableValue)
        : null;
      const soldValue = productSnapshotNumber(row.sold);
      const explicitSold = (evidenceBased || total !== null)
        && soldValue !== null
        && soldValue >= 0
        && (evidenceBased || soldValue <= total)
        ? Math.round(soldValue)
        : null;
      const derivedSold = total !== null && available !== null ? total - available : null;
      const sold = evidenceBased ? explicitSold
        : (explicitSold !== null && derivedSold !== null && explicitSold !== derivedSold
          ? null : (explicitSold ?? derivedSold));
      const priceValue = productSnapshotNumber(row.price);
      const price = priceValue !== null && priceValue > 0 ? Math.round(priceValue) : null;
      const estimatedRevenue = evidenceBased ? productSnapshotNumber(row.estimatedRevenue)
        : (sold !== null && price !== null ? Math.round(sold * price) : null);
      const rate = total !== null && total > 0 && sold !== null && sold <= total && !row.inventoryConflict && !(row.inventoryEvidenceVersion >= 3 && (row.partial || row.missing || row.unknownUnavailable > 0))
        ? Number((sold / total).toFixed(4)) : null;
      return {
        date,
        ...(row.dayUseScheduleStatus ? { dayUseMode: row.dayUseMode, dayUsePresence: row.dayUsePresence,
          dayUseScheduleStatus: row.dayUseScheduleStatus, dayUseSharingStatus: row.dayUseSharingStatus } : {}),
        dayOfWeek: dayOfWeekFromDate(date),
        productType,
        productCount: null,
        total,
        supply: total,
        available,
        sold,
        saleRate: rate,
        reservationRate: rate,
        price,
        minPrice: price,
        maxPrice: price,
        estimatedRevenue,
        priceEvidenceType: price !== null ? "representative_observed_price" : "none",
        revenueEligible: false,
        actualRevenue: null,
        pricedSoldOut: evidenceBased ? productSnapshotNumber(row.pricedSoldOut) : (sold !== null && price !== null ? sold : null),
        missingPriceSoldOut: evidenceBased ? productSnapshotNumber(row.missingPriceSoldOut) : (sold !== null && price === null ? sold : null),
        inventoryEvidenceVersion: evidenceBased ? row.inventoryEvidenceVersion : null,
        ...(evidenceBased ? inventoryEstimateBreakdown(row) : {}),
        unverifiedOccupied: evidenceBased ? productSnapshotNumber(row.unverifiedOccupied) : null,
        inventoryShortfall: evidenceBased ? productSnapshotNumber(row.inventoryShortfall) : null,
        inventoryConflict: evidenceBased && Boolean(row.inventoryConflict),
        partial: evidenceBased && Boolean(row.partial),
        missing: evidenceBased && Boolean(row.missing),
        offlineReserved: evidenceBased ? Number(row.phoneBookings || 0) : null,
        revenueType: "estimated",
        reservationRateType: "public_inventory_estimate",
        actualRevenueAvailable: false,
        source: "history_observations",
        runId: String(row.runId || ""),
        collectedAt: String(row.collectedAt || ""),
        collectedDate: String(row.collectedDate || row.collectedAt || "").slice(0, 10)
      };
    })
    .filter((row) => row.total !== null || row.available !== null || row.sold !== null || row.price !== null)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.productType).localeCompare(String(b.productType)));
  const daily = observedRows.slice(-COMPANY_PRODUCT_SNAPSHOT_DAILY_LIMIT);
  const dates = daily.map((row) => row.date).filter(Boolean).sort();
  const collectedRows = [...observedRows].sort((a, b) => {
    const order = historyDailyObservationOrder(a);
    const other = historyDailyObservationOrder(b);
    return order.timestamp - other.timestamp
      || order.collectedAt.localeCompare(other.collectedAt)
      || order.collectedDate.localeCompare(other.collectedDate)
      || order.runId.localeCompare(other.runId);
  });
  const latest = collectedRows.at(-1) || {};
  const latestLodgingTotals = observedRows
    .filter((row) => row.runId === latest.runId && row.productType === "lodging")
    .map((row) => productSnapshotNumber(row.total ?? row.supply))
    .filter((value) => Number.isFinite(value) && value > 0);
  const lodgingBasisTotal = latestLodgingTotals.length ? Math.max(...latestLodgingTotals) : null;
  const collectedAtValues = daily.map((row) => row.collectedAt).filter(Boolean).sort();
  const collectedDateValues = daily.map((row) => row.collectedDate).filter(Boolean).sort();
  return {
    daily,
    archiveDaily: observedRows,
    basis: {
      source: "history_observations",
      sourceLabel: "실제 수집 이력",
      file: "history/observations.jsonl",
      runId: latest.runId || "",
      runIds: boundedUnique(daily.map((row) => row.runId).filter(Boolean), COMPANY_PRODUCT_SNAPSHOT_DAILY_LIMIT),
      collectedAt: latest.collectedAt || "",
      collectedDate: latest.collectedDate || "",
      lodgingBasisTotal,
      lodgingBasisRunId: lodgingBasisTotal !== null ? (latest.runId || "") : "",
      lodgingBasisCollectedAt: lodgingBasisTotal !== null ? (latest.collectedAt || latest.collectedDate || "") : "",
      observationRange: {
        start: collectedAtValues[0] || collectedDateValues[0] || "",
        end: collectedAtValues.at(-1) || collectedDateValues.at(-1) || ""
      },
      dateRange: { start: dates[0] || "", end: dates.at(-1) || "" },
      rowCount: daily.length,
      observedRowCount: observedRows.length,
      truncated: observedRows.length > daily.length,
      actualObservation: true
    }
  };
}

function companySalesHistorySummary(archiveRows = [], snapshotRows = [], today = kstDate(0)) {
  const estimateFields = ["publicBookings", "phoneBookings", "sharedDayUseExcluded", "unknownUnavailable", "publicRevenue", "phoneRevenue", "phonePricedBookings", "phoneMissingPriceBookings", "phoneFallbackRevenue", "phoneFallbackBookings", "explicitBlockedBookings", "explicitBlockedRevenue"];
  const isoDate = (value) => {
    const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return "";
    const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    const iso = Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : "";
    return iso === `${match[1]}-${match[2]}-${match[3]}` ? iso : "";
  };
  const shiftDate = (value, days) => {
    const iso = isoDate(value);
    if (!iso) return "";
    const date = new Date(`${iso}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + Number(days || 0));
    return date.toISOString().slice(0, 10);
  };
  const dayCount = (start, end) => {
    const first = Date.parse(`${isoDate(start)}T00:00:00Z`);
    const last = Date.parse(`${isoDate(end)}T00:00:00Z`);
    return Number.isFinite(first) && Number.isFinite(last) && last >= first
      ? Math.floor((last - first) / 86400000) + 1
      : 0;
  };
  const normalized = new Map();
  const addRow = (row = {}, snapshot = false) => {
    const date = isoDate(row.date || row.stayDate);
    const productType = String(row.productType || "lodging").toLowerCase();
    if (!date || !["lodging", "dayuse"].includes(productType)) return;
    const key = `${productType}:${date}`;
    const total = productSnapshotNumber(row.total ?? row.supply);
    const sold = productSnapshotNumber(row.sold);
    const estimatedRevenue = productSnapshotNumber(row.estimatedRevenue);
    const price = productSnapshotNumber(row.price ?? row.minPrice);
    const evidenceVersion = productSnapshotNumber(row.inventoryEvidenceVersion);
    const fixedPolicy = evidenceVersion >= 3;
    const missing = Boolean(row.missing);
    const partial = Boolean(row.partial || row.sharedDayUseIncomplete);
    const inventoryConflict = Boolean(row.inventoryConflict);
    const counts = Object.fromEntries(estimateFields.map((field) => [field, productSnapshotNumber(row[field])]));
    const estimateBreakdown = inventoryEstimateBreakdown(row);
    const unpricedPhoneOnly = fixedPolicy && counts.phoneBookings > 0 && !(counts.publicBookings > 0)
      && !(counts.phonePricedBookings > 0) && !(counts.phoneRevenue > 0);
    // Current evidence-derived history carries per-day valued public/phone
    // amounts. Legacy representative-price history still cannot become revenue.
    const valuedHistory = fixedPolicy && counts.publicRevenue !== null && counts.publicRevenue >= 0
      && counts.phoneRevenue !== null && counts.phoneRevenue >= 0 && estimatedRevenue !== null
      && Math.abs(estimatedRevenue - counts.publicRevenue - counts.phoneRevenue) < 1;
    // For incomplete coverage, count only values supported by normal product
    // responses: public bookings and explicit blocks. Unexplained capacity gaps
    // and unqueried day-use inventory never supply the missing revenue.
    const partialObservedRevenue = valuedHistory
      ? counts.publicRevenue + Math.min(counts.phoneRevenue, Math.max(0, counts.explicitBlockedRevenue || 0)) : 0;
    const countedRevenue = fixedPolicy && partial ? (partialObservedRevenue > 0 ? partialObservedRevenue : null) : estimatedRevenue;
    const existing = normalized.get(key);
    const next = {
      date,
      productType,
      dayUseMode: row.dayUseMode,
      dayUsePresence: row.dayUsePresence,
      dayUseScheduleStatus: row.dayUseScheduleStatus || "",
      dayUseSharingStatus: row.dayUseSharingStatus,
      inventoryEvidenceVersion: evidenceVersion,
      ...counts,
      ...(Array.isArray(row.phonePriceEstimates) ? { phonePriceEstimates: estimateBreakdown.phonePriceEstimates } : {}),
      ...(Object.hasOwn(estimateBreakdown, "priceUnknownCauses") ? { priceUnknownCauses: estimateBreakdown.priceUnknownCauses } : {}),
      ...(estimateBreakdown.priceRecoveryPolicy ? { priceRecoveryPolicy: estimateBreakdown.priceRecoveryPolicy } : {}),
      ...(estimateBreakdown.phoneValuation ? { phoneValuation: estimateBreakdown.phoneValuation } : {}),
      phoneValuationPolicy: row.phoneValuationPolicy || null,
      explicitBlockedDayUseUnverified: Boolean(row.explicitBlockedDayUseUnverified),
      missing,
      partial,
      inventoryConflict,
      sharedDayUseIncomplete: Boolean(row.sharedDayUseIncomplete),
      total: total !== null && total >= 0 ? total : null,
      sold: sold !== null && sold >= 0 ? sold : null,
      estimatedRevenue: countedRevenue !== null && countedRevenue >= 0 ? countedRevenue : null,
      price: price !== null && price > 0 ? price : null,
      priceEvidenceType: snapshot && price !== null && price > 0 ? "stay_date_observed_price" : (row.priceEvidenceType || "none"),
      rateBlocked: fixedPolicy && (missing || partial || inventoryConflict || counts.unknownUnavailable > 0
        || (Object.hasOwn(row, "reservationRate") && row.reservationRate === null)
        || (Object.hasOwn(row, "saleRate") && row.saleRate === null)),
      revenueEligible: (snapshot || valuedHistory) && countedRevenue !== null && countedRevenue >= 0
        && (!fixedPolicy || (!missing && (!partial || partialObservedRevenue > 0) && !inventoryConflict && !unpricedPhoneOnly)),
      collectedAt: String(row.collectedAt || ""),
      collectedDate: row.collectedAt ? kstDayKeyFromValue(row.collectedAt) : isoDate(row.collectedDate),
      runId: String(row.runId || ""),
      source: snapshot ? "product_snapshot" : "history_observations"
    };
    if (!existing || snapshot || historyDailyObservationIsNewer(next, existing)) normalized.set(key, next);
  };
  (Array.isArray(archiveRows) ? archiveRows : []).forEach((row) => addRow(row, false));
  (Array.isArray(snapshotRows) ? snapshotRows : []).forEach((row) => addRow(row, true));

  const byDate = new Map();
  for (const row of normalized.values()) {
    const group = byDate.get(row.date) || { date: row.date, rows: [] };
    group.rows.push(row);
    byDate.set(row.date, group);
  }
  const daily = [...byDate.values()].map((group) => {
    const fixedPolicy = group.rows.some((row) => row.inventoryEvidenceVersion >= 3);
    const dayUseUnobservedRows = group.rows.filter(row => row.dayUseScheduleStatus
      && (row.dayUseScheduleStatus !== "requested" || row.dayUsePresence === "absent"));
    const dayUseRows = group.rows.filter(row => row.productType === "dayuse");
    // Shared day-use sessions are separate from room-night capacity and bookings.
    const quantityRows = fixedPolicy ? group.rows.filter((row) => row.productType === "lodging") : group.rows;
    const completeQuantity = quantityRows.length > 0 && quantityRows.every((row) => row.total !== null && row.sold !== null && !row.missing);
    const total = quantityRows.length && quantityRows.every((row) => row.total !== null)
      ? quantityRows.reduce((sum, row) => sum + row.total, 0) : null;
    const sold = completeQuantity ? quantityRows.reduce((sum, row) => sum + row.sold, 0) : null;
    const rateEligible = completeQuantity && total > 0 && sold <= total && !quantityRows.some((row) => row.rateBlocked);
    const completeRevenue = group.rows.length > 0 && group.rows.every((row) => !row.missing && !row.partial && !row.inventoryConflict
      && (row.sold === 0 || row.revenueEligible === true));
    const observedPartialRevenue = quantityRows.some(row => row.revenueEligible && row.partial);
    const revenueEligible = completeRevenue || observedPartialRevenue;
    const valuedRows = group.rows.filter(row => row.revenueEligible || (row.sold === 0 && !row.missing && !row.partial && !row.inventoryConflict));
    const breakdown = Object.fromEntries(estimateFields.map((field) => [field,
      fixedPolicy && quantityRows.length && quantityRows.every((row) => row[field] !== null)
        ? quantityRows.reduce((sum, row) => sum + row[field], 0) : null
    ]));
    const estimatedRevenue = revenueEligible
      ? valuedRows.reduce((sum, row) => sum + Number(row.estimatedRevenue || 0), 0)
      : null;
    const collected = [...group.rows]
      .sort((a, b) => String(a.collectedAt || a.collectedDate).localeCompare(String(b.collectedAt || b.collectedDate)))
      .at(-1) || {};
    return {
      date: group.date,
      inventoryEvidenceVersion: fixedPolicy ? 3 : null,
      ...breakdown,
      phonePriceEstimates: quantityRows.flatMap(row => row.phonePriceEstimates || []),
      ...(quantityRows.some(row => Array.isArray(row.priceUnknownCauses)) ? { priceUnknownCauses: quantityRows.flatMap(row => row.priceUnknownCauses || []) } : {}),
      ...(quantityRows.length === 1 && quantityRows[0].priceRecoveryPolicy ? { priceRecoveryPolicy: quantityRows[0].priceRecoveryPolicy } : {}),
      ...(quantityRows.length === 1 && quantityRows[0].phoneValuation ? { phoneValuation: quantityRows[0].phoneValuation } : {}),
      explicitBlockedDayUseUnverified: quantityRows.some(row => row.explicitBlockedDayUseUnverified),
      total,
      sold,
      dayUseBookings: fixedPolicy && !dayUseUnobservedRows.length ? dayUseRows.reduce((sum, row) => sum + Number(row.publicBookings ?? row.sold ?? 0), 0) : null,
      dayUseObserved: fixedPolicy ? !dayUseUnobservedRows.length && dayUseRows.length > 0 : null,
      dayUseMissingReason: dayUseUnobservedRows.length ? (dayUseUnobservedRows.some(row => row.dayUsePresence === "absent")
        ? "no_day_use_product" : dayUseUnobservedRows[0].dayUseScheduleStatus) : "",
      missing: quantityRows.some((row) => row.missing),
      partial: quantityRows.some((row) => row.partial || row.rateBlocked),
      inventoryConflict: quantityRows.some((row) => row.inventoryConflict),
      reservationRate: rateEligible ? Number((sold / total).toFixed(4)) : null,
      estimatedRevenue,
      rateEligible,
      revenueEligible,
      revenuePartial: fixedPolicy && (group.rows.some((row) => row.phoneMissingPriceBookings > 0 || row.partial || row.explicitBlockedDayUseUnverified)
        || (revenueEligible && valuedRows.length < group.rows.length)),
      priceEvidenceType: revenueEligible ? (breakdown.phoneFallbackRevenue > 0 ? "same_product_observed_fallback" : "stay_date_observed_price")
        : (group.rows.some((row) => row.price !== null) ? "representative_only" : "none"),
      observedProductTypes: boundedUnique(group.rows.map((row) => row.productType), 4),
      collectedAt: collected.collectedAt || "",
      collectedDate: collected.collectedDate || "",
      runIds: boundedUnique(group.rows.map((row) => row.runId).filter(Boolean), 12)
    };
  }).sort((a, b) => a.date.localeCompare(b.date));

  const summaryFor = (rows, rangeStart, rangeEnd) => {
    const fixedPolicy = rows.some((row) => row.inventoryEvidenceVersion >= 3);
    const rateRows = rows.filter((row) => row.rateEligible);
    const revenueRows = rows.filter((row) => row.revenueEligible);
    const quantityRows = fixedPolicy ? rows : rateRows;
    const supply = quantityRows.reduce((sum, row) => sum + Number(row.total || 0), 0);
    const sold = quantityRows.reduce((sum, row) => sum + Number(row.sold || 0), 0);
    const completeRates = !fixedPolicy || rateRows.length === rows.length;
    const calendarDays = dayCount(rangeStart, rangeEnd);
    return {
      rangeStart: isoDate(rangeStart),
      rangeEnd: isoDate(rangeEnd),
      calendarDays,
      inventoryEvidenceVersion: fixedPolicy ? 3 : null,
      ...Object.fromEntries(estimateFields.map((field) => [field,
        fixedPolicy && rows.length && rows.every((row) => row[field] !== null)
          ? rows.reduce((sum, row) => sum + row[field], 0) : null
      ])),
      dayUseBookings: fixedPolicy && rows.every(row => row.dayUseBookings !== null)
        ? rows.reduce((sum, row) => sum + Number(row.dayUseBookings || 0), 0) : null,
      dayUseObservedDays: rows.filter(row => row.dayUseObserved === true).length,
      dayUseUnobservedDays: rows.filter(row => row.dayUseMissingReason).length,
      dayUsePartial: rows.some(row => row.dayUseMissingReason),
      explicitBlockedDayUseUnverified: rows.some(row => row.explicitBlockedDayUseUnverified),
      partial: fixedPolicy && (!completeRates || rows.some((row) => row.partial || row.missing)),
      revenuePartial: fixedPolicy && rows.some((row) => row.revenuePartial || !row.revenueEligible),
      observedDays: rows.length,
      missingDays: Math.max(0, calendarDays - rows.length) + rows.filter((row) => row.missing).length,
      rateObservedDays: rateRows.length,
      revenueObservedDays: revenueRows.length,
      supply: quantityRows.length ? supply : null,
      sold: quantityRows.some((row) => row.sold !== null) ? sold : null,
      reservationRate: completeRates && supply > 0 ? Number((sold / supply).toFixed(4)) : null,
      estimatedRevenue: revenueRows.length ? Math.round(revenueRows.reduce((sum, row) => sum + Number(row.estimatedRevenue || 0), 0)) : null
    };
  };
  const previousDay = shiftDate(today, -1);
  const currentRows = daily.filter((row) => row.date >= today);
  const pastRows = daily.filter((row) => row.date <= previousDay);
  const firstPastDate = pastRows[0]?.date || "";
  const latestCurrentDate = currentRows.at(-1)?.date || "";
  const monthMap = new Map();
  pastRows.forEach((row) => {
    const monthKey = row.date.slice(0, 7);
    const bucket = monthMap.get(monthKey) || [];
    bucket.push(row);
    monthMap.set(monthKey, bucket);
  });
  const months = [...monthMap.entries()].map(([monthKey, rows]) => {
    const [year, month] = monthKey.split("-").map(Number);
    const monthStart = `${monthKey}-01`;
    const monthEnd = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
    const rangeStart = firstPastDate > monthStart ? firstPastDate : monthStart;
    const rangeEnd = previousDay < monthEnd ? previousDay : monthEnd;
    const weekMap = new Map();
    rows.forEach((row) => {
      const date = new Date(`${row.date}T00:00:00Z`);
      const day = date.getUTCDay();
      const monday = shiftDate(row.date, -(day === 0 ? 6 : day - 1));
      const bucket = weekMap.get(monday) || [];
      bucket.push(row);
      weekMap.set(monday, bucket);
    });
    const weeks = [...weekMap.entries()].map(([weekStart, weekRows]) => {
      const weekEnd = shiftDate(weekStart, 6);
      const boundedStart = weekStart < rangeStart ? rangeStart : weekStart;
      const boundedEnd = weekEnd > rangeEnd ? rangeEnd : weekEnd;
      return {
        key: weekStart,
        label: `${boundedStart}~${boundedEnd}`,
        summary: summaryFor(weekRows, boundedStart, boundedEnd),
        daily: weekRows
      };
    }).sort((a, b) => a.key.localeCompare(b.key));
    return {
      key: monthKey,
      year,
      month,
      summary: summaryFor(rows, rangeStart, rangeEnd),
      weeks
    };
  }).sort((a, b) => b.key.localeCompare(a.key));
  const yearMap = new Map();
  months.forEach((month) => {
    const bucket = yearMap.get(month.year) || [];
    bucket.push(month);
    yearMap.set(month.year, bucket);
  });
  return {
    schemaVersion: 1,
    source: "history_observations",
    actualObservation: !daily.some((row) => row.phoneBookings > 0),
    actualRevenueAvailable: false,
    containsEstimates: daily.some((row) => row.inventoryEvidenceVersion >= 3),
    generatedAt: new Date().toISOString(),
    current: {
      summary: currentRows.length ? summaryFor(currentRows, today, latestCurrentDate) : null,
      daily: currentRows
    },
    past: {
      rangeStart: firstPastDate,
      rangeEnd: pastRows.length ? previousDay : "",
      years: [...yearMap.entries()]
        .sort((a, b) => b[0] - a[0])
        .map(([year, yearMonths]) => {
          const rows = pastRows.filter((row) => Number(row.date.slice(0, 4)) === Number(year));
          const yearStart = `${year}-01-01`;
          const yearEnd = `${year}-12-31`;
          const rangeStart = firstPastDate > yearStart ? firstPastDate : yearStart;
          const rangeEnd = previousDay < yearEnd ? previousDay : yearEnd;
          return { year, summary: summaryFor(rows, rangeStart, rangeEnd), months: yearMonths };
        })
    },
    definitions: {
      reservationRate: daily.some((row) => row.inventoryEvidenceVersion >= 3) ? "숙박 공개 예약 + 전화예약 추정 합계 ÷ 최대 객실 기준 총량. 당일 이용은 별도 집계하며 일부 미확인 기간은 비율 표시 보류" : "판매추정수 합계 ÷ 공개 총량 합계",
      estimatedRevenue: "숙박일별 가격 근거가 확인된 예약과 전화예약 추정 금액. 실제 결제 매출이 아니며 가격 미확인 전화예약은 제외",
      missingDates: "수집하지 않은 날짜는 0으로 계산하지 않음",
      week: "월요일부터 일요일"
    }
  };
}

function companyLeadTimeSummary(company = {}, observations = []) {
  const keys = companyHistoryKeys(company);
  const byObservation = new Map();
  for (const row of observations) {
    if (row.productType !== "lodging" || !historyObservationMatchesCompany(row, company, keys) || !row.stayDate) continue;
    const collectedAt = row.collectedAt || row.collectedDate || "";
    const key = [row.productType, row.stayDate, collectedAt].join("|");
    const current = byObservation.get(key);
    if (!current || Number(row.supply || 0) > Number(current.supply || 0)) byObservation.set(key, row);
  }
  const rows = [...byObservation.values()];
  const byStay = new Map();
  for (const row of rows) {
    const key = `${row.productType}:${row.stayDate}`;
    const bucket = byStay.get(key) || [];
    bucket.push(row);
    byStay.set(key, bucket);
  }
  const events = [];
  let negativeChangeCount = 0;
  for (const bucket of byStay.values()) {
    bucket.sort((a, b) => String(a.collectedAt || a.collectedDate || "").localeCompare(String(b.collectedAt || b.collectedDate || "")));
    for (let index = 1; index < bucket.length; index += 1) {
      const previous = bucket[index - 1];
      const current = bucket[index];
      const soldDelta = Number(current.sold || 0) - Number(previous.sold || 0);
      if (soldDelta < 0) {
        negativeChangeCount += Math.abs(soldDelta);
        continue;
      }
      if (soldDelta <= 0) continue;
      const leadTimeDays = Number.isFinite(Number(current.leadTimeDays))
        ? Number(current.leadTimeDays)
        : dateDiffDays(current.collectedAt ? kstDayKeyFromValue(current.collectedAt) : String(current.collectedDate || "").slice(0, 10), current.stayDate);
      if (!Number.isFinite(leadTimeDays) || leadTimeDays < 0) continue;
      events.push({
        stayDate: current.stayDate,
        collectedAt: current.collectedAt || "",
        leadTimeDays,
        pickup: soldDelta,
        previousSold: Number(previous.sold || 0),
        currentSold: Number(current.sold || 0)
      });
    }
  }
  const pickupCount = events.reduce((sum, row) => sum + row.pickup, 0);
  const weightedDays = events.reduce((sum, row) => sum + row.leadTimeDays * row.pickup, 0);
  const averageDays = pickupCount > 0 ? Number((weightedDays / pickupCount).toFixed(1)) : null;
  const weightedMedianLowerRank = Math.floor((pickupCount + 1) / 2);
  const weightedMedianUpperRank = Math.floor(pickupCount / 2) + 1;
  let weightedMedianRunning = 0;
  let weightedMedianLower = null;
  let weightedMedianUpper = null;
  let medianDays = null;
  for (const event of [...events].sort((a, b) => a.leadTimeDays - b.leadTimeDays)) {
    weightedMedianRunning += event.pickup;
    if (weightedMedianLower === null && weightedMedianRunning >= weightedMedianLowerRank) weightedMedianLower = event.leadTimeDays;
    if (weightedMedianRunning < weightedMedianUpperRank) continue;
    weightedMedianUpper = event.leadTimeDays;
    break;
  }
  if (weightedMedianLower !== null && weightedMedianUpper !== null) {
    medianDays = Number(((weightedMedianLower + weightedMedianUpper) / 2).toFixed(1));
  }
  const observationDates = rows.map((row) => row.collectedAt ? kstDayKeyFromValue(row.collectedAt) : row.collectedDate).filter(Boolean).sort();
  const collectedDateCount = new Set(observationDates).size;
  const stayDates = rows.map((row) => row.stayDate).filter(Boolean).sort();
  const status = collectedDateCount < 2
    ? "insufficient_observations"
    : (pickupCount > 0 ? "ready" : "no_pickup_observed");
  const bucketMap = new Map();
  events.forEach((row) => bucketMap.set(row.leadTimeDays, (bucketMap.get(row.leadTimeDays) || 0) + row.pickup));
  return {
    averageDays,
    medianDays,
    pickupCount,
    observationCount: rows.length,
    collectedDateCount,
    status,
    statusLabel: status === "ready" ? "추정 가능" : status === "no_pickup_observed" ? "픽업 관측 대기" : "동일 숙박일 2회 이상 관측 필요",
    source: "inventory_pickup_estimate",
    actualBookingLeadTime: false,
    observationRange: { start: observationDates[0] || "", end: observationDates.at(-1) || "" },
    stayDateRange: { start: stayDates[0] || "", end: stayDates.at(-1) || "" },
    negativeChangeCount,
    buckets: [...bucketMap.entries()]
      .map(([leadTimeDays, pickup]) => ({ leadTimeDays, pickup }))
      .sort((a, b) => b.leadTimeDays - a.leadTimeDays),
    recentEvents: events.sort((a, b) => String(b.collectedAt || "").localeCompare(String(a.collectedAt || ""))).slice(0, 20)
  };
}

function companyProductStoredRunTimeMap(company = {}) {
  const byRunId = new Map();
  const remember = (row = {}) => {
    const runId = String(row?.runId || "").trim();
    const collectedAt = String(row?.collectedAt || row?.collectedDate || "").trim();
    if (!runId || !collectedAt) return;
    const current = byRunId.get(runId) || "";
    if (!current || collectedAt > current) byRunId.set(runId, collectedAt);
  };
  const inventory = company.inventory || {};
  [
    inventory.latest,
    inventory.previousLatest,
    ...(inventory.snapshots || []),
    company.latestCollection,
    ...(company.collectionRouteHistory || []),
    company.demandSignals?.latest,
    ...(company.demandSignals?.snapshots || [])
  ].filter(Boolean).forEach(remember);
  Object.values(company.keywords || {}).forEach((keyword) => (keyword.runs || []).forEach(remember));
  return byRunId;
}

function companyProductSourceRunIds(company = {}) {
  return boundedUnique([
    ...(company.runIds || []),
    ...(company.inventory?.runIds || []),
    ...Object.values(company.keywords || {}).flatMap((keyword) => (keyword.runs || []).map((row) => row.runId)),
    company.lastRunId,
    company.firstRunId
  ], 120);
}

function companyProductRecoveryRunIds(company = {}, observations = [], runTimes = new Map()) {
  const observedTimes = companyRankObservationTimeMap(company, observations);
  const storedTimes = companyProductStoredRunTimeMap(company);
  const runIds = companyProductSourceRunIds(company);
  const insertionOrder = new Map(runIds.map((runId, index) => [runId, index]));
  return runIds
    .filter(Boolean)
    .sort((left, right) => {
      const leftObserved = observedTimes.get(left) || {};
      const rightObserved = observedTimes.get(right) || {};
      const leftAt = leftObserved.collectedAt
        || leftObserved.collectedDate
        || runTimes.get(left)
        || storedTimes.get(left)
        || "";
      const rightAt = rightObserved.collectedAt
        || rightObserved.collectedDate
        || runTimes.get(right)
        || storedTimes.get(right)
        || "";
      return String(rightAt).localeCompare(String(leftAt))
        || Number(insertionOrder.get(right) || 0) - Number(insertionOrder.get(left) || 0);
    })
    .slice(0, 20);
}

function companyProductRunObservedAt(company = {}, observations = [], runId = "") {
  const identity = companyHistoryDailyIdentity(company);
  return (Array.isArray(observations) ? observations : [])
    .filter((row) => String(row?.runId || "") === String(runId || "") && historyDailyObservationMatchesCompany(row, identity))
    .map((row) => String(row.collectedAt || row.collectedDate || "").trim())
    .filter(Boolean)
    .sort()[0] || "";
}

function companyProductAvailabilityMatch(company = {}, item = {}) {
  const placeIds = new Set((company.placeIds || []).map((value) => String(value || "").trim()).filter(Boolean));
  const bookingIds = new Set((company.bookingBusinessIds || []).map((value) => String(value || "").trim()).filter(Boolean));
  const placeId = String(extractNaverPlaceId(item) || "").trim();
  const bookingId = String(extractBookingBusinessId(item) || "").trim();
  if (placeId && placeIds.size && !placeIds.has(placeId)) return "";
  if (bookingId && bookingIds.size && !bookingIds.has(bookingId)) return "";
  if (placeId && placeIds.has(placeId)) return "place_id";
  if (bookingId && bookingIds.has(bookingId)) return "booking_business_id";
  return "";
}

async function recoverCompanyProductSourceFromRuns(company = {}, observations = [], { scoped = false } = {}) {
  // A selected company's candidate set is already bounded by its own stored
  // references. Listing unrelated output directories supplies no extra candidate
  // ids and used to repeat this global scan for every detail request.
  const listedRuns = scoped ? (await Promise.all(companyProductSourceRunIds(company).map(async id => {
    const dir = resolveRunDir(id);
    if (!dir) return null;
    try {
      const [manifest, stat, files] = await Promise.all([readManifest(dir), fsp.stat(dir), fsp.readdir(dir)]);
      if (isIncompleteRunDirectory(manifest, files) || manifest && /^\?+$/.test(String(manifest.keyword || "").trim())) return null;
      return { id, collectedAt: runCollectedAt(id, manifest || {}, stat), updatedAt: stat.mtime.toISOString() };
    } catch { return null; }
  }))).filter(Boolean) : await listRuns().catch(() => []);
  const listedRunTimes = new Map(listedRuns.map((run) => [
    String(run?.id || "").trim(),
    String(run?.collectedAt || run?.updatedAt || "").trim()
  ]));
  const storedTimes = companyProductStoredRunTimeMap(company);
  const loadedCandidates = [];
  for (const runId of companyProductRecoveryRunIds(company, observations, listedRunTimes)) {
    const data = await loadRun(runId, {
      skipCompanyMaster: true,
      skipHistory: true,
      skipTraffic: true,
      skipTourismVisitors: true,
      skipTourismVisitorHistory: true,
      skipTourismDemandStrengthHistory: true,
      skipTourismResourceDemandHistory: true,
      skipTourismDiversityHistory: true,
      ...(scoped ? { capacityCompanies: [company] } : {})
    }).catch(() => null);
    if (!data) continue;
    const sourceItem = (data.availability?.items || []).find((candidate) => companyProductAvailabilityMatch(company, candidate));
    if (!sourceItem) continue;
    const item = applyCompanyManualCorrection(sourceItem, company);
    const actualObservedAt = companyProductRunObservedAt(company, observations, runId);
    const runObservedAt = String(data.run?.collectedAt || data.run?.updatedAt || "").trim();
    loadedCandidates.push({
      runId,
      // Later recovery reads only run metadata and this company's selected
      // item. Do not retain every other company's response across candidates.
      data: { run: data.run },
      item,
      identityMatch: companyProductAvailabilityMatch(company, item),
      observedAt: actualObservedAt || runObservedAt || storedTimes.get(runId) || "",
      insertionOrder: company.runIds?.indexOf(runId) ?? -1
    });
  }
  loadedCandidates.sort((left, right) =>
    String(right.observedAt || "").localeCompare(String(left.observedAt || ""))
    || (Number.isInteger(right.insertionOrder) ? right.insertionOrder : -1)
      - (Number.isInteger(left.insertionOrder) ? left.insertionOrder : -1)
  );

  // Historical summary snapshots may have discarded their raw daily stock.
  // Recover every run's observed maximum before applying one shared capacity.
  const recoveredMaximum = Math.max(companyMaximumRoomCapacity(company), ...loadedCandidates.map(({ item }) =>
    Number(item.inventoryEvidence?.capacityBasis?.currentObservedMaximum || item.inventoryEvidence?.lodging?.observedMaximum || 0)
  ));
  for (const candidate of loadedCandidates) candidate.item = applyInventoryEvidence({
    ...candidate.item,
    inventoryCapacityBaseline: { ...(candidate.item.inventoryCapacityBaseline || {}), lodging: recoveredMaximum }
  });
  const evidenceProjections = loadedCandidates
    .filter((candidate) => candidate.item.inventoryEvidence?.version >= 2)
    .map(({ data, item, runId, observedAt }) => ({
      runId,
      snapshot: {
        runId,
        collectedAt: observedAt,
        inventoryEvidenceVersion: item.inventoryEvidence.version,
        readOnlyRecalculated: true,
        salesSignal: companySalesSignalFromItem(item, data.run || {}),
        revenue: companyRevenueSnapshotFromItem(item),
        productSnapshot: {
          ...compactCompanyProductSnapshot(item, data.run || {}, observedAt),
          readOnlyRecalculated: true
        }
      },
      observations: buildHistoryObservations({
        run: data.run,
        availability: { items: [{ ...item, companyId: company.companyId }] }
      }, observedAt)
    }));
  let legacyProductPreview = null;
  for (const candidate of loadedCandidates) {
    const { data, item, identityMatch, observedAt } = candidate;
    const recoveredSnapshot = compactCompanyProductSnapshot(item, data.run || {}, observedAt);
    if (Array.isArray(recoveredSnapshot?.products) && recoveredSnapshot.products.length) {
      return {
        productSnapshot: recoveredSnapshot,
        evidenceProjections,
        legacyProductPreview: null,
        recoveredFromRun: true,
        identityMatch
      };
    }
    if (!legacyProductPreview) {
      const preview = legacyProductPreviewFromItem(item, data.run || {}, observedAt);
      if (preview) {
        legacyProductPreview = {
          ...preview,
          sourceFile: data.run?.files?.overall || "",
          identityMatch
        };
      }
    }
  }
  return {
    productSnapshot: null,
    evidenceProjections,
    legacyProductPreview,
    recoveredFromRun: Boolean(legacyProductPreview),
    identityMatch: legacyProductPreview?.identityMatch || ""
  };
}

function companyInventoryEvidenceReadView(company = {}, observations = [], projections = []) {
  if (!projections.length) return { company, observations };
  const byRun = new Map(projections.map((projection) => [projection.runId, projection]));
  const projectSnapshot = (snapshot) => {
    if (!snapshot || !byRun.has(snapshot.runId)) return snapshot;
    return { ...snapshot, ...byRun.get(snapshot.runId).snapshot };
  };
  const inventory = company.inventory || {};
  const identity = companyHistoryDailyIdentity(company);
  return {
    company: {
      ...company,
      inventory: {
        ...inventory,
        latest: projectSnapshot(inventory.latest),
        previousLatest: projectSnapshot(inventory.previousLatest),
        snapshots: (inventory.snapshots || []).map(projectSnapshot)
      }
    },
    observations: [
      ...observations.filter((row) => !(byRun.has(row.runId) && historyDailyObservationMatchesCompany(row, identity))),
      ...projections.flatMap((projection) => projection.observations || [])
    ]
  };
}

function companyInventoryNeedsEvidenceRecovery(company = {}) {
  if (company.manualCorrection?.active !== false && company.manualCorrection?.productStockCorrections?.length) return true;
  const inventories = [company.inventory?.latest, company.inventory?.previousLatest, ...(company.inventory?.snapshots || [])].filter(Boolean);
  const maximum = companyMaximumRoomCapacity(company);
  const override = manualCorrectionLodgingBasisTotal(company.manualCorrection);
  const expected = override || maximum;
  const expectedSource = override ? "db_correction" : "observed_maximum";
  if (!inventories.some((inventory) => inventory.productSnapshot?.products?.length)) return true;
  return inventories.some((inventory) => {
    const snapshot = inventory.productSnapshot;
    const hasProductView = Boolean(snapshot?.products?.length || snapshot?.daily?.length);
    const hasSignalView = Boolean(inventory.salesSignal?.lodging?.days || inventory.salesSignal?.dayUse?.days || inventory.revenue);
    if (!hasProductView && !hasSignalView) return false;
    const version = Number(inventory.inventoryEvidenceVersion ?? snapshot?.inventoryEvidenceVersion ?? 0);
    if (version < 5 || (hasProductView && Number(snapshot.inventoryEvidenceVersion || 0) < 5)) return true;
    if (snapshot?.phoneValuationPolicy !== "proportional_product_shortfall_v2"
      && (Number(inventory.revenue?.lodging?.phoneMissingPriceBookings || 0) > 0
        || inventory.salesSignal?.lodging?.partial
        || (snapshot?.daily || []).some(row => row.productType === "lodging"
          && (Number(row.phoneMissingPriceBookings || 0) > 0 || row.partial || row.sharedDayUseIncomplete || Number(row.unknownUnavailable || 0) > 0)))) return true;
    const basis = snapshot?.capacityBasis || inventory.capacityBasis;
    if (basis?.source && basis.source !== expectedSource) return true;
    if (!(expected > 0)) return false;
    const capacities = [
      basis?.count,
      inventory.salesSignal?.lodging?.minTotal,
      inventory.salesSignal?.lodging?.maxTotal,
      ...(snapshot?.daily || []).filter((row) => row.productType === "lodging").map((row) => row.total)
    ].map(productSnapshotNumber).filter((value) => value !== null);
    return capacities.some((capacity) => capacity !== expected);
  });
}

async function summarizeCompanyMasterDetail(companyId = "", { strictIdentity = false, includeObservationFlow = false, detailSources = null } = {}) {
  const id = String(companyId || "").trim();
  if (!id) return null;
  const [master, allObservations] = detailSources
    ? [detailSources.master, detailSources.observations]
    : await Promise.all([readCompanyMaster(), readHistoryObservations()]);
  const rawCompany = master.companies?.[id];
  if (!rawCompany) return null;
  const ids = companyHistoryDailyIdentity(rawCompany).companyIds;
  const observations = strictIdentity ? allObservations.filter(row => ids.has(String(row.companyKey || row.companyId || '').trim().toLowerCase())) : allObservations;
  const needsEvidenceRecovery = companyInventoryNeedsEvidenceRecovery(rawCompany);
  const recoveredProductSource = needsEvidenceRecovery
    ? await recoverCompanyProductSourceFromRuns(rawCompany, observations, { scoped: Boolean(detailSources) })
    : { productSnapshot: null, legacyProductPreview: null, recoveredFromRun: false, evidenceProjections: [] };
  const readView = companyInventoryEvidenceReadView(rawCompany, observations, recoveredProductSource.evidenceProjections || []);
  const viewCompany = { ...readView.company, inventory: companyInventoryWithManualCorrection(readView.company) };
  const viewObservations = readView.observations;
  const company = companyRecordSummary(viewCompany);
  const productSnapshotCandidates = [
    viewCompany.inventory?.latest,
    viewCompany.inventory?.previousLatest,
    ...(viewCompany.inventory?.snapshots || [])
  ]
    .filter(Boolean)
    .map((inventory) => inventory.productSnapshot)
    .filter((snapshot) => snapshot && typeof snapshot === "object")
    .sort((a, b) => String(b.collectedAt || "").localeCompare(String(a.collectedAt || "")));
  const latestSnapshot = productSnapshotCandidates[0] || viewCompany.inventory?.latest?.productSnapshot || null;
  let productSnapshot = productSnapshotCandidates.find((snapshot) => Array.isArray(snapshot.products) && snapshot.products.length) || latestSnapshot;
  if (!(Array.isArray(productSnapshot?.products) && productSnapshot.products.length)
    && Array.isArray(recoveredProductSource.productSnapshot?.products) && recoveredProductSource.productSnapshot.products.length) {
    productSnapshot = recoveredProductSource.productSnapshot;
  }
  const recoveredDaily = recoveredProductSource.productSnapshot?.inventoryEvidenceVersion >= 2
    ? recoveredProductSource.productSnapshot : null;
  const dailySnapshot = productSnapshotCandidates.find((snapshot) => Array.isArray(snapshot.daily) && snapshot.daily.length)
    || recoveredDaily || latestSnapshot;
  const snapshotDaily = Array.isArray(dailySnapshot?.daily) ? dailySnapshot.daily : [];
  const historyDailyFallback = snapshotDaily.length ? null : companyHistoryDailyFallback(viewCompany, viewObservations);
  const historySalesArchive = historyDailyFallback || companyHistoryDailyFallback(viewCompany, viewObservations);
  const daily = snapshotDaily.length ? snapshotDaily : historyDailyFallback.daily;
  const observationBasis = {
    latest: {
      runId: latestSnapshot?.runId || "",
      collectedAt: latestSnapshot?.collectedAt || ""
    },
    products: {
      runId: productSnapshot?.productsRunId || productSnapshot?.runId || "",
      collectedAt: productSnapshot?.productsCollectedAt || productSnapshot?.collectedAt || ""
    },
    daily: snapshotDaily.length
      ? {
          source: dailySnapshot.readOnlyRecalculated ? "source_recalculation" : "product_snapshot",
          sourceLabel: dailySnapshot.readOnlyRecalculated ? "저장 원문 기준 재계산" : "업체 마스터 상품 스냅샷",
          inventoryEvidenceVersion: dailySnapshot.inventoryEvidenceVersion >= 2 ? dailySnapshot.inventoryEvidenceVersion : null,
          runId: dailySnapshot?.dailyRunId || dailySnapshot?.runId || "",
          collectedAt: dailySnapshot?.dailyCollectedAt || dailySnapshot?.collectedAt || "",
          dateRange: dailySnapshot?.dateRange || { start: "", end: "" },
          rowCount: snapshotDaily.length,
          actualObservation: true
        }
      : historyDailyFallback.basis
  };
  return {
    company,
    products: Array.isArray(productSnapshot?.products) ? productSnapshot.products : [],
    legacyProductPreview: recoveredProductSource.legacyProductPreview || null,
    daily,
    salesArchive: {
      source: "history_observations",
      sourceLabel: "실제 수집 이력",
      daily: Array.isArray(historySalesArchive?.archiveDaily) ? historySalesArchive.archiveDaily : [],
      rowCount: Number(historySalesArchive?.archiveDaily?.length || 0),
      actualObservation: true
    },
    salesHistory: companySalesHistorySummary(
      Array.isArray(historySalesArchive?.archiveDaily) ? historySalesArchive.archiveDaily : [],
      snapshotDaily.map(row => ({...row,
        collectedAt: row.collectedAt || (!row.collectedDate ? dailySnapshot?.dailyCollectedAt || dailySnapshot?.collectedAt : "") || "",
        runId: row.runId || dailySnapshot?.dailyRunId || dailySnapshot?.runId || ""
      }))
    ),
    priceGroups: Array.isArray(productSnapshot?.priceGroups) ? productSnapshot.priceGroups : [],
    productSummary: productSnapshot?.summary || latestSnapshot?.summary || null,
    capacityBasis: dailySnapshot?.capacityBasis || viewCompany.inventory?.latest?.capacityBasis || null,
    capacityReview: companySnapshotCapacityReview(dailySnapshot || viewCompany.inventory?.latest?.productSnapshot || {}, viewCompany),
    roomGuideReference: dailySnapshot?.roomGuideReference || null,
    inventoryReviewEvidence: {
      exclusionEvidence: dailySnapshot?.exclusionEvidence || [],
      normalizationEvidence: dailySnapshot?.normalizationEvidence || [],
      excludedNonRoomProductCount: Number(dailySnapshot?.excludedNonRoomProductCount || 0)
    },
    observationBasis,
    rankTrend: companyRankTrend(rawCompany, master, observations),
    performanceTrend: companyPerformanceTrend(viewCompany, viewObservations),
    ...(includeObservationFlow ? { observationFlow: require('./lib/insight_observation_flow.cjs').buildObservationFlow(
      viewObservations.filter(row => ids.has(String(row.companyKey || row.companyId || '').trim().toLowerCase())),
      rows => {
        const archive=companyHistoryDailyFallback(viewCompany,rows).archiveDaily;
        const history=companySalesHistorySummary(archive,[]);
        return [...history.current.daily,...history.past.years.flatMap(y=>y.months.flatMap(m=>m.weeks.flatMap(w=>w.daily)))];
      }
    ) } : {}),
    leadTime: companyLeadTimeSummary(viewCompany, viewObservations),
    definitions: {
      estimatedRevenue: dailySnapshot?.inventoryEvidenceVersion >= 3
        ? "공개 예약과 방막기(전화·타채널 예약 추정)를 포함한 예상액. 당일 가격이 없는 전화예약은 같은 상품의 다른 관측일 가격으로 보완하고 근거 날짜를 표시함. 확인된 데이유즈 공유 수량은 제외하며 미조회 공유 수량은 확인 필요. 실제 결제 매출이 아님"
        : dailySnapshot?.inventoryEvidenceVersion === 2
        ? "공개 예약 필드 관측 수량과 상품별 공개 가격의 예상액. 실제 결제 매출이 아님"
        : "네이버 공개 가격과 재고 변화로 계산한 예상매출",
      actualRevenue: "업체 실제 예약·결제 자료가 연결되기 전에는 제공하지 않음",
      dailyReservationRate: dailySnapshot?.inventoryEvidenceVersion >= 3
        ? "공개 예약과 전화예약 추정 합계를 최대 객실 수 기준 총량으로 나눈 비율. 데이유즈 공유 차단은 숙박 예약에서 제외"
        : dailySnapshot?.inventoryEvidenceVersion === 2
        ? "공개 예약 필드 관측 수량을 같은 날짜의 채널 공급 수량으로 나눈 비율"
        : "네이버 공개 재고의 전체 수량과 잔여 수량 차이로 계산한 판매 추정률",
      leadTime: "동일 숙박일의 반복 재고 관측에서 증가한 판매 추정량 기준",
      regionalMedianRank: "같은 키워드·같은 수집 회차에서 관측된 업체들을 순위순으로 놓았을 때의 중간순위. 지역 전체 숙박시장 평균이 아님"
    }
  };
}

async function backfillCompanyMasterFromRuns(payload = {}) {
  const requestedRunIds = Array.isArray(payload.runIds)
    ? new Set(payload.runIds.map((value) => String(value || "").trim()).filter(Boolean))
    : null;
  const limit = Number(payload.limit);
  const runs = (await listRuns())
    .filter((run) => !requestedRunIds || requestedRunIds.has(run.id))
    .sort((a, b) => String(a.updatedAt || "").localeCompare(String(b.updatedAt || "")))
    .slice(0, Number.isFinite(limit) && limit > 0 ? Math.min(500, Math.round(limit)) : undefined);
  const startedAt = new Date().toISOString();
  const processed = [];
  const failed = [];
  let touchedCompanies = 0;

  for (const run of runs) {
    try {
      const data = await loadRun(run.id, {
        skipHistory: true,
        skipTourismVisitors: true,
        skipTourismDemandStrengthHistory: true
      });
      const currentRunCompanies = Number(data?.companyMaster?.currentRunCompanies || 0);
      touchedCompanies += currentRunCompanies;
      processed.push({
        runId: run.id,
        label: run.label || run.id,
        updatedAt: run.updatedAt,
        currentRunCompanies,
        totalCompanies: data?.companyMaster?.totalCompanies || 0
      });
    } catch (error) {
      failed.push({
        runId: run.id,
        label: run.label || run.id,
        message: error.message || String(error)
      });
    }
  }

  return {
    ...(await summarizeCompanyMaster()),
    backfill: {
      startedAt,
      finishedAt: new Date().toISOString(),
      requestedRuns: runs.length,
      processedRuns: processed.length,
      failedRuns: failed.length,
      touchedCompanies,
      runs: processed.slice(-30).reverse(),
      failed
    }
  };
}

function buildHistoryObservations(data, collectedAt) {
  const run = data?.run || {};
  const dbRoute = runCollectionDbRoute(run);
  const checkIn = run.checkIn || runDateFromId(run.id) || kstDate(0);
  const keyword = run.keyword || run.label || "";
  const keywordKey = compactKeyword(keyword).toLowerCase();
  const items = data?.availability?.items || [];
  const observations = [];

  for (const item of items) {
    const companyKey = item.companyId || compactKeyword(item.name || "").toLowerCase();
    if (!companyKey) continue;
    const detailOrigin = item.naverBookingDetailOrigin;
    const detailObservedAt = detailOrigin?.observedAt || collectedAt;
    const collectedDate = detailObservedAt ? kstDayKeyFromValue(detailObservedAt) : (runDateFromId(run.id) || kstDate(0));

    for (const productType of ["lodging", "dayuse"]) {
      const series = historySeriesForItem(item, productType, checkIn);
      for (const row of series) {
        const evidenceBased = row.inventoryEvidenceVersion >= 2;
        if (evidenceBased && row.missing) continue;
        const total = evidenceBased ? productSnapshotNumber(row.total) : normalizeObservationNumber(row.total);
        const available = evidenceBased ? productSnapshotNumber(row.available) : normalizeObservationNumber(row.available);
        if (total === null || available === null || total < 0 || (!evidenceBased && total === 0)) continue;
        const sold = evidenceBased ? productSnapshotNumber(row.sold) : Math.max(0, total - Math.max(0, available));
        if (sold === null || sold < 0) continue;
        const leadTimeDays = dateDiffDays(collectedDate, row.stayDate);
        const observationId = stableHash([
          run.id,
          keywordKey,
          companyKey,
          productType,
          row.stayDate
        ].join("|"));

        observations.push({
          schemaVersion: 1,
          observationId,
          runId: run.id,
          runLabel: run.label || "",
          keyword,
          keywordKey,
          searchMode: run.searchMode || "",
          productMode: run.productMode || "",
          ...(item.dayUseScheduleStatus ? { dayUseMode: item.dayUseMode, dayUsePresence: item.dayUsePresence,
            dayUseScheduleStatus: item.dayUseScheduleStatus, dayUseSharingStatus: item.dayUseSharingStatus } : {}),
          sourceRole: run.sourceRole || "",
          collectionSource: run.collectionSource || "",
          collectionSourceLabel: run.collectionSourceLabel || "",
          collectionPurpose: normalizeCollectionPurpose(run.collectionPurpose || "revenue_detail"),
          collectionPurposeLabel: run.collectionPurposeLabel || COLLECTION_PURPOSES[normalizeCollectionPurpose(run.collectionPurpose || "revenue_detail")] || COLLECTION_PURPOSES.revenue_detail,
          collectionProfile: run.collectionProfile || "",
          collectionProfileLabel: run.collectionProfileLabel || "",
          collectionDbRoute: dbRoute.key || "",
          collectionDbRouteLabel: dbRoute.label || "",
          collectedAt: detailObservedAt,
          collectedDate,
          ...(detailOrigin ? {
            detailReused: true, detailSourceRunId: detailOrigin.sourceRunId,
            detailSourceWorkerKey: detailOrigin.workerKey, rankObservedAt: collectedAt
          } : {}),
          stayDate: row.stayDate,
          leadTimeDays,
          companyName: item.name || "",
          companyKey,
          region: item.region || "",
          rank: item.rank ?? null,
          productType,
          supply: total,
          available: Math.max(0, available),
          sold,
          saleRate: total > 0 && sold <= total && !row.inventoryConflict && !(row.inventoryEvidenceVersion >= 3 && (row.partial || row.unknownUnavailable > 0)) ? Number((sold / total).toFixed(4)) : null,
          price: evidenceBased ? "" : (item.price || ""),
          ...(evidenceBased ? {
            inventoryEvidenceVersion: row.inventoryEvidenceVersion,
            ...inventoryEstimateBreakdown(row),
            partial: Boolean(row.partial),
            missing: Boolean(row.missing),
            estimatedRevenue: productSnapshotNumber(row.estimatedRevenue),
            pricedSoldOut: productSnapshotNumber(row.pricedSoldOut),
            missingPriceSoldOut: productSnapshotNumber(row.missingPriceSoldOut),
            unverifiedOccupied: productSnapshotNumber(row.unverifiedOccupied),
            inventoryShortfall: productSnapshotNumber(row.inventoryShortfall),
            inventoryConflict: Boolean(row.inventoryConflict)
          } : {}),
          listType: item.listType || "",
          inventoryScope: item.inventoryScope || "",
          inventoryMemo: item.inventoryMemo || "",
          inventoryConfidenceGrade: item.inventoryConfidenceGrade || "",
          inventoryConfidenceScore: item.inventoryConfidenceScore ?? null,
          inventoryAlerts: item.inventoryAlerts || [],
          sourceUrl: item.url || "",
          rawLabel: row.label || ""
        });
      }
    }
  }

  return observations;
}

async function readHistoryObservations() {
  try {
    const text = await fsp.readFile(HISTORY_OBSERVATIONS_FILE, "utf8");
    const deduped = new Map();
    for (const line of text.split(/\r?\n/)) {
      if (!line.trim()) continue;
      try {
        const row = JSON.parse(line);
        if (row?.observationId) deduped.set(row.observationId, row);
      } catch {
        // Keep reading even if one historical line was partially written.
      }
    }
    return [...deduped.values()];
  } catch {
    return [];
  }
}

async function storeRunHistoryEvidence(runId, observations = []) {
  const safeRunId = String(runId || "").trim();
  if (!safeRunId || path.basename(safeRunId) !== safeRunId) {
    const error = new Error("유효하지 않은 회차 ID로 관측 증거를 저장할 수 없습니다.");
    error.code = "invalid_history_evidence_run_id";
    throw error;
  }
  const payload = {
    schemaVersion: 1,
    evidenceType: "naver_company_observations",
    runId: safeRunId,
    observationCount: observations.length,
    observations
  };
  const serialized = JSON.stringify(payload, null, 2);
  const sha256 = crypto.createHash("sha256").update(serialized).digest("hex");
  const filePath = path.join(HISTORY_EVIDENCE_DIR, `${safeRunId}__${sha256.slice(0, 16)}.json`);
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fsp.mkdir(HISTORY_EVIDENCE_DIR, { recursive: true });
  try {
    await fsp.writeFile(tempPath, serialized, { encoding: "utf8", flag: "wx" });
    try {
      await fsp.link(tempPath, filePath);
    } catch (error) {
      if (error?.code !== "EEXIST") {
        try {
          await fsp.copyFile(tempPath, filePath, fs.constants.COPYFILE_EXCL);
        } catch (copyError) {
          if (copyError?.code !== "EEXIST") throw copyError;
        }
      }
      const existing = await fsp.readFile(filePath, "utf8");
      const existingHash = crypto.createHash("sha256").update(existing).digest("hex");
      if (existingHash !== sha256) {
        const conflict = new Error(`같은 회차의 관측 증거가 서로 다릅니다: ${safeRunId}`);
        conflict.code = "history_evidence_conflict";
        throw conflict;
      }
    }
  } finally {
    await fsp.rm(tempPath, { force: true }).catch(() => {});
  }
  return {
    file: path.relative(DATA_DIR, filePath).replace(/\\/g, "/"),
    filePath,
    sha256,
    observationCount: observations.length
  };
}

async function appendHistoryForRun(runId, options = {}) {
  const waitingAt = Date.now();
  return runAnalyticalWork(() => companyIntegratedDb.deferProcessing(() => sharedWrite(() => {
    options.onStage?.("historyWriteWaitMs", Date.now() - waitingAt);
    return appendHistoryForRunUnlocked(runId, options);
  })), { priority: "foreground", kind: "history-ingestion" });
}

async function appendHistoryForRunUnlocked(runId, options = {}) {
  const step = async (name, work) => {
    const began = Date.now();
    try { return await work(); }
    finally { options.onStage?.(name, Date.now() - began); }
  };
  const dirPath = resolveRunDir(runId);
  if (!dirPath || !fs.existsSync(dirPath)) return { appended: 0, reason: "run_not_found" };
  if (!allowsDerivedUpdates(await readManifest(dirPath))) {
    return { appended: 0, reason: "scheduled_collection_quality_hold" };
  }
  const data = await step("historyLoadMs", () => loadRun(runId, {
    skipHistory: true,
    reuseIngestionMaster: true,
    skipTourismVisitors: true,
    skipTourismDemandStrengthHistory: true,
    ...(options.skipExternal ? {skipTraffic:true,skipTourismVisitorHistory:true,skipTourismResourceDemandHistory:true,skipTourismDiversityHistory:true} : {})
  }));
  if (!data) return { appended: 0, reason: "run_not_found" };
  const collectedAt = data.run?.collectedAt || "";
  const dbRoute = runCollectionDbRoute(data?.run || {});
  if (!dbRoute.appliesHistory) {
    return {
      appended: 0,
      reason: "collection_route_excludes_history",
      dbRoute
    };
  }
  const observations = buildHistoryObservations(data, collectedAt);
  if (!observations.length) return { appended: 0, reason: "no_observations" };
  const { existingIds: knownObservations, needsSeparator } = await step("historyIdScanMs", () => historyObservationIndex.findObservationIds({
    observationIds: observations.map(row => row.observationId)
  }));
  const evidence = masterDbDualWriteQueue.mode === "shadow"
    ? await storeRunHistoryEvidence(runId, observations).catch((error) => ({
      error: error.message || String(error),
      code: error.code || "history_evidence_write_failed"
    }))
    : null;
  const missing = observations.filter(row => {
    if (knownObservations.has(row.observationId)) return false;
    knownObservations.add(row.observationId); return true;
  });
  let indexUpdated = true;
  await step("historyAppendMs", async () => {
    if (missing.length) {
      const monthlyReason = error => typeof keywordMonthlyDeltaReason === "function" ? keywordMonthlyDeltaReason(error) : "KEYWORD_DELTA_SOURCE_UNAVAILABLE";
      let sourceStampBefore = null, monthlySourceError = null;
      try { sourceStampBefore = await readKeywordMonthlySourceStamp(HISTORY_OBSERVATIONS_FILE, true); }
      catch (error) { monthlySourceError = monthlyReason(error); }
      const update = await historyObservationIndex.append(`${needsSeparator ? "\n" : ""}${missing.map(row => JSON.stringify(row)).join("\n")}\n`);
      indexUpdated = update.indexed;
      try {
        if (monthlySourceError) throw Object.assign(new Error(monthlySourceError), { code: monthlySourceError });
        const sourceStampAfter = await readKeywordMonthlySourceStamp(HISTORY_OBSERVATIONS_FILE);
        const delta = await keywordMonthlySourceDelta.recordHistoryDelta({ runId, rows: JSON.parse(JSON.stringify(missing)),
          sourceStamp: { before: sourceStampBefore, after: sourceStampAfter }, indexUpdated });
        if (delta.status !== "complete") console.error("keyword_monthly_source_delta_needs_verification", monthlyReason(delta));
      } catch (error) { console.error("keyword_monthly_source_delta_needs_verification", monthlyReason(error)); }
      // An index publication failure cannot append the same source twice.
      // The next verified reader rebuilds it from the successfully saved raw
      // stream; pending aggregation still revalidates before publishing.
      if (!indexUpdated) console.error("history_observation_index_update_pending");
    }
  });
  const result = { appended: missing.length, observationCount: observations.length, file: "history/observations.jsonl", companyMaster: data.companyMaster || null,
    observationIndex: { updated: indexUpdated } };
  // Publish derived views only after durable source history. Run reads used by
  // the aggregation pass skip both company-master and history writes.
  if (missing.length) {
    await invalidateIndustryAnalysis("observations_saved");
    // Only identities resolved against the committed active master may enter
    // the queue. Legacy observations can still use a company-name key.
    await step("historyIntegrationQueueMs", () => queueIntegratedCompanies(data.companyMaster?.activeCompanyIds || [], "observations_saved"));
  }
  if (masterDbDualWriteQueue.mode === "shadow") result.evidence = evidence;
  return result;
}

function historyDayIndex(dateText) {
  const date = new Date(`${dateText}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date.getUTCDay();
}

function createHistoryBucket(label = "") {
  return {
    label,
    observations: 0,
    sold: 0,
    supply: 0,
    available: 0,
    runIds: new Set(),
    companyKeys: new Set()
  };
}

function addHistoryObservation(bucket, row) {
  const supply = Number(row.supply || 0);
  if (!Number.isFinite(supply) || supply <= 0) return;
  bucket.observations += 1;
  bucket.sold += Number(row.sold || 0);
  bucket.supply += supply;
  bucket.available += Number(row.available || 0);
  if (row.runId) bucket.runIds.add(row.runId);
  if (row.companyKey) bucket.companyKeys.add(row.companyKey);
}

function finalizeHistoryBucket(bucket) {
  return {
    label: bucket.label,
    observations: bucket.observations,
    sold: bucket.sold,
    supply: bucket.supply,
    available: bucket.available,
    saleRate: bucket.supply ? Number((bucket.sold / bucket.supply).toFixed(4)) : null,
    runCount: bucket.runIds.size,
    companyCount: bucket.companyKeys.size
  };
}

function summarizeHistoryBenchmarks(observations) {
  const dayLabels = ["일", "월", "화", "수", "목", "금", "토"];
  const lodgingRows = observations.filter((row) => row.productType === "lodging");
  const weekdayBucket = createHistoryBucket("누적 평일");
  const allBucket = createHistoryBucket("누적 전체");
  const dayBuckets = new Map();
  const companyBuckets = new Map();

  for (const row of lodgingRows) {
    const dayIndex = historyDayIndex(row.stayDate);
    if (dayIndex === null) continue;
    addHistoryObservation(allBucket, row);

    if (!dayBuckets.has(dayIndex)) dayBuckets.set(dayIndex, createHistoryBucket(dayLabels[dayIndex]));
    addHistoryObservation(dayBuckets.get(dayIndex), row);

    if (dayIndex >= 1 && dayIndex <= 4) {
      addHistoryObservation(weekdayBucket, row);
      const key = row.companyKey || "";
      if (key) {
        if (!companyBuckets.has(key)) {
          companyBuckets.set(key, {
            companyName: row.companyName || "",
            weekday: createHistoryBucket("누적 평일"),
            all: createHistoryBucket("누적 전체")
          });
        }
        addHistoryObservation(companyBuckets.get(key).weekday, row);
      }
    }

    const key = row.companyKey || "";
    if (key) {
      if (!companyBuckets.has(key)) {
        companyBuckets.set(key, {
          companyName: row.companyName || "",
          weekday: createHistoryBucket("누적 평일"),
          all: createHistoryBucket("누적 전체")
        });
      }
      addHistoryObservation(companyBuckets.get(key).all, row);
    }
  }

  const companyBenchmarks = {};
  for (const [key, buckets] of companyBuckets.entries()) {
    companyBenchmarks[key] = {
      companyName: buckets.companyName,
      weekday: finalizeHistoryBucket(buckets.weekday),
      all: finalizeHistoryBucket(buckets.all)
    };
  }

  return {
    all: finalizeHistoryBucket(allBucket),
    weekday: finalizeHistoryBucket(weekdayBucket),
    byDay: [...dayBuckets.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([dayIndex, bucket]) => ({
        dayIndex,
        ...finalizeHistoryBucket(bucket)
      })),
    companyBenchmarks
  };
}

function summarizeHistoryTimeline(observations) {
  const dateBuckets = new Map();
  const lodgingRows = observations.filter((row) => row.productType === "lodging");

  for (const row of lodgingRows) {
    const collectedDate = String(row.collectedDate || row.collectedAt || "").slice(0, 10);
    if (!collectedDate) continue;
    const bucket = dateBuckets.get(collectedDate) || {
      collectedDate,
      observations: 0,
      sold: 0,
      supply: 0,
      available: 0,
      runIds: new Set(),
      companyKeys: new Set()
    };
    bucket.observations += 1;
    bucket.sold += Number(row.sold || 0);
    bucket.supply += Number(row.supply || 0);
    bucket.available += Number(row.available || 0);
    if (row.runId) bucket.runIds.add(row.runId);
    if (row.companyKey) bucket.companyKeys.add(row.companyKey);
    dateBuckets.set(collectedDate, bucket);
  }

  return [...dateBuckets.values()]
    .sort((a, b) => a.collectedDate.localeCompare(b.collectedDate))
    .map((bucket) => ({
      collectedDate: bucket.collectedDate,
      observations: bucket.observations,
      sold: bucket.sold,
      supply: bucket.supply,
      available: bucket.available,
      saleRate: bucket.supply ? Number((bucket.sold / bucket.supply).toFixed(4)) : null,
      runCount: bucket.runIds.size,
      companyCount: bucket.companyKeys.size
    }));
}

function summarizeHistoryOpsForKeyword(keywordBucket) {
  const timeline = [...keywordBucket.dateBuckets.values()]
    .sort((a, b) => a.collectedDate.localeCompare(b.collectedDate))
    .map((bucket) => ({
      collectedDate: bucket.collectedDate,
      observations: bucket.observations,
      sold: bucket.sold,
      supply: bucket.supply,
      saleRate: bucket.supply ? Number((bucket.sold / bucket.supply).toFixed(4)) : null,
      runCount: bucket.runIds.size,
      companyCount: bucket.companyKeys.size
    }));

  const latest = timeline.at(-1) || null;
  const previous = timeline.length > 1 ? timeline.at(-2) : null;
  const comparison = latest && previous
    ? {
        previousDate: previous.collectedDate,
        latestDate: latest.collectedDate,
        saleRateDelta: Number(((latest.saleRate || 0) - (previous.saleRate || 0)).toFixed(4)),
        soldDelta: latest.sold - previous.sold,
        supplyDelta: latest.supply - previous.supply,
        companyDelta: latest.companyCount - previous.companyCount
      }
    : null;

  const companyTrends = [...keywordBucket.companyBuckets.values()]
    .map((bucket) => {
      const byDate = [...bucket.dateBuckets.values()]
        .sort((a, b) => a.collectedDate.localeCompare(b.collectedDate))
        .map((dateBucket) => ({
          collectedDate: dateBucket.collectedDate,
          sold: dateBucket.sold,
          supply: dateBucket.supply,
          saleRate: dateBucket.supply ? Number((dateBucket.sold / dateBucket.supply).toFixed(4)) : null,
          observations: dateBucket.observations
        }));
      const rates = byDate.map((row) => row.saleRate).filter((value) => Number.isFinite(value));
      return {
        companyName: bucket.companyName,
        companyKey: bucket.companyKey,
        observations: bucket.observations,
        sold: bucket.sold,
        supply: bucket.supply,
        saleRate: bucket.supply ? Number((bucket.sold / bucket.supply).toFixed(4)) : null,
        runCount: bucket.runIds.size,
        dateCount: bucket.dateBuckets.size,
        latest: byDate.at(-1) || null,
        minRate: rates.length ? Math.min(...rates) : null,
        maxRate: rates.length ? Math.max(...rates) : null,
        volatility: rates.length ? Number((Math.max(...rates) - Math.min(...rates)).toFixed(4)) : null,
        byDate: byDate.slice(-8)
      };
    })
    .sort((a, b) => (b.volatility || 0) - (a.volatility || 0) || b.observations - a.observations)
    .slice(0, 12);

  return {
    keyword: keywordBucket.keyword,
    keywordKey: keywordBucket.keywordKey,
    observations: keywordBucket.observations,
    lodgingObservations: keywordBucket.lodgingObservations,
    dayUseObservations: keywordBucket.dayUseObservations,
    runCount: keywordBucket.runIds.size,
    companyCount: keywordBucket.companyKeys.size,
    dateCount: keywordBucket.dateBuckets.size,
    firstCollectedDate: timeline[0]?.collectedDate || "",
    latestCollectedDate: latest?.collectedDate || "",
    sold: keywordBucket.sold,
    supply: keywordBucket.supply,
    saleRate: keywordBucket.supply ? Number((keywordBucket.sold / keywordBucket.supply).toFixed(4)) : null,
    timeline: timeline.slice(-10),
    comparison,
    companyTrends
  };
}

async function summarizeHistoryOperations() {
  const observations = await readHistoryObservations();
  const keywordBuckets = new Map();
  const runIds = new Set();
  const companyKeys = new Set();

  for (const row of observations) {
    const keywordKey = String(row.keywordKey || compactKeyword(row.keyword || "")).toLowerCase();
    if (!keywordKey) continue;
    runIds.add(row.runId);
    if (row.companyKey) companyKeys.add(row.companyKey);

    if (!keywordBuckets.has(keywordKey)) {
      keywordBuckets.set(keywordKey, {
        keyword: row.keyword || keywordKey,
        keywordKey,
        observations: 0,
        lodgingObservations: 0,
        dayUseObservations: 0,
        sold: 0,
        supply: 0,
        runIds: new Set(),
        companyKeys: new Set(),
        dateBuckets: new Map(),
        companyBuckets: new Map()
      });
    }

    const bucket = keywordBuckets.get(keywordKey);
    bucket.keyword = bucket.keyword || row.keyword || keywordKey;
    bucket.observations += 1;
    if (row.productType === "lodging") bucket.lodgingObservations += 1;
    if (row.productType === "dayuse") bucket.dayUseObservations += 1;
    if (row.runId) bucket.runIds.add(row.runId);
    if (row.companyKey) bucket.companyKeys.add(row.companyKey);

    const supply = Number(row.supply || 0);
    const sold = Number(row.sold || 0);
    if (row.productType === "lodging" && Number.isFinite(supply) && supply > 0) {
      bucket.sold += Number.isFinite(sold) ? sold : 0;
      bucket.supply += supply;
      const collectedDate = String(row.collectedDate || row.collectedAt || "").slice(0, 10) || "unknown";
      const dateBucket = bucket.dateBuckets.get(collectedDate) || {
        collectedDate,
        observations: 0,
        sold: 0,
        supply: 0,
        runIds: new Set(),
        companyKeys: new Set()
      };
      dateBucket.observations += 1;
      dateBucket.sold += Number.isFinite(sold) ? sold : 0;
      dateBucket.supply += supply;
      if (row.runId) dateBucket.runIds.add(row.runId);
      if (row.companyKey) dateBucket.companyKeys.add(row.companyKey);
      bucket.dateBuckets.set(collectedDate, dateBucket);

      if (row.companyKey) {
        const companyBucket = bucket.companyBuckets.get(row.companyKey) || {
          companyName: row.companyName || "",
          companyKey: row.companyKey,
          observations: 0,
          sold: 0,
          supply: 0,
          runIds: new Set(),
          dateBuckets: new Map()
        };
        companyBucket.companyName = companyBucket.companyName || row.companyName || row.companyKey;
        companyBucket.observations += 1;
        companyBucket.sold += Number.isFinite(sold) ? sold : 0;
        companyBucket.supply += supply;
        if (row.runId) companyBucket.runIds.add(row.runId);
        const companyDateBucket = companyBucket.dateBuckets.get(collectedDate) || {
          collectedDate,
          observations: 0,
          sold: 0,
          supply: 0
        };
        companyDateBucket.observations += 1;
        companyDateBucket.sold += Number.isFinite(sold) ? sold : 0;
        companyDateBucket.supply += supply;
        companyBucket.dateBuckets.set(collectedDate, companyDateBucket);
        bucket.companyBuckets.set(row.companyKey, companyBucket);
      }
    }
  }

  const keywords = [...keywordBuckets.values()]
    .map(summarizeHistoryOpsForKeyword)
    .sort((a, b) => (b.latestCollectedDate || "").localeCompare(a.latestCollectedDate || "") || b.observations - a.observations);

  return {
    generatedAt: new Date().toISOString(),
    storage: "jsonl",
    file: "history/observations.jsonl",
    overall: {
      keywordCount: keywords.length,
      observationCount: observations.length,
      runCount: runIds.size,
      companyCount: companyKeys.size,
      latestCollectedAt: observations.map((row) => row.collectedAt).filter(Boolean).sort().at(-1) || ""
    },
    keywords
  };
}

async function summarizeHistoryForRun(data) {
  const run = data?.run || {};
  const keywordKey = compactKeyword(run.keyword || run.label || "").toLowerCase();
  if (!keywordKey) return { enabled: true, observationCount: 0, runCount: 0, currentRunObservationCount: 0 };
  const observations = (await readHistoryObservations()).filter((row) => row.keywordKey === keywordKey);
  const currentRunObservationCount = observations.filter((row) => row.runId === run.id).length;
  const runIds = new Set(observations.map((row) => row.runId).filter(Boolean));
  const companyKeys = new Set(observations.map((row) => row.companyKey).filter(Boolean));
  const leadBuckets = new Map();

  for (const row of observations) {
    if (!Number.isFinite(row.leadTimeDays) || !Number.isFinite(row.supply) || row.supply <= 0) continue;
    const bucket = leadBuckets.get(row.leadTimeDays) || {
      leadTimeDays: row.leadTimeDays,
      observations: 0,
      sold: 0,
      supply: 0,
      available: 0
    };
    bucket.observations += 1;
    bucket.sold += Number(row.sold || 0);
    bucket.supply += Number(row.supply || 0);
    bucket.available += Number(row.available || 0);
    leadBuckets.set(row.leadTimeDays, bucket);
  }

  const leadTime = [...leadBuckets.values()]
    .sort((a, b) => b.leadTimeDays - a.leadTimeDays)
    .map((bucket) => ({
      ...bucket,
      saleRate: bucket.supply ? Number((bucket.sold / bucket.supply).toFixed(4)) : null
    }));
  const benchmarks = summarizeHistoryBenchmarks(observations);
  const timeline = summarizeHistoryTimeline(observations);

  return {
    enabled: true,
    storage: "jsonl",
    file: "history/observations.jsonl",
    keyword: run.keyword || "",
    observationCount: observations.length,
    currentRunObservationCount,
    runCount: runIds.size,
    companyCount: companyKeys.size,
    latestCollectedAt: observations.map((row) => row.collectedAt).filter(Boolean).sort().at(-1) || "",
    canAnalyzeLeadTime: runIds.size >= 2,
    leadTime,
    benchmarks,
    timeline
  };
}

function availabilityPlaceKey(row) {
  const explicit = row.place_id || row["place_id"];
  if (explicit) return `place:${explicit}`;

  const urlText = `${row.url || ""} ${row["네이버예약URL"] || ""}`;
  const placeMatch = urlText.match(/\/accommodation\/(\d+)/);
  if (placeMatch) return `place:${placeMatch[1]}`;

  const bookingMatch = urlText.match(/\/bizes\/(\d+)/);
  if (bookingMatch) return `booking:${bookingMatch[1]}`;

  const name = compactKeyword(row["업체명"] || row.name || "");
  const region = compactKeyword(row["소재지클러스터"] || row["검색클러스터"] || row["지역"] || row["주소"] || row.location || "");
  return name ? `name:${name}:${region}` : "";
}

function availabilityBookingBusinessId(row = {}) {
  return extractBookingBusinessId({
    ...row,
    naverBookingUrl: row["네이버예약URL"] || row.naverBookingUrl || ""
  });
}

function addressRegionFromAddress(address = "") {
  const tokens = String(address || "").trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return "";
  const suffixPattern = /(특별자치시|특별시|광역시|자치시|시|군|구)$/u;
  for (let index = 1; index < tokens.length; index += 1) {
    if (suffixPattern.test(tokens[index])) return tokens[index].replace(suffixPattern, "");
  }
  return suffixPattern.test(tokens[0]) ? tokens[0].replace(suffixPattern, "") : "";
}

function rowAddressRegion(row = {}) {
  return row["소재지클러스터"] ||
    row.addressRegion ||
    row.actualRegion ||
    addressRegionFromAddress(row["주소"] || row.address || row.location || "");
}

function rowSearchRegion(row = {}) {
  return row["검색클러스터"] || row["지역"] || row.searchCluster || row.searchRegion || "";
}

function rowDisplayRegion(row = {}) {
  return rowAddressRegion(row) || rowSearchRegion(row) || "";
}

function rankingRowBase(row = {}, fallbackRank = 0, source = "overall") {
  const overallRank = numericField(row, ["overall_rank"]);
  const regionalRank = numericField(row, ["순위"]);
  const adRank = numericField(row, ["ad_order"]);
  const rank = source === "overall"
    ? overallRank
    : source === "regional"
      ? regionalRank
      : adRank;
  const placeId = extractNaverPlaceId(row);
  const searchRegion = rowSearchRegion(row);
  const addressRegion = rowAddressRegion(row);
  const boundary = regionBoundaryInfo(searchRegion, addressRegion, row["주소"] || row.address || row.location || "");
  const naverOtaExposures = jsonArrayField(row, ["네이버OTA노출JSON", "naverOtaExposures"]);
  const naverChannelObservation = naverChannelObservationFromItem({ ...row, naverOtaExposures });
  return {
    sourceKey: availabilityPlaceKey(row),
    placeId,
    place_id: placeId,
    rank: rank || fallbackRank,
    overallRank,
    regionalRank,
    adRank,
    rankingSource: source,
    rankingSourceLabel: source === "overall" ? "네이버 전체 순위" : source === "regional" ? "네이버 지역별 순위" : "네이버 광고 순위",
    searchKeyword: row["검색키워드"] || row.query || "",
    searchCluster: searchRegion,
    searchRegion,
    addressRegion,
    regionBoundaryStatus: boundary.status,
    regionBoundaryLabel: boundary.label,
    regionBoundaryDetail: boundary.detail,
    outsideSearchRegion: boundary.outside,
    name: row["업체명"] || row.name || "확인불가",
    category: row["카테고리"] || row.category || "",
    lodgingType: row["숙박유형클러스터"] || row.accommodationMarketType || row.lodgingType || "",
    accommodationMarketType: row["숙박유형클러스터"] || row.accommodationMarketType || row.lodgingType || "",
    region: rowDisplayRegion(row),
    address: row["주소"] || row.location || "",
    price: row["예약최저가"] || row["금액"] || row.price || "",
    bookingStatus: row["네이버예약재고수집상태"] || row["예약가능근거"] || "",
    naverCouponStatus: row["네이버쿠폰노출상태"] || row.naverCouponStatus || "",
    naverCouponNames: row["네이버쿠폰명"] || row.naverCouponNames || "",
    naverCouponChannel: row["네이버쿠폰확인채널"] || row.naverCouponChannel || "",
    naverCouponDetail: row["네이버쿠폰상세"] || row.naverCouponDetail || "",
    naverOtaExposures,
    naverChannelObservation,
    url: row.url || row["네이버예약URL"] || ""
  };
}

function summarizeRankingRows(overallRows = [], adRows = [], regionalRows = [], availability = {}) {
  const availabilityItems = availability.items || [];
  const availabilityByKey = new Map();
  availabilityItems.forEach((item, index) => {
    const keys = [
      item.sourceKey,
      item.placeId ? `place:${item.placeId}` : "",
      item.place_id ? `place:${item.place_id}` : "",
      item.bookingBusinessId ? `booking:${item.bookingBusinessId}` : ""
    ].filter(Boolean);
    for (const key of keys) {
      if (!availabilityByKey.has(key)) availabilityByKey.set(key, { item, index });
    }
  });

  const regionalByKey = new Map();
  for (const row of regionalRows) {
    const key = availabilityPlaceKey(row);
    const rank = numericField(row, ["순위"]);
    if (!key || !rank) continue;
    const current = regionalByKey.get(key);
    if (!current || rank < current.rank) {
      regionalByKey.set(key, {
        rank,
        keyword: row["검색키워드"] || "",
        region: row["지역"] || row["검색클러스터"] || ""
      });
    }
  }

  const adByKey = new Map();
  for (const row of adRows) {
    const key = availabilityPlaceKey(row);
    const rank = numericField(row, ["ad_order"]);
    if (key && rank) adByKey.set(key, { rank });
  }

  const sourceRows = overallRows.length ? overallRows : (regionalRows.length ? regionalRows : adRows);
  const source = overallRows.length ? "overall" : (regionalRows.length ? "regional" : "ad");
  const items = sourceRows
    .map((row, index) => {
      const base = rankingRowBase(row, index + 1, source);
      const linked = availabilityByKey.get(base.sourceKey);
      const regional = regionalByKey.get(base.sourceKey);
      const ad = adByKey.get(base.sourceKey);
      return {
        ...(linked?.item || {}),
        ...base,
        rank: base.rank || linked?.item?.rank || index + 1,
        hasInventory: Boolean(linked),
        availabilityIndex: Number.isInteger(linked?.index) ? linked.index : -1,
        inventoryRank: linked?.item?.rank || null,
        regionalRank: regional?.rank || base.regionalRank || null,
        regionalKeyword: regional?.keyword || "",
        regionalCluster: regional?.region || "",
        adRank: ad?.rank || base.adRank || null,
        naverCouponStatus: base.naverCouponStatus || linked?.item?.naverCouponStatus || "",
        naverCouponNames: base.naverCouponNames || linked?.item?.naverCouponNames || "",
        naverCouponChannel: base.naverCouponChannel || linked?.item?.naverCouponChannel || "",
        naverCouponDetail: base.naverCouponDetail || linked?.item?.naverCouponDetail || "",
        bookingStatus: base.bookingStatus || linked?.item?.basis || (linked ? "재고 분석 완료" : "재고 미수집")
      };
    })
    .sort((a, b) => Number(a.rank || 9999) - Number(b.rank || 9999));

  return {
    source: source === "overall" ? "naver_overall" : source === "regional" ? "naver_regional" : "naver_ad",
    total: overallRows.length || regionalRows.length || adRows.length || 0,
    inventoryLinkedCount: items.filter((item) => item.hasInventory).length,
    items
  };
}

function companyMaximumRoomCapacity(company = {}) {
  const snapshots = [company.inventory?.latest, company.inventory?.previousLatest, ...(company.inventory?.snapshots || [])].filter(Boolean);
  const values = [];
  for (const snapshot of snapshots) {
    const productSnapshot = snapshot.productSnapshot;
    const daily = (productSnapshot?.daily || []).filter((row) => row.productType === "lodging" && !row.missing);
    const rawValues = daily.map((row) => productSnapshotNumber(row.rawTotal)).filter((value) => value !== null);
    const version = Number(productSnapshot?.inventoryEvidenceVersion || snapshot.inventoryEvidenceVersion || 0);
    // observedMaximum includes the inherited company baseline in v4. Feeding it
    // back here perpetuates old sales-summary errors as fresh observations.
    const currentObservedMaximum = productSnapshotNumber(productSnapshot?.capacityBasis?.currentObservedMaximum ?? snapshot.capacityBasis?.currentObservedMaximum);
    if (version >= 4 && currentObservedMaximum !== null) values.push(currentObservedMaximum);
    if (rawValues.length) {
      // Stored totals can contain old Place guide counts or DB overrides. Only
      // the provider's raw quantity establishes a historical observed maximum.
      values.push(...rawValues);
      continue;
    }
    if (version >= 4 && currentObservedMaximum !== null) {
      continue;
    }
    if (snapshot.manualCorrectionApplied || snapshot.correctionBasis || Number(productSnapshot?.inventoryEvidenceVersion || snapshot.inventoryEvidenceVersion || 0) >= 3) continue;
    // Before evidence v3, this stock field came from the maximum daily stock
    // in the collector receipt. Sales signals/daily totals could already carry
    // inferred capacity and are not equivalent to provider-observed stock.
    values.push(snapshot.stockBasis?.lodgingMaxTotal);
  }
  return Math.max(0, ...values.map(productSnapshotNumber).filter((value) => value !== null && value > 0));
}

function withCompanyInventoryCapacityRecord(item = {}, company = {}) {
  const count = companyMaximumRoomCapacity(company);
  const correction = company.manualCorrection;
  const lodgingOverride = manualCorrectionLodgingBasisTotal(correction);
  const dayUseOverride = correction && correction.active !== false ? productSnapshotNumber(correction.dayUseBasisTotal) : null;
  const baseline = {
    ...(item.inventoryCapacityBaseline || {}),
    lodging: count,
    companyId: company.companyId,
    businessType: (company.lodgingTypes || []).join(" "),
    source: "same_company_saved_maximum"
  };
  if (typeof productCapacityBaselineAt === "function") {
    const signature = typeof productCapacityCorrectionSignature === "function" ? productCapacityCorrectionSignature(company) : "";
    const evidence = [...(company._productCapacityEvidence || []), ...[company.inventory?.latest, company.inventory?.previousLatest, ...(company.inventory?.snapshots || [])]
      .filter(snapshot => snapshot?.productSnapshot?.productCapacityCorrectionSignature === signature).flatMap(snapshot => snapshot.productSnapshot?.productCapacityEvidence || [])];
    const products = productCapacityBaselineAt(evidence, company.companyId, item.inventoryObservedAt || "");
    baseline.lodgingProducts = mergeProductCapacityBaselines(products.lodgingProducts, baseline.lodgingProducts || {});
    baseline.dayUseProducts = mergeProductCapacityBaselines(products.dayUseProducts, baseline.dayUseProducts || {});
    if (company._productCapacityWarnings?.length) baseline.productCapacityWarnings = company._productCapacityWarnings;
  }
  // Always resolve against the current DB, including a reduced or cleared value.
  delete baseline.lodgingOverride;
  delete baseline.dayUseOverride;
  delete baseline.productStockCorrections;
  if (correction && correction.active !== false && Array.isArray(correction.productStockCorrections)) {
    baseline.productStockCorrections = correction.productStockCorrections;
  }
  if (lodgingOverride > 0) baseline.lodgingOverride = {
    count: lodgingOverride, source: "db_manual_correction", updatedAt: correction.updatedAt || ""
  };
  if (dayUseOverride > 0) baseline.dayUseOverride = {
    count: Math.round(dayUseOverride), source: "db_manual_correction", updatedAt: correction.updatedAt || ""
  };
  return {
    ...item,
    inventoryCapacityBaseline: baseline
  };
}

function withCompanyInventoryCapacity(item = {}, companies = []) {
  // Exact provider identities only: similarly named companies must never share capacity.
  const matches = companies.filter((company) => companyProductAvailabilityMatch(company, item));
  return matches.length === 1 ? withCompanyInventoryCapacityRecord(item, matches[0]) : item;
}

// One summary invocation owns this index. Keep array positions, including repeated
// references to the same object: the original matcher treats those as ambiguous.
function createCompanyInventoryCapacityIndex(companies = []) {
  const byPlaceId = new Map();
  const byBookingBusinessId = new Map();
  companies.forEach((company, position) => {
    const value = company === undefined ? {} : company;
    const placeIds = new Set((value.placeIds || []).map((id) => String(id || "").trim()).filter(Boolean));
    const bookingIds = new Set((value.bookingBusinessIds || []).map((id) => String(id || "").trim()).filter(Boolean));
    for (const id of placeIds) {
      if (!byPlaceId.has(id)) byPlaceId.set(id, []);
      byPlaceId.get(id).push(position);
    }
    for (const id of bookingIds) {
      if (!byBookingBusinessId.has(id)) byBookingBusinessId.set(id, []);
      byBookingBusinessId.get(id).push(position);
    }
  });
  return { companies, byPlaceId, byBookingBusinessId };
}

function withIndexedCompanyInventoryCapacity(item = {}, index) {
  const placeId = String(extractNaverPlaceId(item) || "").trim();
  const bookingId = String(extractBookingBusinessId(item) || "").trim();
  // Union provider candidates, then repeat the unchanged full identity check.
  // In particular, a matching id must not conceal a contradictory second id.
  const positions = [...new Set([
    ...(index.byPlaceId.get(placeId) || []),
    ...(index.byBookingBusinessId.get(bookingId) || [])
  ])].sort((a, b) => a - b);
  const matches = positions.filter((position) => companyProductAvailabilityMatch(index.companies[position], item));
  return matches.length === 1 ? withCompanyInventoryCapacityRecord(item, index.companies[matches[0]]) : item;
}

function summarizeAvailabilityRows(rows, baseDir = "", capacityCompanies = [], collectionRange = {}) {
  const byPlace = new Map();
  for (const row of rows) {
    const key = availabilityPlaceKey(row);
    if (!key || byPlace.has(key)) continue;
    const availableRooms = numericField(row, ["숙박예약가능수", "예약가능객실수", "availableRooms"]);
    const totalRooms = numericField(row, ["숙박확인재고수", "확인객실수", "totalRooms"]);
    const rate = numericField(row, ["숙박예약가능률", "예약가능률", "availabilityRate"]);
    const itemDetails = jsonArrayField(row, ["네이버상품상세JSON", "itemDetailsJson", "itemDetails"], baseDir);
    const weeklyProductDetails = [
      ...jsonArrayField(row, ["네이버요일별상품상세JSON", "weeklyProductDetailsJson", "weeklyProductDetails"], baseDir),
      ...jsonArrayField(row, ["dayUseWeeklyProductDetailsJson"], baseDir)
    ];
    const hasProductEvidence = [...itemDetails, ...weeklyProductDetails].some((product) => {
      if (!product || product.collectionFailed || !/^\d{4}-\d{2}-\d{2}$/.test(product.date || "")) return false;
      const stock = productSnapshotNumber(product.stock), booked = productSnapshotNumber(product.bookingCount);
      return stock !== null && stock >= 0 && booked !== null && booked >= 0;
    });
    if ((availableRooms === null || totalRooms === null || totalRooms <= 0) && !hasProductEvidence) continue;
    const soldOutRooms = numericField(row, ["숙박판매완료수", "soldOutRooms"]);
    const soldOutRate = numericField(row, ["숙박판매완료율", "soldOutRate"]);
    const resolvedSoldOutRooms = soldOutRooms !== null ? soldOutRooms : Math.max(0, totalRooms - availableRooms);
    const weeklyDays = numericField(row, ["주간재고수집일수", "weeklyDays"]);
    const weeklyDetail = row["주간잔여상세"] || "";
    const weeklySummary = weeklyDetail
      ? (weeklyDays ? `${weeklyDays}일 날짜별 잔여` : "날짜별 잔여")
      : row["주간잔여요약"] || "";
    const derivedWeeklyRates = parseWeeklyReservationRates(weeklyDetail);
    const weeklyAvgReservationRate = numericField(row, ["주간평균예약률", "weeklyAvgReservationRate"]) ?? derivedWeeklyRates.average;
    const weeklyReservationRateDetail = row["주간예약률상세"] || derivedWeeklyRates.detail;
    const weeklyTotalSoldOut = numericField(row, ["주간판매수량합계", "weeklyTotalSoldOut"]) ?? derivedWeeklyRates.totalSoldOut;
    const weeklyTotalStock = numericField(row, ["주간전체수량합계", "weeklyTotalStock"]) ?? derivedWeeklyRates.totalStock;
    const weeklyExplicitBasisTotal = numericField(row, ["주간기준재고수", "weeklyBasisTotal"]);
    const weeklyRawStockVariance = row["주간원시재고변동"] || "";
    const weeklyVariance = parseStockVarianceDetail(weeklyRawStockVariance);
    const storedWeeklyBasisRule = row["주간숙박총량기준"] || row.weeklyBasisRule || "";
    const weeklyMinTotal = numericField(row, ["주간총량최소값", "weeklyMinTotal"]) ?? weeklyVariance.minTotal;
    const weeklyMaxTotal = numericField(row, ["주간총량최대값", "weeklyMaxTotal"]) ?? weeklyVariance.maxTotal ?? parseBasisTotalFromRule(storedWeeklyBasisRule);
    const weeklyStockBasis = resolvedStockBasis({
      basisTotal: maxPositiveNumber(weeklyExplicitBasisTotal, weeklyMaxTotal, parseBasisTotalFromRule(storedWeeklyBasisRule)),
      explicitBasisTotal: weeklyExplicitBasisTotal,
      storedRule: storedWeeklyBasisRule,
      variance: weeklyVariance,
      operatingTotal: numericField(row, ["주간운영판매기준수", "weeklyOperatingTotal"]),
      operatingTotalDays: numericField(row, ["주간운영판매기준확인일수", "weeklyOperatingTotalDays"]),
      structuralBlockedTotal: numericField(row, ["주간상시차단추정수", "weeklyStructuralBlockedTotal"]),
      stockBasisType: row["주간총량판단유형"] || row.weeklyStockBasisType || ""
    });
    const weeklyBasisTotal = weeklyStockBasis.basisTotal;
    const weeklyOperatingTotal = weeklyStockBasis.operatingTotal;
    const weeklyOperatingTotalDays = weeklyStockBasis.operatingTotalDays;
    const weeklyStructuralBlockedTotal = weeklyStockBasis.structuralBlockedTotal;
    const weeklyStockBasisType = weeklyStockBasis.stockBasisType;
    const weeklyMaxTotalDays = numericField(row, ["주간최대총량확인일수", "weeklyMaxTotalDays"]) ?? weeklyVariance.maxTotalDays;
    const weeklyTotalVarianceGap = numericField(row, ["주간총량편차", "weeklyTotalVarianceGap"]) ?? weeklyVariance.totalVarianceGap;
    const weeklyOfflineReservedTotal = numericField(row, ["주간숙박오프라인예약추정수", "weeklyOfflineReservedTotal"]) ?? offlineReservedTotalForOperating(weeklyVariance, weeklyOperatingTotal);
    const weeklyBasisRule = stockBasisRule(storedWeeklyBasisRule, weeklyBasisTotal, weeklyOperatingTotal, weeklyStructuralBlockedTotal, weeklyOfflineReservedTotal, "개");
    const weeklyEstimatedRevenue = numericField(row, ["주간숙박예상매출", "weeklyEstimatedRevenue"]);
    const weeklyAdjustedRevenue = numericField(row, ["weeklyAdjustedRevenue"]);
    const weeklyMissingPriceEstimatedRevenue = numericField(row, ["weeklyMissingPriceEstimatedRevenue"]);
    const weeklyRevenuePrecisionRate = numericField(row, ["weeklyRevenuePrecisionRate"]);
    const weeklyPricedSoldOut = numericField(row, ["주간숙박가격확인판매수량", "weeklyPricedSoldOut"]);
    const weeklyMissingPriceSoldOut = numericField(row, ["주간숙박가격누락판매수량", "weeklyMissingPriceSoldOut"]);
    const weeklyAvgSoldUnitPrice = numericField(row, ["주간숙박평균판매단가", "weeklyAvgSoldUnitPrice"]);
    const weeklyRevenueDetail = row["주간숙박매출상세"] || "";
    const weeklyRevenueByDayType = row["주간숙박요일매출"] || "";
    const weeklyOfflineReservationDetail = row["주간숙박오프라인예약상세"] || "";
    const dayUseWeeklyDetail = row.dayUseWeeklyDetail || "";
    const dayUseWeeklyRawStockVariance = row.dayUseWeeklyRawStockVariance || "";
    const dayUseWeeklyVariance = parseStockVarianceDetail(dayUseWeeklyRawStockVariance);
    const derivedDayUseWeeklyRates = parseWeeklyReservationRates(dayUseWeeklyDetail);
    const dayUseWeeklyAvgReservationRate = numericField(row, ["dayUseWeeklyAvgReservationRate"]) ?? derivedDayUseWeeklyRates.average;
    const dayUseWeeklyReservationRateDetail = row.dayUseWeeklyReservationRateDetail || derivedDayUseWeeklyRates.detail;
    const dayUseWeeklyTotalSoldOut = numericField(row, ["dayUseWeeklyTotalSoldOut"]) ?? derivedDayUseWeeklyRates.totalSoldOut;
    const dayUseWeeklyTotalStock = numericField(row, ["dayUseWeeklyTotalStock"]) ?? derivedDayUseWeeklyRates.totalStock;
    const dayUseWeeklyExplicitBasisTotal = numericField(row, ["dayUseWeeklyBasisTotal"]);
    const storedDayUseWeeklyBasisRule = row.dayUseWeeklyBasisRule || "";
    const dayUseWeeklyMinTotal = numericField(row, ["dayUseWeeklyMinTotal"]) ?? dayUseWeeklyVariance.minTotal;
    const dayUseWeeklyMaxTotal = numericField(row, ["dayUseWeeklyMaxTotal"]) ?? dayUseWeeklyVariance.maxTotal ?? parseBasisTotalFromRule(storedDayUseWeeklyBasisRule);
    const dayUseWeeklyStockBasis = resolvedStockBasis({
      basisTotal: maxPositiveNumber(dayUseWeeklyExplicitBasisTotal, dayUseWeeklyMaxTotal, parseBasisTotalFromRule(storedDayUseWeeklyBasisRule)),
      explicitBasisTotal: dayUseWeeklyExplicitBasisTotal,
      storedRule: storedDayUseWeeklyBasisRule,
      variance: dayUseWeeklyVariance,
      operatingTotal: numericField(row, ["dayUseWeeklyOperatingTotal"]),
      operatingTotalDays: numericField(row, ["dayUseWeeklyOperatingTotalDays"]),
      structuralBlockedTotal: numericField(row, ["dayUseWeeklyStructuralBlockedTotal"]),
      stockBasisType: row.dayUseWeeklyStockBasisType || ""
    });
    const dayUseWeeklyBasisTotal = dayUseWeeklyStockBasis.basisTotal;
    const dayUseWeeklyOperatingTotal = dayUseWeeklyStockBasis.operatingTotal;
    const dayUseWeeklyOperatingTotalDays = dayUseWeeklyStockBasis.operatingTotalDays;
    const dayUseWeeklyStructuralBlockedTotal = dayUseWeeklyStockBasis.structuralBlockedTotal;
    const dayUseWeeklyStockBasisType = dayUseWeeklyStockBasis.stockBasisType;
    const dayUseWeeklyMaxTotalDays = numericField(row, ["dayUseWeeklyMaxTotalDays"]) ?? dayUseWeeklyVariance.maxTotalDays;
    const dayUseWeeklyTotalVarianceGap = numericField(row, ["dayUseWeeklyTotalVarianceGap"]) ?? dayUseWeeklyVariance.totalVarianceGap;
    const dayUseWeeklyOfflineReservedTotal = numericField(row, ["dayUseWeeklyOfflineReservedTotal"]) ?? offlineReservedTotalForOperating(dayUseWeeklyVariance, dayUseWeeklyOperatingTotal);
    const dayUseWeeklyBasisRule = stockBasisRule(storedDayUseWeeklyBasisRule, dayUseWeeklyBasisTotal, dayUseWeeklyOperatingTotal, dayUseWeeklyStructuralBlockedTotal, dayUseWeeklyOfflineReservedTotal, "회", "데이유즈/캠프닉");
    const dayUseWeeklyEstimatedRevenue = numericField(row, ["dayUseWeeklyEstimatedRevenue"]);
    const dayUseWeeklyAdjustedRevenue = numericField(row, ["dayUseWeeklyAdjustedRevenue"]);
    const dayUseWeeklyMissingPriceEstimatedRevenue = numericField(row, ["dayUseWeeklyMissingPriceEstimatedRevenue"]);
    const dayUseWeeklyRevenuePrecisionRate = numericField(row, ["dayUseWeeklyRevenuePrecisionRate"]);
    const dayUseWeeklyPricedSoldOut = numericField(row, ["dayUseWeeklyPricedSoldOut"]);
    const dayUseWeeklyMissingPriceSoldOut = numericField(row, ["dayUseWeeklyMissingPriceSoldOut"]);
    const dayUseWeeklyAvgSoldUnitPrice = numericField(row, ["dayUseWeeklyAvgSoldUnitPrice"]);
    const dayUseWeeklyOfflineReservationDetail = row.dayUseWeeklyOfflineReservationDetail || "";
    const naverCouponStatus = row["네이버쿠폰노출상태"] || row.naverCouponStatus || "";
    const naverCouponNames = row["네이버쿠폰명"] || row.naverCouponNames || "";
    const naverCouponChannel = row["네이버쿠폰확인채널"] || row.naverCouponChannel || "";
    const naverCouponDetail = row["네이버쿠폰상세"] || row.naverCouponDetail || "";
    const naverOtaExposures = jsonArrayField(row, ["네이버OTA노출JSON", "naverOtaExposures"], baseDir);
    const naverChannelObservation = naverChannelObservationFromItem({ ...row, naverOtaExposures });
    const placeId = extractNaverPlaceId(row);
    const bookingBusinessId = availabilityBookingBusinessId(row);
    const detail = collectionRange.placeDetailOrigins?.get(placeId);
    const reusedDetail = detail?.businessId === bookingBusinessId ? detail : null;
    const searchRegion = rowSearchRegion(row);
    const addressRegion = rowAddressRegion(row);
    const boundary = regionBoundaryInfo(searchRegion, addressRegion, row["주소"] || row.address || row.location || "");

    byPlace.set(key, {
      sourceKey: key,
      placeId,
      place_id: placeId,
      bookingBusinessId,
      collectionProductCoverage: collectionCapacityCoverageForBusiness(
        reusedDetail ? { targets: [reusedDetail.coverage] } : collectionRange.productCoverage, bookingBusinessId),
      ...(reusedDetail ? { naverBookingDetailOrigin: {
        sourceRunId: reusedDetail.sourceRunId, workerKey: reusedDetail.workerKey, observedAt: reusedDetail.observedAt
      } } : {}),
      rank: numericField(row, ["overall_rank", "순위", "rank_or_order"]) || byPlace.size + 1,
      name: row["업체명"] || row.name || "확인불가",
      keyword: row["기준키워드"] || row["검색키워드"] || row.keyword || collectionRange.keyword || "",
      region: addressRegion || searchRegion || "",
      searchRegion,
      searchCluster: searchRegion,
      addressRegion,
      regionBoundaryStatus: boundary.status,
      regionBoundaryLabel: boundary.label,
      regionBoundaryDetail: boundary.detail,
      outsideSearchRegion: boundary.outside,
      address: row["주소"] || row.location || "",
      roomNamePreview: row["객실명(일부)"] || row.roomNamePreview || row.roomNames || "",
      listedPriceRangeText: row["금액"] || row.listedPriceRange || "",
      representativeMinimumPriceText: row["예약최저가"] || row.representativeMinimumPrice || "",
      listType: row["예약리스트유형"] || "",
      productTypeSummary: row["네이버상품구성"] || "",
      naverCouponStatus,
      naverCouponNames,
      naverCouponChannel,
      naverCouponDetail,
      naverOtaExposures,
      naverChannelObservation,
      itemDetails,
      weeklyProductDetails,
      nightItemCount: numericField(row, ["숙박상품수"]),
      dayUseItemCount: numericField(row, ["데이유즈상품수"]),
      dayUseMode: row.dayUseMode || "detail",
      dayUsePresence: row.dayUsePresence || (row.dayUseMode ? "unknown" : undefined),
      dayUseScheduleStatus: row.dayUseScheduleStatus || "",
      dayUseSharingStatus: row.dayUseSharingStatus || "",
      countedItemCount: numericField(row, ["예약계산대상상품수"]),
      availableRooms,
      totalRooms,
      nightAvailableStock: availableRooms,
      nightTotalStock: totalRooms,
      soldOutRooms: resolvedSoldOutRooms,
      soldOutRate: soldOutRate !== null ? soldOutRate : Number((resolvedSoldOutRooms / totalRooms).toFixed(3)),
      basisLodgingRevenue: numericField(row, ["숙박기준일예상매출", "basisLodgingRevenue"]),
      basisLodgingAdjustedRevenue: numericField(row, ["basisLodgingAdjustedRevenue"]),
      basisLodgingMissingPriceEstimatedRevenue: numericField(row, ["basisLodgingMissingPriceEstimatedRevenue"]),
      basisLodgingRevenuePrecisionRate: numericField(row, ["basisLodgingRevenuePrecisionRate"]),
      basisLodgingPricedSoldOut: numericField(row, ["숙박기준일가격확인판매수량", "basisLodgingPricedSoldOut"]),
      basisLodgingMissingPriceSoldOut: numericField(row, ["숙박기준일가격누락판매수량", "basisLodgingMissingPriceSoldOut"]),
      basisLodgingAvgSoldUnitPrice: numericField(row, ["숙박기준일평균판매단가", "basisLodgingAvgSoldUnitPrice"]),
      availabilityUnit: row["예약계산단위"] || "",
      rawAvailableStock: numericField(row, ["네이버원시예약가능재고", "rawAvailableStock"]),
      rawTotalStock: numericField(row, ["네이버원시전체재고", "rawTotalStock"]),
      groupedRoomCount: numericField(row, ["네이버묶음객실범위수", "groupedRoomCount"]),
      weeklyDays,
      weeklySummary,
      weeklyAvgAvailable: numericField(row, ["주간평균잔여수", "weeklyAvgAvailable"]),
      weeklyMinAvailable: numericField(row, ["주간최소잔여수", "weeklyMinAvailable"]),
      weeklySoldOutDays: numericField(row, ["주간마감일수", "weeklySoldOutDays"]),
      weeklyTotalSoldOut,
      weeklyTotalStock,
      weeklyBasisTotal,
      weeklyOperatingTotal,
      weeklyOperatingTotalDays,
      weeklyStructuralBlockedTotal,
      weeklyStockBasisType,
      weeklyMinTotal,
      weeklyMaxTotal,
      weeklyMaxTotalDays,
      weeklyTotalVarianceGap,
      weeklyOfflineReservedTotal,
      weeklyBasisRule,
      weeklyRawStockVariance,
      weeklyDetail,
      weeklyAvgReservationRate,
      weeklyReservationRateDetail,
      weeklyEstimatedRevenue,
      weeklyAdjustedRevenue,
      weeklyMissingPriceEstimatedRevenue,
      weeklyRevenuePrecisionRate,
      weeklyPricedSoldOut,
      weeklyMissingPriceSoldOut,
      weeklyAvgSoldUnitPrice,
      weeklyRevenueDetail,
      weeklyRevenueByDayType,
      weeklyOfflineReservationDetail,
      dayUseAvailableStock: numericField(row, ["데이유즈예약가능수"]),
      dayUseTotalStock: numericField(row, ["데이유즈확인재고수"]),
      basisDayUseRevenue: numericField(row, ["데이유즈기준일예상매출", "basisDayUseRevenue"]),
      basisDayUseAdjustedRevenue: numericField(row, ["basisDayUseAdjustedRevenue"]),
      basisDayUseMissingPriceEstimatedRevenue: numericField(row, ["basisDayUseMissingPriceEstimatedRevenue"]),
      basisDayUseRevenuePrecisionRate: numericField(row, ["basisDayUseRevenuePrecisionRate"]),
      basisDayUsePricedSoldOut: numericField(row, ["데이유즈기준일가격확인판매수량", "basisDayUsePricedSoldOut"]),
      basisDayUseMissingPriceSoldOut: numericField(row, ["데이유즈기준일가격누락판매수량", "basisDayUseMissingPriceSoldOut"]),
      basisDayUseAvgSoldUnitPrice: numericField(row, ["데이유즈기준일평균판매단가", "basisDayUseAvgSoldUnitPrice"]),
      dayUseWeeklyDays: numericField(row, ["dayUseWeeklyDays"]),
      dayUseWeeklySummary: row.dayUseWeeklySummary || "",
      dayUseWeeklyAvgAvailable: numericField(row, ["dayUseWeeklyAvgAvailable"]),
      dayUseWeeklyMinAvailable: numericField(row, ["dayUseWeeklyMinAvailable"]),
      dayUseWeeklySoldOutDays: numericField(row, ["dayUseWeeklySoldOutDays"]),
      dayUseWeeklyTotalSoldOut,
      dayUseWeeklyTotalStock,
      dayUseWeeklyBasisTotal,
      dayUseWeeklyOperatingTotal,
      dayUseWeeklyOperatingTotalDays,
      dayUseWeeklyStructuralBlockedTotal,
      dayUseWeeklyStockBasisType,
      dayUseWeeklyMinTotal,
      dayUseWeeklyMaxTotal,
      dayUseWeeklyMaxTotalDays,
      dayUseWeeklyTotalVarianceGap,
      dayUseWeeklyOfflineReservedTotal,
      dayUseWeeklyBasisRule,
      dayUseWeeklyEstimatedRevenue,
      dayUseWeeklyAdjustedRevenue,
      dayUseWeeklyMissingPriceEstimatedRevenue,
      dayUseWeeklyRevenuePrecisionRate,
      dayUseWeeklyPricedSoldOut,
      dayUseWeeklyMissingPriceSoldOut,
      dayUseWeeklyAvgSoldUnitPrice,
      dayUseWeeklyRevenueDetail: row.dayUseWeeklyRevenueDetail || "",
      dayUseWeeklyRevenueByDayType: row.dayUseWeeklyRevenueByDayType || "",
      dayUseWeeklyOfflineReservationDetail,
      dayUseWeeklyRawStockVariance,
      dayUseWeeklyDetail,
      dayUseWeeklyAvgReservationRate,
      dayUseWeeklyReservationRateDetail,
      inventoryScope: row["네이버재고범위"] || "네이버예약 채널/날짜 기준 재고",
      inventoryMemo: normalizeInventoryMemo(row["객실수검증메모"], row["예약리스트유형"]),
      rate: rate !== null ? rate : Number((availableRooms / totalRooms).toFixed(3)),
      price: row["예약최저가"] || row["금액"] || row.price || "",
      basis: row["예약가능근거"] || row["네이버예약재고수집상태"] || "",
      url: row.url || row["네이버예약URL"] || ""
    });
  }

  const availabilityItems = [...byPlace.values()];
  const capacityIndex = availabilityItems.length ? createCompanyInventoryCapacityIndex(capacityCompanies) : null;
  const items = availabilityItems
    .map((item) => applyInventoryEvidence(withIndexedCompanyInventoryCapacity({
      ...item,
      inventoryObservedAt: item.naverBookingDetailOrigin?.observedAt || collectionRange.collectedAt || "",
      ...(item.itemDetails.length || item.weeklyProductDetails.length ? {
        checkIn: collectionRange.checkIn || "",
        bookingRangeDays: Number(collectionRange.bookingRangeDays || 0)
      } : {})
    }, capacityIndex)))
    .map((item) => {
      const confidence = evaluateInventoryConfidence({
        availableRooms: item.availableRooms,
        totalRooms: item.totalRooms,
        countedItemCount: item.countedItemCount,
        weeklyDays: item.weeklyDays,
        weeklyDetail: item.weeklyDetail,
        weeklyBasisTotal: item.weeklyBasisTotal,
        weeklyOperatingTotal: item.weeklyOperatingTotal,
        weeklyStructuralBlockedTotal: item.weeklyStructuralBlockedTotal,
        weeklyOfflineReservedTotal: item.weeklyOfflineReservedTotal,
        weeklyMaxTotalDays: item.weeklyMaxTotalDays,
        weeklyTotalVarianceGap: item.weeklyTotalVarianceGap,
        weeklyRawStockVariance: item.weeklyRawStockVariance,
        listType: item.listType,
        rawTotalStock: item.rawTotalStock,
        groupedRoomCount: item.groupedRoomCount,
        dayUseTotalStock: item.dayUseTotalStock,
        dayUseItemCount: item.dayUseItemCount,
        dayUseWeeklyRawStockVariance: item.dayUseWeeklyRawStockVariance,
        inventoryMemo: item.inventoryMemo
      });
      return {
        ...item,
        capacityReview: item.inventoryEvidence?.capacityReview || buildCapacityReview(item),
        inventoryConfidence: confidence,
        inventoryStructure: confidence.structure,
        inventoryStructureType: confidence.structure.type,
        inventoryStructureLabel: confidence.structure.label,
        inventoryStructureTone: confidence.structure.tone,
        inventoryStructureSummary: confidence.structure.summary,
        inventoryStructureFlags: confidence.structure.flags,
        inventoryStructureNotes: confidence.structure.notes,
        inventoryStructureAction: confidence.structure.action,
        inventoryConfidenceGrade: confidence.grade,
        inventoryConfidenceLabel: confidence.label,
        inventoryConfidenceScore: confidence.score,
        inventoryConfidenceSummary: confidence.summary,
        inventoryConfidenceReasons: confidence.reasons,
        inventoryAlerts: confidence.alerts
      };
    })
    .sort((a, b) => a.rank - b.rank);
  const totalAvailableRooms = items.reduce((sum, item) => sum + item.availableRooms, 0);
  const totalRooms = items.reduce((sum, item) => sum + item.totalRooms, 0);
  const totalSoldOutRooms = items.reduce((sum, item) => sum + item.soldOutRooms, 0);
  const totalEstimatedRevenue = items.reduce((sum, item) => sum + Number(item.weeklyEstimatedRevenue ?? item.basisLodgingRevenue ?? 0), 0);
  const totalAdjustedEstimatedRevenue = items.reduce((sum, item) => sum + Number(item.weeklyAdjustedRevenue ?? item.basisLodgingAdjustedRevenue ?? item.weeklyEstimatedRevenue ?? item.basisLodgingRevenue ?? 0), 0);
  const totalMissingPriceEstimatedRevenue = items.reduce((sum, item) => sum + Number(item.weeklyMissingPriceEstimatedRevenue ?? item.basisLodgingMissingPriceEstimatedRevenue ?? 0), 0);
  const totalPricedSoldOut = items.reduce((sum, item) => sum + Number(item.weeklyPricedSoldOut ?? item.basisLodgingPricedSoldOut ?? 0), 0);
  const totalMissingPriceSoldOut = items.reduce((sum, item) => sum + Number(item.weeklyMissingPriceSoldOut ?? item.basisLodgingMissingPriceSoldOut ?? 0), 0);
  const dayUseMeasuredItems = items.filter(item => !item.dayUseScheduleStatus
    || (item.dayUseScheduleStatus === "requested" && item.dayUsePresence !== "absent"));
  const dayUseUnobservedCount = items.length - dayUseMeasuredItems.length;
  const dayUseEstimatedRevenue = dayUseUnobservedCount && !dayUseMeasuredItems.length ? null
    : dayUseMeasuredItems.reduce((sum, item) => sum + Number(item.dayUseWeeklyEstimatedRevenue ?? item.basisDayUseRevenue ?? 0), 0);
  const dayUseAdjustedEstimatedRevenue = dayUseUnobservedCount && !dayUseMeasuredItems.length ? null
    : dayUseMeasuredItems.reduce((sum, item) => sum + Number(item.dayUseWeeklyAdjustedRevenue ?? item.basisDayUseAdjustedRevenue ?? item.dayUseWeeklyEstimatedRevenue ?? item.basisDayUseRevenue ?? 0), 0);
  const dayUseMissingPriceEstimatedRevenue = dayUseUnobservedCount && !dayUseMeasuredItems.length ? null
    : dayUseMeasuredItems.reduce((sum, item) => sum + Number(item.dayUseWeeklyMissingPriceEstimatedRevenue ?? item.basisDayUseMissingPriceEstimatedRevenue ?? 0), 0);
  const revenuePrecisionRate = (totalPricedSoldOut + totalMissingPriceSoldOut)
    ? Number((totalPricedSoldOut / (totalPricedSoldOut + totalMissingPriceSoldOut)).toFixed(3))
    : null;
  const revenueSampleCount = items.filter((item) => {
    const lodgingRevenue = Number(item.weeklyAdjustedRevenue ?? item.basisLodgingAdjustedRevenue ?? item.weeklyEstimatedRevenue ?? item.basisLodgingRevenue ?? 0);
    const dayUseRevenue = Number(item.dayUseWeeklyAdjustedRevenue ?? item.basisDayUseAdjustedRevenue ?? item.dayUseWeeklyEstimatedRevenue ?? item.basisDayUseRevenue ?? 0);
    return lodgingRevenue + dayUseRevenue > 0;
  }).length;
  const combinedEstimatedRevenue = totalEstimatedRevenue + dayUseEstimatedRevenue;
  const combinedAdjustedEstimatedRevenue = totalAdjustedEstimatedRevenue + dayUseAdjustedEstimatedRevenue;
  const averageEstimatedRevenue = revenueSampleCount ? Math.round(combinedEstimatedRevenue / revenueSampleCount) : 0;
  const averageAdjustedEstimatedRevenue = revenueSampleCount ? Math.round(combinedAdjustedEstimatedRevenue / revenueSampleCount) : 0;
  const revenueCoverageRate = items.length ? Number((revenueSampleCount / items.length).toFixed(3)) : null;
  return {
    stats: {
      checkedPlaces: items.length,
      totalAvailableRooms,
      totalSoldOutRooms,
      totalRooms,
      totalEstimatedRevenue,
      totalAdjustedEstimatedRevenue,
      totalMissingPriceEstimatedRevenue,
      totalPricedSoldOut,
      totalMissingPriceSoldOut,
      revenuePrecisionRate,
      avgSoldUnitPrice: totalPricedSoldOut ? Math.round(totalEstimatedRevenue / totalPricedSoldOut) : null,
      dayUseEstimatedRevenue,
      dayUseAdjustedEstimatedRevenue,
      dayUseMissingPriceEstimatedRevenue,
      dayUseObservedCount: dayUseMeasuredItems.length,
      dayUseUnobservedCount,
      dayUseRevenuePartial: dayUseUnobservedCount > 0,
      combinedEstimatedRevenue,
      combinedAdjustedEstimatedRevenue,
      averageEstimatedRevenue,
      averageAdjustedEstimatedRevenue,
      revenueSampleCount,
      revenueCoverageRate,
      weightedRate: totalRooms ? Number((totalAvailableRooms / totalRooms).toFixed(3)) : null,
      weightedSoldOutRate: totalRooms ? Number((totalSoldOutRooms / totalRooms).toFixed(3)) : null,
      lowAvailabilityCount: items.filter((item) => item.rate < 0.7).length,
      lowConfidenceCount: items.filter((item) => ["D", "E"].includes(item.inventoryConfidenceGrade)).length,
      stockVarianceCount: items.filter((item) => (item.inventoryStructureFlags || []).includes("dynamic_capacity")).length,
      dayUseMixedCount: items.filter((item) => (item.inventoryStructureFlags || []).includes("dayuse_rotation")).length,
      bookingIdReusedCount: items.filter((item) => (item.inventoryStructureFlags || []).includes("booking_id_reused")).length,
      naverCouponVisibleCount: items.filter((item) => naverCouponSignalFromItem(item).named).length,
      confidenceCounts: items.reduce((acc, item) => {
        const grade = item.inventoryConfidenceGrade || "C";
        acc[grade] = (acc[grade] || 0) + 1;
        return acc;
      }, {}),
      inventoryStructureCounts: items.reduce((acc, item) => {
        const label = item.inventoryStructureLabel || "구조 확인필요";
        acc[label] = (acc[label] || 0) + 1;
        return acc;
      }, {})
    },
    items
  };
}

function updateCompanyChannelObservation(company, entity) {
  const observation = sanitizeNaverChannelObservation(entity.naverChannelObservation || {});
  if (observation) {
    const next = {
      ...observation,
      runId: observation.runId || entity.runId || "",
      observedAt: observation.observedAt || entity.collectedAt || ""
    };
    const current = sanitizeNaverChannelObservation(company.naverChannelObservation || {});
    const currentTime = Date.parse(current?.observedAt || "") || 0;
    const nextTime = Date.parse(next.observedAt || "") || 0;
    if (!current || nextTime >= currentTime) company.naverChannelObservation = next;
    const history = [
      ...(company.naverChannelObservationHistory || []),
      next
    ];
    const byKey = new Map();
    for (const row of history) {
      const normalized = sanitizeNaverChannelObservation(row);
      if (!normalized) continue;
      const key = [normalized.runId, normalized.observedAt, normalized.status, normalized.evidenceUrl].join("|");
      byKey.set(key, normalized);
    }
    company.naverChannelObservationHistory = [...byKey.values()]
      .sort((a, b) => String(a.observedAt || "").localeCompare(String(b.observedAt || "")))
      .slice(-40);
  }

  const observedExposures = publicCompanyChannelExposures(entity.channelExposures || {});
  if (Object.keys(observedExposures).length) {
    company.channelExposures = mergeCompanyChannelExposures(company.channelExposures || {}, observedExposures);
    const exposureEvent = {
      at: observation?.observedAt || entity.collectedAt || "",
      action: "naver_place_observation",
      runId: entity.runId || "",
      channels: Object.values(observedExposures).map((entry) => ({
        channel: entry.channel,
        label: entry.label,
        status: entry.status,
        statusLabel: entry.statusLabel,
        confidence: entry.confidence ?? null,
        url: entry.url || "",
        evidenceUrl: entry.evidenceUrl || "",
        source: entry.source || "naver_place",
        method: entry.method || "",
        checkedAt: entry.checkedAt || "",
        note: entry.note || ""
      }))
    };
    const history = [...(company.channelExposureHistory || []), exposureEvent];
    const byKey = new Map();
    for (const row of history) {
      const key = [row.action, row.runId, row.at, (row.channels || []).map((entry) => `${entry.channel}:${entry.status}:${entry.url}`).join(",")].join("|");
      byKey.set(key, row);
    }
    company.channelExposureHistory = [...byKey.values()]
      .sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")))
      .slice(-80);
  }
}

function platformRowGroup(row, platform, statusValue, reasonValue, directionValue, adValue) {
  const failed = statusValue.includes("실패") || statusValue.includes("차단") || reasonValue.length > 0;
  const manual = !failed && (
    statusValue.includes("수동") ||
    String(row["수집방식"] || row.collectionMethod || "").includes("수동") ||
    directionValue.includes("수동")
  );
  const ad = !failed && (
    adValue === "Y" ||
    adValue.includes("광고 집행") ||
    adValue.includes("광고+비광고") ||
    (statusValue.includes("광고") && !statusValue.includes("비광고"))
  );
  const organic = !failed && !manual && !ad && (
    adValue === "N" ||
    statusValue.includes("비광고") ||
    statusValue.includes("검색결과") ||
    platform === "떠나요" ||
    platform === "야놀자/NOL"
  );
  return failed ? "실패" : manual ? "수동" : ad ? "광고" : organic ? "비광고" : "기타";
}

function summarizeCompanyPlatforms(rows) {
  const companies = new Map();

  for (const row of rows) {
    const name = String(row["업체명"] || row.name || "").trim();
    if (!name || name.includes("Cloudflare")) continue;

    const key = companyPlatformKey(name);
    if (!key) continue;

    const platform = row["플랫폼"] || row.channel || "확인불가";
    const statusValue = String(row["수집 상태"] || row.status || row.section || "");
    const rawReasonValue = String(row["실패 원인"] || row.reason || "");
    const inferredYeogiReason =
      platform === "여기어때" && statusValue.includes("차단")
        ? "Cloudflare/WAF 차단"
        : "";
    const reasonValue = rawReasonValue || inferredYeogiReason;
    const directionValue = String(row["수집 방향"] || row.collectionDirection || row.collection_direction || "");
    const adValue = String(row["광고 여부"] || row["광고클러스터"] || row.ad_flag || row["광고집행클러스터"] || "");
    const group = platformRowGroup(row, platform, statusValue, reasonValue, directionValue, adValue);

    if (!companies.has(key)) {
      companies.set(key, {
        key,
        name,
        bestRank: 9999,
        platforms: []
      });
    }

    const company = companies.get(key);
    const rank = numericField(row, ["순위", "rank_or_order", "overall_rank", "ad_order"]);
    if (rank !== null) company.bestRank = Math.min(company.bestRank, rank);

    const available = row["숙박예약가능수"] || row["예약가능객실수"] || "";
    const total = row["숙박확인재고수"] || row["확인객실수"] || "";
    const soldOut = row["숙박판매완료수"] || "";
    const unit = row["예약계산단위"] || "";
    const stock = available && total
      ? `잔여 ${available}/${total}${unit ? ` ${unit}` : ""}${soldOut ? ` · 마감 ${soldOut}/${total}` : ""}`
      : row["전체객실수확인상태"] || "";
    const weeklyDetail = row["주간잔여상세"] || "";
    const weeklyDays = numericField(row, ["주간재고수집일수", "weeklyDays"]);
    const weeklySummary = weeklyDetail
      ? (weeklyDays ? `${weeklyDays}일 날짜별 잔여` : "날짜별 잔여")
      : row["주간잔여요약"] || "";
    const derivedWeeklyRates = parseWeeklyReservationRates(weeklyDetail);
    const weeklyAvgReservationRate = numericField(row, ["주간평균예약률", "weeklyAvgReservationRate"]) ?? derivedWeeklyRates.average;
    const weeklyReservationRateDetail = row["주간예약률상세"] || derivedWeeklyRates.detail;
    const weeklyTotalSoldOut = numericField(row, ["주간판매수량합계", "weeklyTotalSoldOut"]) ?? derivedWeeklyRates.totalSoldOut;
    const weeklyTotalStock = numericField(row, ["주간전체수량합계", "weeklyTotalStock"]) ?? derivedWeeklyRates.totalStock;
    const weeklyExplicitBasisTotal = numericField(row, ["주간기준재고수", "weeklyBasisTotal"]);
    const weeklyRawStockVariance = row["주간원시재고변동"] || "";
    const weeklyVariance = parseStockVarianceDetail(weeklyRawStockVariance);
    const storedWeeklyBasisRule = row["주간숙박총량기준"] || row.weeklyBasisRule || "";
    const weeklyStockBasis = resolvedStockBasis({
      basisTotal: maxPositiveNumber(weeklyExplicitBasisTotal, weeklyVariance.maxTotal, parseBasisTotalFromRule(storedWeeklyBasisRule)),
      explicitBasisTotal: weeklyExplicitBasisTotal,
      storedRule: storedWeeklyBasisRule,
      variance: weeklyVariance,
      operatingTotal: numericField(row, ["주간운영판매기준수", "weeklyOperatingTotal"]),
      operatingTotalDays: numericField(row, ["주간운영판매기준확인일수", "weeklyOperatingTotalDays"]),
      structuralBlockedTotal: numericField(row, ["주간상시차단추정수", "weeklyStructuralBlockedTotal"]),
      stockBasisType: row["주간총량판단유형"] || row.weeklyStockBasisType || ""
    });
    const weeklyBasisTotal = weeklyStockBasis.basisTotal;
    const weeklyOperatingTotal = weeklyStockBasis.operatingTotal;
    const weeklyStructuralBlockedTotal = weeklyStockBasis.structuralBlockedTotal;
    const weeklyOfflineReservedTotal = numericField(row, ["주간숙박오프라인예약추정수", "weeklyOfflineReservedTotal"]) ?? offlineReservedTotalForOperating(weeklyVariance, weeklyOperatingTotal);
    const weeklyBasisRule = stockBasisRule(storedWeeklyBasisRule, weeklyBasisTotal, weeklyOperatingTotal, weeklyStructuralBlockedTotal, weeklyOfflineReservedTotal, "개");
    const weeklyEstimatedRevenue = numericField(row, ["주간숙박예상매출", "weeklyEstimatedRevenue"]);
    const weeklyAdjustedRevenue = numericField(row, ["weeklyAdjustedRevenue"]);
    const weeklyMissingPriceEstimatedRevenue = numericField(row, ["weeklyMissingPriceEstimatedRevenue"]);
    const weeklyRevenuePrecisionRate = numericField(row, ["weeklyRevenuePrecisionRate"]);
    const weeklyPricedSoldOut = numericField(row, ["주간숙박가격확인판매수량", "weeklyPricedSoldOut"]);
    const weeklyMissingPriceSoldOut = numericField(row, ["주간숙박가격누락판매수량", "weeklyMissingPriceSoldOut"]);
    const weeklyAvgSoldUnitPrice = numericField(row, ["주간숙박평균판매단가", "weeklyAvgSoldUnitPrice"]);
    const weeklyRevenueDetail = row["주간숙박매출상세"] || "";
    const weeklyRevenueByDayType = row["주간숙박요일매출"] || "";
    const weeklyOfflineReservationDetail = row["주간숙박오프라인예약상세"] || "";
    const dayUseWeeklyDetail = row.dayUseWeeklyDetail || "";
    const derivedDayUseWeeklyRates = parseWeeklyReservationRates(dayUseWeeklyDetail);
    const dayUseWeeklyAvgReservationRate = numericField(row, ["dayUseWeeklyAvgReservationRate"]) ?? derivedDayUseWeeklyRates.average;
    const dayUseWeeklyReservationRateDetail = row.dayUseWeeklyReservationRateDetail || derivedDayUseWeeklyRates.detail;
    const dayUseWeeklyTotalSoldOut = numericField(row, ["dayUseWeeklyTotalSoldOut"]) ?? derivedDayUseWeeklyRates.totalSoldOut;
    const dayUseWeeklyTotalStock = numericField(row, ["dayUseWeeklyTotalStock"]) ?? derivedDayUseWeeklyRates.totalStock;
    const dayUseWeeklyEstimatedRevenue = numericField(row, ["dayUseWeeklyEstimatedRevenue"]);
    const dayUseWeeklyAdjustedRevenue = numericField(row, ["dayUseWeeklyAdjustedRevenue"]);
    const dayUseWeeklyMissingPriceEstimatedRevenue = numericField(row, ["dayUseWeeklyMissingPriceEstimatedRevenue"]);
    const dayUseWeeklyRevenuePrecisionRate = numericField(row, ["dayUseWeeklyRevenuePrecisionRate"]);
    const dayUseWeeklyPricedSoldOut = numericField(row, ["dayUseWeeklyPricedSoldOut"]);
    const dayUseWeeklyMissingPriceSoldOut = numericField(row, ["dayUseWeeklyMissingPriceSoldOut"]);
    const dayUseWeeklyAvgSoldUnitPrice = numericField(row, ["dayUseWeeklyAvgSoldUnitPrice"]);
    const dayUseWeeklyOfflineReservationDetail = row.dayUseWeeklyOfflineReservationDetail || "";
    const weeklyStockText = weeklyDetail
      ? `${weeklyTotalSoldOut !== null ? `${weeklyDays || "기간"}일 마감추정 ${weeklyTotalSoldOut}${weeklyTotalStock ? `/${weeklyTotalStock}` : ""} · ` : ""}${weeklyBasisTotal ? `전체객실수후보 ${weeklyBasisTotal}${weeklyOperatingTotal && weeklyOperatingTotal !== weeklyBasisTotal ? ` · 운영기준 ${weeklyOperatingTotal}` : ""} · ` : ""}${weeklyBasisRule ? `${weeklyBasisRule} · ` : ""}${weeklyRawStockVariance ? `날짜별 원시재고: ${weeklyRawStockVariance} · ` : ""}${weeklyAvgReservationRate !== null ? `평균 예약률 ${formatRate(weeklyAvgReservationRate)} · ` : ""}${weeklyReservationRateDetail ? `날짜별 예약률: ${weeklyReservationRateDetail} · ` : ""}${weeklySummary ? `${weeklySummary}: ` : ""}${weeklyDetail}`
      : weeklySummary;
    const dayUseWeeklyStockText = dayUseWeeklyDetail
      ? `데이유즈/캠프닉 ${dayUseWeeklyTotalSoldOut !== null ? `${row.dayUseWeeklyDays || "기간"}일 마감추정 ${dayUseWeeklyTotalSoldOut}${dayUseWeeklyTotalStock ? `/${dayUseWeeklyTotalStock}` : ""} · ` : ""}${dayUseWeeklyAvgReservationRate !== null ? `평균 예약률 ${formatRate(dayUseWeeklyAvgReservationRate)} · ` : ""}${dayUseWeeklyReservationRateDetail ? `날짜별 예약률: ${dayUseWeeklyReservationRateDetail} · ` : ""}${dayUseWeeklyDetail}`
      : "";
    const revenueText = weeklyEstimatedRevenue || weeklyMissingPriceSoldOut
      ? `숙박 예상매출 ${Number(weeklyEstimatedRevenue || 0).toLocaleString("ko-KR")}원${weeklyMissingPriceSoldOut ? ` · 가격누락 ${weeklyMissingPriceSoldOut}개` : ""}`
      : "";
    const dayUseRevenueText = dayUseWeeklyEstimatedRevenue || dayUseWeeklyMissingPriceSoldOut
      ? `데이유즈/캠프닉 예상매출 ${Number(dayUseWeeklyEstimatedRevenue || 0).toLocaleString("ko-KR")}원${dayUseWeeklyMissingPriceSoldOut ? ` · 가격누락 ${dayUseWeeklyMissingPriceSoldOut}회` : ""}`
      : "";

    company.platforms.push({
      platform,
      rank: rank ?? "",
      group,
      price: row["예약최저가"] || row["가격"] || row.price || row["금액"] || "",
      status: statusValue || group,
      stock: [stock, weeklyStockText, revenueText, dayUseWeeklyStockText, dayUseRevenueText].filter(Boolean).join(" · "),
      inventoryNote: row["네이버상품구성"] || row["채널재고해석"] || "",
      weeklySummary,
      weeklyDetail,
      weeklyAvgReservationRate,
      weeklyReservationRateDetail,
      weeklyTotalSoldOut,
      weeklyTotalStock,
      weeklyBasisTotal,
      weeklyRawStockVariance,
      weeklyEstimatedRevenue,
      weeklyAdjustedRevenue,
      weeklyMissingPriceEstimatedRevenue,
      weeklyRevenuePrecisionRate,
      weeklyPricedSoldOut,
      weeklyMissingPriceSoldOut,
      weeklyAvgSoldUnitPrice,
      weeklyRevenueDetail,
      weeklyRevenueByDayType,
      weeklyOfflineReservationDetail,
      dayUseWeeklyDays: numericField(row, ["dayUseWeeklyDays"]),
      dayUseWeeklySummary: row.dayUseWeeklySummary || "",
      dayUseWeeklyDetail,
      dayUseWeeklyAvgReservationRate,
      dayUseWeeklyReservationRateDetail,
      dayUseWeeklyTotalSoldOut,
      dayUseWeeklyTotalStock,
      dayUseWeeklyBasisTotal: numericField(row, ["dayUseWeeklyBasisTotal"]),
      dayUseWeeklyEstimatedRevenue,
      dayUseWeeklyAdjustedRevenue,
      dayUseWeeklyMissingPriceEstimatedRevenue,
      dayUseWeeklyRevenuePrecisionRate,
      dayUseWeeklyPricedSoldOut,
      dayUseWeeklyMissingPriceSoldOut,
      dayUseWeeklyAvgSoldUnitPrice,
      dayUseWeeklyRevenueDetail: row.dayUseWeeklyRevenueDetail || "",
      dayUseWeeklyRevenueByDayType: row.dayUseWeeklyRevenueByDayType || "",
      dayUseWeeklyOfflineReservationDetail,
      dayUseWeeklyRawStockVariance: row.dayUseWeeklyRawStockVariance || "",
      dayUseWeeklyStockText,
      url: row.url || row["상품 URL"] || row["네이버예약URL"] || ""
    });
  }

  return [...companies.values()]
    .map((company) => ({
      ...company,
      bestRank: company.bestRank === 9999 ? null : company.bestRank,
      platforms: company.platforms
        .sort((a, b) => {
          const rankA = Number(a.rank || 9999);
          const rankB = Number(b.rank || 9999);
          if (rankA !== rankB) return rankA - rankB;
          return String(a.platform).localeCompare(String(b.platform), "ko");
        })
        .slice(0, 8)
    }))
    .sort((a, b) => (a.bestRank || 9999) - (b.bestRank || 9999));
}

function resolveRunDir(runId) {
  const safeId = path.basename(runId);
  const dirPath = path.join(OUTPUTS_DIR, safeId);
  const relative = path.relative(OUTPUTS_DIR, dirPath);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return null;
  return dirPath;
}

function unavailableTourismVisitorHistory(reason, status = "unavailable") {
  return {
    ok: false,
    status,
    reason,
    period: null,
    collection: {
      mode: "cache_only",
      requestedMonths: 12,
      cacheHitMonths: 0,
      missingCacheMonths: 12,
      networkAttemptedMonths: 0,
      networkSucceededMonths: 0,
      networkFailedMonths: 0
    },
    coverage: {
      expectedRegionMonths: 0,
      completeRegionMonths: 0,
      partialRegionMonths: 0,
      missingRegionMonths: 0,
      coverageRate: null
    },
    regions: [],
    quality: { missingIsNotZero: true }
  };
}

function unavailableTourismDemandStrengthHistory(reason, status = "unavailable") {
  return {
    ok: false,
    status,
    reason,
    schemaVersion: 1,
    adapter: "area-tar-dem-ds-v1",
    collectedAt: "",
    period: null,
    region: null,
    series: [],
    latest: null,
    latestAvailable: null,
    coverage: {
      expectedMonths: 12,
      completeMonths: 0,
      partialMonths: 0,
      missingMonths: 12,
      coverageRate: 0
    },
    collection: {
      mode: "cache_only",
      concurrency: 1,
      requestGrain: "sigungu",
      operationsPerMonth: 2,
      maxPagesPerOperation: 10,
      requestedMonths: 12,
      cacheHitMonths: 0,
      missingCacheMonths: 12,
      networkAttemptedMonths: 0,
      networkSucceededMonths: 0,
      networkFailedMonths: 0,
      operationCallsAttempted: 0,
      maximumOperationCalls: 240
    },
    source: {
      key: "demandStrength",
      label: "한국관광공사 지역별 관광 수요 강도",
      referenceUrl: "https://www.data.go.kr/data/15151868/openapi.do",
      timeGrain: "month",
      regionGrain: "sigungu"
    },
    quality: {
      missingIsNotZero: true,
      scoreApplied: false,
      isForecast: false,
      coverageRateUnit: "ratio_0_to_1"
    }
  };
}

function unavailableTourismIndexHistory({
  reason,
  status = "unavailable",
  sourceKey,
  sourceLabel,
  referenceUrl,
  operationsPerMonth,
  endpointOperationsPerMonth
} = {}) {
  return {
    ok: false,
    status,
    reason: reason || "tourism_index_history_unavailable",
    schemaVersion: 1,
    collectedAt: "",
    period: null,
    region: null,
    series: [],
    latest: null,
    coverage: {
      expectedMonths: 12,
      completeMonths: 0,
      partialMonths: 0,
      missingMonths: 12,
      coverageRate: 0
    },
    collection: {
      mode: "cache_only",
      concurrency: 1,
      requestGrain: "sigungu",
      operationsPerMonth: Number(operationsPerMonth || 0),
      metricQueriesPerMonth: Number(operationsPerMonth || 0),
      endpointOperationsPerMonth: Number(endpointOperationsPerMonth || 0),
      requestedMonths: 12,
      cacheHitMonths: 0,
      missingCacheMonths: 12,
      networkAttemptedMonths: 0,
      networkSucceededMonths: 0,
      networkFailedMonths: 0,
      operationCallsAttempted: 0,
      maximumOperationCalls: Number(operationsPerMonth || 0) * 12
    },
    source: {
      key: sourceKey || "",
      label: sourceLabel || "한국관광공사 관광 지수",
      referenceUrl: referenceUrl || "",
      timeGrain: "month",
      regionGrain: "sigungu"
    },
    quality: {
      missingIsNotZero: true,
      syntheticValuesAllowed: false,
      scoreApplied: false,
      coverageRateUnit: "ratio_0_to_1"
    }
  };
}

function unavailableTourismResourceDemandHistory(reason, status = "unavailable") {
  return unavailableTourismIndexHistory({
    reason,
    status,
    sourceKey: "resourceDemand",
    sourceLabel: "한국관광공사 지역별 관광 자원 수요",
    referenceUrl: "https://www.data.go.kr/data/15152138/openapi.do",
    operationsPerMonth: 19,
    endpointOperationsPerMonth: 2
  });
}

function unavailableTourismDiversityHistory(reason, status = "unavailable") {
  return unavailableTourismIndexHistory({
    reason,
    status,
    sourceKey: "diversity",
    sourceLabel: "한국관광공사 지역별 관광 다양성",
    referenceUrl: "https://www.data.go.kr/data/15151365/openapi.do",
    operationsPerMonth: 20,
    endpointOperationsPerMonth: 3
  });
}

const TOURISM_PERIOD_SUMMARY_SOURCE = Object.freeze({
  label: "한국관광 데이터랩 공식 다운로드"
});
const TOURISM_PERIOD_SUMMARY_POLICY = Object.freeze({
  cacheOnly: true,
  externalRequestsAllowed: false,
  externalRequestsAttempted: 0,
  missingIsNotZero: true,
  syntheticValuesAllowed: false
});

function tourismPeriodSummaryNumber(value) {
  if (value === null || value === undefined || String(value).trim() === "") return null;
  const number = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(number) ? number : null;
}

function tourismPeriodSummaryYearMonth(value = "") {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 6);
  const month = Number(digits.slice(4, 6));
  return /^\d{6}$/.test(digits) && month >= 1 && month <= 12 ? digits : "";
}

function tourismPeriodSummaryMonthCount(startYearMonth = "", endYearMonth = "") {
  const start = tourismPeriodSummaryYearMonth(startYearMonth);
  const end = tourismPeriodSummaryYearMonth(endYearMonth);
  if (!start || !end || start > end) return null;
  const startIndex = (Number(start.slice(0, 4)) * 12) + Number(start.slice(4, 6));
  const endIndex = (Number(end.slice(0, 4)) * 12) + Number(end.slice(4, 6));
  return endIndex - startIndex + 1;
}

function publicTourismPeriodSummaryRegion(value = {}, fallback = {}) {
  const source = value && typeof value === "object" ? value : {};
  return {
    regionKey: String(source.regionKey || fallback.regionKey || ""),
    name: String(source.name || source.sigungu || fallback.sigungu || ""),
    fullName: String(source.fullName || source.name || fallback.sigungu || ""),
    level: String(source.level || (source.unit === "sigungu" ? "local" : "") || ""),
    sidoKey: String(source.sidoKey || fallback.sidoKey || ""),
    sido: String(source.sido || fallback.sido || ""),
    sidoFull: String(source.sidoFull || fallback.sidoFull || ""),
    sigungu: String(source.sigungu || source.name || fallback.sigungu || ""),
    areaCd: String(source.areaCd || source.ktoSidoCd || fallback.areaCd || ""),
    signguCd: String(source.signguCd || source.ktoSggCd || fallback.signguCd || ""),
    unit: String(source.unit || fallback.unit || "sigungu"),
    codeStatus: String(source.codeStatus || fallback.codeStatus || "")
  };
}

function normalizeTourismPeriodSummarySnapshot(value = {}) {
  const source = value && typeof value === "object" ? value : {};
  const periodSource = source.period && typeof source.period === "object" ? source.period : {};
  const startYearMonth = tourismPeriodSummaryYearMonth(
    periodSource.startYearMonth || source.startYearMonth || source.periodStartYearMonth
  );
  const endYearMonth = tourismPeriodSummaryYearMonth(
    periodSource.endYearMonth || source.endYearMonth || source.periodEndYearMonth
  );
  const suppliedMonthCount = tourismPeriodSummaryNumber(periodSource.monthCount ?? source.monthCount);
  const calculatedMonthCount = tourismPeriodSummaryMonthCount(startYearMonth, endYearMonth);
  return {
    period: {
      startYearMonth,
      endYearMonth,
      monthCount: suppliedMonthCount === null
        ? calculatedMonthCount
        : Math.max(1, Math.round(suppliedMonthCount))
    },
    visitorCount: tourismPeriodSummaryNumber(source.visitorCount),
    provinceVisitorCount: tourismPeriodSummaryNumber(source.provinceVisitorCount),
    provinceNationalSharePct: tourismPeriodSummaryNumber(source.provinceNationalSharePct),
    localWithinProvinceSharePct: tourismPeriodSummaryNumber(source.localWithinProvinceSharePct),
    sourceProvinceName: String(source.sourceProvinceName || ""),
    sourceLocalName: String(source.sourceLocalName || ""),
    mappingStatus: String(source.mappingStatus || ""),
    collectedAt: String(source.collectedAt || "")
  };
}

function compareTourismPeriodSummarySnapshots(value = {}, latest = null, previous = null) {
  const source = value && typeof value === "object" ? value : {};
  const sourceStatus = String(source.status || "");
  const comparisonAllowed = !sourceStatus || ["ready", "ok", "complete"].includes(sourceStatus);
  let changeRate = comparisonAllowed ? tourismPeriodSummaryNumber(source.changeRate) : null;
  let changePercent = comparisonAllowed ? tourismPeriodSummaryNumber(source.changePercent) : null;
  if (changeRate === null && changePercent !== null) changeRate = changePercent / 100;
  if (changePercent === null && changeRate !== null) changePercent = changeRate * 100;
  if (comparisonAllowed
    && changeRate === null
    && Number.isFinite(latest?.visitorCount)
    && Number.isFinite(previous?.visitorCount)
    && previous.visitorCount !== 0) {
    changeRate = (latest.visitorCount - previous.visitorCount) / previous.visitorCount;
    changePercent = changeRate * 100;
  }
  const comparable = changeRate !== null && changePercent !== null;
  return {
    status: sourceStatus || (comparable ? "ready" : "insufficient_data"),
    changeRate,
    changePercent
  };
}

function unavailableTourismVisitorPeriodSummary(reason, status = "unavailable", region = {}) {
  return {
    ok: false,
    status,
    reason,
    region: publicTourismPeriodSummaryRegion(region),
    snapshots: [],
    latest: null,
    previous: null,
    comparison: {
      status: "insufficient_data",
      changeRate: null,
      changePercent: null
    },
    source: { ...TOURISM_PERIOD_SUMMARY_SOURCE },
    policy: { ...TOURISM_PERIOD_SUMMARY_POLICY }
  };
}

function normalizeTourismVisitorPeriodSummary(value = {}, fallbackRegion = {}) {
  if (!value || typeof value !== "object") {
    return unavailableTourismVisitorPeriodSummary("period_summary_cache_missing", "unavailable", fallbackRegion);
  }
  const nested = value.summary && typeof value.summary === "object" ? value.summary : {};
  const rawSnapshots = Array.isArray(value.snapshots)
    ? value.snapshots
    : Array.isArray(nested.snapshots)
      ? nested.snapshots
      : (Object.keys(nested).length && nested.period ? [nested] : []);
  const snapshots = rawSnapshots
    .map(normalizeTourismPeriodSummarySnapshot)
    .filter((snapshot) => snapshot.period.startYearMonth && snapshot.period.endYearMonth)
    .sort((left, right) => (
      left.period.endYearMonth.localeCompare(right.period.endYearMonth)
      || left.period.startYearMonth.localeCompare(right.period.startYearMonth)
    ));
  const latest = value.latest
    ? normalizeTourismPeriodSummarySnapshot(value.latest)
    : snapshots.at(-1) || null;
  const previous = value.previous
    ? normalizeTourismPeriodSummarySnapshot(value.previous)
    : snapshots.at(-2) || null;
  const hasSnapshot = snapshots.length > 0 || Boolean(latest?.period?.endYearMonth);
  const ok = value.ok === undefined ? hasSnapshot : Boolean(value.ok && hasSnapshot);
  return {
    ok,
    status: String(value.status || (ok ? "ok" : "unavailable")),
    reason: ok ? "" : String(value.reason || "period_summary_cache_missing"),
    region: publicTourismPeriodSummaryRegion(value.region || nested.region, fallbackRegion),
    snapshots,
    latest,
    previous,
    comparison: compareTourismPeriodSummarySnapshots(value.comparison || nested.comparison, latest, previous),
    source: { ...TOURISM_PERIOD_SUMMARY_SOURCE },
    policy: {
      ...(nested.policy && typeof nested.policy === "object" ? nested.policy : {}),
      ...(value.policy && typeof value.policy === "object" ? value.policy : {}),
      ...TOURISM_PERIOD_SUMMARY_POLICY
    }
  };
}

async function readTourismVisitorPeriodSummaryCache(region = {}) {
  const importer = tourismPeriodSummaryImporterState.importer;
  const readForRegion = importer?.periodSummaryForRegion || importer?.summaryForRegion;
  if (typeof readForRegion !== "function") {
    return unavailableTourismVisitorPeriodSummary(
      tourismPeriodSummaryImporterState.reason || "period_summary_module_contract_unavailable",
      "unavailable",
      region
    );
  }
  try {
    const result = await readForRegion.call(importer, { regionKey: region.regionKey });
    return normalizeTourismVisitorPeriodSummary(result, region);
  } catch {
    return unavailableTourismVisitorPeriodSummary("period_summary_cache_read_failed", "error", region);
  }
}

function unavailableTourismVisitorPeriodSummaryStatus(reason, status = "unavailable") {
  return {
    ok: false,
    status,
    reason,
    snapshotCount: 0,
    periods: [],
    latest: null,
    policy: { ...TOURISM_PERIOD_SUMMARY_POLICY }
  };
}

async function readTourismVisitorPeriodSummaryStatus() {
  const importer = tourismPeriodSummaryImporterState.importer;
  if (typeof importer?.status !== "function") {
    return unavailableTourismVisitorPeriodSummaryStatus(
      tourismPeriodSummaryImporterState.reason || "period_summary_module_contract_unavailable"
    );
  }
  try {
    const status = await importer.status();
    const periods = Array.isArray(status?.periods) ? status.periods : [];
    const snapshotCount = tourismPeriodSummaryNumber(status?.snapshotCount ?? status?.summaryCount);
    return {
      ...status,
      ok: Boolean(status?.ok),
      status: String(status?.status || (status?.ok ? "ok" : "unavailable")),
      reason: String(status?.reason || ""),
      snapshotCount: Math.max(0, Math.round(snapshotCount || 0)),
      periods,
      latest: status?.latest || periods.at(-1) || null,
      policy: {
        ...(status?.policy && typeof status.policy === "object" ? status.policy : {}),
        ...TOURISM_PERIOD_SUMMARY_POLICY
      }
    };
  } catch {
    return unavailableTourismVisitorPeriodSummaryStatus("period_summary_status_read_failed", "error");
  }
}

async function readTourismDataStatus() {
  const [collectorStatus, visitorPeriodSummary, visitorMonthlySync, demandStrengthBackfill] = await Promise.all([
    tourismCollector.status(),
    readTourismVisitorPeriodSummaryStatus(),
    tourismVisitorMonthlyScheduler.status(),
    tourismDemandStrengthBackfillScheduler.status()
  ]);
  return {
    ...collectorStatus,
    visitorPeriodSummary,
    visitorMonthlySync,
    demandStrengthBackfill
  };
}

const TOURISM_LOCATION_HISTORY_MONTHS = 12;
// Keep the public chart window at 12 months, but inspect older stored visitor
// months so the latest confirmed and prior non-overlapping windows can be built
// without making a provider request during a page read.
const TOURISM_LOCATION_VISITOR_ANALYSIS_MONTHS = 36;
const TOURISM_LOCATION_HISTORY_QUERY_FIELDS = new Set(["regionKey", "regionName"]);
const TOURISM_LOCATION_HISTORY_FORBIDDEN_QUERY_FIELDS = new Set([
  "servicekey",
  "apikey",
  "endpoint",
  "url",
  "params",
  "extraparams"
]);

function tourismRequestHasForbiddenConnectionFields(value = {}) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value) && Object.keys(value).some((field) => (
    TOURISM_LOCATION_HISTORY_FORBIDDEN_QUERY_FIELDS.has(String(field || "").trim().toLowerCase())
  )));
}

function tourismIndexHistoryAdminInput(payload = {}) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    const error = new Error("요청 본문은 JSON 객체여야 합니다.");
    error.statusCode = 400;
    throw error;
  }
  if (tourismRequestHasForbiddenConnectionFields(payload)) {
    const error = new Error("API 주소나 인증키는 요청 본문에서 지정할 수 없습니다.");
    error.statusCode = 400;
    throw error;
  }
  const cleanList = (...values) => Array.from(new Set(
    values
      .flatMap((value) => (Array.isArray(value) ? value : value ? [value] : []))
      .map((value) => String(value || "").trim().slice(0, 120))
      .filter(Boolean)
  ));
  const regionNames = cleanList(payload.regionName, payload.regionNames, payload.regions);
  const regionKeys = cleanList(payload.regionKey, payload.regionKeys);
  if (regionNames.length + regionKeys.length !== 1) {
    const error = new Error("한 번에 한 개의 지역명 또는 지역키만 지정할 수 있습니다.");
    error.statusCode = 400;
    throw error;
  }
  if (payload.months !== undefined && payload.months !== null && payload.months !== "" && Number(payload.months) !== 12) {
    const error = new Error("관광 지수는 최근 12개월만 수집합니다.");
    error.statusCode = 400;
    throw error;
  }
  const endYearMonth = String(payload.endYearMonth || "").trim();
  if (endYearMonth && !/^\d{4}(?:0[1-9]|1[0-2])$/.test(endYearMonth)) {
    const error = new Error("마지막 기준월은 YYYYMM 형식으로 입력해야 합니다.");
    error.statusCode = 400;
    throw error;
  }
  return {
    ...(regionNames.length ? { regionNames } : { regionKeys }),
    months: 12,
    ...(endYearMonth ? { endYearMonth } : {}),
    collectMissing: true,
    refresh: true,
    force: payload.force === true,
    concurrency: 1,
    maxPagesPerOperation: 1
  };
}

function tourismLocationHistorySelector(reqUrl) {
  const queryFields = [...new Set(reqUrl.searchParams.keys())];
  const forbiddenField = queryFields.find((field) => (
    TOURISM_LOCATION_HISTORY_FORBIDDEN_QUERY_FIELDS.has(String(field || "").trim().toLowerCase())
  ));
  if (forbiddenField) {
    const error = new Error("API 주소나 인증키는 요청에서 지정할 수 없습니다.");
    error.statusCode = 400;
    throw error;
  }
  const unsupportedField = queryFields.find((field) => !TOURISM_LOCATION_HISTORY_QUERY_FIELDS.has(field));
  if (unsupportedField) {
    const error = new Error("regionKey 또는 regionName만 지정할 수 있습니다.");
    error.statusCode = 400;
    throw error;
  }
  const values = [
    ...reqUrl.searchParams.getAll("regionKey").map((value) => ({ type: "regionKey", value: String(value || "").trim() })),
    ...reqUrl.searchParams.getAll("regionName").map((value) => ({ type: "regionName", value: String(value || "").trim() }))
  ].filter((entry) => entry.value);
  if (values.length !== 1) {
    const error = new Error("regionKey 또는 regionName 중 하나만 지정해야 합니다.");
    error.statusCode = 400;
    throw error;
  }
  if (values[0].value.length > 120) {
    const error = new Error("지역 선택값은 120자 이하여야 합니다.");
    error.statusCode = 400;
    throw error;
  }
  return values[0];
}

function tourismSigunguSelectorToken(value = "") {
  return adminRegionToken(
    String(value || "")
      .replace(/글램핑|카라반|캠핑장|캠핑|야영장|펜션|풀빌라|리조트|호텔|숙소|숙박/gu, "")
  );
}

function tourismRegionMatchesExactSigungu(region = {}, regionName = "") {
  const selectorToken = tourismSigunguSelectorToken(regionName);
  if (!selectorToken) return false;
  return [region.sigungu, ...(Array.isArray(region.aliases) ? region.aliases : [])]
    .map(tourismSigunguSelectorToken)
    .filter(Boolean)
    .some((candidate) => candidate === selectorToken);
}

function publicTourismLocationRegion(region = {}) {
  return {
    regionKey: region.regionKey || "",
    sidoKey: region.sidoKey || "",
    sido: region.sido || "",
    sidoFull: region.sidoFull || "",
    sigungu: region.sigungu || "",
    areaCd: String(region.ktoSidoCd || ""),
    signguCd: String(region.ktoSggCd || ""),
    unit: region.unit || "sigungu",
    codeStatus: region.codeStatus || ""
  };
}

function tourismSnapshotKeywordKey(value = "") {
  return compactKeyword(String(value || "").normalize("NFKC")).toLowerCase();
}

function tourismSnapshotOptionalNumber(value, options = {}) {
  const text = String(value ?? "").replace(/,/g, "").trim();
  if (!text) return null;
  const number = Number(text);
  if (!Number.isFinite(number)) return null;
  if (options.zeroIsMissing && number === 0) return null;
  return number;
}

function tourismSnapshotIsoDate(value = "") {
  const parsed = Date.parse(String(value || ""));
  if (!Number.isFinite(parsed)) return "";
  const kst = new Date(parsed + 9 * 60 * 60 * 1000);
  return `${kst.getUTCFullYear()}-${String(kst.getUTCMonth() + 1).padStart(2, "0")}-${String(kst.getUTCDate()).padStart(2, "0")}`;
}

function tourismRunIdObservation(runId = "") {
  const match = String(runId || "").match(/_glamping_(\d{4})(\d{2})(\d{2})(?:_(\d{2})(\d{2})(\d{2}))?$/i);
  if (!match) return null;
  const observedDate = `${match[1]}-${match[2]}-${match[3]}`;
  const localTimestamp = `${observedDate}T${match[4] || "00"}:${match[5] || "00"}:${match[6] || "00"}+09:00`;
  const parsed = Date.parse(localTimestamp);
  return Number.isFinite(parsed)
    ? { observedAt: new Date(parsed).toISOString(), observedDate, observedAtBasis: "run_id_fallback" }
    : null;
}

function tourismRunObservation(manifest = {}, trafficCache = {}, run = {}) {
  for (const [value, basis] of [
    [manifest.completedAt, "manifest.completedAt"],
    [manifest.finishedAt, "manifest.finishedAt"],
    [manifest.collectedAt, "manifest.collectedAt"],
    [manifest.startedAt, "manifest.startedAt"],
    [manifest.createdAt, "manifest.createdAt"],
    [trafficCache.updatedAt, "traffic_metrics.updatedAt"]
  ]) {
    const parsed = Date.parse(String(value || ""));
    if (Number.isFinite(parsed)) {
      const observedAt = new Date(parsed).toISOString();
      return { observedAt, observedDate: tourismSnapshotIsoDate(observedAt), observedAtBasis: basis };
    }
  }
  const fromRunId = tourismRunIdObservation(run.id);
  if (fromRunId) return fromRunId;
  const parsed = Date.parse(String(run.collectedAt || run.updatedAt || ""));
  if (!Number.isFinite(parsed)) return { observedAt: null, observedDate: null, observedAtBasis: "unavailable" };
  const observedAt = new Date(parsed).toISOString();
  return { observedAt, observedDate: tourismSnapshotIsoDate(observedAt), observedAtBasis: "filesystem_fallback" };
}

function newerTourismSnapshot(candidate = null, current = null) {
  if (!candidate) return current;
  if (!current) return candidate;
  const candidateTime = Date.parse(String(candidate.observedAt || ""));
  const currentTime = Date.parse(String(current.observedAt || ""));
  if (Number.isFinite(candidateTime) && Number.isFinite(currentTime) && candidateTime !== currentTime) {
    return candidateTime > currentTime ? candidate : current;
  }
  if (Number.isFinite(candidateTime) !== Number.isFinite(currentTime)) {
    return Number.isFinite(candidateTime) ? candidate : current;
  }
  return String(candidate.runId || "").localeCompare(String(current.runId || "")) > 0 ? candidate : current;
}

async function tourismLocationDictionaryKeyword(region = {}) {
  try {
    const dictionary = JSON.parse((await fsp.readFile(path.join(WEB_DIR, "data", "location_dictionary.json"), "utf8")).replace(/^\uFEFF/, ""));
    const card = (Array.isArray(dictionary.cards) ? dictionary.cards : [])
      .find((item) => item?.regionKey === region.regionKey);
    if (card?.searchKeyword) return String(card.searchKeyword).trim();
  } catch {
    // Fall through to a deterministic sigungu keyword when the dictionary is unavailable.
  }
  const sigungu = tourismSigunguSelectorToken(region.sigungu || "");
  return sigungu ? spacedLodgingKeyword(`${sigungu}글램핑`) : "";
}

function tourismPlaceRowMatchesRegion(row = {}, region = {}, exactKeyword = "", provinceKey = "") {
  if (region.sidoKey && provinceKey && provinceKey !== "local" && provinceKey !== region.sidoKey) return false;
  const regionToken = tourismSigunguSelectorToken(region.sigungu || "");
  const rowRegionTokens = [row["지역"], row["검색클러스터"], row["소재지클러스터"]]
    .map(tourismSigunguSelectorToken)
    .filter(Boolean);
  if (!regionToken || !rowRegionTokens.includes(regionToken)) return false;
  const rowKeyword = String(row["검색키워드"] || row["기준키워드"] || "").trim();
  const exactKey = tourismSnapshotKeywordKey(exactKeyword);
  return !rowKeyword || !exactKey || tourismSnapshotKeywordKey(rowKeyword).includes(exactKey);
}

function publicTourismPlaceRow(row = {}) {
  const rank = tourismSnapshotOptionalNumber(row["순위"]);
  const detailStatus = String(row["네이버예약재고수집상태"] || "").trim();
  const detailObserved = /^성공(?:$|\()/u.test(detailStatus);
  return {
    rank,
    placeId: String(row.place_id || row.placeId || "").trim() || null,
    name: String(row["업체명"] || "").trim() || null,
    category: String(row["카테고리"] || "").trim() || null,
    address: String(row["주소"] || row["주소 또는 지역"] || "").trim() || null,
    price: String(row["금액"] || row["가격"] || "").trim() || null,
    roomCount: tourismSnapshotOptionalNumber(row["객실수(노출)"]),
    roomNamePreview: String(row["객실명(일부)"] || row.roomNamePreview || "").trim() || null,
    totalReviews: tourismSnapshotOptionalNumber(row["총리뷰"]),
    visitorReviews: tourismSnapshotOptionalNumber(row["방문자리뷰"]),
    rating: tourismSnapshotOptionalNumber(row["평점"], { zeroIsMissing: true }),
    bookingAvailable: String(row["예약"] || "").trim() || null,
    reservationLowestPrice: String(row["예약최저가"] || "").trim() || null,
    detailObserved,
    detailStatus: detailStatus || null,
    detailReason: detailObserved ? null : (detailStatus || "상세 관측 없음"),
    url: String(row.url || row["상품 URL"] || "").trim() || null
  };
}

function tourismExactSearchAdMetric(trafficCache = {}, exactKeyword = "") {
  const target = tourismSnapshotKeywordKey(exactKeyword);
  if (!target) return null;
  return Object.entries(trafficCache.metrics || {}).map(([key, value]) => ({ key, value }))
    .find(({ key, value }) => [key, value?.keyword, value?.relKeyword]
      .some((candidate) => tourismSnapshotKeywordKey(candidate) === target)) || null;
}

function publicTourismSearchAdMetric(entry = null) {
  if (!entry?.value || entry.value.collectable !== true) return null;
  const metric = entry.value;
  const totalSearchVolume = tourismSnapshotOptionalNumber(metric.totalSearchVolume);
  if (totalSearchVolume === null) return null;
  return {
    keyword: String(metric.keyword || entry.key || "").trim() || null,
    relKeyword: String(metric.relKeyword || metric.keyword || entry.key || "").trim() || null,
    status: tourismSnapshotOptionalNumber(metric.status),
    monthlyPc: tourismSnapshotOptionalNumber(metric.monthlyPc),
    monthlyMobile: tourismSnapshotOptionalNumber(metric.monthlyMobile),
    totalSearchVolume,
    monthlyPcClicks: tourismSnapshotOptionalNumber(metric.monthlyPcClicks),
    monthlyMobileClicks: tourismSnapshotOptionalNumber(metric.monthlyMobileClicks),
    totalClicks: tourismSnapshotOptionalNumber(metric.totalClicks),
    pcCtr: tourismSnapshotOptionalNumber(metric.pcCtr),
    mobileCtr: tourismSnapshotOptionalNumber(metric.mobileCtr),
    combinedCtr: tourismSnapshotOptionalNumber(metric.combinedCtr),
    competition: String(metric.competition || "").trim() || null
  };
}

async function readTourismLocationNaverSnapshots(region = {}) {
  const exactKeyword = await tourismLocationDictionaryKeyword(region);
  const runs = await listRuns();
  let latestPlace = null;
  let latestKeyword = null;

  for (const run of runs) {
    const dirPath = resolveRunDir(run.id);
    if (!dirPath) continue;
    const files = await fsp.readdir(dirPath).catch(() => []);
    const manifest = await readManifest(dirPath) || {};
    const trafficFile = files.includes("traffic_metrics.json") ? path.join(dirPath, "traffic_metrics.json") : "";
    const trafficCache = trafficFile ? await readTrafficCache(trafficFile) : { source: "", metrics: {} };
    const observation = tourismRunObservation(manifest, trafficCache, run);
    const provinceKey = provinceKeyForRun(run.id, manifest);
    const regionalFile = manifestFile(
      manifest,
      "regional",
      files,
      (file) => file.endsWith("_naver_place_glamping_clusters.csv") || file.includes("네이버지역별순위.csv")
    );

    if (regionalFile) {
      try {
        const matchedSourceRows = parseCsv((await fsp.readFile(path.join(dirPath, regionalFile), "utf8")).replace(/^\uFEFF/, ""))
          .filter((row) => tourismPlaceRowMatchesRegion(row, region, exactKeyword, provinceKey));
        const rows = matchedSourceRows
          .map(publicTourismPlaceRow)
          .filter((row) => Number.isInteger(row.rank) && row.rank >= 1 && row.rank <= 10)
          .sort((a, b) => a.rank - b.rank);
        const uniqueRows = [];
        const seenPlaces = new Set();
        for (const row of rows) {
          const key = row.placeId || `${row.rank}|${row.name || ""}`;
          if (seenPlaces.has(key)) continue;
          seenPlaces.add(key);
          uniqueRows.push(row);
        }
        if (uniqueRows.length) {
          const finalRows = uniqueRows.slice(0, 10);
          const detailObservedCount = finalRows.filter((row) => row.detailObserved).length;
          latestPlace = newerTourismSnapshot({
            status: "observed",
            reason: "",
            dictionaryKeyword: exactKeyword || null,
            searchKeyword: String(
              matchedSourceRows[0]?.["검색키워드"]
              || exactKeyword
              || ""
            ).trim() || null,
            ...observation,
            collectedAt: observation.observedAt,
            runId: run.id,
            source: "naver_place_saved_run",
            sourceFile: regionalFile,
            rowCount: finalRows.length,
            detailCount: detailObservedCount,
            unobservedDetailCount: finalRows.length - detailObservedCount,
            detailObservedCount,
            detailMissingCount: finalRows.length - detailObservedCount,
            items: finalRows,
            rows: finalRows
          }, latestPlace);
        }
      } catch {
        // A malformed legacy CSV must not hide a valid snapshot from another run.
      }
    }

    const searchAdEntry = tourismExactSearchAdMetric(trafficCache, exactKeyword);
    const metric = publicTourismSearchAdMetric(searchAdEntry);
    if (metric) {
      latestKeyword = newerTourismSnapshot({
        status: "observed",
        reason: "",
        searchKeyword: exactKeyword || null,
        ...observation,
        keyword: metric.keyword,
        totalSearchVolume: metric.totalSearchVolume,
        monthlyPc: metric.monthlyPc,
        monthlyMobile: metric.monthlyMobile,
        competition: metric.competition,
        updatedAt: observation.observedAt,
        runId: run.id,
        source: String(trafficCache.source || "naver_searchad_keywordstool"),
        sourceFile: "traffic_metrics.json",
        metric
      }, latestKeyword);
    }
  }

  return {
    naverPlace: latestPlace || {
      status: "unavailable",
      reason: "matching_saved_place_snapshot_not_found",
      dictionaryKeyword: exactKeyword || null,
      searchKeyword: exactKeyword || null,
      observedAt: null,
      observedDate: null,
      observedAtBasis: "unavailable",
      collectedAt: null,
      runId: null,
      source: "naver_place_saved_run",
      sourceFile: null,
      rowCount: 0,
      detailCount: 0,
      unobservedDetailCount: 0,
      detailObservedCount: 0,
      detailMissingCount: 0,
      items: [],
      rows: []
    },
    naverKeyword: latestKeyword || {
      status: "unavailable",
      reason: "exact_searchad_keyword_snapshot_not_found",
      searchKeyword: exactKeyword || null,
      observedAt: null,
      observedDate: null,
      observedAtBasis: "unavailable",
      keyword: exactKeyword ? compactKeyword(exactKeyword) : null,
      totalSearchVolume: null,
      monthlyPc: null,
      monthlyMobile: null,
      competition: null,
      updatedAt: null,
      runId: null,
      source: "naver_searchad_keywordstool",
      sourceFile: null,
      metric: null
    }
  };
}

async function readTourismLocationHistoryCache(selector = {}) {
  if (typeof tourismCollector.resolveRegion !== "function"
    || typeof tourismCollector.collectVisitorHistory !== "function"
    || typeof tourismCollector.collectDemandStrengthHistory !== "function"
    || typeof tourismCollector.collectResourceDemandHistory !== "function"
    || typeof tourismCollector.collectDiversityHistory !== "function") {
    const error = new Error("지역 관광 이력 캐시 조회기가 준비되지 않았습니다.");
    error.statusCode = 503;
    throw error;
  }
  const match = await tourismCollector.resolveRegion(
    selector.type === "regionKey"
      ? { regionKey: selector.value }
      : { keyword: selector.value }
  );
  if (!match?.region) {
    const error = new Error("관광공사 시군구 코드와 일치하는 지역을 찾을 수 없습니다.");
    error.statusCode = 404;
    throw error;
  }
  if (selector.type === "regionName" && !tourismRegionMatchesExactSigungu(match.region, selector.value)) {
    const error = new Error("광역권이 아닌 정확한 시군구명을 지정해야 합니다.");
    error.statusCode = 400;
    throw error;
  }

  const region = publicTourismLocationRegion(match.region);
  const cacheInput = {
    regionKeys: [region.regionKey],
    months: TOURISM_LOCATION_HISTORY_MONTHS,
    collectMissing: false,
    refresh: false,
    force: false,
    maxPagesPerOperation: 1
  };
  const visitorCacheInput = {
    ...cacheInput,
    analysisMonths: TOURISM_LOCATION_VISITOR_ANALYSIS_MONTHS
  };
  const [
    tourismVisitorHistory,
    tourismDemandStrengthHistory,
    tourismResourceDemandHistory,
    tourismDiversityHistory,
    tourismVisitorPeriodSummary
  ] = await Promise.all([
    tourismCollector.collectVisitorHistory(visitorCacheInput),
    tourismCollector.collectDemandStrengthHistory(cacheInput),
    tourismCollector.collectResourceDemandHistory(cacheInput),
    tourismCollector.collectDiversityHistory(cacheInput),
    readTourismVisitorPeriodSummaryCache(region)
  ]);
  const { naverPlace, naverKeyword } = await readTourismLocationNaverSnapshots(match.region);
  // Regional search evidence is read from its own cache and never collected by a page view.
  let datalabTrend = null;
  try {
    const todayKst = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
    const previousMonth = new Date(Date.UTC(Number(todayKst.slice(0, 4)), Number(todayKst.slice(5, 7)) - 1, 0)).toISOString().slice(0, 7);
    for (const month of [todayKst.slice(0, 7), previousMonth]) {
      const stored = await regionalSearchTrendService.get({ regionKey: region.regionKey, month });
      if (stored.networkAttempted) throw new Error("REGIONAL_TREND_CACHE_ONLY_VIOLATION");
      if (stored.series?.some(point => point.status === "observed")) {
        datalabTrend = { ...stored, collectedAt: stored.retrievedAt, regionalBaseline: true }; break;
      }
    }
  } catch (error) {
    if (error.message === "REGIONAL_TREND_CACHE_ONLY_VIOLATION") throw error;
    // Missing/invalid cached evidence stays unavailable; no unrelated run is substituted here.
  }
  const visitorNetworkAttempts = Number(tourismVisitorHistory?.collection?.networkAttemptedMonths || 0);
  const demandStrengthNetworkAttempts = Number(tourismDemandStrengthHistory?.collection?.networkAttemptedMonths || 0);
  const resourceDemandNetworkAttempts = Number(tourismResourceDemandHistory?.collection?.networkAttemptedMonths || 0);
  const diversityNetworkAttempts = Number(tourismDiversityHistory?.collection?.networkAttemptedMonths || 0);
  const externalRequestsAttempted = visitorNetworkAttempts
    + demandStrengthNetworkAttempts
    + resourceDemandNetworkAttempts
    + diversityNetworkAttempts;
  if (externalRequestsAttempted !== 0) {
    const error = new Error("캐시 전용 지역 이력 조회 중 외부 요청이 감지되었습니다.");
    error.statusCode = 500;
    throw error;
  }

  return {
    ok: true,
    selector: {
      type: selector.type,
      value: selector.value,
      matchConfidence: Number(match.confidence || 0),
      matchReason: match.reason || ""
    },
    region,
    tourismVisitorPeriodSummary,
    tourismVisitorHistory,
    tourismDemandStrengthHistory,
    tourismResourceDemandHistory,
    tourismDiversityHistory,
    naverPlace,
    naverKeyword,
    datalabTrend,
    cache: {
      mode: "cache_only",
      requestedMonths: TOURISM_LOCATION_HISTORY_MONTHS,
      externalRequestsAttempted,
      visitors: {
        requestedMonths: Number(tourismVisitorHistory?.collection?.requestedMonths || 0),
        analysisMonths: Number(tourismVisitorHistory?.collection?.analysisMonths || 0),
        cacheHitMonths: Number(tourismVisitorHistory?.collection?.cacheHitMonths || 0),
        missingCacheMonths: Number(tourismVisitorHistory?.collection?.missingCacheMonths || 0),
        analysisCacheHitMonths: Number(tourismVisitorHistory?.collection?.analysisCacheHitMonths || 0),
        analysisMissingCacheMonths: Number(tourismVisitorHistory?.collection?.analysisMissingCacheMonths || 0)
      },
      demandStrength: {
        cacheHitMonths: Number(tourismDemandStrengthHistory?.collection?.cacheHitMonths || 0),
        missingCacheMonths: Number(tourismDemandStrengthHistory?.collection?.missingCacheMonths || 0)
      },
      resourceDemand: {
        cacheHitMonths: Number(tourismResourceDemandHistory?.collection?.cacheHitMonths || 0),
        missingCacheMonths: Number(tourismResourceDemandHistory?.collection?.missingCacheMonths || 0)
      },
      diversity: {
        cacheHitMonths: Number(tourismDiversityHistory?.collection?.cacheHitMonths || 0),
        missingCacheMonths: Number(tourismDiversityHistory?.collection?.missingCacheMonths || 0)
      },
      visitorPeriodSummary: {
        status: tourismVisitorPeriodSummary.status,
        snapshotCount: tourismVisitorPeriodSummary.snapshots.length,
        latestPeriod: tourismVisitorPeriodSummary.latest?.period || null,
        externalRequestsAttempted: 0
      }
    },
    policy: {
      adminOnly: true,
      cacheOnly: true,
      externalRequestsAllowed: false,
      missingIsNotZero: true,
      singleSigungu: true
    }
  };
}

async function loadRunCollectionDiagnostics(runId) {
  if (!/^[A-Za-z0-9_-]{1,220}$/.test(String(runId || ""))) return null;
  const dirPath = resolveRunDir(runId);
  if (!dirPath) return null;
  try {
    const [base, directory] = await Promise.all([fsp.realpath(OUTPUTS_DIR), fsp.realpath(dirPath)]);
    if (path.relative(base, directory) !== runId || !(await fsp.stat(directory)).isDirectory()) return null;
    // This route reads collection artifacts only: no provider requests, DB writes or recovery.
    return await readCollectionDiagnostics({ runDir: directory, parseCsv });
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return null;
    throw Object.assign(new Error("저장된 수집 원인 기록을 읽지 못했습니다."), { statusCode: 500 });
  }
}

async function loadHistoryRun(runId) {
  if (!/^[A-Za-z0-9_-]{1,220}$/.test(String(runId || ""))) return null;
  const dirPath = resolveRunDir(runId);
  if (!dirPath) return null;
  try {
    const [base, directory] = await Promise.all([fsp.realpath(OUTPUTS_DIR), fsp.realpath(dirPath)]);
    if (path.relative(base, directory) !== runId || !(await fsp.stat(directory)).isDirectory()) return null;
    // Saved CSV rows may reference nested JSON files. Reject links throughout
    // the run tree so a stored reference cannot read another run or local file.
    const entries = await fsp.readdir(directory, { withFileTypes: true, recursive: true });
    if (entries.some((entry) => entry.isSymbolicLink())) return null;
    const data = await loadRun(runId, {
      skipCompanyMaster: true,
      skipHistory: true,
      skipTraffic: true,
      skipTourismVisitors: true,
      skipTourismVisitorHistory: true,
      skipTourismDemandStrengthHistory: true,
      skipTourismResourceDemandHistory: true,
      skipTourismDiversityHistory: true
    });
    if (!data) return null;
    const items = data.availability?.items || [];
    data.historyView = {
      readOnly: true,
      scope: "saved_run",
      source: "stored_outputs",
      sourceRunId: runId,
      companyDbMatched: items.some((item) => Boolean(item.inventoryCapacityBaseline?.companyId)),
      companyReviewApplied: items.some((item) => item.inventoryEvidence?.lodging?.capacitySource === "db_correction"
        || item.inventoryEvidence?.dayUse?.capacitySource === "db_correction"
        || (item.inventoryEvidence?.normalizationEvidence || []).some((entry) => entry.reason === "db_reviewed_product_stock_correction")),
      roomBasis: "stored_observations_with_current_db_review"
    };
    return data;
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return null;
    throw Object.assign(new Error("저장된 수집 이력을 읽지 못했습니다."), { statusCode: 500 });
  }
}

async function loadRun(runId, options = {}) {
  const dirPath = resolveRunDir(runId);
  if (!dirPath || !fs.existsSync(dirPath)) return null;

  const stat = await fsp.stat(dirPath);
  const files = await fsp.readdir(dirPath);
  const manifest = await readManifest(dirPath);
  if (isIncompleteRunDirectory(manifest, files)) return null;
  const derivedUpdatesAllowed = allowsDerivedUpdates(manifest);
  const collectedAt = runCollectedAt(runId, manifest || {}, stat);
  const collectedAtSource = runCollectedAtSource(manifest);
  const provinceKey = provinceKeyForRun(runId, manifest);
  const province = PROVINCES[provinceKey] || PROVINCES.local;
  const regionalFile = manifestFile(manifest, "regional", files, (file) => file.endsWith("_naver_place_glamping_clusters.csv"));
  const overallFile = manifestFile(manifest, "overall", files, (file) => file.endsWith("_overall_place_rank.csv"));
  const adFile = manifestFile(manifest, "ads", files, (file) => file.endsWith("_ad_place_list.csv"));
  const platformFile = manifestFile(manifest, "platform", files, (file) => file.endsWith("_glamping_crawl_test.csv"));
  const yeogiManualFile = manifestFile(manifest, "yeogiManual", files, (file) => file.endsWith("_yeogi_manual_import.csv"));
  const reportFile = manifestFile(manifest, "report", files, (file) => file.endsWith("_glamping_crawl_test_report.md"));
  const conditions = await readRunConditions(dirPath, manifest, reportFile);

  const regionalRows = regionalFile
    ? parseCsv((await fsp.readFile(path.join(dirPath, regionalFile), "utf8")).replace(/^\uFEFF/, ""))
    : [];
  const overallRows = overallFile
    ? parseCsv((await fsp.readFile(path.join(dirPath, overallFile), "utf8")).replace(/^\uFEFF/, ""))
    : [];
  const adRows = adFile
    ? parseCsv((await fsp.readFile(path.join(dirPath, adFile), "utf8")).replace(/^\uFEFF/, ""))
    : [];
  const platformRows = platformFile
    ? parseCsv((await fsp.readFile(path.join(dirPath, platformFile), "utf8")).replace(/^\uFEFF/, ""))
    : [];
  const yeogiManualRows = yeogiManualFile
    ? normalizeYeogiManualRows(parseCsv((await fsp.readFile(path.join(dirPath, yeogiManualFile), "utf8")).replace(/^\uFEFF/, "")))
    : [];
  const displayPlatformRows = yeogiManualRows.length
    ? [
        ...platformRows.filter((row) => String(row.channel || row["플랫폼"] || "") !== "여기어때"),
        ...yeogiManualRows
      ]
    : platformRows;
  const regions = summarizeRegionalRows(regionalRows, provinceKey, manifest?.keyword || conditions.keyword || "");
  const tourismRegionNames = regions
    .map((region) => region.region || region.name || region.sigungu || "")
    .filter(Boolean);
  const [datalabTrend, tourismVisitors] = await Promise.all([
    options.skipTraffic
      ? null
      : enrichRegionsWithTraffic(regions, dirPath, demandKeywordForRun(manifest, conditions, regions)),
    options.skipTourismVisitors
      ? null
      : tourismCollector.collectVisitorCounts({
          regionNames: tourismRegionNames,
          cacheOnly: true
        }).catch(() => ({
          ok: false,
          status: "error",
          reason: "visitor_collection_failed",
          regions: [],
          source: {
            key: "visitors",
            label: "한국관광공사 지역별 방문자수",
            referenceUrl: "https://www.data.go.kr/data/15101972/openapi.do",
            unit: "기초지자체",
            metric: "완전월 일평균 순방문자"
          },
          policy: {
            scoreApplied: false,
            noSidoSigunguAggregation: true,
            missingIsNotZero: true
          }
        }))
  ]);
  // Ordinary result and company pages read stored tourism observations only.
  // Scheduled or explicit admin collection is the only path allowed to call the provider.
  let tourismVisitorHistory = null;
  if (!options.skipTourismVisitors && !options.skipTourismVisitorHistory) {
    if (!tourismRegionNames.length) {
      tourismVisitorHistory = unavailableTourismVisitorHistory(
        "visitor_history_region_unavailable",
        "region_not_matched"
      );
    } else if (typeof tourismCollector.collectVisitorHistory !== "function") {
      tourismVisitorHistory = unavailableTourismVisitorHistory("visitor_history_adapter_unavailable");
    } else {
      tourismVisitorHistory = await tourismCollector.collectVisitorHistory({
        regionNames: tourismRegionNames,
        months: 12,
        collectMissing: false,
        refresh: false,
        force: false
      }).catch(() => unavailableTourismVisitorHistory("visitor_history_cache_read_failed", "error"));
    }
  }
  let tourismDemandStrengthHistory = null;
  if (!options.skipTourismDemandStrengthHistory) {
    if (!tourismRegionNames.length) {
      tourismDemandStrengthHistory = unavailableTourismDemandStrengthHistory(
        "demand_strength_history_region_unavailable",
        "region_not_matched"
      );
    } else if (typeof tourismCollector.collectDemandStrengthHistory !== "function") {
      tourismDemandStrengthHistory = unavailableTourismDemandStrengthHistory(
        "demand_strength_history_adapter_unavailable"
      );
    } else {
      tourismDemandStrengthHistory = await tourismCollector.collectDemandStrengthHistory({
        regionNames: tourismRegionNames,
        months: 12,
        collectMissing: false,
        refresh: false,
        force: false
      }).catch(() => unavailableTourismDemandStrengthHistory(
        "demand_strength_history_cache_read_failed",
        "error"
      ));
    }
  }
  let tourismResourceDemandHistory = null;
  if (!options.skipTourismResourceDemandHistory) {
    if (!tourismRegionNames.length) {
      tourismResourceDemandHistory = unavailableTourismResourceDemandHistory(
        "resource_demand_history_region_unavailable",
        "region_not_matched"
      );
    } else if (typeof tourismCollector.collectResourceDemandHistory !== "function") {
      tourismResourceDemandHistory = unavailableTourismResourceDemandHistory(
        "resource_demand_history_adapter_unavailable"
      );
    } else {
      tourismResourceDemandHistory = await tourismCollector.collectResourceDemandHistory({
        regionNames: tourismRegionNames,
        months: 12,
        collectMissing: false,
        refresh: false,
        force: false
      }).catch(() => unavailableTourismResourceDemandHistory(
        "resource_demand_history_cache_read_failed",
        "error"
      ));
    }
  }
  let tourismDiversityHistory = null;
  if (!options.skipTourismDiversityHistory) {
    if (!tourismRegionNames.length) {
      tourismDiversityHistory = unavailableTourismDiversityHistory(
        "diversity_history_region_unavailable",
        "region_not_matched"
      );
    } else if (typeof tourismCollector.collectDiversityHistory !== "function") {
      tourismDiversityHistory = unavailableTourismDiversityHistory(
        "diversity_history_adapter_unavailable"
      );
    } else {
      tourismDiversityHistory = await tourismCollector.collectDiversityHistory({
        regionNames: tourismRegionNames,
        months: 12,
        collectMissing: false,
        refresh: false,
        force: false
      }).catch(() => unavailableTourismDiversityHistory(
        "diversity_history_cache_read_failed",
        "error"
      ));
    }
  }
  const stats = summarizeStats(regions);
  if (datalabTrend) stats.datalabTrend = datalabTrend;
  const capacityMaster = Array.isArray(options.capacityCompanies) ? null : await readCompanyMaster();
  let capacityCompanies = Array.isArray(options.capacityCompanies)
    ? options.capacityCompanies : Object.values(capacityMaster.companies || {});
  if (!options.skipProductCapacityStore) {
    const sourceRows = [...overallRows, ...adRows, ...regionalRows, ...displayPlatformRows];
    const placeIds = new Set(sourceRows.map(extractNaverPlaceId).filter(Boolean).map(String));
    const bookingIds = new Set(sourceRows.map(extractBookingBusinessId).filter(Boolean).map(String));
    const projections = new Map(), descriptors = new Map();
    for (const company of capacityCompanies) {
      if (!(company?.placeIds || []).some(id => placeIds.has(String(id))) && !(company?.bookingBusinessIds || []).some(id => bookingIds.has(String(id)))) continue;
      const saved = await productCapacityStore.read(company, descriptors);
      if (saved.evidence.length || saved.warning) projections.set(company, { ...company, _productCapacityEvidence: saved.evidence,
        _productCapacityWarnings: saved.warning ? [saved.warning] : [] });
    }
    if (projections.size) capacityCompanies = capacityCompanies.map(company => projections.get(company) || company);
  }
  const availability = summarizeAvailabilityRows([...overallRows, ...adRows, ...regionalRows, ...displayPlatformRows], dirPath, capacityCompanies, {
    collectedAt: runCollectedAt(runId, manifest || {}, stat),
    keyword: manifest?.keyword || conditions.keyword || "",
    checkIn: manifest?.checkIn || conditions.checkIn || runDateFromId(runId),
    bookingRangeDays: manifest?.bookingRangeDays || 1,
    productCoverage: manifest?.productCoverage || null,
    placeDetailOrigins: derivedUpdatesAllowed ? manifestPlaceDetailOrigins(manifest) : null
  });
  const ranking = summarizeRankingRows(overallRows, adRows, regionalRows, availability);
  const demandStructure = buildDemandStructure({
    manifest,
    conditions,
    regions,
    availability,
    datalabTrend,
    tourismVisitorHistory
  });

  const result = {
    run: {
      id: runId,
      label: displayNameForRun(runId, manifest),
      keyword: manifest?.keyword || conditions.keyword || "",
      searchKeyword: manifest?.searchKeyword || "",
      naverKeyword: manifest?.naverKeyword || "",
      keywordType: manifest?.keywordType || "province",
      searchMode: manifest?.searchMode || (manifest?.keywordType === "company" ? "company" : "keyword"),
      searchModeLabel: SEARCH_MODES[manifest?.searchMode] || (manifest?.keywordType === "company" ? SEARCH_MODES.company : SEARCH_MODES.keyword),
      searchIntent: manifest?.searchIntent || "",
      searchRegion: manifest?.searchRegion || "",
      searchScope: manifest?.searchScope || "",
      searchScopeLabel: manifest?.searchScopeLabel || "",
      collectionMode: manifest?.collectionMode || "precision",
      collectionModeLabel: manifest?.collectionModeLabel || COLLECTION_MODES[manifest?.collectionMode] || COLLECTION_MODES.precision,
      collectionPurpose: manifest?.collectionPurpose || "revenue_detail",
      collectionPurposeLabel: manifest?.collectionPurposeLabel || COLLECTION_PURPOSES[manifest?.collectionPurpose] || COLLECTION_PURPOSES.revenue_detail,
      collectionProfile: manifest?.collectionProfile || collectionExecutionProfile(manifest?.collectionPurpose || "revenue_detail", manifest?.collectionMode || "precision").key,
      dayUseMode: manifest?.dayUseMode || "detail",
      collectionProfileLabel: manifest?.collectionProfileLabel || collectionExecutionProfile(manifest?.collectionPurpose || "revenue_detail", manifest?.collectionMode || "precision").label,
      collectionProfileNote: manifest?.collectionProfileNote || collectionExecutionProfile(manifest?.collectionPurpose || "revenue_detail", manifest?.collectionMode || "precision").note,
      collectionProfileFlags: manifest?.collectionProfileFlags || {
        collectRegional: collectionExecutionProfile(manifest?.collectionPurpose || "revenue_detail", manifest?.collectionMode || "precision").collectRegional,
        collectOta: collectionExecutionProfile(manifest?.collectionPurpose || "revenue_detail", manifest?.collectionMode || "precision").collectOta,
        collectBookingStock: collectionExecutionProfile(manifest?.collectionPurpose || "revenue_detail", manifest?.collectionMode || "precision").collectBookingStock,
        collectWeeklyRange: collectionExecutionProfile(manifest?.collectionPurpose || "revenue_detail", manifest?.collectionMode || "precision").collectWeeklyRange
      },
      collectionDbRoute: collectionDbRouteProfile(
        manifest?.collectionPurpose || "revenue_detail",
        manifest?.collectionProfile || collectionExecutionProfile(manifest?.collectionPurpose || "revenue_detail", manifest?.collectionMode || "precision").key
      ),
      detailRankRanges: manifest?.detailRankRanges || "",
      province: provinceKey,
      provinceLabel: province.label,
      mapBounds: province.mapBounds,
      checkIn: conditions.checkIn,
      checkOut: conditions.checkOut,
      adults: conditions.adults,
      productMode: conditions.productMode,
      productModeLabel: PRODUCT_MODES[conditions.productMode] || PRODUCT_MODES.all,
      bookingRangeDays: manifest?.bookingRangeDays || 1,
      bookingRangePlaceLimit: manifest?.bookingRangePlaceLimit || 0,
      collectedAt,
      collectedAtSource,
      updatedAt: collectedAt,
      counts: manifest?.counts || {},
      scheduledCollection: manifest?.scheduledCollection === true,
      workerKey: manifest?.workerKey || null,
      trigger: manifest?.trigger || null,
      collectorEngine: manifest?.collectorEngine || null,
      collectionQuality: manifest?.collectionQuality || null,
      files: {
        regional: regionalFile,
        overall: overallFile,
        ads: adFile,
        platform: platformFile,
        yeogiManual: yeogiManualFile,
        report: reportFile,
        all: files.filter(file => file !== PLACE_DETAIL_ARTIFACT)
      }
    },
    stats,
    collectionDiagnostics: await readCollectionDiagnostics({ runDir: dirPath, parseCsv }),
    datalabTrend,
    tourismVisitors,
    tourismVisitorHistory,
    tourismDemandStrengthHistory,
    tourismResourceDemandHistory,
    tourismDiversityHistory,
    demandStructure,
    regions,
    ranking,
    availability,
    platform: summarizePlatformRows(displayPlatformRows),
    companyPlatforms: summarizeCompanyPlatforms(displayPlatformRows),
    downloads: files
      .filter((file) => /\.(csv|xlsx|md|html|png)$/i.test(file))
      .map((file) => ({
        name: file,
        label: downloadLabelForFile(file, manifest || {}),
        url: `/outputs/${encodeURIComponent(runId)}/${encodeURIComponent(file)}`
      }))
  };

  if (options.includeRankComparison) {
    result.rankComparison = await placeRankComparisonForRun(result);
  }

  if (!options.skipCompanyMaster && derivedUpdatesAllowed) {
    result.companyMaster = await upsertCompanyMasterForRun(result, collectedAt,
      options.reuseIngestionMaster && capacityMaster ? { master: capacityMaster } : {}).catch((error) => ({
      error: error.message || String(error),
      totalCompanies: 0,
      currentRunCompanies: 0,
      duplicateCandidateCount: 0,
      duplicateCandidates: []
    }));
  } else if (options.applyCompanyMaster) {
    result.companyMasterOverlay = await applyCompanyMasterOverridesForRun(result, collectedAt).catch((error) => ({
      error: error.message || String(error),
      applied: 0,
      corrected: 0
    }));
  }

  if (!options.skipHistory) {
    let history = await summarizeHistoryForRun(result);
    if (derivedUpdatesAllowed && !options.skipHistoryBackfill && !history.currentRunObservationCount && availability.items.length) {
      await appendHistoryForRun(runId).catch((error) => {
        console.warn(`Could not backfill history for ${runId}: ${error.message || error}`);
      });
      history = await summarizeHistoryForRun(result);
    }
    history.collectionDbRoute = runCollectionDbRoute(result.run);
    result.history = history;
  }

  result.adminRegionalOperations = buildRunRegionalOperations(result, collectedAt);
  if (options.applyCompanyMaster) {
    await readCompanyMaster()
      .then((master) => {
        result.adminRegionalOperations = applyAdminRegionReviewsToOperations(result.adminRegionalOperations, master);
        result.b2bRegionReviewSummary = publicB2BRegionReviewSummary(result, master);
      })
      .catch((error) => {
        result.b2bRegionReviewSummary = {
          status: "unavailable",
          label: "지역 기준 확인 대기",
          tone: "watch",
          summary: error.message || "지역 기준 확인 정보를 불러오지 못했습니다."
        };
      });
  }

  return result;
}

function summarizePlatformRows(rows) {
  const platformMap = {};
  for (const row of rows) {
    const platform = row["플랫폼"] || row.channel || "확인불가";
    if (!platformMap[platform]) {
      platformMap[platform] = {
        platform,
        count: 0,
        ads: 0,
        organic: 0,
        manual: 0,
        failed: 0,
        other: 0,
        statusCounts: { 광고: 0, 비광고: 0, 수동: 0, 실패: 0, 기타: 0 },
        samples: [],
        samplesByStatus: { 광고: [], 비광고: [], 수동: [], 실패: [], 기타: [] }
      };
    }

    const item = platformMap[platform];
    item.count += 1;
    const adValue = String(row["광고 여부"] || row["광고클러스터"] || row.ad_flag || row["광고집행클러스터"] || "");
    const statusValue = String(row["수집 상태"] || row.status || row.section || "");
    const methodValue = String(row["수집방식"] || row.collectionMethod || "");
    const nameValue = String(row["업체명"] || row.name || "");
    const rawReasonValue = String(row["실패 원인"] || row.reason || "");
    const inferredYeogiReason =
      platform === "여기어때" && (statusValue.includes("차단") || nameValue.includes("Cloudflare"))
        ? "Cloudflare/WAF 403 차단: 직접 HTTP 요청은 브라우저 검증(JS 챌린지, 쿠키, 브라우저 지문)을 통과하지 못했습니다."
        : "";
    const reasonValue = rawReasonValue || inferredYeogiReason;
    const directionValue = String(row["수집 방향"] || row.collectionDirection || row.collection_direction || "") ||
      (inferredYeogiReason
        ? "제휴 API는 현실성 낮은 장기 옵션으로 두고, 단기는 사용자 브라우저 세션 기반 확인 또는 수동 CSV/HTML 가져오기로 보완합니다."
        : "");
    const failed = statusValue.includes("실패") || statusValue.includes("차단") || reasonValue.length > 0;
    const manual = !failed && (
      statusValue.includes("수동") ||
      methodValue.includes("수동") ||
      directionValue.includes("수동")
    );
    const ad = !failed && (
      adValue === "Y" ||
      adValue.includes("광고 집행") ||
      adValue.includes("광고+비광고") ||
      (statusValue.includes("광고") && !statusValue.includes("비광고"))
    );
    const organic = !failed && !manual && !ad && (
      adValue === "N" ||
      statusValue.includes("비광고") ||
      statusValue.includes("검색결과")
    );
    const group = failed ? "실패" : manual ? "수동" : ad ? "광고" : organic ? "비광고" : "기타";
    const fallbackCoreRole =
      platform === "여기어때" ? "보조" : platform === "떠나요" ? "핵심(떠나요)" : "핵심";
    const fallbackInventoryNote =
      platform === "네이버"
        ? "네이버예약은 전 채널 연동 재고와 분리 운영될 수 있어 날짜별 숙박재고로 독립 확인"
        : platform === "떠나요"
          ? "떠나요 검색 노출·가격 기준, ONDA는 별도 공개 링크로 확인"
          : platform === "야놀자/NOL"
            ? "야놀자/NOL 검색 노출·가격 기준, 전체 객실수와 채널수는 상세 확인 필요"
            : "";
    const fallbackRoomCountStatus =
      platform === "네이버" && (row["숙박확인재고수"] || row["확인객실수"])
        ? `${row["숙박확인재고수"] || row["확인객실수"]}개(네이버 숙박재고, 전체 객실수 아님)`
        : "";
    const fallbackChannelCountStatus =
      platform === "네이버" ? "네이버예약 채널 기준" : platform === "여기어때" ? "" : "목록 단계 미확인";
    const fallbackNaverSplitStatus =
      platform === "여기어때" ? "" : platform === "네이버" ? "네이버 단독 확인" : "네이버 재고와 별도 비교 필요";
    const sample = {
      rank: row["순위"] || row.rank_or_order || "",
      name: nameValue,
      category: row["카테고리"] || row.category || "",
      location: row["주소"] || row.location || "",
      price: row["가격"] || row.price || "",
      status: statusValue || group,
      coreRole: row["핵심분석채널"] || fallbackCoreRole,
      inventoryNote: row["채널재고해석"] || fallbackInventoryNote,
      roomCountStatus: row["전체객실수확인상태"] || fallbackRoomCountStatus,
      channelCountStatus: row["채널수확인상태"] || fallbackChannelCountStatus,
      naverSplitStatus: row["네이버분리확인"] || fallbackNaverSplitStatus,
      reason: reasonValue,
      direction: directionValue,
      adFlag: adValue,
      url: row.url || row["상품 URL"] || ""
    };

    item.statusCounts[group] += 1;
    if (group === "광고") item.ads += 1;
    else if (group === "비광고") item.organic += 1;
    else if (group === "수동") item.manual += 1;
    else if (group === "실패") item.failed += 1;
    else item.other += 1;

    if (item.samples.length < 8) item.samples.push(sample);
    if (item.samplesByStatus[group].length < 6) item.samplesByStatus[group].push(sample);
  }
  return Object.values(platformMap);
}

function emptyCrawlTimingStore() {
  return { source: "glamping_crawl_timing_store", version: 1, updatedAt: "", entries: [] };
}

function normalizeCrawlTimingStore(store = {}) {
  const entries = Array.isArray(store.entries)
    ? store.entries.filter((entry) => Number.isFinite(Number(entry.durationSeconds))).slice(-CRAWL_TIMING_MAX_ENTRIES)
    : [];
  return {
    source: "glamping_crawl_timing_store",
    version: 1,
    ...store,
    entries
  };
}

function readCrawlTimingStoreSync() {
  try {
    const parsed = JSON.parse(fs.readFileSync(HISTORY_CRAWL_TIMINGS_FILE, "utf8").replace(/^\uFEFF/, ""));
    return normalizeCrawlTimingStore(parsed);
  } catch {
    return emptyCrawlTimingStore();
  }
}

async function readCrawlTimingStore() {
  try {
    const parsed = JSON.parse((await fsp.readFile(HISTORY_CRAWL_TIMINGS_FILE, "utf8")).replace(/^\uFEFF/, ""));
    return normalizeCrawlTimingStore(parsed);
  } catch {
    return emptyCrawlTimingStore();
  }
}

async function writeCrawlTimingStore(store) {
  await fsp.mkdir(HISTORY_DIR, { recursive: true });
  const next = normalizeCrawlTimingStore({ ...store, updatedAt: new Date().toISOString() });
  const tempPath = `${HISTORY_CRAWL_TIMINGS_FILE}.${process.pid}.tmp`;
  await fsp.writeFile(tempPath, JSON.stringify(next, null, 2), "utf8");
  await fsp.rename(tempPath, HISTORY_CRAWL_TIMINGS_FILE);
}

function crawlTimingErrorSummary(error) {
  const text = String(error?.message || error || "").replace(/\s+/g, " ").trim();
  return text.length > 180 ? `${text.slice(0, 177)}...` : text;
}

async function appendCrawlTimingEntry(...args) {
  return sharedWrite(() => appendCrawlTimingEntryUnlocked(...args));
}

async function appendCrawlTimingEntryUnlocked({ plan, startedAt, endedAt, estimate, result, error, stageTimings = [] }) {
  if (!startedAt || !endedAt) return { recorded: false, reason: "missing_time" };
  const durationSeconds = Math.max(1, Math.round((endedAt.getTime() - startedAt.getTime()) / 1000));
  const success = !error && (!result?.collectionQuality || result.collectionQuality.status === "complete")
    && !result?.reused && !result?.crawlTiming?.reused;
  const store = await readCrawlTimingStore();
  const existing = result?.runId && store.entries?.find(row => row.runId === result.runId
    && row.startedAt === startedAt.toISOString() && row.endedAt === endedAt.toISOString());
  if (existing) return { recorded: true, alreadyRecorded: true, durationSeconds: existing.durationSeconds,
    success: existing.success, sampleCount: store.entries.length, stageTimings: existing.stageTimings,
    file: "history/crawl_timings.json" };
  const entry = {
    id: crypto.randomUUID(),
    startedAt: startedAt.toISOString(),
    endedAt: endedAt.toISOString(),
    durationSeconds,
    success,
    runId: result?.runId || null,
    keyword: plan?.keyword || "",
    conditions: crawlTimingConditions(plan),
    recrawlContext: estimate?.recrawlContext || null,
    estimatedTotalSeconds: estimate?.estimatedTotalSeconds || null,
    estimateSource: estimate?.basis?.timing?.source || "model",
    stageTimings: Array.isArray(stageTimings) ? stageTimings : [],
    error: success ? "" : crawlTimingErrorSummary(error)
  };
  store.entries = [...(store.entries || []), entry].slice(-CRAWL_TIMING_MAX_ENTRIES);
  await writeCrawlTimingStore(store);
  return { recorded: true, durationSeconds, success, sampleCount: store.entries.length, stageTimings: entry.stageTimings, file: "history/crawl_timings.json" };
}

async function runCrawlerLegacySingleFlight(payload) {
  if (crawlLane().activeCrawlPromise) {
    const elapsedSeconds = crawlLane().activeCrawlStartedAt
      ? Math.max(1, Math.round((Date.now() - crawlLane().activeCrawlStartedAt.getTime()) / 1000))
      : 0;
    const error = new Error(`이미 수집이 진행 중입니다${elapsedSeconds ? ` (${elapsedSeconds}초 경과)` : ""}. 완료 후 다시 실행하세요.`);
    error.statusCode = 409;
    throw error;
  }
  crawlLane().activeCrawlStartedAt = new Date();
  crawlLane().activeCrawlEstimate = estimateCrawlCompletion(payload, readCrawlTimingStoreSync());
  crawlLane().activeCrawlCancelRequested = false;
  crawlLane().activeCrawlCancelReason = "";
  crawlLane().activeCrawlSourceRole = sourceRoleForCollectionSource(
    normalizeCollectionSource(payload.collectionSource, payload.sourceRole),
    payload.sourceRole
  );
  crawlLane().activeCrawlPromise = runCrawlerInternal(payload);
  let result = null;
  let failure = null;
  try {
    result = await crawlLane().activeCrawlPromise;
    return result;
  } catch (error) {
    failure = error;
    throw error;
  } finally {
    const endedAt = new Date();
    const estimate = crawlLane().activeCrawlEstimate;
    await appendCrawlTimingEntry({
      plan: estimate,
      startedAt: crawlLane().activeCrawlStartedAt,
      endedAt,
      estimate,
      result,
      error: failure
    }).then((timing) => {
      if (result && typeof result === "object") {
        result.crawlTiming = timing;
        result.recrawlContext = estimate?.recrawlContext || null;
      }
    }).catch((error) => {
      console.warn(`Could not record crawl timing: ${error.message || error}`);
    });
    crawlLane().activeCrawlPromise = null;
    crawlLane().activeCrawlStartedAt = null;
    crawlLane().activeCrawlEstimate = null;
    crawlLane().activeCrawlChild = null;
    crawlLane().activeCrawlCancelRequested = false;
    crawlLane().activeCrawlCancelReason = "";
    crawlLane().activeCrawlSourceRole = "";
  }
}

async function runCrawler(payload) {
  const workerKey = selectedWorkerKey(payload.workerKey || "manual");
  collectorRetirement.assertAdmission(workerKey);
  if (workerKey === "scheduled" && COLLECTOR_EXECUTION_MODE !== "worker") {
    throw Object.assign(new Error("AWS worker 연결 설정이 필요합니다."), {statusCode:409,code:"COLLECTOR_NOT_CONFIGURED"});
  }
  const request = {...payload,workerKey,trigger:payload.trigger === "scheduled" ? "scheduled" : "manual"};
  if(workerKey==="web") request.requestPacing=null;
  request.scheduledCollection = request.trigger === "scheduled";
  const occurrenceDay = /^(?:(?:(?:web|manual)_)?scheduled_|rotation_)(\d{4}-\d{2}-\d{2})(?:_\d+)?$/.exec(String(payload.scheduleOccurrenceId || ""))?.[1]
    || new Date(Date.now() + 9 * 3600000).toISOString().slice(0,10);
  request.queueDeadline = request.scheduledCollection ? Date.parse(`${occurrenceDay}T23:59:59.999+09:00`) : null;
  return withCrawlLane(workerKey, async () => {
    if (COLLECTOR_EXECUTION_MODE !== "worker" && workerKey!=="web") return runCrawlerInLane(request);
    await assertCollectorReady(workerKey);
    const plan=crawlExecutionPlan(request);
    if(!plan.keyword) throw Object.assign(new Error("키워드를 입력하세요."),{statusCode:400,code:"COLLECTION_KEYWORD_REQUIRED"});
    return collectionReuse.run({...request,...plan,adults:Number(request.adults||2)}, () => runCrawlerInLane(request));
  });
}

async function runCrawlerInLane(payload) {
  if(collectionRecoveryActive)throw Object.assign(new Error("보존 자료 복구가 진행 중입니다."),{code:"COLLECTOR_RECOVERY_BUSY",statusCode:409});
  const signature = crawlPayloadSignature(payload);
  const cached = payload.allowRepeat ? null : reusableRecentCrawlResult(signature);
  if (cached) {
    return resolveCrawlJob(cached, { signature, waiterCount: 1 }, "recent_reuse");
  }
  const existing = findReusableCrawlJob(signature);
  if (existing) {
    attachCrawlJobClient(existing, payload);
    const result = await existing.promise;
    return resolveCrawlJob(result, existing, "shared");
  }
  const job = createCrawlJob(payload, signature);
  crawlLane().crawlQueue.push(job);
  startNextCrawlJob();
  return job.promise;
}

function crawlCancelledError(reason = "") {
  const error = new Error(reason || "수집이 중지되었습니다.");
  error.statusCode = 499;
  error.cancelled = true;
  return error;
}

function terminateActiveCrawlChild(reason = "사용자 요청으로 수집을 중지합니다.", requesterRole = USER_ROLES.admin) {
  if (!crawlLane().activeCrawlPromise) return { ok: false, active: false, message: "진행 중인 수집이 없습니다." };
  if (normalizeUserRole(requesterRole) === USER_ROLES.b2b && normalizeUserRole(crawlLane().activeCrawlSourceRole) !== USER_ROLES.b2b) {
    return { ok: false, active: true, blocked: true, message: "관리자 수집은 B2B 화면에서 중지할 수 없습니다." };
  }
  if (normalizeUserRole(requesterRole) === USER_ROLES.b2b && crawlLane().activeCrawlJob?.waiterCount > 1) {
    return {ok:false,active:true,blocked:true,message:"다른 요청과 함께 진행 중인 수집은 이 화면에서 중지할 수 없습니다."};
  }
  crawlLane().activeCrawlCancelRequested = true;
  crawlLane().activeCrawlCancelReason = reason;
  if (collectorBrokerForLane() && crawlLane().activeCollectorJobId) {
    collectorBrokerForLane().cancel(crawlLane().activeCollectorJobId).catch(() => console.error("collector_cancel_failed"));
  }
  if (crawlLane().activeCrawlJob) crawlLane().activeCrawlJob.status = "cancelling";
  const child = crawlLane().activeCrawlChild;
  if (!child || child.killed || !child.pid) {
    return { ok: true, active: true, message: "수집 중지 요청을 접수했습니다." };
  }
  try {
    child.kill();
  } catch {
    // Fall through to the process-tree fallback below.
  }
  if (process.platform === "win32") {
    setTimeout(() => {
      if (!crawlLane().activeCrawlCancelRequested || !child.pid || child.killed) return;
      try {
        spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"], { windowsHide: true });
      } catch {
        // The child close handler will clear state when it exits.
      }
    }, 1500);
  }
  return { ok: true, active: true, message: "수집 중지 요청을 보냈습니다." };
}

function currentCrawlStatus(options = {}) {
  const clientRequestId = crawlQueueClientRequestId(options.clientRequestId);
  const requesterJob = findCrawlJobByClientRequestId(clientRequestId);
  const requesterQueueIndex = requesterJob
    ? (requesterJob === crawlLane().activeCrawlJob ? 0 : crawlLane().crawlQueue.indexOf(requesterJob) + 1)
    : -1;
  const elapsedSeconds = crawlLane().activeCrawlStartedAt
    ? Math.max(1, Math.round((Date.now() - crawlLane().activeCrawlStartedAt.getTime()) / 1000))
    : 0;
  const estimatedTotalSeconds = crawlLane().activeCrawlEstimate?.estimatedTotalSeconds || 0;
  const remainingSeconds = crawlLane().activeCrawlPromise && estimatedTotalSeconds
    ? Math.max(0, Math.round(estimatedTotalSeconds - elapsedSeconds))
    : null;
  const estimatedProgress = crawlLane().activeCrawlPromise && estimatedTotalSeconds
    ? Math.max(1, Math.min(99, Math.round((elapsedSeconds / estimatedTotalSeconds) * 100)))
    : null;
  const estimatedCompleteAt = crawlLane().activeCrawlStartedAt && estimatedTotalSeconds
    ? new Date(crawlLane().activeCrawlStartedAt.getTime() + estimatedTotalSeconds * 1000).toISOString()
    : null;
  const delayThresholdSeconds = estimatedTotalSeconds
    ? Math.max(30, Math.round(estimatedTotalSeconds * 0.15))
    : 0;
  const delayedSeconds = crawlLane().activeCrawlPromise && estimatedTotalSeconds && elapsedSeconds > estimatedTotalSeconds + delayThresholdSeconds
    ? elapsedSeconds - estimatedTotalSeconds
    : 0;
  const stageStatus = crawlLane().activeCrawlPromise
    ? activeCrawlStageStatus(elapsedSeconds)
    : { currentStage: null, stages: [] };
  return {
    active: !!crawlLane().activeCrawlPromise,
    progress: crawlLane().activeCrawlJob?.collectionProgress || null,
    lastProgressAt: crawlLane().activeCrawlJob?.lastProgressAt || null,
    startedAt: crawlLane().activeCrawlStartedAt ? crawlLane().activeCrawlStartedAt.toISOString() : null,
    elapsedSeconds,
    estimatedTotalSeconds: crawlLane().activeCrawlPromise ? estimatedTotalSeconds : null,
    remainingSeconds,
    estimatedProgress,
    estimatedCompleteAt,
    isDelayed: delayedSeconds > 0,
    delayedSeconds,
    cancelling: Boolean(crawlLane().activeCrawlCancelRequested),
    cancelReason: crawlLane().activeCrawlCancelReason || "",
    sourceRole: crawlLane().activeCrawlPromise ? normalizeUserRole(crawlLane().activeCrawlSourceRole) : "",
    delayThresholdSeconds: crawlLane().activeCrawlPromise ? delayThresholdSeconds : null,
    recrawlContext: crawlLane().activeCrawlPromise ? crawlLane().activeCrawlEstimate?.recrawlContext || null : null,
    currentStage: stageStatus.currentStage,
    stages: stageStatus.stages,
    stageTimings: crawlLane().activeCrawlPromise ? publicCrawlStageTimings(crawlLane().activeCrawlJob) : [],
    stageSource: stageStatus.stages?.some((stage) => stage.actual) ? "runtime" : "estimate",
    estimateBasis: crawlLane().activeCrawlPromise ? crawlLane().activeCrawlEstimate?.basis || null : null,
    activeJob: publicCrawlJob(crawlLane().activeCrawlJob, 0),
    queueLength: crawlLane().crawlQueue.length,
    queuedJobs: crawlLane().crawlQueue.map((job, index) => publicCrawlJob(job, index + 1)),
    requesterJob: requesterJob ? publicCrawlJob(requesterJob, requesterQueueIndex) : null
  };
}

function activeCrawlStageStatus(elapsedSeconds = 0) {
  const runtime = crawlRuntimeStageRows(crawlLane().activeCrawlJob, elapsedSeconds);
  if (runtime) return runtime;
  const stages = Array.isArray(crawlLane().activeCrawlEstimate?.stages) ? crawlLane().activeCrawlEstimate.stages : [];
  if (!stages.length) return { currentStage: null, stages: [] };
  let cursor = 0;
  let currentStage = null;
  const rendered = stages.map((stage, index) => {
    const seconds = Math.max(1, Number(stage.seconds) || 1);
    const start = cursor;
    const end = cursor + seconds;
    cursor = end;
    let status = "pending";
    let progress = 0;
    if (elapsedSeconds >= end) {
      status = "done";
      progress = 100;
    } else if (elapsedSeconds >= start || (!currentStage && index === 0)) {
      status = "active";
      progress = ((elapsedSeconds - start) / seconds) * 100;
      progress = Math.max(1, Math.min(99, progress));
    }
    const row = {
      key: stage.key,
      label: stage.label,
      detail: stage.detail,
      seconds,
      status,
      progress: Math.round(progress)
    };
    if (status === "active") currentStage = row;
    return row;
  });
  if (!currentStage && rendered.length) {
    const pending = rendered.find((stage) => stage.status === "pending");
    if (pending) {
      currentStage = pending;
    } else {
      const last = rendered[rendered.length - 1];
      last.status = "active";
      last.progress = 99;
      currentStage = last;
    }
  }
  return { currentStage, stages: rendered };
}

function scheduledCrawlerPacingEnv(payload = {}, checkIn = "") {
  const disabled = { NAVER_REQUEST_PACING_ENABLED: "0" };
  if (payload.workerKey === "scheduled" && payload.requestPacing && !payload.requestPacing.startDate) {
    const config = require("./keyword_worker_scheduler.cjs").defaultConfig();
    config.requestPacing = payload.requestPacing;
    const profile = require("./keyword_worker_scheduler.cjs").validateConfig(config).requestPacing;
    const env = {NAVER_REQUEST_PACING_ENABLED:profile.enabled ? "1" : "0"};
    const mapping = {minIntervalMs:"NAVER_REQUEST_MIN_INTERVAL_MS",maxConcurrentRequests:"NAVER_REQUEST_MAX_CONCURRENCY",detailConcurrency:"NAVER_BOOKING_DETAIL_CONCURRENCY",scheduleConcurrency:"NAVER_SCHEDULE_CONCURRENCY",otaConcurrency:"NAVER_OTA_OBSERVATION_CONCURRENCY"};
    for (const [field,name] of Object.entries(mapping)) if (profile[field] !== undefined) env[name]=String(profile[field]);
    return env;
  }
  if (payload.scheduledCollection !== true || !payload.requestPacing) return disabled;
  const profile = effectiveRequestPacing({ requestPacing: validateRequestPacing(payload.requestPacing) }, checkIn);
  if (!profile) return disabled;
  return {
    NAVER_REQUEST_PACING_ENABLED: "1",
    NAVER_REQUEST_MIN_INTERVAL_MS: String(profile.minIntervalMs),
    NAVER_REQUEST_MAX_CONCURRENCY: String(profile.maxConcurrentRequests),
    NAVER_REQUEST_PACING_START_DATE: profile.startDate,
    NAVER_BOOKING_DETAIL_CONCURRENCY: String(profile.detailConcurrency),
    NAVER_SCHEDULE_CONCURRENCY: String(profile.scheduleConcurrency),
    NAVER_OTA_OBSERVATION_CONCURRENCY: String(profile.otaConcurrency)
  };
}

async function collectionContextForCrawl(payload, plan, adults) {
  const context = await historicalBookingContext();
  if (payload.rotationCollection !== true || payload.scheduledCollection !== true) return context;
  const scope = placeDetailScope({ ...plan, adults, trigger: payload.trigger });
  if (!scope) return context;
  const { items: slots } = collectionRotationScheduler.history({ from: scope.checkIn, to: scope.checkIn, limit: 7 });
  const current = slots.find(slot => slot.id === payload.scheduleOccurrenceId && slot.status === "running"
    && slot.workerKey === plan.workerKey && slot.keyword === plan.keyword);
  const placeDetailReuse = await readCommittedPlaceDetails({
    outputsDir: OUTPUTS_DIR, slots, slotId: current?.id, scope, observedAt: new Date().toISOString()
  });
  return { ...context, placeDetailReuse };
}

async function runCrawlerInternal(payload) {
  if(payload.rotationCollection) {
    if(!collectionRotationScheduler.isEnabled()) throw Object.assign(new Error("공동 순환예약이 일시정지되었습니다."),{code:"COLLECTION_ROTATION_PAUSED",statusCode:409});
    await assertCollectorReady(payload.workerKey,true);
  }
  if (payload.scheduledCollection && Number.isFinite(payload.queueDeadline) && Date.now() >= payload.queueDeadline) {
    throw Object.assign(new Error("예약 실행일이 지나 대기 작업을 중단했습니다."), {code:"COLLECTOR_QUEUE_DEADLINE",statusCode:409});
  }
  const plan = crawlExecutionPlan(payload);
  const keyword = plan.keyword;
  const collectionSource = normalizeCollectionSource(payload.collectionSource, payload.sourceRole);
  const sourceRole = sourceRoleForCollectionSource(collectionSource, payload.sourceRole);
  if (!keyword) throw new Error("키워드를 입력해야 합니다.");
  const env = {
    ...process.env,
    CHECK_IN: plan.checkIn,
    CHECK_OUT: plan.checkOut,
    ADULTS: String(payload.adults || process.env.ADULTS || 2),
    SEARCH_MODE: plan.resolvedSearchMode,
    NAVER_TARGET_PLACE_ID: plan.targetPlaceId || '',
    SEARCH_MODE_REQUESTED: normalizeSearchMode(plan.requestedSearchMode),
    SEARCH_MODE_AUTO_CORRECTED: plan.resolvedSearchMode !== normalizeSearchMode(plan.requestedSearchMode) ? "1" : "0",
    SEARCH_INTENT: plan.searchIntent,
    SEARCH_REGION: plan.searchRegion,
    SEARCH_SCOPE: plan.searchScope,
    SEARCH_SCOPE_LABEL: plan.searchScopeLabel,
    COLLECTION_MODE: plan.collectionMode,
    COLLECTION_PURPOSE: plan.collectionPurpose,
    DETAIL_RANK_RANGES: plan.detailRankRanges,
    PRODUCT_MODE: plan.productMode,
    DAY_USE_MODE: plan.dayUseMode,
    BOOKING_RANGE_DAYS: String(plan.bookingRangeDays),
    BOOKING_RANGE_PLACE_LIMIT: String(plan.bookingRangePlaceLimit),
    NAVER_BOOKING_STOCK_LIMIT: String(plan.bookingStockPlaceLimit),
    SOURCE_ROLE: sourceRole,
    COLLECTION_SOURCE: collectionSource,
    COLLECTION_SOURCE_LABEL: collectionSourceLabel(collectionSource),
    SCHEDULED_COLLECTION: payload.scheduledCollection === true ? "1" : "0",
    ...scheduledCrawlerPacingEnv(payload, plan.checkIn),
    DATA_DIR,
    OUTPUTS_DIR,
    CONFIG_DIR,
    NODE_PATH: process.env.NODE_PATH || (fs.existsSync(DEFAULT_NODE_MODULES) ? DEFAULT_NODE_MODULES : "")
  };

  const scriptPath = path.join(ROOT, "scripts", "gyeongnam_glamping_crawl.cjs");

  if (payload.workerKey === "web") {
    // An explicit choice only: never fall back here when a remote worker fails.
    await assertCollectorReady("web");
    if(payload.trigger==="scheduled" && pausedScheduleOccurrences.has(payload.scheduleOccurrenceId) && (crawlLane().activeCrawlJob?.waiterCount||1)<=1) throw Object.assign(new Error("예약이 일시정지되었습니다."),{code:"COLLECTOR_SCHEDULE_PAUSED",cancelled:true});
    const expected = {...plan,adults:Number(payload.adults||2),workerKey:"web",trigger:payload.trigger||"manual",scheduledCollection:payload.scheduledCollection===true,queueDeadline:payload.queueDeadline};
    const context = await collectionContextForCrawl(payload, plan, expected.adults);
    const completed = await collectorWeb.run({keyword,env,payload:expected,jobId:crawlLane().activeCrawlJob.id,context,
      onChild: child => { crawlLane().activeCrawlChild=child; },
      isCancelled: () => crawlLane().activeCrawlCancelRequested
    });
    const output=completed.manifest, runId=completed.runId, collectionQuality=completed.collectionQuality;
    if (collectionQuality?.status !== "blocked") assertConsumedPlaceDetails(output, context.placeDetailReuse, runId);
    return {output,runId,history:null,collectionQuality,workerKey:"web",trigger:payload.trigger||"manual"};
  }

  if (COLLECTOR_EXECUTION_MODE === "worker") {
    await collectorBrokerReady;
    if(payload.trigger==="scheduled" && pausedScheduleOccurrences.has(payload.scheduleOccurrenceId) && (crawlLane().activeCrawlJob?.waiterCount||1)<=1) throw Object.assign(new Error("예약이 일시정지되었습니다."),{code:"COLLECTOR_SCHEDULE_PAUSED",cancelled:true});
    await assertCollectorReady(crawlLane().key);
    const expected = {
      keyword, checkIn: plan.checkIn, checkOut: plan.checkOut,
      searchMode:plan.resolvedSearchMode,
      ...(plan.targetPlaceId ? {targetPlaceId:plan.targetPlaceId} : {}), adults:Number(payload.adults||2),
      workerKey: payload.workerKey || "manual", trigger: payload.trigger || "manual",
      collectionMode: plan.collectionMode, collectionPurpose: plan.collectionPurpose,
      productMode: plan.productMode, dayUseMode:plan.dayUseMode, detailRankRanges: plan.detailRankRanges,
      bookingRangeDays: plan.bookingRangeDays, scheduledCollection: payload.scheduledCollection === true,
      ...(payload.scheduleOccurrenceId ? {scheduleOccurrenceId:payload.scheduleOccurrenceId} : {}),
      ...(payload.clientRequestId ? {clientRequestId:payload.clientRequestId} : {})
    };
    const context = await collectionContextForCrawl(payload, plan, expected.adults);
    const completed = await dispatchCollector({
      broker: collectorBrokerForLane(), keyword, env, payload: expected,
      ...(payload.rotationCollection ? {queuedTimeoutMs:120000,preserveUnclaimedPause:true} : {}),
      queueDeadline: payload.queueDeadline,
      shouldCancelQueued: () => payload.trigger==="scheduled" && (pausedScheduleOccurrences.has(payload.scheduleOccurrenceId) || (payload.rotationCollection && !collectionRotationScheduler.isEnabled())) && (crawlLane().activeCrawlJob?.waiterCount||1)<=1,
      context,
      onJob: id => { crawlLane().activeCollectorJobId = id; },
      isCancelled: () => crawlLane().activeCrawlCancelRequested
    });
    const output = completed.manifest;
    const runId = completed.runId;
    const collectionQuality = await inspectDailyCollectionResult({ output, runId }, expected);
    if (collectionQuality?.status === "blocked") {
      await stopCollectorLane(crawlLane().key);
    } else {
      assertConsumedPlaceDetails(output, context.placeDetailReuse, runId);
    }
    return { output, runId, history:null, collectionQuality, workerKey:payload.workerKey || "manual", trigger:payload.trigger || "manual" };
  }

  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [scriptPath, keyword], {
      cwd: ROOT,
      env,
      windowsHide: true
    });
    crawlLane().activeCrawlChild = child;
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      const text = chunk.toString("utf8");
      stdout += text;
      recordCrawlRuntimeOutputChunk(crawlLane().activeCrawlJob, text);
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf8");
    });
    child.on("error", (error) => {
      if (crawlLane().activeCrawlCancelRequested) {
        reject(crawlCancelledError(crawlLane().activeCrawlCancelReason));
        return;
      }
      reject(error);
    });
    child.on("close", async (code) => {
      if (crawlLane().activeCrawlChild === child) crawlLane().activeCrawlChild = null;
      recordCrawlRuntimeOutputChunk(crawlLane().activeCrawlJob, "", true);
      if (crawlLane().activeCrawlCancelRequested) {
        reject(crawlCancelledError(crawlLane().activeCrawlCancelReason));
        return;
      }
      if (code !== 0) {
        reject(new Error(stderr || stdout || `수집 실행 실패: ${code}`));
        return;
      }

      try {
        const trimmed = stdout.trim();
        const jsonStart = trimmed.indexOf("{");
        const parsed = jsonStart >= 0 ? JSON.parse(trimmed.slice(jsonStart)) : null;
        const outputDir = parsed?.outputDir || "";
        const runId = outputDir ? path.basename(outputDir) : null;
        const collectionQuality = await inspectDailyCollectionResult({ output: parsed, runId }, payload);
        resolve({ output: parsed, runId, history:null, collectionQuality });
      } catch {
        resolve({ output: stdout, runId: null });
      }
    });
  });
}

const privateStaticAssets = createPrivateStaticAssets({ directory: WEB_DIR });
const privateDocumentDiagnostics = createPrivateDocumentDiagnostics();
async function serveStatic(reqUrl, res, req = { method: "GET", headers: {} }) {
  if (["/", "/view", "/admin", "/b2b"].includes(reqUrl.pathname)) {
    return privateDocumentDiagnostics.run(reqUrl.pathname, async timing => {
      const html = await timing.measure("html_read", () => fsp.readFile(path.join(WEB_DIR, "index.html"), "utf8"));
      const publicHtml = await timing.measure("html_versions", () => privateStaticAssets.versionHtml(html, { onTiming: timing.assets }));
      timing.response(res, 200);
      return send(res, 200, publicHtml, "text/html; charset=utf-8");
    }, res);
  }
  if (privateStaticAssets.eligible(reqUrl.pathname)) {
    const asset = await privateStaticAssets.response(reqUrl, req);
    if (!asset) return notFound(res);
    if (responseUnavailable(res)) return;
    res.writeHead(asset.status, { ...securityHeaders(), ...asset.headers });
    return res.end(asset.body);
  }
  const filePath = safeJoin(WEB_DIR, reqUrl.pathname);
  if (!filePath || !fs.existsSync(filePath) || (await fsp.stat(filePath)).isDirectory()) return notFound(res);
  const ext = path.extname(filePath).toLowerCase();
  send(res, 200, await fsp.readFile(filePath), MIME_TYPES[ext] || "application/octet-stream");
}

async function serveOutput(reqUrl, res) {
  const relative = reqUrl.pathname.replace(/^\/outputs\//, "");
  const filePath = safeJoin(OUTPUTS_DIR, relative);
  if (!filePath || path.basename(filePath).toLowerCase() === PLACE_DETAIL_ARTIFACT
      || !fs.existsSync(filePath) || (await fsp.stat(filePath)).isDirectory()) return notFound(res);
  const ext = path.extname(filePath).toLowerCase();
  send(res, 200, await fsp.readFile(filePath), MIME_TYPES[ext] || "application/octet-stream");
}

async function route(req, res) {
  privateDocumentDiagnostics.markRequest(res);
  const reqUrl = new URL(req.url, `http://${req.headers.host}`);

  try {
    if (reqUrl.pathname.startsWith('/api/insight/v1/')) {
      if (insightIntegration && await insightIntegration.internal(req, res, reqUrl)) return;
      return notFound(res);
    }
    if (reqUrl.pathname.startsWith("/api/collector-worker/") || reqUrl.pathname.startsWith("/api/collector-worker-scheduled/")) {
      const broker=collectorBrokers[reqUrl.pathname.startsWith("/api/collector-worker-scheduled/") ? "scheduled" : "manual"];
      if (!broker) return notFound(res);
      await collectorBrokerReady;
      if (await broker.handleHttp(req, res, reqUrl)) return;
      return notFound(res);
    }
    const publicStaticPaths = new Set([
      "/public-site.css",
      "/fonts/MaruBuri-Regular.otf",
      "/fonts/Pretendard-Regular.otf",
      "/fonts/Pretendard-Bold.otf",
      ...["terms", "privacy", "refund", "data-collection-notice", "data-quality-notice", "collection-failure-notice", "api-key-retention-policy", "report-disclaimer", "business-info", "google-play-data-safety"].map((name) => "/policy-history/2026-07-08/" + name + ".html"),
      "/manifest.webmanifest",
      "/sw.js",
      "/offline.html",
      "/favicon.svg",
      "/icons/icon-192.png",
      "/icons/icon-512.png",
      "/icons/maskable-512.png",
      "/icons/logo-transparent-20261125.svg"
    ]);
    if ((req.method === "GET" || req.method === "HEAD") && publicStaticPaths.has(reqUrl.pathname)) {
      if (req.method === "HEAD") {
        const ext = path.extname(reqUrl.pathname).toLowerCase();
        return sendHead(res, 200, MIME_TYPES[ext] || "application/octet-stream");
      }
      return serveStatic(reqUrl, res, req);
    }

    if ((req.method === "GET" || req.method === "HEAD") && reqUrl.pathname === "/api/health") {
      const session = getSession(req);
      if (req.method === "HEAD") return sendHead(res, 200);
      return send(res, 200, {
        ok: true,
        loginRequired: true,
        buildCommit: RENDER_GIT_COMMIT,
        ...publicSession(session)
      });
    }

    if ((req.method === "GET" || req.method === "HEAD") && reqUrl.pathname === "/terms") {
      if (req.method === "HEAD") return sendHead(res, 200, "text/html; charset=utf-8");
      return send(res, 200, termsPage(), "text/html; charset=utf-8");
    }

    if ((req.method === "GET" || req.method === "HEAD") && reqUrl.pathname === "/privacy") {
      if (req.method === "HEAD") return sendHead(res, 200, "text/html; charset=utf-8");
      return send(res, 200, privacyPage(), "text/html; charset=utf-8");
    }

    const legalRoutes = {
      "/refund": refundPolicyPage,
      "/refund-cancellation-policy": refundPolicyPage,
      "/data-collection-notice": dataCollectionNoticePage,
      "/data-quality-notice": dataQualityNoticePage,
      "/external-platform-data-limit": dataQualityNoticePage,
      "/collection-failure-notice": collectionFailureNoticePage,
      "/api-key-retention-policy": apiRetentionPolicyPage,
      "/report-disclaimer": reportDisclaimerPage,
      "/business-info": businessInfoPage,
      "/google-play-data-safety": googlePlayDataSafetyPage
    };
    if ((req.method === "GET" || req.method === "HEAD") && legalRoutes[reqUrl.pathname]) {
      if (req.method === "HEAD") return sendHead(res, 200, "text/html; charset=utf-8");
      return send(res, 200, legalRoutes[reqUrl.pathname](), "text/html; charset=utf-8");
    }

    if ((req.method === "GET" || req.method === "HEAD") && reqUrl.pathname === "/account-delete") {
      if (req.method === "HEAD") return sendHead(res, 200, "text/html; charset=utf-8");
      return send(res, 200, accountDeletePage(getSession(req)), "text/html; charset=utf-8");
    }

    if (req.method === "POST" && (reqUrl.pathname === "/account-delete" || reqUrl.pathname === "/api/account-delete-request")) {
      const session = getSession(req);
      const payload = await parseLoginBody(req);
      try {
        assertRequestRateLimit(req, "accountDelete", RATE_LIMIT_POLICIES.accountDelete);
        const requestRow = await createAccountDeleteRequest(payload, { req, session });
        if (reqUrl.pathname === "/api/account-delete-request") {
          return send(res, 200, { ok: true, request: requestRow });
        }
        return send(res, 200, accountDeletePage(session, { success: requestRow, values: payload }), "text/html; charset=utf-8");
      } catch (error) {
        if (reqUrl.pathname === "/api/account-delete-request") {
          return send(res, error.statusCode || 400, { error: error.message || String(error) });
        }
        return send(res, error.statusCode || 400, accountDeletePage(session, { error: error.message || String(error), values: payload }), "text/html; charset=utf-8");
      }
    }

    if ((req.method === "GET" || req.method === "HEAD") && reqUrl.pathname === "/signup.js") {
      if (req.method === "HEAD") return sendHead(res, 200, "application/javascript; charset=utf-8");
      return send(res, 200, signupScript(), "application/javascript; charset=utf-8");
    }

    if ((req.method === "GET" || req.method === "HEAD") && reqUrl.pathname === "/api/signup/check-username") {
      if (!SIGNUP_ENABLED) {
        if (req.method === "HEAD") return sendHead(res, 503);
        return send(res, 503, { error: SIGNUP_CLOSED_MESSAGE });
      }
      if (req.method === "HEAD") return sendHead(res, 200);
      assertRequestRateLimit(req, "signupCheck", RATE_LIMIT_POLICIES.signupCheck);
      return send(res, 200, await checkSignupUsernameAvailability(reqUrl.searchParams.get("username") || ""));
    }

    if (req.method === "GET" && reqUrl.pathname === "/signup") {
      const session = getSession(req);
      if (session) return send(res, 302, "", "text/plain; charset=utf-8", { Location: redirectPathForRole(session.role) });
      if (!SIGNUP_ENABLED) return send(res, 503, loginPage(SIGNUP_CLOSED_MESSAGE), "text/html; charset=utf-8");
      return send(res, 200, signupPage(), "text/html; charset=utf-8");
    }

    if (req.method === "POST" && (reqUrl.pathname === "/signup" || reqUrl.pathname === "/api/signup")) {
      const payload = await parseLoginBody(req);
      if (!SIGNUP_ENABLED) {
        if (reqUrl.pathname === "/signup") return send(res, 503, loginPage(SIGNUP_CLOSED_MESSAGE), "text/html; charset=utf-8");
        return send(res, 503, { error: SIGNUP_CLOSED_MESSAGE });
      }
      try {
        assertRequestRateLimit(req, "signup", RATE_LIMIT_POLICIES.signup);
        const account = await registerB2BMember(payload, { req });
        const sessionId = createSession(account.username, account.role, account, req);
        if (reqUrl.pathname === "/signup") {
          return send(res, 302, "", "text/plain; charset=utf-8", {
            "Set-Cookie": sessionCookie(sessionId),
            Location: "/b2b"
          });
        }
        return send(res, 200, { ok: true, ...publicSession({ ...account, role: USER_ROLES.b2b }) }, "application/json; charset=utf-8", {
          "Set-Cookie": sessionCookie(sessionId)
        });
      } catch (error) {
        if (reqUrl.pathname === "/signup") return send(res, error.statusCode || 400, signupPage(error.message, payload), "text/html; charset=utf-8");
        return send(res, error.statusCode || 400, { error: error.message || String(error) });
      }
    }

    if (req.method === "POST" && (reqUrl.pathname === "/api/login" || reqUrl.pathname === "/login")) {
      const payload = await parseLoginBody(req);
      const username = String(payload.username || "").trim();
      const password = String(payload.password || "").trim();
      try {
        assertRequestRateLimit(req, "login", RATE_LIMIT_POLICIES.login);
      } catch (error) {
        const headers = { "Retry-After": String(Math.max(1, Number(error.retryAfterSeconds) || 60)) };
        if (reqUrl.pathname === "/login") return sendLogin(res, 429, error.message || "로그인 요청이 잠시 많습니다.", headers);
        return send(res, 429, { error: error.message || "로그인 요청이 잠시 많습니다.", retryAfterSeconds: error.retryAfterSeconds || 60 }, "application/json; charset=utf-8", headers);
      }
      const lockStatus = loginAttemptStatus(req, username);
      if (lockStatus.locked) {
        const message = loginLockMessage(lockStatus);
        const headers = loginLockHeaders(lockStatus);
        if (reqUrl.pathname === "/login") return sendLogin(res, 429, message, headers);
        return send(res, 429, { error: message, retryAfterSeconds: lockStatus.retryAfterSeconds }, "application/json; charset=utf-8", headers);
      }
      const account = await authenticatedUserForCredentials(username, password);
      if (!account) {
        const failureStatus = recordLoginFailure(req, username);
        if (failureStatus.locked) {
          const message = loginLockMessage(failureStatus);
          const headers = loginLockHeaders(failureStatus);
          if (reqUrl.pathname === "/login") return sendLogin(res, 429, message, headers);
          return send(res, 429, { error: message, retryAfterSeconds: failureStatus.retryAfterSeconds }, "application/json; charset=utf-8", headers);
        }
        const message = "아이디 또는 비밀번호가 올바르지 않습니다.";
        if (reqUrl.pathname === "/login") return sendLogin(res, 401, message);
        return send(res, 401, { error: message });
      }
      clearLoginFailures(req, username);
      const sessionId = createSession(account.username, account.role, account, req);
      if (reqUrl.pathname === "/login") {
        return send(res, 302, "", "text/plain; charset=utf-8", {
          "Set-Cookie": sessionCookie(sessionId),
          Location: redirectPathForRole(account.role)
        });
      }
      return send(res, 200, { ok: true, ...account }, "application/json; charset=utf-8", {
        "Set-Cookie": sessionCookie(sessionId)
      });
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/logout") {
      const session = getSession(req);
      if (session?.id) sessions.delete(session.id);
      return send(res, 200, { ok: true }, "application/json; charset=utf-8", {
        "Set-Cookie": clearSessionCookie()
      });
    }

    if (req.method === "GET" && reqUrl.pathname === "/login") {
      const hadSessionCookie = Boolean(parseCookies(req)[SESSION_COOKIE_NAME]);
      const session = getSession(req);
      if (session) return send(res, 302, "", "text/plain; charset=utf-8", { Location: redirectPathForRole(session.role) });
      return sendLogin(res, 200, hadSessionCookie ? "세션이 만료되었습니다. 다시 로그인하세요." : "", hadSessionCookie ? { "Set-Cookie": clearSessionCookie() } : {});
    }

    if (!requireLogin(req, res, reqUrl)) return;
    const session = getSession(req);

    if (reqUrl.pathname.startsWith('/insight-admin-accounts') || reqUrl.pathname === '/api/admin/insight-admin-accounts') {
      if (!requireAdminSession(session, req, res)) return;
      if (!insightIntegration) return send(res, 503, { error: '인사이트 연결 설정 전입니다.' });
      if (await insightIntegration.provision(req, res, reqUrl, session)) return;
      return notFound(res);
    }

    if (reqUrl.pathname === '/api/admin/insight-customers' || reqUrl.pathname.startsWith('/api/admin/insight-customers/')) {
      if (!requireAdminSession(session, req, res)) return;
      if (!insightIntegration) return send(res, 503, { error: { code: 'INSIGHT_NOT_CONFIGURED', message: '인사이트 연결 설정 전입니다.' } });
      if (await insightIntegration.admin(req, res, reqUrl, session)) return;
      return notFound(res);
    }

    if ((req.method === "GET" || req.method === "HEAD") && reqUrl.pathname === "/account-request") {
      if (req.method === "HEAD") return sendHead(res, 200, "text/html; charset=utf-8");
      return send(res, 200, accountRequestPage(session), "text/html; charset=utf-8");
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/account-delete-requests") {
      if (!requireAdminSession(session, req, res)) return;
      return send(res, 200, await publicAccountDeleteRequestsAdminOverview());
    }

    if (req.method === "POST" && reqUrl.pathname.startsWith("/api/account-delete-requests/") && reqUrl.pathname.endsWith("/status")) {
      if (!requireAdminSession(session, req, res)) return;
      const requestId = decodeURIComponent(reqUrl.pathname.replace("/api/account-delete-requests/", "").replace("/status", ""));
      const payload = await parseJsonBody(req).catch(() => ({}));
      return send(res, 200, await updateAccountDeleteRequestStatus(requestId, payload, session));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/session") {
      return send(res, 200, publicSession(session));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/member/search-history") {
      const limit = Number(reqUrl.searchParams.get("limit") || 20);
      return send(res, 200, await publicB2BSearchHistoryForSession(session, limit));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/member/interest-lodges") {
      if (normalizeUserRole(session.role) !== USER_ROLES.b2b) {
        return sendForbidden(req, res, "B2B 계정이 필요합니다.");
      }
      return send(res, 200, await publicB2BInterestLodgesForSession(session));
    }

    if ((req.method === "PUT" || req.method === "POST") && reqUrl.pathname === "/api/member/interest-lodges") {
      if (normalizeUserRole(session.role) !== USER_ROLES.b2b) {
        return sendForbidden(req, res, "B2B 계정이 필요합니다.");
      }
      assertRequestRateLimit(req, "b2bInterestLodgeSave", RATE_LIMIT_POLICIES.b2bInterestLodgeSave, session.username || session.memberId || "");
      const payload = await parseJsonBody(req).catch(() => ({}));
      return send(res, 200, await saveB2BInterestLodgesForSession(session, payload));
    }

    if (req.method === "GET" && reqUrl.pathname.startsWith("/api/member/runs/")) {
      const runId = decodeURIComponent(reqUrl.pathname.replace("/api/member/runs/", ""));
      const history = await readB2BSearchHistoryStore();
      const allowed = normalizeUserRole(session.role) === USER_ROLES.admin
        || history.entries.some((entry) => entry.runId === runId && memberMatchesSession(entry, session));
      if (!allowed) return sendForbidden(req, res, "본인 검색 이력에 있는 리포트만 열람할 수 있습니다.");
      const data = await loadRun(runId, { skipCompanyMaster: true, skipHistory: true, applyCompanyMaster: true });
      return data ? send(res, 200, publicRunForRole(data, session.role)) : notFound(res);
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/b2b-members") {
      if (!requireAdminSession(session, req, res)) return;
      return send(res, 200, await publicB2BMembersAdminOverview());
    }

    if (req.method === "POST" && reqUrl.pathname.startsWith("/api/b2b-members/") && reqUrl.pathname.endsWith("/policy")) {
      if (!requireAdminSession(session, req, res)) return;
      const memberId = decodeURIComponent(reqUrl.pathname.replace("/api/b2b-members/", "").replace("/policy", ""));
      const payload = await parseJsonBody(req).catch(() => ({}));
      return send(res, 200, await updateB2BMemberAdminPolicy(memberId, payload, session));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/security-hardening") {
      if (!requireAdminSession(session, req, res)) return;
      return send(res, 200, await securityHardeningOverview());
    }

    if (routeRolePage(req, res, reqUrl, session)) return;

    if (reqUrl.pathname === "/admin" && !requireAdminSession(session, req, res)) return;

    if (req.method === "HEAD" && ["/", "/view", "/admin", "/b2b"].includes(reqUrl.pathname)) {
      return sendHead(res, 200, "text/html; charset=utf-8");
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/runs") {
      const began = performance.now();
      const rows = publicRunsForRole(await listRuns(), session.role), listedAt = performance.now();
      const runs = await withCollectionPostprocess(rows, "id"), readyAt = performance.now();
      return send(res, 200, { runs }, "application/json; charset=utf-8", {
        "Server-Timing": `archive-list;dur=${(listedAt - began).toFixed(1)}, archive-state;dur=${(readyAt - listedAt).toFixed(1)}`
      });
    }

    if (await handleSearchDemand(req, res, reqUrl, session)) return;
    if (await handleKeywordMonthlyVerifiedPeriods(req, res, reqUrl, session)) return;
    if (await handleKeywordMonthlyVerifiedDecember(req, res, reqUrl, session)) return;
    if (await handleKeywordMonthly(req, res, reqUrl, session)) return;
    if (await handleMonthlyReport(req, res, reqUrl, session)) return;
    if (await handleIndustryAnalysis(req, res, reqUrl, session)) return;
    if (await handleRegionalReportPreparation(req, res, reqUrl, session)) return;
    if (await handleRegionalAnalysis(req, res, reqUrl, session)) return;
    if (await handleRegionalMarket(req, res, reqUrl, session)) return;
    if (await handleRegionalMarketMissing(req, res, reqUrl, session)) return;
    if (await handleRegionalMarketMissingWeekly(req, res, reqUrl, session)) return;
    if (await handleRegionalMarketBootstrap(req, res, reqUrl, session)) return;
    if (await handleRegionalCatchment(req, res, reqUrl, session)) return;
    if (await handleRegionalOutlook(req, res, reqUrl, session)) return;
    if (await handleRegionalOutlookValidation(req, res, reqUrl, session)) return;

    if (req.method === "POST" && reqUrl.pathname === "/api/b2b-search") {
      if (normalizeUserRole(session.role) !== USER_ROLES.b2b) {
        return sendForbidden(req, res, "B2B 검색 계정이 필요합니다.");
      }
      assertRequestRateLimit(req, "b2bSearch", RATE_LIMIT_POLICIES.b2bSearch, session.username || session.memberId || "");
      const payload = await parseJsonBody(req);
      return send(res, 200, await runB2BSearch(payload, { session, req }));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/b2b-my-lodge-collect") {
      if (normalizeUserRole(session.role) !== USER_ROLES.b2b) {
        return sendForbidden(req, res, "B2B 계정이 필요합니다.");
      }
      assertRequestRateLimit(req, "b2bMyLodgeCollect", RATE_LIMIT_POLICIES.b2bMyLodgeCollect, session.username || session.memberId || "");
      const payload = await parseJsonBody(req);
      return send(res, 200, await runB2BMyLodgeCollection(payload));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/b2b-search/status") {
      if (normalizeUserRole(session.role) !== USER_ROLES.b2b) {
        return sendForbidden(req, res, "B2B 계정이 필요합니다.");
      }
      return send(res, 200, currentCrawlStatus({ clientRequestId: reqUrl.searchParams.get("clientRequestId") }));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/b2b-search/cancel") {
      if (normalizeUserRole(session.role) !== USER_ROLES.b2b) {
        return sendForbidden(req, res, "B2B 계정이 필요합니다.");
      }
      const payload = await parseJsonBody(req).catch(() => ({}));
      const reason = String(payload.reason || "새 B2B 검색 실행을 위해 기존 수집을 중지합니다.").trim();
      const result = terminateActiveCrawlChild(reason, session.role);
      return send(res, result.blocked ? 409 : 200, { ...result, error: result.blocked ? result.message : undefined, status: currentCrawlStatus() });
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/crawl-status") {
      if (!requireAdminSession(session, req, res)) return;
      const workerKey=selectedWorkerKey(reqUrl.searchParams.get("workerKey") || "manual");
      return send(res, 200, withCrawlLane(workerKey,()=>collectorRetirement.workerStatus(workerKey,{ ...currentCrawlStatus({ clientRequestId: reqUrl.searchParams.get("clientRequestId") }), workerKey, executionMode: workerKey==="web"?"local":COLLECTOR_EXECUTION_MODE })));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/collector-status") {
      if (!requireAdminSession(session, req, res)) return;
      await collectorBrokerReady;
      const controllers=collectorControllers();
      const workers=await Promise.all(["manual","scheduled","web"].map(async workerKey=>{
        const status=controllers[workerKey]?await controllers[workerKey].status():{configured:false};
        const crawl=withCrawlLane(workerKey,()=>currentCrawlStatus());
        return collectorRetirement.workerStatus(workerKey,{workerKey,name:workerKey==="web"?"2Gweb_worker":workerKey==="manual"?"BG worker":"AWS worker",...status,
          resultDestination:{role:"central",label:"2G 운영 서버",archive:"/api/runs",validatedBeforePublish:true},
          ...(workerKey==="web"?{connected:true,executionMode:"local",requestPacing:{enabled:false,guardEnabled:true},ready:!status.halted}:{}),
          waitingCount:Number(status.queued||0)+crawl.queueLength,crawl});
      }));
      const web=workers.find(worker=>worker.workerKey==="web");
      const disk=await fsp.statfs(DATA_DIR);
      if(Number(disk.bavail)*Number(disk.bsize)<=200*1024*1024) {web.ready=false;web.errorCode ||= "COLLECTOR_DISK_LOW";}
      return send(res, 200, { executionMode: COLLECTOR_EXECUTION_MODE, ...workers[0],workers });
    }

    if (reqUrl.pathname === "/api/collection-history") {
      if (!requireAdminSession(session, req, res)) return;
      if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });
      const result = await collectionHistory.query(reqUrl.searchParams);
      if (result.rows) result.rows = await withCollectionPostprocess(result.rows);
      return send(res, 200, result);
    }

    if (reqUrl.pathname === "/api/analytical-work") {
      if (!requireAdminSession(session, req, res)) return;
      if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });
      // Snapshot counters only: diagnostics must never build an index, scan
      // originals or acquire the analytical work lease merely to report it.
      const historyIndex = historyObservationIndex.describe();
      return send(res, 200, { work: analyticalWork.status(), memory: analyticalMemory.status(), responsiveness: runtimeResponsiveness.status(),
        documentResponses: privateDocumentDiagnostics.status(),
        companyIntegratedRead: companyIntegratedDb.cacheReadsStats(),
        monthlySources: typeof monthlyReportSources.sourceReadMetrics === "function" ? monthlyReportSources.sourceReadMetrics() : null,
        monthlyRecalculation: recalculateMonthlyCompanyObservations.stats(),
        savedProductRecovery: typeof savedProductRecovery.stats === "function" ? savedProductRecovery.stats() : null,
        productCapacityVerification: typeof productCapacityStore.stats === "function" ? productCapacityStore.stats() : null,
        observationIndex: { ready: Number.isSafeInteger(historyIndex.generation), generation: historyIndex.generation ?? null,
          rows: historyIndex.rows ?? null, sourceBytes: historyIndex.source?.size ?? null, mode: historyIndex.mode || null,
          stats: historyObservationIndex.stats() } });
    }
    if (reqUrl.pathname === "/api/collection-postprocess") {
      if (!requireAdminSession(session, req, res)) return;
      if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });
      const runId = reqUrl.searchParams.get("runId");
      return send(res, 200, await collectionPostprocessQueue.status(runId ? { runId } : { limit: 100 }));
    }

    if (req.method === "GET" && (reqUrl.pathname === "/api/crawl-requests" || reqUrl.pathname.startsWith("/api/crawl-requests/"))) {
      if (!requireAdminSession(session,req,res)) return;
      if(reqUrl.pathname === "/api/crawl-requests") return send(res,200,{requests:await collectorRequests.list()});
      return send(res,200,await collectorRequests.get(reqUrl.pathname.slice("/api/crawl-requests/".length)));
    }

    if (reqUrl.pathname === "/api/collection-monitor") {
      if (!requireAdminSession(session, req, res)) return;
      res.setHeader("Cache-Control", "private, no-store");
      if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });
      const snapshot = collectionRotationScheduler.monitorSnapshot(Object.fromEntries(reqUrl.searchParams));
      const runIds = [...new Set(snapshot.items.filter(item => !item.projected).map(item => item.runId).filter(Boolean))];
      return send(res, 200, attachMonitorPostprocess(snapshot, collectionPostprocessQueue.peekMonitor({ runIds })));
    }

    if (reqUrl.pathname === "/api/collection-rotation" || reqUrl.pathname.startsWith("/api/collection-rotation/")) {
      if(!requireAdminSession(session,req,res)) return;
      if(req.method==="GET" && reqUrl.pathname==="/api/collection-rotation") {
        const status = await collectionRotationScheduler.status();
        status.todayItems = await withCollectionPostprocess(status.todayItems);
        status.latest = await withCollectionPostprocess(status.latest);
        return send(res,200,status);
      }
      if(req.method==="GET" && reqUrl.pathname==="/api/collection-rotation/history") {
        const page = await collectionRotationScheduler.history(Object.fromEntries(reqUrl.searchParams));
        page.items = await withCollectionPostprocess(page.items);
        return send(res,200,page);
      }
      if(reqUrl.pathname==="/api/collection-rotation/daily-limits") {
        res.setHeader("Cache-Control", "private, no-store");
        if(req.method!=="POST") return send(res,405,{error:"Method not allowed"});
        let origin; try { origin=new URL(String(req.headers.origin || "")); } catch {}
        const protocol=req.socket.encrypted || String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim()==="https" ? "https:" : "http:";
        if(!origin || origin.host!==req.headers.host || origin.protocol!==protocol || origin.username || origin.password || origin.pathname!=="/" || origin.search || origin.hash)
          return send(res,403,{code:"ROTATION_LIMITS_ORIGIN_REJECTED",error:"현재 데이터랩 화면에서 요청해 주세요."});
      }
      if(!["POST","PUT"].includes(req.method)) return send(res,405,{error:"Method not allowed"});
      if(!/^application\/json(?:\s*;|$)/i.test(String(req.headers["content-type"]||""))) return send(res,415,{error:"JSON 형식으로 요청해 주세요."});
      if(req.headers.origin) {
        let origin; try {origin=new URL(req.headers.origin);} catch {}
        if(!origin || origin.host!==req.headers.host) return send(res,403,{error:"현재 데이터랩 화면에서 요청해 주세요."});
      }
      const payload=await parseJsonBody(req);
      if(req.method==="POST" && reqUrl.pathname==="/api/collection-rotation/daily-limits")
        return send(res,200,await scheduleMutation(()=>collectionRotationScheduler.updateDailyLimits(payload)));
      if(req.method==="POST" && reqUrl.pathname==="/api/collection-rotation/reconcile") {
        return send(res,200,await scheduleMutation(async()=>{
          if(collectionRecoveryActive || collectorProtectionReviewWorkers.size) throw Object.assign(new Error("수집 기록을 검토 중입니다."),{code:"COLLECTOR_RECOVERY_BUSY",statusCode:409});
          collectionRecoveryActive=true;
          try {
            await collectorBrokerReady;
            const states=await Promise.all(Object.values(collectorControllers()).map(controller=>controller.status()));
            if(states.some(status=>status.activeJobId || status.queued) || Object.values(crawlLanes).some(lane=>lane.activeCrawlJob || lane.activeCrawlPromise || lane.crawlQueue.length))
              throw Object.assign(new Error("진행·대기 수집이 끝난 뒤 결과를 연결해 주세요."),{code:"ROTATION_COLLECTORS_BUSY",statusCode:409});
            return await collectionRotationScheduler.reconcileCompleted(payload);
          } finally { collectionRecoveryActive=false; }
        }));
      }
      if(req.method==="POST" && reqUrl.pathname==="/api/collection-rotation/trial/preview")
        return send(res,200,await collectionRotationScheduler.previewOneDayTrial(payload));
      if(req.method==="POST" && reqUrl.pathname==="/api/collection-rotation/trial")
        return send(res,200,await scheduleMutation(()=>collectionRotationScheduler.registerOneDayTrial(payload)));
      if(req.method==="POST" && reqUrl.pathname==="/api/collection-rotation/trial/cancel")
        return send(res,200,await scheduleMutation(()=>collectionRotationScheduler.cancelOneDayTrial(payload)));
      if(req.method==="POST" && reqUrl.pathname==="/api/collection-rotation/preview")
        return send(res,200,await collectionRotationScheduler.preview(payload.config,{days:payload.days??7,...(payload.startKeyword ? {startKeyword:payload.startKeyword} : {})}));
      if(req.method==="PUT" && reqUrl.pathname==="/api/collection-rotation")
        return send(res,200,await scheduleMutation(()=>collectionRotationScheduler.updateConfig(payload.config || payload,{...(payload.startKeyword ? {startKeyword:payload.startKeyword} : {})})));
      if(req.method==="POST" && reqUrl.pathname==="/api/collection-rotation/enabled") {
        if(!payload || typeof payload.enabled!=="boolean" || Object.keys(payload).some(key=>key!=="enabled")) return send(res,400,{error:"예약 활성화 여부를 확인해 주세요."});
        return send(res,200,await scheduleMutation(async()=>{
          const previous=payload.enabled ? null : await collectionRotationScheduler.status();
          const status=await collectionRotationScheduler.setEnabled(payload.enabled);
          if(previous?.activeSlotId) {
            const slot=previous.todayItems.find(item=>item.id===previous.activeSlotId) || previous.latest.find(item=>item.id===previous.activeSlotId);
            if(slot) await cancelPendingScheduledCollections({occurrenceIds:[slot.id],workerKey:slot.workerKey});
          }
          for(const key of Object.keys(crawlLanes)) withCrawlLane(key,startNextCrawlJob);
          return status;
        }));
      }
      return notFound(res);
    }

    if (reqUrl.pathname === "/api/worker-schedule" || reqUrl.pathname.startsWith("/api/worker-schedule/")) {
      if (!requireAdminSession(session, req, res)) return;
      const scheduleWorkerKey=selectedWorkerKey(reqUrl.searchParams.get("workerKey") || "scheduled");
      const keywordWorkerScheduler=keywordWorkerSchedulers[scheduleWorkerKey];
      if (req.method === "GET" && reqUrl.pathname === "/api/worker-schedule") return send(res,200,await keywordWorkerScheduler.status());
      if (!["POST","PUT"].includes(req.method)) return send(res,405,{error:"Method not allowed"});
      if (!/^application\/json(?:\s*;|$)/i.test(String(req.headers["content-type"] || ""))) return send(res,415,{error:"JSON 형식으로 요청해 주세요."});
      if (req.headers.origin) {
        let origin; try {origin=new URL(req.headers.origin);} catch {}
        if (!origin || origin.host!==req.headers.host) return send(res,403,{error:"현재 데이터랩 화면에서 요청해 주세요."});
      }
      const payload=await parseJsonBody(req);
      if (req.method === "PUT" && reqUrl.pathname === "/api/worker-schedule") return send(res,200,await keywordWorkerScheduler.updateConfig(payload));
      if (req.method === "POST" && reqUrl.pathname === "/api/worker-schedule/enabled") {
        if (typeof payload.enabled!=="boolean") return send(res,400,{error:"예약 활성화 여부를 확인해 주세요."});
        return send(res,200,await scheduleMutation(async()=>{
        if (payload.enabled) {
          await assertCollectorReady(scheduleWorkerKey,true);
          if(collectionRotationScheduler.isEnabled() && (await collectionRotationScheduler.status()).config.workers.some(worker=>worker.workerKey===scheduleWorkerKey))
            throw Object.assign(new Error("공동 순환예약을 일시정지한 뒤 개별 예약을 켜 주세요."),{code:"COLLECTION_ROTATION_ACTIVE",statusCode:409});
          if ((await dailyKeywordCollectionScheduler.status()).enabled) throw Object.assign(new Error("기존 일일 수집을 비활성화한 뒤 새 예약을 켜 주세요."),{statusCode:409});
        }
        return keywordWorkerScheduler.setEnabled(payload.enabled);
        }));
      }
      if (req.method === "POST" && reqUrl.pathname === "/api/worker-schedule/run-now") {
        assertRequestRateLimit(req,"adminCrawl",RATE_LIMIT_POLICIES.adminCrawl,session.username||"");
        return send(res,202,await keywordWorkerScheduler.enqueueNow({requestId:payload.requestId}));
      }
      return notFound(res);
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/collector-web-recover") {
      if (!requireAdminSession(session,req,res)) return;
      if (!/^application\/json(?:\s*;|$)/i.test(String(req.headers["content-type"] || ""))) return send(res,415,{error:"JSON 형식으로 요청해 주세요."});
      if(req.headers.origin) {
        let origin; try {origin=new URL(req.headers.origin);} catch {}
        if(!origin || origin.host!==req.headers.host)return send(res,403,{error:"현재 서비스에서 다시 요청해 주세요."});
      }
      const payload=await parseJsonBody(req);
      if(!payload || typeof payload!=="object" || Array.isArray(payload) || payload.confirm!=="recover-retained-web-result"
        || !payload.expected || typeof payload.expected!=="object" || Array.isArray(payload.expected)
        || Object.keys(payload).some(k=>!["confirm","requestId","retainedJobDirectory","manifestSha256","expected"].includes(k)))return send(res,400,{error:"복구 대상과 원 수집 조건을 확인해 주세요."});
      if(collectionRecoveryActive)return send(res,409,{error:"자료 복구가 진행 중입니다."});
      collectionRecoveryActive=true;
      try {
        await collectorBrokerReady;
        if(Object.values(crawlLanes).some(lane=>lane.activeCrawlPromise||lane.activeCrawlJob||lane.crawlQueue.length))return send(res,409,{error:"진행 중인 수집이 있습니다."});
        const states=await Promise.all(Object.values(collectorControllers()).map(controller=>controller.status()));
        if(states.some(state=>state.activeJobId||state.queued||state.halted))return send(res,409,{error:"진행 중인 작업 또는 보호 상태를 확인하세요."});
        const request=await collectorRequests.get(payload.requestId);
        const originalScope=await collectionReuse.webRecoveryScope(request);
        if(!require("node:util").isDeepStrictEqual(originalScope,require("./collection_reuse.cjs").scope(payload.expected)))return send(res,409,{error:"복구 조건이 원 수집 조건과 다릅니다."});
        for(const [key,value] of Object.entries(request.conditions||{}))if(String(payload.expected[key])!==String(value))return send(res,409,{error:"복구 조건이 요청 영수증과 다릅니다."});
        const result=await collectorWeb.recover({...payload,request});
        await invalidateIndustryAnalysis("run_recovered");
        const history=await appendHistoryForRun(result.runId,{skipExternal:true});
        if(history.reason||history.companyMaster?.error||!history.companyMaster?.currentRunCompanies)throw Object.assign(new Error("보관함 복구 후 DB 반영을 확인해야 합니다."),{code:"COLLECTOR_RECOVERY_DB_PENDING",statusCode:503});
        let masterDbSync=null;
        if(masterDbDualWriteQueue.mode==="shadow")masterDbSync=masterDbDualWriteQueue.enqueue({type:"naver_run",runId:result.runId,runDir:result.outputDir,manifestSha256:crypto.createHash("sha256").update(await fsp.readFile(path.join(result.outputDir,"manifest.json"))).digest("hex"),startedAt:result.manifest.startedAt,endedAt:result.manifest.collectedAt,collectionSource:result.manifest.collectionSource,sourceRole:result.manifest.sourceRole,plan:payload.expected,history});
        const receipt=await collectorRequests.recover(payload.requestId,{...result,workerKey:"web",keyword:request.keyword});
        return send(res,200,{ok:true,runId:result.runId,collectionQuality:result.collectionQuality,recovery:result.recovery,history,masterDbSync,request:receipt});
      } finally {collectionRecoveryActive=false;}
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/collector-recover") {
      if (!requireAdminSession(session,req,res)) return;
      if (!/^application\/json(?:\s*;|$)/i.test(String(req.headers["content-type"] || ""))) return send(res,415,{error:"JSON 형식으로 요청해 주세요."});
      if (req.headers.origin) {
        let origin;try{origin=new URL(req.headers.origin);}catch{}
        if(!origin || origin.host!==req.headers.host)return send(res,403,{error:"현재 서비스에서 다시 요청해 주세요."});
      }
      const payload=await parseJsonBody(req);
      if(!payload || typeof payload!=="object" || Array.isArray(payload) || !payload.expected || typeof payload.expected!=="object" || Array.isArray(payload.expected) || payload.confirm!=="recover-retained-result"||Object.keys(payload).some(key=>!["confirm","workerKey","jobId","requestId","manifestSha256","expected"].includes(key)))return send(res,400,{error:"복구 대상과 보존 자료를 확인해 주세요."});
      const workerKey=selectedWorkerKey(payload.workerKey);
      if(!collectorBrokers[workerKey])return send(res,409,{error:"외부 워커의 보존 결과만 복구할 수 있습니다."});
      await collectorBrokerReady;
      if(Object.values(crawlLanes).some(lane=>lane.activeCrawlPromise||lane.activeCrawlJob||lane.crawlQueue.length))return send(res,409,{error:"진행 중인 수집이 있습니다."});
      const states=await Promise.all(Object.values(collectorControllers()).map(controller=>controller.status()));
      if(states.some(state=>state.activeJobId||state.queued||state.errorCode==="COLLECTOR_PROVIDER_BLOCKED"))return send(res,409,{error:"진행 중인 작업 또는 접근 제한 보호 상태를 확인하세요."});
      const request=await collectorRequests.get(payload.requestId);
      const job=await collectorBrokers[workerKey].getJob(payload.jobId);
      if(request.workerKey!==workerKey||request.keyword!==job.keyword||job.trigger!=="manual"
        ||Date.parse(job.createdAt)<Date.parse(request.createdAt)||Date.parse(job.finishedAt)>Date.parse(request.finishedAt)+1000
        ||!(request.status==="failed"&&request.errorCode==="COLLECTOR_UPLOAD_FAILED"||request.recovery?.jobId===job.id))return send(res,409,{error:"실패 작업과 요청 기록이 일치하지 않습니다."});
      const originalScope=await collectionReuse.recoveryScope({keyword:job.keyword,workerKey,createdAt:request.createdAt,jobCreatedAt:job.createdAt});
      // Older evidence predates the day-use selector and collected both product
      // types. Normalize only that absent field; retain every other scope value.
      const reviewedScope={dayUseMode:"detail",...originalScope};
      if(!require("node:util").isDeepStrictEqual(reviewedScope,require("./collection_reuse.cjs").scope(payload.expected)))return send(res,409,{error:"복구 조건이 원 수집 조건과 다릅니다."});
      if(fs.existsSync(COMPANY_MASTER_FILE)) {
        const master=JSON.parse((await fsp.readFile(COMPANY_MASTER_FILE,"utf8")).replace(/^\uFEFF/,""));
        if(!master.companies || typeof master.companies!=="object" || Array.isArray(master.companies))throw Object.assign(new Error("기존 업체 DB 구조를 확인해야 합니다."),{code:"COLLECTOR_RECOVERY_DB_INVALID",statusCode:503});
      }
      const result=await collectorBrokers[workerKey].recover(payload.jobId,{manifestSha256:payload.manifestSha256,expected:payload.expected});
      await invalidateIndustryAnalysis("run_recovered");
      const history=await appendHistoryForRun(result.runId,{skipExternal:true});
      if(history.reason||history.companyMaster?.error||!history.companyMaster?.currentRunCompanies)throw Object.assign(new Error("보관함 복구 후 DB 반영을 확인해야 합니다."),{code:"COLLECTOR_RECOVERY_DB_PENDING",statusCode:503});
      let masterDbSync=null;
      if(masterDbDualWriteQueue.mode==="shadow")masterDbSync=masterDbDualWriteQueue.enqueue({type:"naver_run",runId:result.runId,runDir:result.outputDir,manifestSha256:crypto.createHash("sha256").update(await fsp.readFile(path.join(result.outputDir,"manifest.json"))).digest("hex"),startedAt:result.manifest.startedAt,endedAt:result.manifest.collectedAt,collectionSource:result.manifest.collectionSource,sourceRole:result.manifest.sourceRole,plan:payload.expected,history});
      const receipt=await collectorRequests.recover(payload.requestId,{...result,workerKey,keyword:job.keyword});
      return send(res,200,{ok:true,runId:result.runId,collectionQuality:result.collectionQuality,recovery:result.recovery,history,masterDbSync,request:receipt});
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/collector-review-release") {
      if (!requireAdminSession(session, req, res)) return;
      return send(res,410,{code:"COLLECTOR_INDEPENDENT_REVIEW_REQUIRED",error:"일괄 보호 해제를 종료했습니다. 수집기별 보호 유지 또는 해제를 사용하세요."});
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/collector-review-hold") {
      if (!requireAdminSession(session, req, res)) return;
      if (!/^application\/json(?:\s*;|$)/i.test(String(req.headers["content-type"] || ""))) return send(res,415,{error:"JSON 형식으로 요청해 주세요."});
      if (req.headers.origin) {
        let origin; try { origin=new URL(req.headers.origin); } catch {}
        if(!origin || origin.host!==req.headers.host) return send(res,403,{error:"현재 서비스에서 다시 요청해 주세요."});
      }
      const payload=await parseJsonBody(req);
      const today=new Date(Date.now()+9*3600000).toISOString().slice(0,10);
      if(payload?.confirm!=="hold-after-review" || payload.holdThrough!==today
        || !["manual","scheduled","web"].includes(payload.heldWorkerKey)
        || Object.keys(payload).some(key=>!["confirm","heldWorkerKey","holdThrough"].includes(key))) {
        return send(res,400,{error:"보호할 수집기와 오늘 날짜를 확인해 주세요."});
      }
      const controllers=collectorControllers(), heldWorkerKey=payload.heldWorkerKey;
      if(collectorProtectionReviewWorkers.has(heldWorkerKey) || collectionRecoveryActive) return send(res,409,{error:"선택한 수집기의 보호 검토 또는 자료 복구를 먼저 완료해 주세요."});
      collectorProtectionReviewWorkers.add(heldWorkerKey);
      let changed=false;
      try {
        await collectorBrokerReady;
        const lane=crawlLanes[heldWorkerKey];
        if(lane.activeCrawlPromise || lane.activeCrawlJob || lane.crawlQueue.length) return send(res,409,{error:"선택한 수집기에 진행 또는 대기 중인 수집이 있습니다."});
        const source=await controllers[heldWorkerKey]?.status();
        if(!source || !["COLLECTOR_PROVIDER_BLOCKED","COLLECTOR_REVIEW_HOLD"].includes(source.errorCode)) return send(res,409,{error:"보호할 수집기의 접근 제한 기록을 확인해 주세요."});
        if(source.activeJobId || source.queued) return send(res,409,{error:"선택한 워커의 종료 확인을 기다려 주세요."});
        // Write a credential-free intent receipt before mutating live controllers.
        const auditDir=path.join(DATA_DIR,"operations","collector-protection-reviews");
        await fsp.mkdir(auditDir,{recursive:true,mode:0o700});
        const auditFile=path.join(auditDir,`${today}_${crypto.randomUUID()}.json`);
        const audit={version:1,reviewedAt:new Date().toISOString(),heldWorkerKey,holdThrough:today,scope:"worker",before:source,status:"pending"};
        await fsp.writeFile(auditFile,JSON.stringify(audit),{flag:"wx",mode:0o600});
        changed=true;
        await controllers[heldWorkerKey].reviewHold(today);
        const worker=await controllers[heldWorkerKey].status();
        const temporary=`${auditFile}.tmp`;
        await fsp.writeFile(temporary,JSON.stringify({...audit,status:"applied",completedAt:new Date().toISOString(),after:worker}),{flag:"wx",mode:0o600});
        await fsp.rename(temporary,auditFile);
        return send(res,200,{heldWorkerKey,holdThrough:today,worker});
      } catch(error) {
        // An audit failure must never release the reviewed worker or alter peers.
        if(changed) await controllers[heldWorkerKey]?.halt("COLLECTOR_REVIEW_HOLD").catch(()=>{});
        throw error;
      } finally { collectorProtectionReviewWorkers.delete(heldWorkerKey); }
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/collector-reset-halt") {
      if (!requireAdminSession(session, req, res)) return;
      if (!/^application\/json(?:\s*;|$)/i.test(String(req.headers["content-type"] || ""))) {
        return send(res, 415, { error: "JSON 형식으로 요청해 주세요." });
      }
      if (req.headers.origin) {
        let origin;
        try { origin = new URL(req.headers.origin); } catch {}
        if (!origin || origin.host !== req.headers.host) return send(res, 403, { error: "현재 서비스에서 다시 요청해 주세요." });
      }
      const payload = await parseJsonBody(req);
      if (payload?.confirm !== "resume-after-review" || Object.keys(payload).some(key=>!["confirm","workerKey"].includes(key))) {
        return send(res, 400, { error: "중단 원인을 확인한 뒤 보호 해제를 요청해 주세요." });
      }
      await collectorBrokerReady;
      const workerKey=selectedWorkerKey(payload.workerKey || "manual");
      if(collectorProtectionReviewWorkers.has(workerKey)) return send(res,409,{error:"선택한 수집기의 보호 검토가 진행 중입니다."});
      const lane=crawlLanes[workerKey];
      if(lane.activeCrawlPromise || lane.activeCrawlJob || lane.crawlQueue.length) return send(res,409,{error:"선택한 워커에 진행 또는 대기 중인 수집이 있습니다."});
      const controllers=collectorControllers();
      if(!controllers[workerKey]) return send(res,409,{error:"수집기 연결 설정이 필요합니다."});
      const status=await controllers[workerKey].status();
      if(status.activeJobId || status.queued) return send(res,409,{error:"선택한 워커의 종료 확인을 기다려 주세요."});
      if(status.holdActive) return send(res,409,{error:"오늘 보호를 유지하기로 한 수집기입니다.",code:"COLLECTOR_REVIEW_HOLD"});
      return send(res, 200, await controllers[workerKey].resetHalt());
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/collection-schedule") {
      if (!requireAdminSession(session, req, res)) return;
      return send(res, 200, await dailyKeywordCollectionScheduler.status());
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/crawl-estimate") {
      if (![USER_ROLES.admin, USER_ROLES.b2b].includes(normalizeUserRole(session.role))) {
        return sendForbidden(req, res, "로그인이 필요합니다.");
      }
      const payload = await parseJsonBody(req);
      const timingStore = readCrawlTimingStoreSync();
      const items = Array.isArray(payload.items) ? payload.items.slice(0, 40) : null;
      if (items) {
        return send(res, 200, {
          items: await Promise.all(items.map(async (item) => ({
            clientKey: item.clientKey || "",
            estimate: await publicCrawlEstimateForSession(item, timingStore, session)
          })))
        });
      }
      return send(res, 200, await publicCrawlEstimateForSession(payload, timingStore, session));
    }

    if (reqUrl.pathname.startsWith("/api/history/runs/")) {
      if (!requireAdminSession(session, req, res)) return;
      if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });
      let runId;
      try { runId = decodeURIComponent(reqUrl.pathname.slice("/api/history/runs/".length)); }
      catch { return notFound(res); }
      const data = await loadHistoryRun(runId);
      return data ? send(res, 200, publicRunForRole(data, session.role)) : notFound(res);
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/history/summary") {
      if (!requireAdminSession(session, req, res)) return;
      return send(res, 200, await summarizeHistoryOperations());
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/company-master/bootstrap") {
      if (!requireAdminSession(session, req, res)) return;
      const gzip = acceptsGzip(req.headers["accept-encoding"]);
      return await companyResponse.send(res, async () => {
        let result;
        try { result = await companyBootstrapStore.get(); }
        catch (cause) {
          const error = new Error(cause?.code === "COMPANY_BOOTSTRAP_SOURCE_CHANGED"
            ? "업체 기본자료가 변경되고 있습니다. 다시 조회해 주세요."
            : "업체 기본자료를 불러오지 못했습니다. 연결 상태를 확인한 뒤 다시 조회해 주세요.");
          error.statusCode = cause?.statusCode === 503 ? 503 : 500;
          error.code = cause?.code || "COMPANY_BOOTSTRAP_UNAVAILABLE";
          throw error;
        }
        const bytes = gzip ? result.gzip : result.json;
        return { status: 200, body: bytes, extraHeaders: {
          ...(gzip ? { "Content-Encoding": "gzip" } : {}),
          "Content-Length": bytes.length,
          "Vary": "Accept-Encoding",
          "X-Company-Bootstrap-Cache": result.cacheStatus
        } };
      });
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/company-master/summary") {
      if (!requireAdminSession(session, req, res)) return;
      return send(res, 200, await summarizeCompanyMaster());
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/company-master/detail") {
      if (!requireAdminSession(session, req, res)) return;
      const companyId = String(reqUrl.searchParams.get("companyId") || "").trim();
      if (!companyId) return send(res, 400, { error: "companyId가 필요합니다." });
      return await companyResponse.send(res, () => runAnalyticalWork(async () => {
        if (responseUnavailable(res)) return null;
        const detail = await companyDetailStore.get(companyId);
        if (responseUnavailable(res)) return null;
        // Encode before releasing this owner. A second admission for encoding
        // can otherwise wait behind a newly admitted background replay.
        if (!detail.data) return { status: 404, body: boundedJsonBuffer({ error: "업체를 찾을 수 없습니다." }, companyResponse.status().maxResponseBytes) };
        return { status: 200, body: boundedJsonBuffer(detail.data, companyResponse.status().maxResponseBytes), extraHeaders: {
          "X-Company-Detail-Cache": detail.cacheStatus,
          "X-Company-Detail-Prepared-At": detail.preparedAt
        } };
      }, { priority: "foreground", kind: "company-detail-response" }));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/company-master/integrated") {
      if (!requireAdminSession(session, req, res)) return;
      const companyId = String(reqUrl.searchParams.get("companyId") || "").trim();
      if (!companyId) return send(res, 400, { error: "companyId가 필요합니다." });
      const options = { ...(reqUrl.searchParams.has("month") ? { month: reqUrl.searchParams.get("month") } : {}),
        ...(reqUrl.searchParams.has("cutoffDate") ? { cutoffDate: reqUrl.searchParams.get("cutoffDate") } : {}),
        ...(reqUrl.searchParams.get("view") === "saved" && !reqUrl.searchParams.has("cutoffDate") ? { savedPreview: true }
          : !reqUrl.searchParams.has("cutoffDate") ? { verifySelectedMonth: true } : {}) };
      const result = await companyIntegratedDb.get(companyId, options);
      return send(res, 200, result);
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/company-master/recover-saved-products") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      if (payload.confirm !== "recover-saved-products" || Object.keys(payload).some(key => !["confirm", "month", "companyIds"].includes(key))
        || !/^20\d{2}-(0[1-9]|1[0-2])$/.test(payload.month || "") || !Array.isArray(payload.companyIds)
        || payload.companyIds.length < 1 || payload.companyIds.length > 10 || new Set(payload.companyIds).size !== payload.companyIds.length
        || payload.companyIds.some(id => typeof id !== "string" || !/^cmp_[a-zA-Z0-9_-]{1,150}$/.test(id))) {
        return send(res, 400, { code: "SAVED_RECOVERY_INVALID_REQUEST", error: "복구할 업체와 숙박월을 확인해 주세요." });
      }
      // Catalog acquisition owns its own analytical slot. The saved-product
      // pass then enters the same bounded scheduler, without nesting it.
      const data = await monthlyReportSources.catalog();
      const recovered = await runAnalyticalWork(() => savedProductRecovery.recover({ month: payload.month, companyIds: payload.companyIds }, data),
        { priority: "foreground", kind: "saved-product-recovery" });
      for (const companyId of payload.companyIds) {
        await companyIntegratedDb.queueCompany(companyId, { months: [payload.month], reason: "saved_product_recovery" });
      }
      return send(res, 200, { ...recovered, collectionExecuted: false });
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/company-master/refresh-saved-products") {
      if (!requireAdminSession(session, req, res)) return;
      if (req.headers.origin) {
        let origin; try { origin = new URL(req.headers.origin); } catch {}
        if (!origin || origin.host !== req.headers.host) return send(res, 403, { error: "현재 데이터랩 화면에서 요청해 주세요." });
      }
      const payload = await parseJsonBody(req);
      if (payload.confirm !== "refresh-saved-products" || Object.keys(payload).some(key => !["confirm", "month", "companyIds"].includes(key))
        || !/^20\d{2}-(0[1-9]|1[0-2])$/.test(payload.month || "") || !Array.isArray(payload.companyIds)
        || payload.companyIds.length < 1 || payload.companyIds.length > 10 || new Set(payload.companyIds).size !== payload.companyIds.length
        || payload.companyIds.some(id => typeof id !== "string" || !/^cmp_[a-zA-Z0-9_-]{1,150}$/.test(id))) {
        return send(res, 400, { code: "SAVED_RECOVERY_INVALID_REQUEST", error: "반영할 업체와 숙박월을 확인해 주세요." });
      }
      // Release the full catalog before source reconstruction. Each month
      // owns one foreground slot; never nest a slot around catalog or repair.
      const activeIds = await (async () => {
        const data = await monthlyReportSources.catalog();
        return new Set(data.companies.filter(company => {
          const raw = data.rawCompanies instanceof Map ? data.rawCompanies.get(company.companyId) : data.rawCompanies?.[company.companyId];
          return !company.deletedAt && !company.mergedIntoCompanyId && !raw?.deletedAt && !raw?.mergedIntoCompanyId;
        }).map(company => company.companyId));
      })();
      const results = [];
      for (const companyId of payload.companyIds) {
        try {
          if (!activeIds.has(companyId)) {
            results.push({ companyId, month: payload.month, status: "failed", errorCode: "company_not_found" }); continue;
          }
          const directory = path.join(savedProductRecovery.directory, crypto.createHash("sha256").update(companyId).digest("hex"), payload.month);
          const names = await fsp.readdir(directory).catch(error => { if (error.code === "ENOENT") return []; throw error; });
          if (!names.some(name => /^[a-f0-9]{64}\.json$/.test(name))) {
            results.push({ companyId, month: payload.month, status: "skipped", errorCode: "SAVED_RECOVERY_NOT_FOUND" }); continue;
          }
          // Reconstruction invokes the normal saved-receipt reader, including
          // original SHA verification and current room-review corrections.
          const refreshed = await companyIntegratedDb.refreshMonth(companyId, { month: payload.month });
          const { snapshot, ...result } = refreshed;
          results.push({ ...result, quality: snapshot.quality, summary: snapshot.summary,
            backgroundStatus: (await companyIntegratedDb.status()).jobs.find(job => job.companyId === companyId)?.status || "idle" });
        } catch (error) {
          results.push({ companyId, month: payload.month, status: "failed",
            errorCode: /^[A-Za-z0-9_:-]{1,100}$/.test(String(error?.code || "")) ? error.code : "COMPANY_INTEGRATION_FAILED" });
        }
      }
      return send(res, 200, { month: payload.month, collectionExecuted: false, results,
        counts: results.reduce((counts, result) => { counts[result.status] = (counts[result.status] || 0) + 1; return counts; }, {}) });
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/company-master/recalculate-saved-month") {
      if (!requireAdminSession(session, req, res)) return;
      let origin; try { origin = new URL(String(req.headers.origin || "")); } catch {}
      const protocol = req.socket.encrypted || String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim() === "https" ? "https:" : "http:";
      if (!origin || origin.host !== req.headers.host || origin.protocol !== protocol) {
        return send(res, 403, { error: "현재 데이터랩 화면에서 요청해 주세요." });
      }
      if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || "")) return send(res, 415, { error: "JSON 형식으로 입력해 주세요." });
      let payload;
      try { payload = await parseJsonBody(req); }
      catch { return send(res, 400, { code: "SAVED_MONTH_RECALCULATION_INVALID_REQUEST", error: "재계산할 업체와 숙박월을 확인해 주세요." }); }
      if (!payload || typeof payload !== "object" || Array.isArray(payload)
        || payload.confirm !== "recalculate-saved-month" || Object.keys(payload).some(key => !["confirm", "month", "companyIds"].includes(key))
        || !/^20\d{2}-(0[1-9]|1[0-2])$/.test(payload.month || "") || !Array.isArray(payload.companyIds)
        || payload.companyIds.length < 1 || payload.companyIds.length > 200 || new Set(payload.companyIds).size !== payload.companyIds.length
        || payload.companyIds.some(id => typeof id !== "string" || !/^cmp_[a-zA-Z0-9_-]{1,150}$/.test(id))) {
        return send(res, 400, { code: "SAVED_MONTH_RECALCULATION_INVALID_REQUEST", error: "재계산할 업체와 숙박월을 확인해 주세요." });
      }
      // This derives one company/month from saved normal responses and any
      // certified legacy sources. It never collects, creates recovery receipts,
      // edits reviews, changes schedules or replaces an issued report.
      // One bounded operator request keeps raw-heavy background builds from
      // starting between company repairs. Existing owners finish naturally;
      // neither queue is consumed, cancelled or enclosed in an analytical lease.
      return industryAnalysisService.deferProcessing(() => companyIntegratedDb.deferProcessing(async () => {
      const activeIds = await (async () => {
        const data = await monthlyReportSources.catalog();
        return new Set(data.companies.filter(company => {
          const raw = data.rawCompanies instanceof Map ? data.rawCompanies.get(company.companyId) : data.rawCompanies?.[company.companyId];
          return !company.deletedAt && !company.mergedIntoCompanyId && !raw?.deletedAt && !raw?.mergedIntoCompanyId;
        }).map(company => company.companyId));
      })();
      const results = [];
      // Keep a bounded explicit batch together without consuming background
      // jobs. Each refresh still owns the shared analytical slot separately.
      for (const companyId of payload.companyIds) {
        try {
          if (!activeIds.has(companyId)) {
            results.push({ companyId, month: payload.month, status: "failed", errorCode: "company_not_found" }); continue;
          }
          // Each foreground repair owns its scheduler slot. Do not wrap this
          // batch in another analytical slot or mutate the background queue.
          const refreshed = await companyIntegratedDb.refreshMonth(companyId, { month: payload.month });
          const { snapshot, ...result } = refreshed;
          results.push({ ...result, quality: snapshot.quality, summary: snapshot.summary,
            backgroundStatus: (await companyIntegratedDb.status()).jobs.find(job => job.companyId === companyId)?.status || "idle" });
        } catch (error) {
          results.push({ companyId, month: payload.month, status: "failed",
            errorCode: /^[A-Za-z0-9_:-]{1,100}$/.test(String(error?.code || "")) ? error.code : "COMPANY_INTEGRATION_FAILED" });
        }
      }
      return send(res, 200, { month: payload.month, collectionExecuted: false, results,
        counts: results.reduce((counts, result) => { counts[result.status] = (counts[result.status] || 0) + 1; return counts; }, {}) });
      }));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/location-card-requests") {
      if (!requireAdminSession(session, req, res)) return;
      return send(res, 200, publicLocationCardRequests(await readLocationCardRequests()));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/location-card-request") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      return send(res, 200, await saveLocationCardRequest(payload));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/location-score-overrides") {
      if (!requireAdminSession(session, req, res)) return;
      return send(res, 200, publicLocationScoreOverrides(await readLocationScoreOverrides()));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/location-score-overrides") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      return send(res, 200, await saveLocationScoreOverride(payload, session));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/tourism-data/status") {
      if (!requireAdminSession(session, req, res)) return;
      return send(res, 200, await readTourismDataStatus());
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/tourism-data/location-history") {
      if (!requireAdminSession(session, req, res)) return;
      const selector = tourismLocationHistorySelector(reqUrl);
      return send(res, 200, await readTourismLocationHistoryCache(selector));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/tourism-data/visitors/history") {
      if (!requireAdminSession(session, req, res)) return;
      assertRequestRateLimit(req, "adminTourism", RATE_LIMIT_POLICIES.adminTourism, session.username || "");
      if (typeof tourismCollector.collectVisitorHistory !== "function") {
        return send(res, 503, { error: "지역별 방문자수 이력 수집기가 준비되지 않았습니다." });
      }
      const payload = await parseJsonBody(req);
      if (tourismRequestHasForbiddenConnectionFields(payload)) {
        return send(res, 400, { error: "API 주소나 인증키는 요청 본문에서 지정할 수 없습니다." });
      }
      const cleanList = (value) => Array.from(new Set(
        (Array.isArray(value) ? value : value ? [value] : [])
          .map((item) => String(item || "").trim().slice(0, 120))
          .filter(Boolean)
      )).slice(0, 80);
      const regionNames = cleanList(payload.regionNames || payload.regions);
      const regionKeys = cleanList(payload.regionKeys);
      const allRegions = payload.allRegions === true;
      if (!regionNames.length && !regionKeys.length && !allRegions) {
        return send(res, 400, { error: "갱신할 지역명 또는 지역키가 필요합니다." });
      }
      const months = Math.max(1, Math.min(12, Math.round(Number(payload.months) || 12)));
      const concurrency = Math.max(1, Math.min(3, Math.round(Number(payload.concurrency) || 2)));
      const endYearMonth = String(payload.endYearMonth || "").replace(/\D/g, "").slice(0, 6);
      const maintenance = await tourismVisitorMonthlyScheduler.runOnce({
        force: payload.force === true,
        trigger: "admin_history",
        rejectIfRunning: true
      });
      const tourismVisitorHistory = await runTourismVisitorHistoryCollection({
        ...(allRegions ? {} : { regionNames, regionKeys }),
        months,
        ...(endYearMonth.length === 6 ? { endYearMonth } : {}),
        collectMissing: false,
        refresh: false,
        force: false,
        concurrency
      });
      return send(res, 200, {
        ok: tourismVisitorHistory.ok,
        status: tourismVisitorHistory.status,
        reason: tourismVisitorHistory.reason,
        tourismVisitorHistory,
        maintenance
      });
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/tourism-data/visitors/monthly-sync") {
      if (!requireAdminSession(session, req, res)) return;
      assertRequestRateLimit(req, "adminTourism", RATE_LIMIT_POLICIES.adminTourism, session.username || "");
      const payload = await parseJsonBody(req).catch(() => ({}));
      if (tourismRequestHasForbiddenConnectionFields(payload)) {
        return send(res, 400, { error: "API 주소나 인증키는 요청 본문에서 지정할 수 없습니다." });
      }
      const result = await tourismVisitorMonthlyScheduler.runOnce({
        force: payload.force === true,
        trigger: "admin",
        rejectIfRunning: true
      });
      const statusCode = result.status === "cooldown" ? 429 : result.status === "blocked" ? 409 : 200;
      return send(res, statusCode, result);
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/tourism-data/demand-strength/backfill/run") {
      if (!requireAdminSession(session, req, res)) return;
      assertRequestRateLimit(
        req,
        "adminTourismDemandStrengthBackfill",
        RATE_LIMIT_POLICIES.adminTourismDemandStrengthBackfill,
        session.username || ""
      );
      const payload = await parseJsonBody(req).catch(() => ({}));
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return send(res, 400, { error: "요청 본문은 JSON 객체여야 합니다." });
      }
      if (tourismRequestHasForbiddenConnectionFields(payload)) {
        return send(res, 400, { error: "API 주소나 인증키는 요청 본문에서 지정할 수 없습니다." });
      }
      if (payload.force === true) {
        return send(res, 400, { error: "전국 선수집은 정상 저장자료를 재호출하지 않습니다." });
      }
      const before = await tourismDemandStrengthBackfillScheduler.status();
      if (!before.enabled) {
        return send(res, 409, {
          error: "관광 수요 강도 전국 선수집이 비활성화되어 있습니다.",
          demandStrengthBackfill: before
        });
      }
      if (before.manualActive) {
        return send(res, 409, {
          error: "선택 지역 관광 수요 강도 갱신이 진행 중입니다.",
          status: "manual_active",
          demandStrengthBackfill: before
        });
      }
      if (!before.running) {
        void tourismDemandStrengthBackfillScheduler.runOnce({ trigger: "admin" }).catch((error) => {
          console.warn(`Tourism demand strength backfill admin run failed: ${error?.message || error}`);
        });
      }
      return send(res, 202, {
        ok: true,
        status: before.running ? "already_running" : "started",
        demandStrengthBackfill: await tourismDemandStrengthBackfillScheduler.status()
      });
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/tourism-data/demand-strength/history") {
      if (!requireAdminSession(session, req, res)) return;
      assertRequestRateLimit(
        req,
        "adminTourismDemandStrength",
        RATE_LIMIT_POLICIES.adminTourismDemandStrength,
        session.username || ""
      );
      if (typeof tourismCollector.collectDemandStrengthHistory !== "function") {
        return send(res, 503, { error: "지역별 관광 수요 강도 이력 수집기가 준비되지 않았습니다." });
      }
      if (activeTourismDemandStrengthHistoryPromise) {
        return send(res, 409, {
          error: "지역별 관광 수요 강도 이력을 이미 갱신하고 있습니다.",
          status: "busy"
        });
      }
      const payload = await parseJsonBody(req);
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return send(res, 400, { error: "요청 본문은 JSON 객체여야 합니다." });
      }
      if (tourismRequestHasForbiddenConnectionFields(payload)) {
        return send(res, 400, { error: "API 주소나 인증키는 요청 본문에서 지정할 수 없습니다." });
      }
      const cleanSelectorList = (...values) => Array.from(new Set(
        values
          .flatMap((value) => (Array.isArray(value) ? value : value ? [value] : []))
          .map((value) => String(value || "").trim().slice(0, 120))
          .filter(Boolean)
      ));
      const regionNames = cleanSelectorList(payload.regionName, payload.regionNames, payload.regions);
      const regionKeys = cleanSelectorList(payload.regionKey, payload.regionKeys);
      if (regionNames.length + regionKeys.length !== 1) {
        return send(res, 400, { error: "한 번에 한 개의 지역명 또는 지역키만 지정할 수 있습니다." });
      }
      const months = payload.months === undefined || payload.months === null || payload.months === ""
        ? 12
        : Number(payload.months);
      if (!Number.isInteger(months) || months < 1 || months > 12) {
        return send(res, 400, { error: "수집 기간은 1개월부터 12개월까지 지정할 수 있습니다." });
      }
      const concurrency = payload.concurrency === undefined || payload.concurrency === null || payload.concurrency === ""
        ? 1
        : Number(payload.concurrency);
      if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 2) {
        return send(res, 400, { error: "동시 수집 수는 1 또는 2만 지정할 수 있습니다." });
      }
      const endYearMonth = String(payload.endYearMonth || "").trim();
      if (endYearMonth && !/^\d{4}(?:0[1-9]|1[0-2])$/.test(endYearMonth)) {
        return send(res, 400, { error: "마지막 기준월은 YYYYMM 형식으로 입력해야 합니다." });
      }
      if (activeTourismDemandStrengthHistoryPromise) {
        return send(res, 409, {
          error: "지역별 관광 수요 강도 이력을 이미 갱신하고 있습니다.",
          status: "busy"
        });
      }
      const collectionPromise = (async () => {
        const reservation = await tourismDemandStrengthBackfillScheduler.beginManualReservation({
          months,
          maxPagesPerOperation: 1
        });
        try {
          const history = await tourismCollector.collectDemandStrengthHistory({
            ...(regionNames.length ? { regionNames } : { regionKeys }),
            months,
            ...(endYearMonth ? { endYearMonth } : {}),
            collectMissing: true,
            refresh: true,
            force: payload.force === true,
            concurrency,
            maxPagesPerOperation: 1
          });
          const actualCalls = Math.max(0, Number(history?.collection?.operationCallsAttempted || 0));
          const completedPairs = history?.region?.regionKey
            ? (Array.isArray(history.series) ? history.series : [])
              .filter((point) => point?.status === "complete" && /^\d{6}$/.test(String(point.yearMonth || "")))
              .map((point) => ({
                regionKey: history.region.regionKey,
                yearMonth: String(point.yearMonth)
              }))
            : [];
          const maintenance = await tourismDemandStrengthBackfillScheduler.finishManualReservation({
            reservationId: reservation.reservationId,
            actualCalls,
            completedPairs
          });
          return {
            ok: Boolean(history?.ok),
            status: String(history?.status || "unavailable"),
            reason: String(history?.reason || ""),
            tourismDemandStrengthHistory: history,
            maintenance
          };
        } catch (error) {
          try {
            await tourismDemandStrengthBackfillScheduler.finishManualReservation({
              reservationId: reservation.reservationId,
              failed: true
            });
          } catch (settlementError) {
            console.warn(`Tourism demand strength manual reservation settlement failed: ${settlementError?.message || settlementError}`);
          }
          throw error;
        }
      })();
      activeTourismDemandStrengthHistoryPromise = collectionPromise;
      try {
        return send(res, 200, await collectionPromise);
      } catch (error) {
        const statusCode = [400, 409, 429, 503].includes(Number(error?.statusCode))
          ? Number(error.statusCode)
          : 502;
        return send(res, statusCode, {
          error: error?.message || "지역별 관광 수요 강도 이력 갱신에 실패했습니다.",
          status: "error",
          code: String(error?.code || "tourism_demand_strength_history_failed")
        });
      } finally {
        if (activeTourismDemandStrengthHistoryPromise === collectionPromise) {
          activeTourismDemandStrengthHistoryPromise = null;
        }
      }
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/tourism-data/resource-demand/history") {
      if (!requireAdminSession(session, req, res)) return;
      assertRequestRateLimit(req, "adminTourism", RATE_LIMIT_POLICIES.adminTourism, session.username || "");
      if (typeof tourismCollector.collectResourceDemandHistory !== "function") {
        return send(res, 503, { error: "지역별 관광 자원 수요 이력 수집기가 준비되지 않았습니다." });
      }
      if (activeTourismResourceDemandHistoryPromise) {
        return send(res, 409, {
          error: "지역별 관광 자원 수요 이력을 이미 갱신하고 있습니다.",
          status: "busy"
        });
      }
      const payload = await parseJsonBody(req);
      let input;
      try {
        input = tourismIndexHistoryAdminInput(payload);
      } catch (error) {
        return send(res, Number(error?.statusCode || 400), { error: error?.message || "요청값을 확인해 주세요." });
      }
      const collectionPromise = tourismCollector.collectResourceDemandHistory(input);
      activeTourismResourceDemandHistoryPromise = collectionPromise;
      try {
        const history = await collectionPromise;
        return send(res, 200, {
          ok: Boolean(history?.ok),
          status: String(history?.status || "unavailable"),
          reason: String(history?.reason || ""),
          tourismResourceDemandHistory: history
        });
      } catch (error) {
        return send(res, [400, 409, 429, 503].includes(Number(error?.statusCode)) ? Number(error.statusCode) : 502, {
          error: error?.message || "지역별 관광 자원 수요 이력 갱신에 실패했습니다.",
          status: "error",
          code: String(error?.code || "tourism_resource_demand_history_failed")
        });
      } finally {
        if (activeTourismResourceDemandHistoryPromise === collectionPromise) {
          activeTourismResourceDemandHistoryPromise = null;
        }
      }
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/tourism-data/diversity/history") {
      if (!requireAdminSession(session, req, res)) return;
      assertRequestRateLimit(req, "adminTourism", RATE_LIMIT_POLICIES.adminTourism, session.username || "");
      if (typeof tourismCollector.collectDiversityHistory !== "function") {
        return send(res, 503, { error: "지역별 관광 다양성 이력 수집기가 준비되지 않았습니다." });
      }
      if (activeTourismDiversityHistoryPromise) {
        return send(res, 409, {
          error: "지역별 관광 다양성 이력을 이미 갱신하고 있습니다.",
          status: "busy"
        });
      }
      const payload = await parseJsonBody(req);
      let input;
      try {
        input = tourismIndexHistoryAdminInput(payload);
      } catch (error) {
        return send(res, Number(error?.statusCode || 400), { error: error?.message || "요청값을 확인해 주세요." });
      }
      const collectionPromise = tourismCollector.collectDiversityHistory(input);
      activeTourismDiversityHistoryPromise = collectionPromise;
      try {
        const history = await collectionPromise;
        return send(res, 200, {
          ok: Boolean(history?.ok),
          status: String(history?.status || "unavailable"),
          reason: String(history?.reason || ""),
          tourismDiversityHistory: history
        });
      } catch (error) {
        return send(res, [400, 409, 429, 503].includes(Number(error?.statusCode)) ? Number(error.statusCode) : 502, {
          error: error?.message || "지역별 관광 다양성 이력 갱신에 실패했습니다.",
          status: "error",
          code: String(error?.code || "tourism_diversity_history_failed")
        });
      } finally {
        if (activeTourismDiversityHistoryPromise === collectionPromise) {
          activeTourismDiversityHistoryPromise = null;
        }
      }
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/tourism-data/collect") {
      if (!requireAdminSession(session, req, res)) return;
      assertRequestRateLimit(req, "adminTourism", RATE_LIMIT_POLICIES.adminTourism, session.username || "");
      const payload = await parseJsonBody(req);
      return send(res, 200, await tourismCollector.collect(payload));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/company-master/duplicates") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      return send(res, 200, await resolveCompanyMasterDuplicate(payload));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/company-master/manual-correction") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      return send(res, 200, await saveCompanyManualCorrection(payload));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/company-master/admin-profile") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      return send(res, 200, await saveCompanyAdminProfile(payload, session));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/company-master/channel-exposure") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      return send(res, 200, await saveCompanyChannelExposure(payload));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/company-master/yeogi-manual-import") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      return send(res, 200, await saveYeogiCompanyPaste(payload));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/company-master/admin-review") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      return send(res, 200, await saveCompanyAdminReview(payload));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/company-master/region-review") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      return send(res, 200, await saveAdminRegionReview(payload, session));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/company-master/sales-contact") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      return send(res, 200, await saveCompanySalesContact(payload));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/company-master/backfill") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      return send(res, 200, await backfillCompanyMasterFromRuns(payload));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/settings/kosis") {
      if (!requireAdminSession(session, req, res)) return;
      if (reqUrl.searchParams.size) return send(res, 400, { error: "KOSIS 설정 상태는 별도 입력 없이 조회해 주세요." });
      return send(res, 200, await kosisService.status());
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/kosis/region") {
      if (!requireAdminSession(session, req, res)) return;
      if ([...reqUrl.searchParams.keys()].some((field) => field !== "regionKey")
        || reqUrl.searchParams.getAll("regionKey").length !== 1) {
        return send(res, 400, { error: "조회할 지역 하나를 선택해 주세요." });
      }
      // Viewing a region must never spend the provider quota or change a saved snapshot.
      const result = await kosisService.getRegion(reqUrl.searchParams.get("regionKey"));
      return send(res, ["INVALID_REGION", "AMBIGUOUS_REGION"].includes(result.error?.code) ? 400 : 200, result);
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/settings/kosis/refresh") {
      if (!requireAdminSession(session, req, res)) return;
      if (!/^application\/json(?:\s*;|$)/i.test(String(req.headers["content-type"] || ""))) {
        return send(res, 415, { error: "JSON 형식으로 조회 지역을 입력해 주세요." });
      }
      if (req.headers.origin) {
        let originHost = "";
        try { originHost = new URL(req.headers.origin).host; } catch { /* Reject malformed origins. */ }
        if (!originHost || originHost !== req.headers.host) {
          return send(res, 403, { error: "현재 서비스 화면에서 다시 요청해 주세요." });
        }
      }
      const payload = await parseJsonBody(req);
      if (!payload || Array.isArray(payload) || typeof payload !== "object"
        || Object.keys(payload).some((field) => field !== "regionKey")
        || typeof payload.regionKey !== "string" || !payload.regionKey.trim()) {
        return send(res, 400, { error: "조회할 지역 하나만 선택해 주세요." });
      }
      assertRequestRateLimit(req, "adminKosis", { limit: 6, windowMs: 60 * 60 * 1000 }, session.username || "");
      const result = await kosisService.refreshRegion(payload.regionKey);
      return send(res, ["INVALID_REGION", "AMBIGUOUS_REGION"].includes(result.error?.code) ? 400 : 200, result);
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/settings/tourism-forecast") {
      if (!requireAdminSession(session, req, res)) return;
      return send(res, 200, await tourismForecastService.status());
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/tourism-forecast") {
      if (!requireAdminSession(session, req, res)) return;
      if ([...reqUrl.searchParams.keys()].some((field) => !["areaCd", "signguCd"].includes(field))) {
        return send(res, 400, { error: "관광지 방문 전망은 시도와 시군구 코드로 조회해 주세요." });
      }
      assertRequestRateLimit(req, "adminTourismForecast", RATE_LIMIT_POLICIES.adminTourism, session.username || "");
      return send(res, 200, await tourismForecastService.getRegionForecast({
        areaCd: reqUrl.searchParams.get("areaCd"), signguCd: reqUrl.searchParams.get("signguCd")
      }));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/settings/tourism-forecast/refresh") {
      if (!requireAdminSession(session, req, res)) return;
      if (!/^application\/json(?:\s*;|$)/i.test(String(req.headers["content-type"] || ""))) {
        return send(res, 415, { error: "JSON 형식으로 조회 지역을 입력해 주세요." });
      }
      if (req.headers.origin) {
        let originHost = "";
        try { originHost = new URL(req.headers.origin).host; } catch { /* Reject malformed origins. */ }
        if (!originHost || originHost !== req.headers.host) {
          return send(res, 403, { error: "현재 서비스 화면에서 다시 요청해 주세요." });
        }
      }
      const payload = await parseJsonBody(req);
      if (!payload || Array.isArray(payload) || typeof payload !== "object"
        || Object.keys(payload).some((field) => !["areaCd", "signguCd"].includes(field))) {
        return send(res, 400, { error: "시도와 시군구 코드만 입력할 수 있습니다." });
      }
      assertRequestRateLimit(req, "adminTourismForecast", RATE_LIMIT_POLICIES.adminTourism, session.username || "");
      return send(res, 200, await tourismForecastService.getRegionForecast(payload, { refresh: true }));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/settings/special-days") {
      if (!requireAdminSession(session, req, res)) return;
      return send(res, 200, await specialDaysService.status(reqUrl.searchParams.get("year") || undefined));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/special-days") {
      if (!requireAdminSession(session, req, res)) return;
      assertRequestRateLimit(req, "adminSpecialDays", RATE_LIMIT_POLICIES.adminTourism, session.username || "");
      return send(res, 200, await specialDaysService.getYear(reqUrl.searchParams.get("year") || undefined));
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/settings/special-days/refresh") {
      if (!requireAdminSession(session, req, res)) return;
      if (!/^application\/json(?:\s*;|$)/i.test(String(req.headers["content-type"] || ""))) {
        return send(res, 415, { error: "JSON 형식으로 연도를 입력해 주세요." });
      }
      if (req.headers.origin) {
        let originHost = "";
        try { originHost = new URL(req.headers.origin).host; } catch { /* Reject malformed origins. */ }
        if (!originHost || originHost !== req.headers.host) {
          return send(res, 403, { error: "현재 서비스 화면에서 다시 요청해 주세요." });
        }
      }
      const payload = await parseJsonBody(req);
      if (!payload || Array.isArray(payload) || typeof payload !== "object"
        || Object.keys(payload).some((field) => field !== "year")) {
        return send(res, 400, { error: "특일정보 조회 연도만 입력할 수 있습니다." });
      }
      assertRequestRateLimit(req, "adminSpecialDays", RATE_LIMIT_POLICIES.adminTourism, session.username || "");
      return send(res, 200, await specialDaysService.getYear(payload.year, { refresh: true }));
    }

    if (req.method === "GET" && reqUrl.pathname === "/api/settings/traffic-keys") {
      if (!requireAdminSession(session, req, res)) return;
      return send(res, 200, await trafficSettingsStatus());
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/settings/traffic-keys") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      try { return send(res, 200, await saveTrafficKeys(payload)); }
      catch (error) {
        if (error.code !== "TRAFFIC_KEYS_INVALID_REQUEST") throw error;
        return send(res, 400, { code: error.code, error: "API 연결 방식과 입력 항목을 확인해 주세요." });
      }
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/settings/traffic-keys/verify") {
      if (!requireAdminSession(session, req, res)) return;
      try {
        const provider = await parseTrafficVerificationRequest(req, reqUrl);
        assertRequestRateLimit(req, "adminTrafficVerification", RATE_LIMIT_POLICIES.adminTrafficVerification, session.username || "");
        return send(res, 200, await verifyTrafficKeys(provider));
      } catch (error) {
        const status = [400, 403, 413, 415, 429].includes(error.statusCode) ? error.statusCode : 503;
        return send(res, status, { code: /^TRAFFIC_VERIFY_[A-Z_]+$/.test(error.code || "") ? error.code : status === 429 ? "TRAFFIC_VERIFY_RATE_LIMITED" : "TRAFFIC_VERIFY_UNAVAILABLE",
          error: status === 429 ? "연결 테스트 간격을 두고 다시 확인해 주세요." : "연결 테스트 요청이나 저장 상태를 확인해 주세요." }, "application/json; charset=utf-8",
          error.retryAfterSeconds ? { "Retry-After": String(Math.max(1, Number(error.retryAfterSeconds) || 1)) } : {});
      }
    }

    const diagnosticsMatch = /^\/api\/runs\/([^/]+)\/diagnostics$/.exec(reqUrl.pathname);
    if (req.method === "GET" && diagnosticsMatch) {
      if (!requireAdminSession(session, req, res)) return;
      const runId = decodeURIComponent(diagnosticsMatch[1]);
      const collectionDiagnostics = await loadRunCollectionDiagnostics(runId);
      return collectionDiagnostics ? send(res, 200, { runId, collectionDiagnostics }) : notFound(res);
    }

    if (req.method === "GET" && reqUrl.pathname.startsWith("/api/runs/")) {
      if (normalizeUserRole(session.role) !== USER_ROLES.admin) {
        return sendForbidden(req, res, "저장 자료는 관리자만 볼 수 있습니다.");
      }
      const runId = decodeURIComponent(reqUrl.pathname.replace("/api/runs/", ""));
      const postprocess = await collectionPostprocessQueue.status({ runId }).catch(() => ({ state: "unavailable" }));
      const data = await loadRun(runId, { includeRankComparison: true,
        ...(postprocess ? { skipTraffic: true, skipCompanyMaster: true, applyCompanyMaster: true, skipHistoryBackfill: true } : {}) });
      if (data && postprocess) data.postprocess = postprocess;
      return data ? send(res, 200, publicRunForRole(data, session.role)) : notFound(res);
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/crawl") {
      if (!requireAdminSession(session, req, res)) return;
      if (!/^application\/json(?:\s*;|$)/i.test(String(req.headers["content-type"] || ""))) return send(res,415,{error:"JSON 형식으로 요청해 주세요."});
      if (req.headers.origin) {
        let origin; try {origin=new URL(req.headers.origin);} catch {}
        if (!origin || origin.host!==req.headers.host) return send(res,403,{error:"현재 데이터랩 화면에서 요청해 주세요."});
      }
      assertRequestRateLimit(req, "adminCrawl", RATE_LIMIT_POLICIES.adminCrawl, session.username || "");
      const payload = await parseJsonBody(req);
      const requestPayload = {
        ...payload,
        dayUseMode:normalizeDayUseMode(payload.dayUseMode ?? "inspect"),
        workerKey:selectedWorkerKey(payload.workerKey || "manual"),
        trigger:"manual",
        scheduledCollection:false,
        allowRepeat:payload.allowRepeat===true && String(payload.repeatReason||"").trim().length>=4,
        sourceRole: USER_ROLES.admin,
        collectionSource: normalizeCollectionSource(payload.collectionSource, USER_ROLES.admin)
      };
      if(reqUrl.searchParams.get("async")==="1") return send(res,202,await collectorRequests.submit(requestPayload));
      const result = await runCrawler(requestPayload);
      const runs = publicRunsForRole(await listRuns(), session.role);
      return send(res, 200, { ...result, runs });
    }

    if (req.method === "POST" && reqUrl.pathname === "/api/yeogi-import") {
      if (!requireAdminSession(session, req, res)) return;
      const payload = await parseJsonBody(req);
      const result = await importYeogiSupplement(payload);
      const runs = publicRunsForRole(await listRuns(), session.role);
      return send(res, 200, { ...result, runs });
    }

    if (req.method === "GET" && reqUrl.pathname.startsWith("/outputs/")) {
      if (!requireAdminSession(session, req, res)) return;
      return serveOutput(reqUrl, res);
    }

    if (req.method === "GET") {
      return serveStatic(reqUrl, res, req);
    }

    send(res, 405, { error: "Method not allowed" });
  } catch (error) {
    const headers = error.retryAfterSeconds
      ? { "Retry-After": String(Math.max(1, Number(error.retryAfterSeconds) || 1)) }
      : {};
    send(res, error.statusCode || 500, {
      error: error.message || String(error),
      ...(error.code === "COLLECTOR_WORKER_RETIRED" ? { code: error.code } : {}),
      retryAfterSeconds: error.retryAfterSeconds || undefined
    }, "application/json; charset=utf-8", headers);
  }
}

const server = http.createServer((req, res) => {
  route(req, res);
});
server.once('close',()=>{if(insightIntegration?.recurringCollection)void insightIntegration.recurringCollection.stop().catch(()=>{});});
server.once("close", () => searchDemandScheduler.stop());
installApplicationShutdown({ server, closeDerivedWork: () => keywordMonthlyRefreshIntegration.close() });

function localNetworkUrls() {
  const interfaces = os.networkInterfaces();
  return Object.values(interfaces)
    .flat()
    .filter((item) => item && item.family === "IPv4" && !item.internal)
    .map((item) => `http://${item.address}:${PORT}`);
}

applicationStartup.phase("seed_outputs", () => seedOutputsFromRepo())
  .catch((error) => {
    console.warn(`Could not seed outputs from repo: ${error.message || error}`);
  })
  .finally(async () => {
    // Restore persisted coordination before any existing scheduler can dispatch.
    await applicationStartup.phase("collector_coordination", () => collectorBrokerReady);
    await applicationStartup.phase("rotation_state", () => collectionRotationScheduler.status());
    // Fixed read-only B3 observation; this is never lease release permission.
    let fixedB3Observation = null;
    try {
      const observation = await inspectFixedB3Guard();
      fixedB3Observation = observation;
      try { console.info("application_startup_b3_observation", JSON.stringify({ ...observation, readOnly: true, retirementAuthorized: false })); } catch {}
    } catch (error) {
      try { console.info("application_startup_b3_observation", JSON.stringify({ verifiedInputs: false,
        code: /^B3_[A-Z0-9_]{1,100}$/.test(error?.code || "") ? error.code : "B3_UNVERIFIED", readOnly: true, retirementAuthorized: false })); } catch {}
    }
    // Normal guarded readiness continues even if the diagnostic is unavailable.
    // Fixed read-only B3 details; only the already observed frozen guard.
    if (fixedB3Observation?.verifiedInputs?.runner === true && fixedB3Observation.verifiedInputs.request === true
      && fixedB3Observation.verifiedInputs.fixtureOnly === false && fixedB3Observation.exactExpectedOperationMatch === true
      && fixedB3Observation.contextEqual === false
      && fixedB3Observation.guardStat?.sha256 === "c12d01111b959d1c54a22a04b46c2f12602d557039eb3d8d60b836c42cf0ced8") {
      try {
        const details = await inspectFixedB3Details({ dataDir: DATA_DIR, codeRoot: ROOT });
        if (details?.marker?.sha256 !== fixedB3Observation.guardStat.sha256) throw Object.assign(new Error(), { code: "B3_INSPECT_KNOWN_GUARD_CHANGED" });
        try { console.info("application_startup_b3_details", JSON.stringify({ ...details, readOnly: true, retirementAuthorized: false })); } catch {}
      } catch (error) {
        try { console.info("application_startup_b3_details", JSON.stringify({ status: "held",
          code: /^B3_INSPECT_[A-Z0-9_]{1,100}$/.test(error?.code || "") ? error.code : "B3_INSPECT_UNAVAILABLE", readOnly: true, retirementAuthorized: false })); } catch {}
      }
    }
    // End fixed read-only B3 details; normal guarded readiness is unchanged.
    // Reviewed fixed B3 retirement is critical; an uncertain outcome cannot
    // advance readiness. Only a logging failure is noncritical here.
    if (process.platform === "linux" && DATA_DIR === "/var/data" && ROOT === "/opt/render/project/src") {
      // Fixed read-only B3 parent metadata; never a permission-policy change.
      try {
        const parents = [];
        for (const parentPath of ["/", "/opt", "/opt/render", "/opt/render/project", "/opt/render/project/src", "/opt/render/project/src/config", "/opt/render/project/src/scripts", "/opt/render/project/src/scripts/lib", "/var", "/var/data"]) {
          let row = { path: parentPath, uid: null, gid: null, mode: null, isDir: null, symlink: null, realpathEqual: null };
          try {
            const metadata = await fsp.lstat(parentPath);
            row = { path: parentPath, uid: Number.isSafeInteger(metadata.uid) ? metadata.uid : null,
              gid: Number.isSafeInteger(metadata.gid) ? metadata.gid : null, mode: Number.isSafeInteger(metadata.mode) ? metadata.mode & 0o7777 : null,
              isDir: metadata.isDirectory(), symlink: metadata.isSymbolicLink(), realpathEqual: null };
            try { row.realpathEqual = await fsp.realpath(parentPath) === parentPath; } catch {}
          } catch {}
          parents.push(row);
        }
        try { console.info("application_startup_b3_parent_metadata", JSON.stringify({ readOnly: true, parents })); } catch {}
      } catch {}
      // End fixed read-only B3 parent metadata; critical checks stay unchanged.
      const fixedB3Retirement = await runFixedB3BootRetirement({
        dataDir: DATA_DIR, codeRoot: ROOT,
        policyPath: path.join(ROOT, "config/reviewed-b3-maintenance-retirement-20261116.json"),
        policySha256: "8bd1fbe886fe769635f0ff46333e39b5e3ebfeb0b555a411d467a79ceebce57a"
      });
      try { console.info("application_startup_b3_retirement", JSON.stringify({ status: fixedB3Retirement.status,
        auditRoot: fixedB3Retirement.auditRoot, policySha256: fixedB3Retirement.policySha256,
        completionReceiptSha256: fixedB3Retirement.completionReceiptSha256,
        actualCommitRuntimeAudit: fixedB3Retirement.actualCommitRuntimeAudit, runtimeDeploymentId: null,
        coordinationMetadataChanged: fixedB3Retirement.status === "archived" })); } catch {}
    } else {
      try { console.info("application_startup_b3_retirement", JSON.stringify({ status: "not_applicable_runtime",
        retirementAttempted: false, coordinationMetadataChanged: false })); } catch {}
    }
    // End critical reviewed B3 retirement; normal maintenance guards remain.
    // Build/reopen the compact saved-company read model before readiness and
    // before the large history/aggregate bootstraps can compete for memory.
    // This reads saved data only; failures remain explicit API errors, not zero.
    try {
      const started = Date.now();
      const prepared = await applicationStartup.phase("company_bootstrap", () => companyBootstrapStore.get());
      console.log("company_bootstrap_prepared", JSON.stringify({ status: prepared.cacheStatus,
        companyCount: prepared.data.totalCompanies, jsonBytes: prepared.json.length,
        gzipBytes: prepared.gzip.length, elapsedMs: Date.now() - started }));
    }
    catch (error) { console.warn("company_bootstrap_prepare_failed", error.code || "unavailable"); }
    // Prepare the small persisted selector catalog before background aggregate
    // bootstraps occupy the shared source reader. Green readiness then includes
    // a usable first report selection; failures still allow normal error reads.
    try {
      const started = Date.now();
      const prepared = await applicationStartup.phase("monthly_selector", () => monthlyReportSources.options({ priority: "foreground" }));
      console.log("monthly_selector_prepared", JSON.stringify({ status: prepared.selectorCache?.status,
        storage: prepared.selectorCache?.storage, elapsedMs: Date.now() - started }));
    }
    catch (error) { console.warn("monthly_selector_prepare_failed", error.code || "unavailable"); }
    // The first company request must not discover a cold capacity/history scan
    // behind background analysis. Reopen/prepare its compact metadata first.
    try {
      const started = Date.now();
      await applicationStartup.phase("integrated_catalog", () => companyIntegratedCatalog.prepare());
      console.log("company_integrated_catalog_prepared", JSON.stringify({
        ...companyIntegratedCatalog.status(), elapsedMs: Date.now() - started
      }));
    }
    catch (error) { console.warn("company_integrated_catalog_prepare_failed", error.code || "unavailable"); }
    // Populate the existing verified revision index before readiness, rather
    // than making the first browser/API read pay its cold parse/hash/clone.
    // This is preparation only: normal reads still validate current sources.
    if (typeof readCompanyIntegratedRevision === "function" && typeof readCompanyIntegratedRevision.prepare === "function") {
      try {
        const started = Date.now();
        await applicationStartup.phase("integrated_revision", () => runAnalyticalWork(() => readCompanyIntegratedRevision.prepare(), {
          priority: "foreground", kind: "company-revision-prepare"
        }));
        console.log("company_integrated_revision_prepared", JSON.stringify({ elapsedMs: Date.now() - started }));
      }
      catch (error) { console.warn("company_integrated_revision_prepare_failed",
        typeof error?.code === "string" && /^[A-Z][A-Z0-9_]{0,99}$/.test(error.code) ? error.code : "unavailable"); }
    }
    await applicationStartup.phase("listen", () => new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(PORT, HOST, () => {
      server.removeListener("error", reject);
      resolve();
      const primaryUrl = HOST === "0.0.0.0" ? `http://127.0.0.1:${PORT}` : `http://${HOST}:${PORT}`;
      console.log(`Lodging datalab beta app running at ${primaryUrl}`);
      searchDemandScheduler.start();
      if(insightIntegration?.recurringCollection)insightIntegration.recurringCollection.start().catch(error=>console.error('insight_recurring_start_failed',/^[A-Z0-9_]{1,100}$/.test(error?.code||'')?error.code:'UNAVAILABLE'));
      regionalMarketMissingWeekly.start();
      regionalMarketBootstrap.start();
      companyIntegratedDb.bootstrap().catch(error => console.error("company_integration_bootstrap_failed", error.code || "unavailable"));
      industryAnalysisService.bootstrap().catch(error => console.error("industry_analysis_bootstrap_failed", error.code || "unavailable"));
      if (HOST === "0.0.0.0") {
        for (const url of localNetworkUrls()) console.log(`Mobile/LAN URL: ${url}`);
      }
      dailyKeywordCollectionScheduler.start().then((status) => {
        if (status.enabled) console.log(`Daily keyword collection enabled; next run ${status.nextRunAt || "see schedule status"}`);
      }).catch((error) => {
        console.error(`Daily keyword collection scheduler unavailable: ${error.message || error}`);
      });
      for (const [workerKey,scheduler] of Object.entries(keywordWorkerSchedulers)) scheduler.start().catch(error => console.error(`Keyword worker scheduler ${workerKey} unavailable:`, error.code || error.message));
      Promise.resolve().then(()=>collectionRotationScheduler.start()).catch(error=>console.error("Collection rotation scheduler unavailable:",error.code || error.message));
      // Recover a crash between the rotation commit and release using exact
      // stored slot/run identity. An unconfirmed slot remains held for review.
      releaseCommittedCollectionPostprocess().then(async () => {
        await collectionPostprocessQueue.start();
        keywordMonthlyRefreshIntegration.start().catch(error => console.error("keyword_monthly_refresh_start_failed",
          /^KEYWORD_[A-Z0-9_]{1,120}$/.test(error?.code || "") ? error.code : "KEYWORD_REFRESH_UNAVAILABLE"));
      })
        .catch(error => console.error("collection_postprocess_start_failed", error.code || "unavailable"));
      const postprocessReleaseTimer = setInterval(() => {
        releaseCommittedCollectionPostprocess().catch(error => console.error("collection_postprocess_release_failed", error.code || "unavailable"));
      }, 5000);
      postprocessReleaseTimer.unref();
      const rotationWake=setInterval(()=>{if(rotationControlsExecution()) pumpRotationCrawls();},5000);
      rotationWake.unref();
      const monthlySync = tourismVisitorMonthlyScheduler.start();
      if (monthlySync.enabled) {
        console.log(`Tourism visitor monthly sync check scheduled at ${monthlySync.nextCheckAt}`);
      }
      const demandStrengthBackfill = tourismDemandStrengthBackfillScheduler.start();
      if (demandStrengthBackfill.enabled) {
        console.log(`Tourism demand strength backfill check scheduled at ${demandStrengthBackfill.nextCheckAt}`);
      }
      if (masterDbDualWriteQueue.mode === "shadow") {
        const reconcileLimit = Math.max(1, Math.min(200, Number(process.env.MASTER_DB_RECONCILE_LIMIT) || 200));
        const reconcileIntervalHours = Math.max(1, Number(process.env.MASTER_DB_RECONCILE_INTERVAL_HOURS) || 6);
        const timer = setTimeout(() => {
          masterDbDualWriteQueue.reconcile(reconcileLimit);
        }, 20_000);
        timer.unref?.();
        const interval = setInterval(() => {
          masterDbDualWriteQueue.reconcile(reconcileLimit);
        }, reconcileIntervalHours * 60 * 60 * 1000);
        interval.unref?.();
        console.log(`Shadow Master DB reconciliation scheduled in batches of ${reconcileLimit} unprocessed immutable source files every ${reconcileIntervalHours}h.`);
      }
    });
    }));
    applicationStartup.complete();
  }).catch(error => { applicationStartup.fail(error); throw error; });
