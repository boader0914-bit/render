"use strict";

const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs/promises"), sync = require("node:fs"), path = require("node:path"), os = require("node:os"), crypto = require("node:crypto");
const { Readable, PassThrough } = require("node:stream");
const { EventEmitter } = require("node:events");
const { gzipSync } = require("node:zlib");
const { createCollectorBroker } = require("./collector_broker.cjs");
const { workerOptions, runJob, validateJob } = require("./collector_worker.cjs");
const { createOperatingWebCollector } = require("./operating_web_collector.cjs");
const { placeDetailScope, validatePlaceDetailInput, MAX_PLACE_DETAIL_BYTES, MAX_PLACE_DETAIL_FILE_BYTES, PLACE_DETAIL_ARTIFACT } = require("./lib/collection_place_detail_reuse.cjs");
const ROOT = path.resolve(__dirname, ".."), TOKEN = "fixture-only-detail-transfer-token-1234567890", WORKER = "fixture-detail-worker";
const sha = b => crypto.createHash("sha256").update(b).digest("hex");
const env = { CHECK_IN: "2026-11-29", CHECK_OUT: "2026-12-28", ADULTS: "2", SEARCH_MODE: "keyword", COLLECTION_MODE: "precision",
  COLLECTION_PURPOSE: "revenue_detail", PRODUCT_MODE: "all", DAY_USE_MODE: "inspect", DETAIL_RANK_RANGES: "1-20", BOOKING_RANGE_DAYS: "30",
  BOOKING_RANGE_PLACE_LIMIT: "20", SCHEDULED_COLLECTION: "1" };
const scope = placeDetailScope({ keyword: "가평글램핑", workerKey: "manual", trigger: "scheduled", searchMode: "keyword", checkIn: env.CHECK_IN,
  checkOut: env.CHECK_OUT, adults: 2, bookingRangeDays: 30, productMode: "all", dayUseMode: "inspect", collectionMode: "precision", collectionPurpose: "revenue_detail", detailRankRanges: "1-20" });

function detailInput(products = 0) {
  if (!products) return { scope, entries: [] };
  const items = Array.from({ length: products }, (_, i) => ({ bizItemId: String(1000+i), name: `fixture product ${i} ` + "x".repeat(200) }));
  const dates = Array.from({ length: 30 }, (_, i) => new Date(Date.parse("2026-11-29T00:00:00Z") + i*86400000).toISOString().slice(0,10));
  const result = { status: "성공", bookingBusinessId: "456", dayUseMode: "inspect", itemDetails: items, nightItemCount: products, dayUseItemCount: 0, unknownItemCount: 0,
    collectionProductCoverage: { businessId: "456", productListComplete: true, dayUseMode: "inspect", dayUsePresence: "absent", dayUseSchedulesRequested: false,
      discovered: products, eligible: products, excluded: 0, queried: products, truncated: 0, dayUseExcludedByMode: 0, expectedDays: 30,
      days: dates.map(date => ({ date, eligible: products, queried: products, succeeded: products, failed: 0, truncated: 0 })) },
    weekly: { requestedDays: 30, calculationVersion: "booking-observation-v3", productDetails: items,
      dates: dates.map(date => ({ date, calculationVersion: "booking-observation-v3", productDetails: items })) } };
  return { scope, entries: [{ placeId: "123", observedAt: "2026-11-29T00:01:00.000Z", sourceRunId: "fixture_web_glamping_20261129_090000", workerKey: "web", bookingResult: result }] };
}
function submission(input = detailInput()) {
  return { keyword: "가평글램핑", env: { ...env }, payload: { workerKey: "manual", trigger: "scheduled", scheduledCollection: true },
    context: { historicalBookingBusinesses: [{ placeId: "123", businessId: "456" }], ...(input === undefined ? {} : { placeDetailReuse: input }) } };
}
async function fixture(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "staydatalab-detail-transfer-"));
  t.after(async () => { const p=path.resolve(dir); assert.equal(path.dirname(p),path.resolve(os.tmpdir())); assert.ok(path.basename(p).startsWith("staydatalab-detail-transfer-")); await fs.rm(p,{recursive:true,force:true}); });
  let at = Date.parse("2026-11-29T00:02:00Z");
  const dataDir=path.join(dir,"data"), broker=createCollectorBroker({dataDir,token:TOKEN,workerId:WORKER,workerKey:"manual",now:()=>at});
  await broker.initialize();
  async function request(route, body={}, settings={}) {
    const bytes=Buffer.isBuffer(body)?body:Buffer.from(JSON.stringify(body));
    const req=Readable.from([bytes]);
    req.method=settings.method||"POST";
    req.headers={authorization:`Bearer ${TOKEN}`,"content-length":String(bytes.length),...(settings.headers||{})};
    let status=0,headers={},output=Buffer.alloc(0);
    const res={headersSent:false,writeHead(code,h){status=code;headers=h;this.headersSent=true;},end(b){output=Buffer.from(b||"");}};
    const handled=await broker.handleHttp(req,res,new URL("https://collector.fixture/api/collector-worker"+route));
    assert.equal(handled,true);
    return {status,headers,bytes:output,json:()=>JSON.parse(output.toString("utf8"))};
  }
  async function claim(extra={}) {
    const r=await request("/claim",{workerId:WORKER,workerKey:"manual",protocolVersion:1,claimRequestId:crypto.randomUUID(),placeDetailReuseVersion:1,...extra});
    assert.equal(r.status,200);return r.json().job;
  }
  return {dir,dataDir,broker,request,claim,advance(ms){at+=ms;}};
}

