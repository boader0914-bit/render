"use strict";
const crypto = require("node:crypto"), native = require("node:fs"), path = require("node:path");
const digest = value => crypto.createHash("sha256").update(value).digest("hex");
const code = (value, error) => { if (!value) throw Object.assign(new Error(error), { code: error }); };
const diagnostics = { events:[], failures:0, counters:Object.create(null) };
function safeFailure(stage,error,args) {
  diagnostics.failures++;
  if(diagnostics.events.length >= 15) return;
  const errorName = ["Error","ReferenceError","TypeError","RangeError","SyntaxError","AbortError"].includes(error?.name) ? error.name : "UnknownError";
  const safeCode = /^[A-Z0-9_]{2,110}$/.test(error?.code || "") ? error.code : null;
  const message = typeof error?.message === "string" ? error.message : "";
  const identifier = errorName === "ReferenceError"
    ? /^([A-Za-z_$][A-Za-z0-9_$]{0,90}) is not defined$/.exec(message)?.[1] ||
      /^Cannot access '([A-Za-z_$][A-Za-z0-9_$]{0,90})' before initialization$/.exec(message)?.[1] || null
    : null;
  const frames = [];
  for (const line of String(error?.stack || "").split("\n").slice(1,18)) {
    const loc = /(?:[/\\]|^|\()((?:keyword-source-extract-[a-zA-Z0-9_-]+|monthly_[a-z_]+|glamping_app_server|keyword_monthly_[a-z_]+|product_capacity_[a-z_]+|company_capacity_registry|saved_product_recovery|collection_place_detail_sources)\.cjs):([0-9]{1,7}):([0-9]{1,6})\)?$/.exec(line.trim());
    if (!loc) continue;
    const name = /^\s*at (?:async )?([A-Za-z_$][A-Za-z0-9_$.]{0,100})\s+\(/.exec(line)?.[1] || null;
    frames.push({ file:loc[1],line:Number(loc[2]),column:Number(loc[3]),function:name });
    if (frames.length === 7) break;
  }
  diagnostics.events.push({stage,errorName,code:safeCode,identifier,frames,
    ...(stage === "recalculation_dependency_loadRun" && typeof args[0] === "string" ? { runIdSha256:digest(args[0]) } : {})});
}
function addCount(stage,field) {
  diagnostics.counters[stage] ||= {calls:0,failures:0,nullResults:0,invalidStoredRunShape:0};
  diagnostics.counters[stage][field]++;
}
function wrapDiagnostic(value,stage) {
  if (typeof value !== "function") return value;
  const inspect = (result,args) => {
    if (result == null) addCount(stage,"nullResults");
    if (stage === "recalculation_dependency_loadRun" &&
      (!result?.run || String(result.run.id || result.run.runId || "") !== args[0] || !Array.isArray(result.availability?.items))) {
      addCount(stage,"invalidStoredRunShape");
      if (diagnostics.events.length < 15) diagnostics.events.push({stage,code:"MONTHLY_RECOVERY_DEPENDENCY_INVALID_STORED_RUN_SHAPE",
        runIdSha256: typeof args[0] === "string" ? digest(args[0]) : null, noResult:result == null, runPresent:Boolean(result?.run),
        idMatches:result?.run ? String(result.run.id || result.run.runId || "") === args[0] : null,
        availabilityItemsArray:Array.isArray(result?.availability?.items)});
    }
    return result;
  };
  const denied = (error,args) => { addCount(stage,"failures");safeFailure(stage,error,args);throw error; };
  function wrapped(...args) {
    addCount(stage,"calls");
    let result;
    try { result = Reflect.apply(value,this,args); }
    catch (error) { return denied(error,args); }
    return typeof result?.then === "function" ? result.then(value=>inspect(value,args),error=>denied(error,args)) : inspect(result,args);
  }
  // The source loader tests for this explicit callback and some lower layers
  // expose read-only stats. Preserve descriptors and the original receiver.
  for (const property of ["consumeIndustryObservations","stats"]) {
    const descriptor = Object.getOwnPropertyDescriptor(value,property);
    if (descriptor) Object.defineProperty(wrapped,property,{...descriptor,
      ...(typeof descriptor.value === "function" ? {value:wrapDiagnostic(descriptor.value,stage+"_"+property)} : {})});
  }
  return wrapped;
}
function installDiagnostics({ filterRuns, allowRunId }) {
  const source = require("./monthly_report_sources.cjs");
  const recalculation = require("./monthly_company_recalculation.cjs");
  const originalSource = source.createMonthlyReportSources, originalRecalculation = recalculation.createMonthlyCompanyRecalculation;
  recalculation.createMonthlyCompanyRecalculation = function(options) {
    const wrapped = {...options};
    for (const callback of ["loadRun","applyCompanyManualCorrection","companyProductAvailabilityMatch","buildHistoryObservations",
      "projectCorrectionCompany","readProductCapacityEvidence","readPersistedProductCapacityEvidence","cacheRevisionForRun"]) {
      if (typeof options[callback] === "function") wrapped[callback] = wrapDiagnostic(options[callback],"recalculation_dependency_"+callback);
    }
    const load = wrapped.loadRun;
    wrapped.loadRun = (id, ...args) => allowRunId(id) ? load(id, ...args) : null;
    return Reflect.apply(originalRecalculation,this,[wrapped]);
  };
  source.createMonthlyReportSources = function(options) {
    return Reflect.apply(originalSource,this,[{...options,
      listRuns: async () => filterRuns(await options.listRuns()),
      recalculateCompanyObservations:wrapDiagnostic(options.recalculateCompanyObservations,"source_recalculation"),
      readPersistedProductCapacityEvidence:wrapDiagnostic(options.readPersistedProductCapacityEvidence,"source_readPersistedProductCapacityEvidence"),
      publishProductCapacityEvidence:wrapDiagnostic(options.publishProductCapacityEvidence,"source_publishProductCapacityEvidence")}]);
  };
  return () => {
    source.createMonthlyReportSources = originalSource;
    recalculation.createMonthlyCompanyRecalculation = originalRecalculation;
  };
}



const REVIEWED_BINDINGS = Object.freeze([
  ["keyword_monthly_source_wiring.cjs","defecd0b54b566f2c64999b07cae9d5a5250004fc8af33e9da035c1237c2dc58"],
  ["collection_place_detail_sources.cjs","087cfabaaaa10ea7cc7060b824d44f4edadd7533d7a6177ef67ab3d1b36b1aa3"],
  ["collection_place_detail_reuse.cjs","97d7b06720c9f5fdff090a14193664566748f8ff0d179b799177aa206dbcc7a8"]
]);
function withPlaceDetailBindings({codeRoot,workDataDir,outputsRoot}, build) {
  const vm = require("node:vm");
  const codeLib = path.join(codeRoot,"scripts/lib");
  for (const [name,expected] of REVIEWED_BINDINGS) {
    const file = path.join(codeLib,name);
    const raw = native.readFileSync(file);
    code(raw.length > 0 && raw.length <= 1024*1024 && digest(raw.toString("utf8").replace(/\r\n/g,"\n")) === expected,
      "MONTHLY_RECOVERY_PLACE_BINDING_SOURCE_CHANGED");
  }
  const {manifestPlaceDetailOrigins} = require(path.join(codeLib,"collection_place_detail_sources.cjs"));
  const {PLACE_DETAIL_ARTIFACT} = require(path.join(codeLib,"collection_place_detail_reuse.cjs"));
  code(typeof manifestPlaceDetailOrigins === "function" &&
    PLACE_DETAIL_ARTIFACT === "naver_place_details_v1.json.gz","MONTHLY_RECOVERY_PLACE_BINDING_INVALID");
  const original = vm.createContext;
  let installed = 0;
  vm.createContext = function(sandbox,options,...rest) {
    if (options?.name === "explicit-keyword-saved-copy") {
      code(++installed === 1 && sandbox.DATA_DIR === workDataDir && sandbox.OUTPUTS_DIR === outputsRoot &&
        !Object.hasOwn(sandbox,"manifestPlaceDetailOrigins") && !Object.hasOwn(sandbox,"PLACE_DETAIL_ARTIFACT") &&
        typeof sandbox.require === "function" && sandbox.process?.env && !Object.keys(sandbox.process.env).length,
      "MONTHLY_RECOVERY_PLACE_BINDING_CONTEXT_INVALID");
      // The copied VM's listRuns ensures its output directory exists. In
      // read-only saved-output mode this assertion is sufficient, and avoids
      // attempting even a no-op mkdir on the live output directory.
      const sourceFilesystem = sandbox.fsp;
      sandbox.fsp = Object.create(sourceFilesystem, {
        mkdir: { value: async (file, options) => {
          if (file === outputsRoot && options?.recursive === true) {
            code((await sourceFilesystem.stat(outputsRoot)).isDirectory(), "DECEMBER_SAVED_OUTPUTS_UNAVAILABLE");
            return;
          }
          return sourceFilesystem.mkdir(file, options);
        } }
      });
      Object.defineProperties(sandbox,{
        manifestPlaceDetailOrigins:{value:manifestPlaceDetailOrigins,enumerable:true,writable:false,configurable:false},
        PLACE_DETAIL_ARTIFACT:{value:PLACE_DETAIL_ARTIFACT,enumerable:true,writable:false,configurable:false}
      });
    }
    return Reflect.apply(original,this,[sandbox,options,...rest]);
  };
  try {
    const wiring = build();
    code(installed === 1,"MONTHLY_RECOVERY_PLACE_BINDING_CONTEXT_MISSING");
    return wiring;
  } finally { vm.createContext = original; }
}
function installPrivateScratchSync(root) {
  const fsp = require("node:fs/promises");
  const ground = native.lstatSync(root, { bigint: true });
  code(path.isAbsolute(root) && native.realpathSync(root) === root && ground.isDirectory() && !ground.isSymbolicLink()
    && (process.platform === "win32" || ground.uid === BigInt(process.getuid()) && (ground.mode & 0o077n) === 0n),
  "DECEMBER_PRIVATE_SYNC_ROOT");
  const originalOpen = fsp.open;
  fsp.open = async function openScratchFile(file, flags, ...rest) {
    const handle = await originalOpen.call(this, file, flags, ...rest);
    if (typeof file !== "string" || !path.isAbsolute(file) || path.resolve(file) !== file
      || !["wx", "wx+"].includes(flags) || !process.permission?.has("fs.write", file)) return handle;
    const relative = path.relative(root, file);
    if (!relative || relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) return handle;
    // Node's permission model blocks fsync even for allowed descriptors.
    // A private, disposable calculator cache has no crash-durability claim.
    // Keep ownership and its freshly opened, exclusive file identity checked.
    Object.defineProperty(handle, "sync", { value: async () => {
      const [opened, named, rootNow, resolved] = await Promise.all([
        handle.stat({ bigint: true }), fsp.lstat(file, { bigint: true }),
        fsp.lstat(root, { bigint: true }), fsp.realpath(file)
      ]);
      code(rootNow.dev === ground.dev && rootNow.ino === ground.ino && rootNow.mode === ground.mode
        && opened.isFile() && !named.isSymbolicLink() && resolved === file
        && opened.dev === named.dev && opened.ino === named.ino && opened.nlink === 1n
        && (process.platform === "win32" || opened.uid === ground.uid && (opened.mode & 0o777n) === 0o600n),
      "DECEMBER_PRIVATE_SYNC_FILE");
    } });
    return handle;
  };
  return () => { fsp.open = originalOpen; };
}

module.exports = { diagnostics, installDiagnostics, withPlaceDetailBindings, installPrivateScratchSync };