test("large thirty-day input is private and the ledger/claim contain only a bounded descriptor", async t=>{
  const f=await fixture(t), input=detailInput(250);
  assert.ok(validatePlaceDetailInput(input,scope));
  const bytes=Buffer.from(JSON.stringify(input));assert.ok(bytes.length>1024*1024&&bytes.length<MAX_PLACE_DETAIL_BYTES);
  const submitted=await f.broker.submit(submission(input)), job=await f.claim();
  assert.equal(job.id,submitted.id);
  assert.deepEqual(job.context.placeDetailReuse,{sha256:sha(bytes),bytes:bytes.length});
  const ledger=await fs.readFile(path.join(f.dataDir,"collector","jobs.json"),"utf8");
  assert.ok(Buffer.byteLength(ledger)<32*1024);assert.doesNotMatch(ledger,/fixture product|productDetails|itemDetails|weekly/);
  const proof=JSON.parse(ledger).jobs[0].placeDetailReuseProof;
  assert.deepEqual(Object.keys(proof.entries[0].bookingResult).sort(),["bookingBusinessId","collectionProductCoverage"]);
  assert.ok(Buffer.byteLength(JSON.stringify(proof))<256*1024);
  assert.equal(job.placeDetailReuseProof,undefined);
  const reply=await f.request(`/jobs/${job.id}/place-detail-reuse`,{workerId:WORKER,leaseToken:job.leaseToken});
  assert.equal(reply.status,200);assert.equal(reply.headers["Cache-Control"],"no-store");assert.deepEqual(reply.bytes,bytes);
  assert.ok(validatePlaceDetailInput(reply.json(),scope));
});

test("legacy workers cannot claim required inputs but can claim unrelated legacy jobs",async t=>{
  const f=await fixture(t), required=await f.broker.submit(submission());
  const legacy=submission();delete legacy.context.placeDetailReuse;
  const unrelated=await f.broker.submit(legacy);
  const job=await f.claim({placeDetailReuseVersion:undefined});assert.equal(job.id,unrelated.id);
  assert.equal((await f.broker.getJob(required.id)).status,"queued");assert.equal(job.context.placeDetailReuse,undefined);
});

test("input route requires exact authentication, live worker/lease, fixed route and an immutable file",async t=>{
  const f=await fixture(t), first=await f.broker.submit(submission()), second=await f.broker.submit(submission()), job=await f.claim();
  const credentials={workerId:WORKER,leaseToken:job.leaseToken}, route=`/jobs/${job.id}/place-detail-reuse`;
  assert.equal((await f.request(route,credentials,{headers:{authorization:"Bearer wrong"}})).status,401);
  assert.equal((await f.request(route,{...credentials,workerId:"wrong"})).status,403);
  assert.equal((await f.request(route,{...credentials,leaseToken:"wrong"})).status,409);
  assert.equal((await f.request(`/jobs/${second.id}/place-detail-reuse`,credentials)).status,409);
  assert.equal((await f.request(route+"?path=private",credentials)).status,400);
  assert.equal((await f.request(route,credentials,{method:"GET"})).status,405);
  const file=path.join(f.dataDir,"collector","place-detail-inputs",`${first.id}.json`);
  const original=await fs.readFile(file);await fs.writeFile(file,Buffer.from(original.toString().replace('"adults":2','"adults":3')));
  const changed=await f.request(route,credentials);assert.equal(changed.status,503);assert.equal(changed.json().error,"COLLECTOR_PLACE_DETAIL_INPUT_FAILED");
  assert.doesNotMatch(changed.bytes.toString(),/private|leaseToken|bookingResult|[A-Z]:\\/);
});

test("expired leases and hardlinked staged inputs do not expose a reuse payload",async t=>{
  const f=await fixture(t), submitted=await f.broker.submit(submission()),job=await f.claim();
  const file=path.join(f.dataDir,"collector","place-detail-inputs",`${submitted.id}.json`);
  await fs.link(file,file+".link");
  assert.equal((await f.request(`/jobs/${job.id}/place-detail-reuse`,{workerId:WORKER,leaseToken:job.leaseToken})).status,503);
  f.advance(60001);
  assert.notEqual((await f.request(`/jobs/${job.id}/place-detail-reuse`,{workerId:WORKER,leaseToken:job.leaseToken})).status,200);
});

test("present invalid inputs fail closed and remote environment paths remain forbidden",async t=>{
  const f=await fixture(t);
  for(const value of [null,{sha256:"a".repeat(64),bytes:10},{scope:{...scope,adults:3},entries:[]}]) {
    await assert.rejects(f.broker.submit(submission(value)),{code:"COLLECTOR_INVALID_CONTEXT"});
  }
  const unsafe=submission();unsafe.env.COLLECTOR_PLACE_DETAIL_REUSE_FILE="C:/private/file.json";
  await assert.rejects(f.broker.submit(unsafe),{code:"COLLECTOR_INVALID_ENV"});
});

test("worker stages verified input in its own config before spawn; corrupted downloads cannot spawn",async t=>{
  for(const mode of ["valid","hash","length","schema","declaredLength","brokenStream"]) {
    const f=await fixture(t);await f.broker.submit(submission());const job=await f.claim();
    let spawned=0,seen=null;
    const options=workerOptions({}, {enabled:true,serverUrl:"https://collector.fixture",token:TOKEN,workerId:WORKER,workerKey:"manual",cwd:ROOT,
      workDir:path.join(f.dir,"worker"),requestTimeoutMs:1000,heartbeatTimeoutMs:200,heartbeatAttempts:1,
      fetchImpl:async(url,init)=>{
        const route=new URL(url).pathname.slice("/api/collector-worker".length);
        const r=await f.request(route,JSON.parse(init.body));
        if(route.endsWith("/place-detail-reuse")&&r.status===200){
          let bytes=r.bytes;
          if(mode==="hash")bytes=Buffer.from(bytes.toString().replace('"adults":2','"adults":3'));
          if(mode==="length")bytes=Buffer.concat([bytes,Buffer.from(" ")]);
          if(mode==="schema"){bytes=Buffer.from(JSON.stringify({scope:{...scope,adults:3},entries:[]}));job.context.placeDetailReuse={bytes:bytes.length,sha256:sha(bytes)};}
          if(mode==="brokenStream")return new Response(new ReadableStream({start(controller){controller.enqueue(bytes.subarray(0,10));controller.error(Error("fixture stream stopped"));}}),{status:200});
          return new Response(bytes,{status:200,headers:mode==="declaredLength"?{"content-length":String(bytes.length+1)}:{}});
        }
        return new Response(r.bytes,{status:r.status,headers:r.headers});
      },
      spawnImpl:(_command,_args,opts)=>{
        spawned++;seen=opts.env.COLLECTOR_PLACE_DETAIL_REUSE_FILE;
        assert.equal(path.basename(seen),"place-detail-reuse-input-v1.json");assert.equal(path.basename(path.dirname(seen)),"config");
        assert.ok(path.resolve(seen).startsWith(path.resolve(f.dir,"worker")+path.sep));
        const content=sync.readFileSync(seen);assert.equal(sha(content),job.context.placeDetailReuse.sha256);
        assert.deepEqual(validatePlaceDetailInput(JSON.parse(content),scope),detailInput());
        if(process.platform!=="win32")assert.equal(sync.statSync(seen).mode&0o777,0o600);
        throw Error("fixture deliberately ends before any provider process");
      },
    });
    const result=await runJob(job,options);
    assert.equal(result.status,"failed");assert.equal(spawned,mode==="valid"?1:0);
    if(mode!=="valid") {
      assert.equal(result.code,"COLLECTOR_PLACE_DETAIL_INPUT_FAILED");
      assert.deepEqual(await fs.readdir(path.join(f.dir,"worker")),[]);
    }
    if(seen)assert.ok(sync.existsSync(seen));
  }
});

test("operating web stages source inputs privately and rejects invalid scope before spawn",async t=>{
  for(const valid of [true,false]) {
    const f=await fixture(t);let spawned=0;
    const api=createOperatingWebCollector({dataDir:f.dataDir,outputsDir:path.join(f.dataDir,"outputs"),root:ROOT,
      spawnImpl:(_command,_args,opts)=>{
        spawned++;const file=opts.env.COLLECTOR_PLACE_DETAIL_REUSE_FILE;
        assert.equal(path.basename(file),"place-detail-reuse-input-v1.json");assert.ok(file.startsWith(path.join(f.dataDir,"collector-web")+path.sep));
        assert.deepEqual(validatePlaceDetailInput(JSON.parse(sync.readFileSync(file,"utf8")),scope),detailInput());
        throw Error("fixture deliberately ends before any provider process");
      }});
    await assert.rejects(api.run({keyword:"가평글램핑",env:{...env,COLLECTOR_PLACE_DETAIL_REUSE_FILE:"C:/must-not-pass-through"},
      payload:{trigger:"scheduled",workerKey:"web",scheduledCollection:true},context:{historicalBookingBusinesses:[],placeDetailReuse:valid?detailInput():null}}));
    assert.equal(spawned,valid?1:0);
  }
});

test("only the fixed compressed detail artifact is accepted and its compressed byte cap stays narrow",async t=>{
  const f=await fixture(t);await f.broker.submit(submission());const job=await f.claim();
  const data=Buffer.from("fixture compressed artifact bytes"),headers={"content-length":String(data.length),"x-content-sha256":sha(data),"x-collector-worker":WORKER,"x-collector-lease":job.leaseToken};
  const fixed=await f.request(`/jobs/${job.id}/files?path=${PLACE_DETAIL_ARTIFACT}`,data,{method:"PUT",headers});assert.equal(fixed.status,200);
  for(const name of ["arbitrary.json.gz",`nested/${PLACE_DETAIL_ARTIFACT}`]) {
    assert.equal((await f.request(`/jobs/${job.id}/files?path=${name}`,data,{method:"PUT",headers})).status,400);
  }
  assert.equal((await f.request(`/jobs/${job.id}/files?path=${PLACE_DETAIL_ARTIFACT}`,data,{method:"PUT",headers:{...headers,"content-length":String(MAX_PLACE_DETAIL_FILE_BYTES+1)}})).status,413);
});


function publicationBundle(job, {mode="normal", web=false, directory}={}) {
  const e=job.env, runId=`fixture_${web?"web":"manual"}_${e.COLLECTOR_RUN_TOKEN}_glamping_${web?e.RUN_STAMP:"20261129_090200"}`;
  const donor=detailInput(1).entries[0], coverage=structuredClone(donor.bookingResult.collectionProductCoverage);
  const reused=["authorized","forged"].includes(mode), blocked=mode==="blocked";
  const manifest={schemaVersion:2,keyword:"가평글램핑",outputDir:directory?path.join(directory,runId):`/fixture/outputs/${runId}`,
    startedAt:"2026-11-29T01:00:00.000Z",collectedAt:"2026-11-29T01:01:00.000Z",webCollection:web,workerCollection:!web,
    workerKey:web?"web":"manual",trigger:"scheduled",scheduledCollection:true,jobId:job.id,
    collectorRunToken:e.COLLECTOR_RUN_TOKEN,collectorEngine:web?"operating-web-v2":"current-manual-v2",executionHost:{role:"operating_web"},
    checkIn:e.CHECK_IN,checkOut:e.CHECK_OUT,adults:e.ADULTS,searchMode:e.SEARCH_MODE,searchRegion:e.SEARCH_REGION,searchIntent:e.SEARCH_INTENT,searchScope:e.SEARCH_SCOPE,
    bookingRangeDays:e.BOOKING_RANGE_DAYS,bookingRangePlaceLimit:e.BOOKING_RANGE_PLACE_LIMIT,productMode:e.PRODUCT_MODE,dayUseMode:e.DAY_USE_MODE,
    collectionMode:e.COLLECTION_MODE,collectionPurpose:e.COLLECTION_PURPOSE,detailRankRanges:e.DETAIL_RANK_RANGES,sourceRole:e.SOURCE_ROLE,collectionSource:e.COLLECTION_SOURCE,
    files:["rows.csv"],detailJsonFiles:[],fileRoles:{overall:"rows.csv"},collectionProfileFlags:{collectBookingStock:true},naverAttemptedQueries:[{status:200}],
    requestPacing:{enabled:false,pacingEnabled:false,guardEnabled:true,minIntervalMs:0,maxConcurrentRequests:null,...(blocked?{stopped:true,blockedStatus:429,blockedCode:"NAVER_REQUEST_HTTP_429"}:{})},
    counts:{naverOverall:1,naverBookingStockEligible:1,naverBookingStockChecked:1,naverBookingStockSucceeded:1,naverOtaObservationChecked:1,naverOtaBlocked:0,naverOtaFailed:0,
      naverScheduleRequested:reused?0:30,naverScheduleSucceeded:reused?0:30,naverScheduleFailed:0,naverScheduleBlocked:0},
    productCoverage:{version:1,targets:reused?[]:[coverage],discovered:reused?0:1,eligible:reused?0:1,excluded:0,queried:reused?0:1,truncated:0},
    ...(reused?{naverPlaceDetailReuse:{version:1,freshBookingChecked:0,freshBookingSucceeded:0,reused:[{
      placeId:donor.placeId,observedAt:donor.observedAt,sourceRunId:mode==="forged"?"unauthorized_source_glamping_20261129_090000":donor.sourceRunId,
      workerKey:donor.workerKey,businessId:donor.bookingResult.bookingBusinessId,coverage}]}}:{})};
  const contents={"rows.csv":Buffer.from("name,count\nfixture,1\n")};
  if(!["missing","blocked"].includes(mode)) {
    const packed=gzipSync(Buffer.from(JSON.stringify(detailInput())));contents[PLACE_DETAIL_ARTIFACT]=packed;
    manifest.files.push(PLACE_DETAIL_ARTIFACT);manifest.fileRoles.naverPlaceDetails=PLACE_DETAIL_ARTIFACT;
    manifest.naverPlaceDetailArtifact={version:1,count:0,bytes:packed.length,sha256:sha(packed)};
  }
  contents["manifest.json"]=Buffer.from(JSON.stringify(manifest));
  return {manifest,runId,contents,files:Object.entries(contents).map(([path,bytes])=>({path,size:bytes.length,sha256:sha(bytes)}))};
}
async function uploadBundle(f,job,bundle) {
  for(const [name,bytes] of Object.entries(bundle.contents)) {
    const r=await f.request(`/jobs/${job.id}/files?path=${encodeURIComponent(name)}`,bytes,{method:"PUT",headers:{"x-collector-worker":WORKER,"x-collector-lease":job.leaseToken,"x-content-sha256":sha(bytes)}});
    assert.equal(r.status,200,JSON.stringify(r.json()));
  }
  return f.request(`/jobs/${job.id}/complete`,{workerId:WORKER,leaseToken:job.leaseToken,runId:bundle.runId,files:bundle.files});
}

test("broker authorizes consumption before publication, requires a V1 artifact, and preserves genuine blocks",async t=>{
  for(const mode of ["normal","authorized","forged","missing","blocked"]) {
    const f=await fixture(t);await f.broker.submit(submission(detailInput(1)));const job=await f.claim();
    const bundle=publicationBundle(job,{mode});const r=await uploadBundle(f,job,bundle);
    const accepted=["normal","authorized","blocked"].includes(mode);
    assert.equal(r.status,accepted?200:503,`${mode}: ${r.bytes.toString()}`);
    const output=path.join(f.dataDir,"outputs",bundle.runId),input=path.join(f.dataDir,"collector","place-detail-inputs",`${job.id}.json`);
    if(accepted) {
      assert.equal((await f.broker.getJob(job.id)).collectionQuality.status,mode==="blocked"?"blocked":"complete");
      assert.ok(sync.existsSync(path.join(output,"manifest.json")));assert.equal(sync.existsSync(input),false);
      const ledger=JSON.parse(await fs.readFile(path.join(f.dataDir,"collector","jobs.json"),"utf8"));assert.equal(ledger.jobs[0].placeDetailReuseProof,undefined);
    } else {
      assert.equal(r.json().error,"COLLECTION_PLACE_DETAIL_EVIDENCE_INVALID");assert.equal(sync.existsSync(output),false);assert.ok(sync.existsSync(input));
    }
  }
});

test("operating web validates authorized source proof before creating canonical output",async t=>{
  for(const mode of ["authorized","forged","missing","blocked"]) {
    const f=await fixture(t);let bundle,fixtureError;
    const api=createOperatingWebCollector({dataDir:f.dataDir,outputsDir:path.join(f.dataDir,"outputs"),root:ROOT,
      spawnImpl:(_command,_args,config)=>{
        const child=new EventEmitter();child.stdout=new PassThrough();child.stderr=new PassThrough();child.kill=()=>true;
        setImmediate(async()=>{try {
          bundle=publicationBundle({id:config.env.COLLECTOR_JOB_ID,env:config.env},{mode,web:true,directory:config.env.OUTPUTS_DIR});
          await fs.mkdir(bundle.manifest.outputDir);for(const [name,bytes] of Object.entries(bundle.contents))await fs.writeFile(path.join(bundle.manifest.outputDir,name),bytes);
          child.stdout.end();child.stderr.end();child.emit("close",0,null);
        } catch(error){fixtureError=error;child.emit("close",1,null);}});return child;
      }});
    const run=api.run({keyword:"가평글램핑",env:{...env},payload:{trigger:"scheduled",workerKey:"web",scheduledCollection:true},context:{historicalBookingBusinesses:[],placeDetailReuse:detailInput(1)}});
    if(["authorized","blocked"].includes(mode)) {
      const result=await run;assert.equal(result.collectionQuality.status,mode==="blocked"?"blocked":"complete");
      assert.ok(sync.existsSync(path.join(f.dataDir,"outputs",bundle.runId,"manifest.json")));
    } else {
      await assert.rejects(run,{code:"COLLECTION_PLACE_DETAIL_EVIDENCE_INVALID"});assert.equal(sync.existsSync(path.join(f.dataDir,"outputs",bundle.runId)),false);
    }
    assert.equal(fixtureError,undefined);
  }
});

test("private payload cleanup follows cancel/failure/restart while retaining compact recovery proof and result files",async t=>{
  for(const mode of ["cancel","fail","restart"]) {
    const f=await fixture(t),submitted=await f.broker.submit(submission(detailInput(1))),file=path.join(f.dataDir,"collector","place-detail-inputs",`${submitted.id}.json`);
    const retained=path.join(f.dataDir,"collector","staging",submitted.id,"original.json");await fs.mkdir(path.dirname(retained),{recursive:true});await fs.writeFile(retained,"original artifact");
    if(mode==="cancel")await f.broker.cancel(submitted.id);
    if(mode==="fail") { const job=await f.claim();assert.equal((await f.request(`/jobs/${job.id}/fail`,{workerId:WORKER,leaseToken:job.leaseToken,code:"COLLECTOR_UPLOAD_FAILED"})).status,200); }
    if(mode==="restart")await createCollectorBroker({dataDir:f.dataDir,token:TOKEN,workerId:WORKER,workerKey:"manual"}).initialize();
    assert.equal(sync.existsSync(file),false);assert.equal(await fs.readFile(retained,"utf8"),"original artifact");
    const saved=JSON.parse(await fs.readFile(path.join(f.dataDir,"collector","jobs.json"),"utf8")).jobs[0];
    assert.equal(Boolean(saved.placeDetailReuseProof),mode!=="cancel");assert.equal(saved.context,undefined);
    if(saved.placeDetailReuseProof)assert.doesNotMatch(JSON.stringify(saved.placeDetailReuseProof),/itemDetails|productDetails|weekly/);
  }
});

for(const encoding of ["identity","gzip","br","deflate","gzip-corrupt","gzip-excess","unsupported","429"]){
  test("Pocheon 20-day empty first input over actual HTTP: "+encoding,async t=>{
    const f=await fixture(t);
    const opts={...scope,checkIn:"2026-12-23",checkOut:"2027-01-11",bookingRangeDays:20,detailRankRanges:"1-10"};
    const input={scope:opts,entries:[]};
    const data=submission(input);
    data.keyword="포천글램핑";
    Object.assign(data.env,{CHECK_IN:opts.checkIn,CHECK_OUT:opts.checkOut,BOOKING_RANGE_DAYS:"20",DETAIL_RANK_RANGES:"1-10",BOOKING_RANGE_PLACE_LIMIT:"10"});
    data.payload.scheduleOccurrenceId="rotation_2026-12-23_1";
    data.payload.clientRequestId=data.payload.scheduleOccurrenceId;
    await f.broker.submit(data);
    const job=await f.claim();
    const zlib=require("node:zlib");
    let reads=0, spawned=0, stored,events=[];
    const server=require("node:http").createServer(async(req,res)=>{
      const body=[];for await(const chunk of req)body.push(chunk);
      const r=await f.request(req.url.slice("/api/collector-worker".length),Buffer.concat(body),{headers:req.headers});
      if(!req.url.endsWith("/place-detail-reuse")||r.status!==200){res.writeHead(r.status,r.headers);res.end(r.bytes);return;}
      reads++;
      if(encoding==="429"){res.writeHead(429);res.end("sensitive fixture");return;}
      let raw=r.bytes;
      if(encoding==="gzip-corrupt")raw=Buffer.from(raw.toString().replace("2027","2028"));
      if(encoding==="gzip-excess")raw=Buffer.concat([raw,Buffer.alloc(500)]);
      const format=encoding.split("-")[0];
      const wire=({gzip:zlib.gzipSync,br:zlib.brotliCompressSync,deflate:zlib.deflateSync}[format]||Buffer.from)(raw);
      res.writeHead(200,{...r.headers,"Content-Length":wire.length,...(format==="identity"?{}:{"Content-Encoding":format})});
      res.end(wire);
    });
    await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
    t.after(()=>server.close());
    const result=await runJob(job,workerOptions({}, {enabled:true,serverUrl:"http://127.0.0.1:"+server.address().port,allowLocalHttp:true,
      token:TOKEN,workerId:WORKER,workerKey:"manual",cwd:ROOT,workDir:path.join(f.dir,"worker"),
      logger:event=>events.push(event),spawnImpl:(_cmd,_args,o)=>{
        spawned++;stored=sync.readFileSync(o.env.COLLECTOR_PLACE_DETAIL_REUSE_FILE);throw Error("stop before provider");
      }}));
    const valid=["identity","gzip","br","deflate"].includes(encoding);
    assert.equal(reads,1);assert.equal(spawned,valid?1:0);
    if(valid)assert.equal(sha(stored),job.context.placeDetailReuse.sha256);
    else assert.equal(result.code,"COLLECTOR_PLACE_DETAIL_INPUT_FAILED");
    const diag=events.find(e=>e.event==="collector_detail_input");
    assert.equal(diag.phase,valid?"verified":encoding==="429"?"response":encoding==="unsupported"?"encoding":encoding==="gzip-corrupt"?"digest":"stream");
    if(valid && encoding!=="identity"){assert.notEqual(diag.wire,diag.expected);assert.equal(diag.decoded,diag.expected);}
    assert.doesNotMatch(JSON.stringify(events),/fixture|leaseToken|Bearer|2026-12-23/);
  });
}

test("only a single released input failure before the first heartbeat is retryable",async t=>{
  for(const acknowledged of [false,true]){
    const f=await fixture(t), data=submission(), id="rotation_2026-11-29_1";
    data.payload.scheduleOccurrenceId=id;
    await f.broker.submit(data);
    const job=await f.claim(), credential={workerId:WORKER,leaseToken:job.leaseToken};
    const slot={id,keyword:data.keyword,workerKey:"manual",acceptedAt:"2026-11-29T00:00:00.000Z",finishedAt:"2026-11-29T00:03:00.000Z"};
    if(acknowledged)assert.equal((await f.request(`/jobs/${job.id}/heartbeat`,credential)).status,200);
    assert.equal((await f.request(`/jobs/${job.id}/fail`,{...credential,code:"COLLECTOR_PLACE_DETAIL_INPUT_FAILED"})).status,200);
    const restarted=createCollectorBroker({dataDir:f.dataDir,token:TOKEN,workerId:WORKER,workerKey:"manual"});
    await restarted.initialize();
    assert.equal(await restarted.verifiedInputFailure(slot,scope),false);
    await restarted.resetHalt();
    assert.equal(await restarted.verifiedInputFailure(slot,scope),!acknowledged);
    assert.equal(await restarted.verifiedInputFailure(slot,{...scope,adults:3}),false);
    await restarted.submit(data);
    assert.equal(await restarted.verifiedInputFailure(slot,scope),false);
  }
});

for (const blockedAtProvider of [true,false]) test("BG first input: paused operator retry through real dedup and broker after legacy denial, restricted="+blockedAtProvider,async t=>{
  let s;t.after(()=>s?.close());
  const f=await fixture(t);
  let at=Date.parse("2026-12-23T01:00:12.136Z"), launched=0, approved=false, legacy=false;
  const now=()=>new Date(at), boot=()=>require("./collection_reuse.cjs").createCollectionReuse({dataDir:f.dataDir,outputsDir:path.join(f.dataDir,"outputs"),now});
  f.advance(at-Date.parse("2026-11-29T00:02:00Z"));
  let reuse=boot();
  const {createCollectionRotationScheduler,defaultConfig}=require("./collection_rotation_scheduler.cjs");
  const {DatabaseSync}=require("node:sqlite");
  const inputError="COLLECTOR_PLACE_DETAIL_INPUT_FAILED";
  const scheduler=()=>createCollectionRotationScheduler({dataDir:f.dataDir,now,getFreeBytes:async()=>1e9,
    getWorkerState:async key=>key==="manual"?{ready:true,...await f.broker.status()}:{ready:true},
    verifyInputFailure:(slot,s)=>f.broker.verifiedInputFailure(slot,s),
    inputRetryDbComplete:async slot=>approved&&slot.runId==="fresh_manual_verified",
    executeSlot:async(payload,_slot,proof)=>{
      const request={...payload,rotationCollection:true,searchIntent:"typed_lodging",searchRegion:"포천",searchScope:"lodging_type:글램핑"};
      return reuse.run(request,async()=>{
        const input={scope:placeDetailScope(request),entries:[]};
        const item=submission(input);
        item.payload=request;
        item.keyword=request.keyword;
        Object.assign(item.env,{CHECK_IN:request.checkIn,CHECK_OUT:request.checkOut,BOOKING_RANGE_DAYS:"20",DETAIL_RANK_RANGES:"1-10",BOOKING_RANGE_PLACE_LIMIT:"10"});
        const submitted=await f.broker.submit(item);
        const job=await f.claim();assert.equal(job.id,submitted.id);
        const creds={workerId:WORKER,leaseToken:job.leaseToken};
        if(!proof){
          await f.request(`/jobs/${job.id}/fail`,{...creds,code:inputError});
          throw Object.assign(Error(inputError),{code:inputError});
        }
        const response=await f.request(`/jobs/${job.id}/place-detail-reuse`,creds);
        assert.equal(response.status,200);assert.equal(sha(response.bytes),job.context.placeDetailReuse.sha256);
        assert.equal((await f.request(`/jobs/${job.id}/heartbeat`,creds)).status,200);
        launched++;
        if(blockedAtProvider)throw Object.assign(Error("HTTP 429"),{statusCode:429});
        return {runId:"fresh_manual_verified",collectionQuality:{status:"complete"}};
      },legacy?undefined:proof);
    }
  });
  s=scheduler();
  const config=defaultConfig(now());
  await s.updateConfig({...config,firstDate:"2026-12-23",time:"10:00",keywordIntervalMinutes:120,
    workers:[{workerKey:"manual",dailyLimit:3},{workerKey:"web",dailyLimit:2}],
    keywords:["포천글램핑","경남글램핑","서울근교글램핑","경주글램핑","대전글램핑"],
    collection:{...config.collection,bookingDays:20,detailRankRanges:"1-10"}},{startKeyword:"포천글램핑"});
  at=Date.parse("2026-12-23T00:00:00Z");await s.setEnabled(true);
  at=Date.parse("2026-12-23T01:00:12.136Z");await s.tick();
  assert.equal(s.status().reason,inputError);
  const slotId="rotation_2026-12-23_1";
  const run=async()=>{
    const request={slotId,failedAt:s.status().inputRetry.failedAt,confirm:"retry-input-once"};
    await s.retryInput(request);
    for(let n=0;n<100&&s.status().active;n++)await new Promise(done=>setTimeout(done,10));
    assert.equal(s.status().active,false);assert.equal(s.isEnabled(),false);
    await assert.rejects(s.retryInput(request));assert.equal(s.status().todayItems.filter(r=>r.status==="paused").length,4);
  };
  await f.broker.resetHalt();
  at+=3600000;f.advance(3600000);legacy=true;await run();
  assert.equal(s.status().reason,"COLLECTION_REVIEW_REQUIRED");assert.equal(launched,0);
  s.close();s=scheduler();reuse=boot();at+=600000;f.advance(600000);legacy=false;await run();
  assert.equal(launched,1);assert.equal(s.status().inputRetry,null);
  const db=new DatabaseSync(s.storePath,{readOnly:true});
  try{
    for(const [table,key,code] of [["rotation_input_retries","previous_row_json",inputError],["rotation_input_review_stops","review_row_json","COLLECTION_REVIEW_REQUIRED"]]){
      assert.equal(JSON.parse(db.prepare("SELECT * FROM "+table).get()[key]).error_code,code);
    }
  }finally{db.close();}
  const rows=JSON.parse(await fs.readFile(path.join(f.dataDir,"history/collection-reuse.json"),"utf8")).entries;
  assert.equal(rows.length,2);assert.equal(rows[0].errorCode,inputError);assert.equal(rows[1].previousInputRowId,rows[0].id);
  if(blockedAtProvider){assert.equal(s.status().todayItems[0].status,"blocked");return;}
  await assert.rejects(s.setEnabled(true),{code:"ROTATION_RETRY_DB_REQUIRED"});
  approved=true;const state=await s.setEnabled(true);
  assert.equal(state.todayItems.filter(r=>r.status==="queued").length,4);
  assert.equal(state.todayItems[0].runId,"fresh_manual_verified");
});
