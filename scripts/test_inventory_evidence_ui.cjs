"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const {applyInventoryEvidence} = require("./inventory_estimation.cjs");
const mint = applyInventoryEvidence(require("./fixtures/mint_20260920.cjs"));
const source = fs.readFileSync(path.join(__dirname,"../web/app.js"),"utf8");
const names = ["inventoryAssessment","roomCapacityPresentation","roomCapacityReviewPresentation","roomCapacityWarningBadgeHtml","roomCapacityWarningNoteHtml","roomCapacityValueHtml","roomCapacityReviewHtml","adminDbRoomCapacityPresentation","adminDbSelectedMetricCard","manualCorrectionRoomSegments","cleanManualCorrectionSegment","manualCorrectionSegmentHasValue","sheetInventorySummary","sheetBookingQuantityBasis","sheetCollectionStatusPanel","inventorySourceHtml","sheetDisclosure","escapeHtml","fmtNumber","fmtWon","fmtRate","weeklyRows","salesStats","bookingGraphRows","bookingQuantityBreakdown","bookingEvidenceLegend","bookingEvidenceSplit","bookingEvidenceChips","sheetBookingRevenueBreakdown","sheetRowsForBooking","dateRow","miniBars","itemRevenueStats","projectedRevenueFields","finiteNumber","optionalNumber","parseDate","monthDay","isoAddDays","normalizeMonthDayLabel","bookingRangeLabels","bookingDays"];
const context = vm.createContext({state:{data:{run:{checkIn:"2026-09-20",checkOut:"2026-10-20",bookingRangeDays:31}}},DEFAULT_BOOKING_DAYS:31,B2B_MY_LODGE_SEGMENT_LIMIT:8,isAdminRole:()=>true});
names.push("roomCapacityCompositionNoticeHtml", "collectionProductKind", "dayUseCollectionPresentation", "collectionLodgingPresentation", "offlineSoldForTotal", "activeManualCorrection", "manualCorrectionHasBasis");
for (const name of names) {
  const declaration = source.match(new RegExp(`^function ${name}\\([^]*?^}`,"m"))?.[0];
  assert.ok(declaration, name);
  vm.runInContext(declaration, context);
}
const stats = context.salesStats(mint);
const chart = context.bookingGraphRows(mint);
assert.equal(stats.supply,27 * 31,"The observed maximum, not the public room description, stays in every date's denominator");
assert.equal(chart.reduce((n,r)=>n+r.total,0),stats.supply,"List and detail must share a denominator");
assert.equal(chart.reduce((n,r)=>n+r.sold,0),stats.sold);
assert.equal(stats.rawSold,151,"Observed Naver bookings remain independently visible");
assert.equal(stats.sharedDayUseExcluded,3);
assert.equal(stats.sold,569,"Fixed room capacity includes inferred phone bookings but excludes three shared day-use blocks");
assert.equal(stats.phoneBookings,418);
assert.equal(mint.inventoryEvidence.lodging.publicRevenue,35699000);
assert.equal(context.itemRevenueStats(mint).adjustedRevenue,mint.inventoryEvidence.lodging.revenue);
assert.equal(context.itemRevenueStats(mint,"day").adjustedRevenue,297000);
assert.equal(context.salesStats(mint,"day").sold,3);
assert.equal(context.weeklyRows(mint,"day").filter(r=>r.rawTotal===0).length,4,"Zero public-stock days must remain inspectable with the fixed denominator");
const missing = {...mint,inventoryEvidence:{...mint.inventoryEvidence,lodging:{...mint.inventoryEvidence.lodging,rows:mint.inventoryEvidence.lodging.rows.slice(1)}}};
assert.equal(context.bookingGraphRows(missing)[0].missing,true,"Uncollected dates are not zero-booking observations");
const conflictItem = applyInventoryEvidence({weeklyProductDetails:[{date:"2026-09-20",stock:0,bookingCount:2,price:100000}]});
assert.ok(Number.isNaN(context.salesStats(conflictItem).rate),"Conflicting stock/booking data must not become 100 percent");
assert.ok(Number.isNaN(context.weeklyRows(conflictItem)[0].rate));
assert.ok(Number.isNaN(context.bookingGraphRows(conflictItem)[0].rate));
assert.equal(context.roomCapacityPresentation(mint).count,27);
assert.equal(context.roomCapacityPresentation(mint).physicalCount,28);
assert.equal(context.roomCapacityPresentation(mint).estimated,true,"The fixed maximum remains a calculation basis while physical evidence stays separate");
assert.equal(context.roomCapacityPresentation({...mint,companyManualCorrection:{lodgingBasisTotal:26}}).count,26,"Active DB correction takes precedence over both observation and public room references");
assert.equal(context.roomCapacityPresentation({...mint,companyManualCorrection:{lodgingBasisTotal:26}}).operatingCount,26);
assert.equal(context.roomCapacityPresentation({...mint,companyManualCorrection:{active:false,lodgingBasisTotal:26}}).operatingCount,null);
assert.equal(context.roomCapacityPresentation({...mint,companyManualCorrection:{active:false,lodgingBasisTotal:26}}).count,27);
const example = {
  inventoryEvidence: {version:2,physicalRooms:{count:null},lodging:{
    total:246,sold:68,status:"observed",complete:true,
    rows:Array.from({length:31},(_,i)=>({date:new Date(Date.UTC(2026,8,20+i)).toISOString().slice(0,10),rawTotal:i===0?6:8,total:i===0?6:8}))
  }}
};
assert.equal(context.roomCapacityPresentation(example).count,8,"Use the largest observed daily lodging quantity as the displayed estimate");
assert.equal(context.roomCapacityPresentation(example).physicalCount,null,"An observed maximum does not become verified physical capacity");
assert.equal(context.roomCapacityPresentation(example).estimated,true);
assert.equal(context.roomCapacityPresentation(example).minimum,6);
assert.equal(context.roomCapacityPresentation(example).maximum,8);
assert.equal(context.roomCapacityPresentation(example).dailyText,"6~8실 / 일");
const correctedSegments = {...example,companyManualCorrection:{active:true,roomSegments:[{type:"스탠다드",count:4},{type:"디럭스",roomCount:2},{type:"미입력"},{type:"잘못된 수량",count:-8}]}};
const segmentCapacity = context.roomCapacityPresentation(correctedSegments);
assert.equal(segmentCapacity.count,6,"Legacy evidence uses the active DB room-type count sum before the observed maximum");
assert.equal(segmentCapacity.physicalCount,null,"DB room counts remain distinct from public reference metadata");
assert.equal(segmentCapacity.estimated,false);
assert.equal(segmentCapacity.sourceLabel,"DB 보정");
assert.match(context.sheetInventorySummary(correctedSegments),/<strong>6실<\/strong><small>DB 보정/);
assert.equal(context.roomCapacityPresentation({...correctedSegments,companyManualCorrection:{...correctedSegments.companyManualCorrection,lodgingBasisTotal:3}}).count,3,"An explicit DB total takes precedence over room-type sums");
const legacySegmentItem = {weeklyReservationRateDetail:"9/20 20%(2/10)",companyManualCorrection:correctedSegments.companyManualCorrection};
assert.equal(context.roomCapacityPresentation(legacySegmentItem).count,6,"DB room-type correction also applies without inventory evidence or raw products");
assert.equal(context.roomCapacityPresentation({...legacySegmentItem,manualLodgingBasisTotal:99,companyManualCorrection:{...correctedSegments.companyManualCorrection,active:false}}).count,10,"Inactive segment correction must not revive stale manual aliases");
assert.equal(context.roomCapacityPresentation({...legacySegmentItem,manualLodgingBasisTotal:99,companyManualCorrection:{}}).count,10,"Cleared correction must not revive stale manual aliases");
assert.equal(context.roomCapacityPresentation({...example,companyManualCorrection:{roomSegments:[{type:"수량 미입력"}]}}).count,8,"Room types without valid counts do not establish DB capacity");
const operating = context.roomCapacityPresentation({...example,companyManualCorrection:{lodgingBasisTotal:26}});
assert.equal(operating.count,26,"DB correction takes precedence even on a legacy evidence record");
assert.equal(operating.physicalCount,null);
assert.equal(operating.operatingCount,26);
assert.equal(operating.estimated,false);
assert.equal(operating.sourceLabel,"DB 보정");
const exampleHtml = context.sheetInventorySummary(example);
assert.match(exampleHtml,/<span>객실 총량<\/span><strong>8실<\/strong>/);
assert.match(exampleHtml,/최대 관측\(추정\)/);
assert.match(exampleHtml,/<span>31일 예약 합계<\/span><strong>68객실<\/strong>/);
assert.match(exampleHtml,/숙박 31\/31일 조회 · 예약 비율 28%/);
assert.equal(context.salesStats(example).rate,68/246,"The room estimate must not change the period booking-rate denominator");
assert.doesNotMatch(exampleHtml,/<strong>68 \/ 246<\/strong>/);
assert.match(exampleHtml,/246은 날짜별 공개 수량의 합계/);
const allMissing = {...example,inventoryEvidence:{...example.inventoryEvidence,lodging:{...example.inventoryEvidence.lodging,status:"missing",rows:[{missing:true,total:0}]}}};
assert.equal(context.roomCapacityPresentation(allMissing).maximum,null,"Missing dates are not zero capacity");
assert.equal(context.roomCapacityPresentation(allMissing).count,null);
assert.equal(context.roomCapacityPresentation(allMissing).estimated,false);
assert.equal(context.roomCapacityPresentation(conflictItem).maximum,0,"Conflicting reservations must not inflate public room stock");
assert.equal(context.roomCapacityPresentation(conflictItem).count,null,"A zero observed quantity does not become a positive room estimate");
assert.equal(context.roomCapacityPresentation(conflictItem).estimated,false);

const withLodgingRows = (rows, additions = {}) => ({...example,inventoryEvidence:{...example.inventoryEvidence,...additions,lodging:{...example.inventoryEvidence.lodging,rows}}});
const periodOnly = context.roomCapacityPresentation(withLodgingRows([]));
assert.equal(periodOnly.count,null,"Never reverse-calculate room capacity from 246 room-nights / 31 days");
assert.equal(periodOnly.maximum,null);
assert.equal(periodOnly.estimated,false);
const allZero = context.roomCapacityPresentation(withLodgingRows([{rawTotal:0,total:0},{rawTotal:0,total:0}]));
assert.equal(allZero.count,null);
assert.equal(allZero.maximum,0,"Keep zero as a valid observed range endpoint");
assert.equal(allZero.dailyText,"0실 / 일");
assert.equal(allZero.estimated,false);

const rawPriority = context.roomCapacityPresentation(withLodgingRows([
  {rawTotal:6,total:60}, {rawTotal:8,total:80}, {missing:true,rawTotal:999,total:999}
],{dayUse:{rows:[{rawTotal:1000,total:1000}],total:1000}}));
assert.equal(rawPriority.count,8,"Prefer raw lodging stock; ignore inferred totals, missing dates and day-use capacity");
assert.equal(rawPriority.maximum,8);
assert.equal(context.roomCapacityPresentation(withLodgingRows([{total:7},{rawTotal:null,total:9}])).count,9,"Use daily total only when rawTotal is absent");
const verified = context.roomCapacityPresentation(withLodgingRows([{rawTotal:40,total:40}],{physicalRooms:{count:28}}));
assert.equal(verified.count,40,"A public room description remains reference-only even on legacy evidence");
assert.equal(verified.physicalCount,28);
assert.equal(verified.maximum,40,"Keep the observed range separate from the displayed physical count");
assert.equal(verified.estimated,true);
const referenceOnly = withLodgingRows([],{physicalRooms:{count:28}});
assert.equal(context.roomCapacityPresentation(referenceOnly).count,null,"A public description alone never establishes room capacity");
assert.match(context.sheetInventorySummary(referenceOnly),/객실 안내 참고/);
assert.doesNotMatch(context.sheetInventorySummary(referenceOnly),/직접 확인한 객실 수를 우선|확인된 객실 수/);
const legacyFixedTotal = withLodgingRows([{total:28,available:20,publicBookings:1}],{
  version:3,physicalRooms:{count:28}
});
legacyFixedTotal.inventoryEvidence.lodging.operatingTotal = 28;
const unknownLegacyCapacity = context.roomCapacityPresentation(legacyFixedTotal);
assert.equal(unknownLegacyCapacity.count,null,"A v3 derived total without raw stock cannot become an observed capacity");
assert.equal(unknownLegacyCapacity.dailyText,"공개 수량 미확인");
assert.match(context.sheetInventorySummary(legacyFixedTotal),/<span>객실 총량<\/span><strong>확인 전<\/strong>/);
assert.match(context.sheetInventorySummary(legacyFixedTotal),/객실 안내 참고/);
const legacyObservedMaximum = {...legacyFixedTotal,inventoryEvidence:{...legacyFixedTotal.inventoryEvidence,lodging:{...legacyFixedTotal.inventoryEvidence.lodging,observedMaximum:21}}};
assert.equal(context.roomCapacityPresentation(legacyObservedMaximum).count,21,"Trust a preserved observed maximum separately from guide-derived daily totals");
assert.equal(context.roomCapacityPresentation(legacyObservedMaximum).dailyText,"공개 수량 미확인");

const historicalMaximum = withLodgingRows([{rawTotal:8,total:8}],{
  version:4,capacityBasis:{source:"observed_maximum",count:12,observedMaximum:12,currentObservedMaximum:8}
});
assert.equal(context.roomCapacityPresentation(historicalMaximum).count,12,"Preserve the same company's historical maximum from server evidence");
assert.equal(context.roomCapacityPresentation(historicalMaximum).maximum,8,"Current public daily range remains independent");
const metadataCorrection = withLodgingRows([{rawTotal:40,total:40}],{
  version:4,capacityBasis:{source:"db_correction",count:26,observedMaximum:40,currentObservedMaximum:40}
});
assert.equal(context.roomCapacityPresentation(metadataCorrection).count,26);
assert.match(context.sheetInventorySummary(metadataCorrection),/DB 보정/);
assert.equal(context.roomCapacityPresentation({...metadataCorrection,companyManualCorrection:{active:false,lodgingBasisTotal:26}}).count,40,"Inactive correction cannot keep an old DB capacity label or value");
const canonicalReference = withLodgingRows([{rawTotal:40,total:40}],{
  version:4,roomGuideReference:{count:28},physicalRooms:{count:900}
});
assert.equal(context.roomCapacityPresentation(canonicalReference).physicalCount,28,"Read canonical reference metadata before the compatibility alias");
assert.equal(context.roomCapacityPresentation(canonicalReference).count,40);
const reviewNeeded = withLodgingRows([{rawTotal:52,total:52}],{
  capacityReview:{required:true,threshold:40,message:"글램핑 객실 총량 40실 초과"}
});
assert.equal(context.roomCapacityPresentation(reviewNeeded).count,52,"Review flags must never cap the displayed total");
assert.match(context.sheetInventorySummary(reviewNeeded),/객실 수 검토 필요/);
assert.match(context.sheetInventorySummary(reviewNeeded),/글램핑 객실 총량 40실 초과/);
assert.equal(context.roomCapacityPresentation(withLodgingRows([{rawTotal:52,total:52}])).reviewRequired,false,"The UI does not infer glamping classification from a large total");
const maliciousReview = withLodgingRows([{rawTotal:52,total:52}],{capacityReview:{required:true,message:'<img src=x onerror=alert(1)>'}});
assert.doesNotMatch(context.sheetInventorySummary(maliciousReview),/<img src=x/);
const uncertainReview = {
  version:2,required:true,capacityUncertain:true,reviewed:false,basis:"observed_maximum",
  reasons:[
    {code:"duplicate_room_product_names",severity:"warning",scope:"composition",message:"같은 객실 이름의 상품이 겹칩니다."},
    {code:"product_targets_truncated",severity:"warning",scope:"capacity",message:"일부 상품의 수량을 확인하지 못했습니다."}
  ]
};
const uncertainItem = withLodgingRows([{rawTotal:52,total:52}],{capacityReview:uncertainReview});
const uncertainHtml = context.sheetInventorySummary(uncertainItem);
assert.match(uncertainHtml,/<strong>52실<\/strong><span class="room-capacity-warning"/);
assert.match(uncertainHtml,/aria-hidden="true">!<\/span>객실 수 검토 필요/);
assert.match(uncertainHtml,/같은 객실 이름의 상품이 겹칩니다/);
assert.doesNotMatch(uncertainHtml,/room-capacity-warning-note/, "Long room-composition reasons stay in the folded detail only");
assert.match(uncertainHtml,/<li>일부 상품의 수량을 확인하지 못했습니다\.<\/li>/);
assert.match(uncertainHtml,/수집 완료 여부와는 별도 검토/);
assert.equal(context.roomCapacityPresentation({...uncertainItem,companyManualCorrection:{lodgingBasisTotal:31}}).count,31);
assert.equal(context.roomCapacityPresentation({...uncertainItem,companyManualCorrection:{lodgingBasisTotal:31}}).reviewRequired,false,"An active DB total remains authoritative even with stale uncertain evidence");
const conflictReview = {required:true,reviewed:true,capacityUncertain:false,basis:"db_correction",reasons:[
  {code:"db_capacity_observation_conflict",severity:"warning",scope:"observation",message:"DB 검수값보다 수집 수량이 큽니다."},
  {code:"duplicate_room_product_names",severity:"info",scope:"composition",message:"동일 객실 상품을 참고해 주세요."}
]};
const dbReviewCapacity = context.adminDbRoomCapacityPresentation({company:{manualCorrection:{lodgingBasisTotal:31},inventory:{latest:{capacityReview:conflictReview,capacityBasis:{source:"db_correction",count:31}}}}});
assert.equal(dbReviewCapacity.count,31);
assert.equal(dbReviewCapacity.reviewRequired,false);
const dbReviewHtml = context.adminDbSelectedMetricCard({label:"현재 객실 기준",value:"31실",capacity:dbReviewCapacity,note:"관리자 보정값 우선"});
assert.match(dbReviewHtml,/<strong>31실<\/strong><span class="room-capacity-warning"/);
assert.match(dbReviewHtml,/수집 수량 확인/);
assert.doesNotMatch(dbReviewHtml,/객실 수 검토 필요/);
assert.match(context.roomCapacityReviewHtml(dbReviewCapacity),/DB 검수 객실 수는 그대로 적용/);
assert.match(context.roomCapacityReviewHtml(dbReviewCapacity),/동일 객실 상품을 참고/);
const infoReview = context.roomCapacityReviewPresentation({reviewed:true,required:false,capacityUncertain:false,reasons:conflictReview.reasons.slice(1)});
assert.equal(context.roomCapacityWarningBadgeHtml(infoReview),"");
assert.match(context.roomCapacityReviewHtml(infoReview),/객실 수 참고사항/);
const legacyMissingItem = {capacityReview:{required:true,message:"객실 수를 정할 자료가 부족합니다."}};
const missingCapacity = context.roomCapacityPresentation(legacyMissingItem);
assert.equal(missingCapacity.count,null,"No rows must never become zero physical rooms");
assert.equal(missingCapacity.reviewRequired,true,"Legacy top-level review metadata also marks missing evidence");
assert.match(context.roomCapacityValueHtml(missingCapacity),/<strong>확인 전<\/strong>/);
assert.match(context.roomCapacityWarningNoteHtml(missingCapacity),/자료가 부족/);
const maliciousReasons = context.roomCapacityReviewPresentation({required:true,capacityUncertain:true,reasons:[{scope:"capacity",severity:"warning",message:'<img src=x onerror=alert(1)>'}]});
assert.doesNotMatch(context.roomCapacityReviewHtml(maliciousReasons),/<img/);
assert.match(context.roomCapacityReviewHtml(maliciousReasons),/&lt;img/);
const smallerDbCapacity = applyInventoryEvidence({
  inventoryCapacityBaseline:{lodgingOverride:{count:5,source:"db_manual_correction"}},
  weeklyProductDetails:[{date:"2026-09-20",bizItemId:"db-room",saleType:"숙박",stock:10,bookingCount:9,price:100000}]
});
const smallerDbRow = context.sheetRowsForBooking(smallerDbCapacity)[0];
assert.equal(context.roomCapacityPresentation(smallerDbCapacity).count,5,"Keep an exact smaller DB count visible when public stock conflicts");
assert.equal(context.salesStats(smallerDbCapacity).phoneBookings,0);
assert.ok(Number.isNaN(context.salesStats(smallerDbCapacity).rate));
assert.ok(Number.isNaN(smallerDbRow.rate));
assert.match(context.sheetInventorySummary(smallerDbCapacity),/<strong>5실<\/strong>/);
assert.match(context.sheetInventorySummary(smallerDbCapacity),/<small>DB 보정/);
assert.match(context.sheetInventorySummary(smallerDbCapacity),/수집 수량 확인/);
assert.doesNotMatch(context.sheetInventorySummary(smallerDbCapacity),/객실 수 검토 필요/);
assert.match(context.dateRow(smallerDbRow),/DB 보정과 수집 수량 충돌/);
assert.match(context.dateRow(smallerDbRow),/예약 비율 확인 필요/);
assert.doesNotMatch(context.sheetInventorySummary(smallerDbCapacity),/180%/);
assert.doesNotMatch(context.dateRow(smallerDbRow),/180%/);

const shiftingProducts = applyInventoryEvidence({weeklyProductDetails:[
  {date:"2026-09-20",bizItemId:"room-a",saleType:"숙박",stock:8,bookingCount:0,price:100000},
  {date:"2026-09-20",bizItemId:"room-b",saleType:"숙박",stock:2,bookingCount:0,price:100000},
  {date:"2026-09-21",bizItemId:"room-a",saleType:"숙박",stock:3,bookingCount:0,price:100000},
  {date:"2026-09-21",bizItemId:"room-b",saleType:"숙박",stock:7,bookingCount:0,price:100000}
]});
const simultaneousMaximum = context.roomCapacityPresentation(shiftingProducts);
assert.equal(simultaneousMaximum.count,10,"Use max(8+2, 3+7)=10 from the same dates, never max(8,3)+max(2,7)=15 across products");
assert.equal(simultaneousMaximum.physicalCount,null);
assert.equal(simultaneousMaximum.estimated,true);

// Season regression: a lower public inventory must not shrink the total.
const season = applyInventoryEvidence({weeklyDays:2,weeklyProductDetails:[
  {date:"2026-09-20",bizItemId:"season",saleType:"숙박",stock:10,bookingCount:0,price:100000},
  {date:"2026-09-21",bizItemId:"season",saleType:"숙박",stock:3,bookingCount:3,price:100000}
]});
const seasonRows = context.sheetRowsForBooking(season);
assert.equal(context.roomCapacityPresentation(season).count,10);
assert.equal(context.salesStats(season).supply,20);
assert.equal(seasonRows[0].sold,0,"Zero public bookings with ten available rooms must stay zero bookings");
assert.equal(seasonRows[0].phoneBookings,0);
assert.equal(seasonRows[1].supply,10);
assert.equal(seasonRows[1].publicBookings,3);
assert.equal(seasonRows[1].phoneBookings,7);
assert.equal(seasonRows[1].sold,10);
assert.equal(seasonRows[1].rate,1);
const seasonDateHtml = context.dateRow(seasonRows[1]);
assert.match(seasonDateHtml,/예약 추정 10객실 \/ 객실 총량 10객실/);
assert.match(seasonDateHtml,/네이버 3객실 · 전화예약 추정 7객실/);
assert.doesNotMatch(seasonDateHtml,/과거 추정|예약 관측 10/);
assert.match(context.miniBars(season),/네이버 3실 · 전화예약 추정 7실/);
const seasonSummary = context.sheetInventorySummary(season);
assert.match(seasonSummary,/최대 관측\(추정\) · 날짜별 고정/);
assert.match(seasonSummary,/네이버 3객실 · 전화예약 추정 7객실/);
assert.match(seasonSummary,/10객실 ÷ 기간 공급 합계 20객실 = 50%/);
assert.match(seasonSummary,/예약 가능한 객실의 예약 수량이 0인 경우는 전화예약으로 더하지 않습니다/);
const seasonCollectionStatus = context.sheetCollectionStatusPanel(season);
assert.match(seasonCollectionStatus,/예약 추정 보류 0객실/);
assert.doesNotMatch(seasonCollectionStatus,/판매 중지·기타 이용 불가 0건/);
assert.match(context.sheetCollectionStatusPanel(example),/판매 중지·기타 이용 불가 0건/,"The v2 label keeps its original meaning");

const sharedSeason = applyInventoryEvidence({...season,inventoryEvidence:undefined,weeklyProductDetails:[
  ...season.weeklyProductDetails,
  {date:"2026-09-20",bizItemId:"day",saleType:"데이유즈",stock:3,bookingCount:0,price:50000},
  {date:"2026-09-21",bizItemId:"day",saleType:"데이유즈",stock:3,bookingCount:2,price:50000}
]});
const sharedRows = context.sheetRowsForBooking(sharedSeason);
assert.equal(sharedRows[1].supply,10);
assert.equal(sharedRows[1].publicBookings,3,"Day-use blocks never erase direct lodging bookings");
assert.equal(sharedRows[1].phoneBookings,5);
assert.equal(sharedRows[1].sharedDayUseExcluded,2);
assert.equal(sharedRows[1].sold,8);
assert.equal(sharedRows[1].rate,0.8);
assert.equal(context.salesStats(sharedSeason,"day").sold,2);
assert.match(context.dateRow(sharedRows[1]),/당일 이용 차단 제외 2객실/);
const sharedSummary = context.sheetInventorySummary(sharedSeason);
assert.match(sharedSummary,/객실 공유 가정/);
assert.match(sharedSummary,/전화예약 추정 5객실 · 당일 이용 차단 제외 2객실/);
assert.match(sharedSummary,/당일 이용 차단 2객실은 숙박 예약 추정에서 제외/);

const closedSeason = applyInventoryEvidence({weeklyDays:2,weeklyProductDetails:[
  {date:"2026-09-20",bizItemId:"season",saleType:"숙박",stock:10,bookingCount:0,price:100000},
  {date:"2026-09-21",bizItemId:"season",saleType:"숙박",stock:10,bookingCount:0,open:false,price:100000}
]});
const closedRow = context.sheetRowsForBooking(closedSeason)[1];
assert.equal(closedRow.publicBookings,0);
assert.equal(closedRow.phoneBookings,10,"Unavailable stock is explicitly estimated instead of being presented as confirmed bookings");
assert.match(context.dateRow(closedRow),/네이버 0객실 · 전화예약 추정 10객실/);
const partialSeason = applyInventoryEvidence({weeklyDays:2,weeklyProductDetails:[
  {date:"2026-09-20",bizItemId:"a",saleType:"숙박",stock:5,bookingCount:0,price:100000},
  {date:"2026-09-20",bizItemId:"b",saleType:"숙박",stock:5,bookingCount:0,price:100000},
  {date:"2026-09-21",bizItemId:"a",saleType:"숙박",stock:3,bookingCount:1,price:100000}
]});
assert.equal(context.sheetRowsForBooking(partialSeason)[1].phoneBookings,0,"Missing products must not turn into telephone reservations");
assert.ok(Number.isNaN(context.sheetRowsForBooking(partialSeason)[1].rate));
assert.ok(Number.isNaN(context.weeklyRows(partialSeason)[1].rate));
assert.ok(Number.isNaN(context.salesStats(partialSeason).rate),"A partial period does not display an apparently complete booking rate");
console.log("inventory UI: fixed total, observed/phone split, available zero-booking rooms, shared day-use exclusion, closed dates and legacy compatibility passed");

// A normally observed block may be counted while day-use remains unqueried.
// Price coverage never changes the visible number of rooms, and missing responses
// remain visibly unknown instead of becoming zero sales.
const blockedFixture = {
  label: "9/25", estimated: true, supply: 10, sold: 5, publicBookings: 1, phoneBookings: 4,
  available: 5, rate: NaN, unit: "객실", partial: true, sharedDayUseIncomplete: true,
  explicitBlockedDayUseUnverified: true, phoneRevenue: 1036000, phoneMissingPriceBookings: 0,
  phoneFallbackBookings: 2, phoneFallbackRevenue: 518000
};
const blockedHtml = context.dateRow(blockedFixture);
assert.match(blockedHtml, /booking-evidence-chip booking-public">공개예약 1객실/);
assert.match(blockedHtml, /booking-evidence-chip booking-blocked">방막기 추정 4객실/);
assert.match(blockedHtml, /방막기 추정매출 104만원/);
assert.match(blockedHtml, /데이유즈 미확인 · 정상 관측 방막기만 추정/);
assert.match(blockedHtml, /다른 날짜 가격 참고 2객실/);
assert.match(blockedHtml, /class="booking-public" style="width:10%"/);
assert.match(blockedHtml, /class="booking-blocked" style="width:40%"/);
assert.doesNotMatch(blockedHtml, /정상응답|전화예약 추정 보류/);
const unpricedBlockedHtml = context.dateRow({...blockedFixture, phoneRevenue: 0, phoneMissingPriceBookings: 4, phoneFallbackBookings: 0});
assert.match(unpricedBlockedHtml, /방막기 추정 4객실/);
assert.match(unpricedBlockedHtml, /방막기 추정매출 가격 미확인/);
assert.doesNotMatch(unpricedBlockedHtml, /방막기 추정매출 0원/);
const missingBlockedHtml = context.dateRow({...blockedFixture, missing: true});
assert.match(missingBlockedHtml, /오류·차단·누락은 예약 0으로 계산하지 않음/);
assert.doesNotMatch(missingBlockedHtml, /공개예약 0객실|방막기 추정매출/);
const zeroHtml = context.dateRow({...blockedFixture, sold: 0, publicBookings: 0, phoneBookings: 0, available: 10, rate: 0, partial: false, sharedDayUseIncomplete: false});
assert.match(zeroHtml, /공개예약 0객실/);
assert.match(zeroHtml, /정상응답/);
const revenuePart = {publicBookings: 1, publicRevenue: 259000, phoneBookings: 4, phoneRevenue: 1036000,
  phoneFallbackBookings: 2, phoneFallbackRevenue: 518000, phoneMissingPriceBookings: 0,
  explicitBlockedDayUseUnverified: true, missingPriceSoldOut: 0};
const revenueSplit = context.sheetBookingRevenueBreakdown(revenuePart, true);
assert.match(revenueSplit, /공개예약 추정매출<\/span><strong>26만원/);
assert.match(revenueSplit, /방막기 추정매출<\/span><strong>104만원/);
assert.match(revenueSplit, /데이유즈 미확인 · 정상 관측 방막기 포함/);
assert.match(revenueSplit, /다른 날짜 가격 참고 2객실 · 52만원 포함/);
const unpricedSplit = context.sheetBookingRevenueBreakdown({...revenuePart, phoneRevenue: null, phoneMissingPriceBookings: 4, missingPriceSoldOut: 4}, true);
assert.match(unpricedSplit, /방막기 추정매출<\/span><strong>가격 미확인/);
assert.match(unpricedSplit, /4객실 · 수량에는 포함/);
assert.match(context.sheetBookingRevenueBreakdown(revenuePart, false), /수집 미확인/);
assert.match(context.bookingEvidenceLegend(), /공개예약/);
assert.match(context.bookingEvidenceLegend(), /방막기 추정/);
assert.match(context.miniBars(season), /booking-evidence-split/);
assert.match(context.miniBars(season), /--fill-h:0px/);
for (const name of ["sheetRevenuePanel", "revenueProductRowsHtml", "adminDbReferenceRecentRowHtml", "adminDbReferenceArchiveMetricsHtml"]) {
  const declaration = source.match(new RegExp(`^function ${name}\\([^]*?^}`, "m"))?.[0];
  assert.ok(declaration, name);
  vm.runInContext(declaration, context);
}
context.adminDbReferenceDateLabel = (value) => value;
context.preciseRevenueProfile = (item) => ({lodging: {revenue: item.inventoryEvidence.lodging.revenue},
  dayUse: {revenue: 0}, precision: {}, productRows: [], totalRevenue: item.inventoryEvidence.lodging.revenue});
const partialRevenuePart = {...revenuePart, status: "partial", complete: false, sold: 5, pricedSoldOut: 5, revenue: 1295000};
const partialRevenueHtml = context.sheetRevenuePanel({inventoryEvidence: {version: 4, lodging: partialRevenuePart}});
assert.match(partialRevenueHtml, /<span>전체<\/span><strong>130만원/);
assert.match(partialRevenueHtml, /방막기 추정매출<\/span><strong>104만원/);
assert.match(partialRevenueHtml, /데이유즈 유무 미확인/);
assert.match(partialRevenueHtml, /데이유즈 미확인/);
const whollyUnpricedHtml = context.sheetRevenuePanel({inventoryEvidence: {version: 4, lodging: {
  ...partialRevenuePart, pricedSoldOut: 0, missingPriceSoldOut: 5, phoneMissingPriceBookings: 4, publicRevenue: 0, phoneRevenue: 0, revenue: 0
}}});
assert.match(whollyUnpricedHtml, /<span>전체<\/span><strong>가격 미확인/);
assert.doesNotMatch(whollyUnpricedHtml, /<span>전체<\/span><strong>0원/);
const historyHtml = context.adminDbReferenceRecentRowHtml({date: "2026-09-25", ...revenuePart, estimatedRevenue: 1295000});
assert.match(historyHtml, /방막기 4객실 · 104만원 · 데이유즈 미확인/);
const archiveHtml = context.adminDbReferenceArchiveMetricsHtml({...revenuePart, observedDays: 1, estimatedRevenue: 1295000});
assert.match(archiveHtml, /방막기 4객실·박 · 104만원/);
console.log("inventory UI: public/block colors, partial day-use blocks, price references, missing-price counts and response-zero distinction passed");

// Presentation-only regressions: metadata describes the requested scope, while
// actual responses determine whether zero is a normal observed quantity.
context.state.data.run = {checkIn:"2026-09-20",checkOut:"2026-10-03",bookingRangeDays:14,collectionPurpose:"revenue_detail"};
const dateAt = (index) => new Date(Date.UTC(2026,8,20+index)).toISOString().slice(0,10);
const lodgingProducts = Array.from({length:14},(_,index)=>({date:dateAt(index),bizItemId:"room",name:"숙박 객실",saleType:"숙박",stock:16,bookingCount:index===0?5:index===1?6:3,price:100000}));
const inspected = applyInventoryEvidence({name:"기간 합계 검수",weeklyDays:14,dayUsePresence:"present",dayUseScheduleStatus:"not_requested",weeklyProductDetails:lodgingProducts});
const beforeInspected = JSON.stringify(inspected), statsInspected = JSON.stringify(context.salesStats(inspected)), revenueInspected = context.itemRevenueStats(inspected).adjustedRevenue;
const inspectedView = context.collectionLodgingPresentation(inspected), inspectedDay = context.dayUseCollectionPresentation(inspected), inspectedHtml = context.sheetInventorySummary(inspected);
assert.equal(inspectedView.collected,14); assert.equal(inspectedView.missing,0); assert.equal(inspectedView.shared,14);
assert.match(inspectedView.note,/숙박 14\/14일 조회 · 데이유즈 보정 근거 부족 14일/);
assert.equal(inspectedDay.state,"not_requested"); assert.equal(inspectedDay.observed,false); assert.match(inspectedDay.label,/데이유즈 있음 · 예약수량 미수집/);
assert.match(inspectedHtml,/<span>14일 예약 합계<\/span><strong>47객실<\/strong>/);
assert.doesNotMatch(inspectedHtml,/객실·박|47박|일부 미확인|숙박 14일 미수집/);
assert.equal(JSON.stringify(inspected),beforeInspected); assert.equal(JSON.stringify(context.salesStats(inspected)),statsInspected); assert.equal(context.itemRevenueStats(inspected).adjustedRevenue,revenueInspected);
assert.ok(Number.isNaN(context.salesStats(inspected).rate),"Presentation must not change the existing shared-day-use booking-rate policy");
const inspectedBasic = context.dayUseCollectionPresentation({...inspected,dayUseScheduleStatus:"not_requested_basic"}); assert.match(inspectedBasic.note,/기본정보 수집/);
const excludedDay = context.dayUseCollectionPresentation({...inspected,dayUseScheduleStatus:"excluded"}); assert.equal(excludedDay.state,"excluded"); assert.match(excludedDay.label,/수집 제외/); assert.equal(excludedDay.tone,"info");

const absent = {...inspected,dayUsePresence:"absent",dayUseScheduleStatus:"not_requested",inventoryEvidence:{...inspected.inventoryEvidence,dayUse:null}};
assert.equal(context.dayUseCollectionPresentation(absent).visible,false); assert.match(context.sheetInventorySummary(absent),/has-no-day-use/); assert.doesNotMatch(context.sheetInventorySummary(absent),/class="collection-dayuse-status"/);
assert.equal(context.dayUseCollectionPresentation({...absent,collectionProductCoverage:{productListComplete:false}}).state,"unknown","An incomplete actual product-list record cannot confirm absence");
assert.equal(context.dayUseCollectionPresentation({...absent,dayUseWeeklyProductDetails:[{date:dateAt(0),collectionFailed:true,stock:0,bookingCount:0}]}).state,"unknown","Explicit day-use rows contradict absence even when the response failed");
assert.equal(context.dayUseCollectionPresentation({...absent,itemDetails:[{saleType:"데이유즈",stock:0,bookingCount:0}]}).state,"unknown");
assert.equal(context.dayUseCollectionPresentation({...absent,itemDetails:[{saleType:"숙박",name:"데이유즈 이용 안내가 있는 숙박",stock:16,bookingCount:0}]}).state,"absent","Provider lodging type takes precedence over promotional names");
assert.equal(context.collectionProductKind({bizItemSubType:"ACCOMMODATION_NIGHT",name:"캠프닉 안내"}),"lodging");
assert.equal(context.collectionProductKind({name:"데이유즈"}),"dayUse");

const normalDayProducts = Array.from({length:14},(_,index)=>({date:dateAt(index),bizItemId:"day",saleType:"데이유즈",stock:3,bookingCount:0,price:50000,collectionFailed:false}));
const observedZero = applyInventoryEvidence({...inspected,inventoryEvidence:undefined,dayUseScheduleStatus:"requested",weeklyProductDetails:[...lodgingProducts,...normalDayProducts]});
const observedZeroView = context.dayUseCollectionPresentation(observedZero), observedZeroHtml = context.sheetInventorySummary(observedZero);
assert.equal(observedZeroView.observed,true); assert.equal(observedZeroView.responseConfirmed,true); assert.match(observedZeroView.note,/정상 0회 포함/); assert.match(observedZeroHtml,/<span>데이유즈 예약 수량<\/span><strong>0회<\/strong>/);
const failedZero = applyInventoryEvidence({...inspected,inventoryEvidence:undefined,dayUseScheduleStatus:"requested",weeklyProductDetails:[...lodgingProducts,...normalDayProducts.map(row=>({...row,collectionFailed:true,collectionErrorCode:"HTTP_429"}))]});
const failedZeroView = context.dayUseCollectionPresentation(failedZero); assert.equal(failedZeroView.state,"unavailable"); assert.equal(failedZeroView.observed,false); assert.equal(failedZeroView.tone,"warning"); assert.doesNotMatch(context.sheetInventorySummary(failedZero),/<span>데이유즈 예약 수량<\/span><strong>0회<\/strong>/);
assert.equal(context.dayUseCollectionPresentation({...inspected,dayUseScheduleStatus:"requested",inventoryEvidence:{...inspected.inventoryEvidence,dayUse:null}}).state,"unavailable","Requested alone is not a successful zero response");
const legacyUnknownDay = context.dayUseCollectionPresentation({dayUsePresence:"present",dayUseScheduleStatus:"requested",inventoryEvidence:{version:4,dayUse:{status:"unknown",rows:[{date:dateAt(0),sold:0,total:0}]}}});
assert.equal(legacyUnknownDay.responseConfirmed,false); assert.match(legacyUnknownDay.note,/응답 상태 기록 미확인/); assert.doesNotMatch(legacyUnknownDay.note,/정상 0회/);
const legacyPartialDay = context.dayUseCollectionPresentation({dayUsePresence:"present",dayUseScheduleStatus:"requested",inventoryEvidence:{version:4,dayUse:{status:"partial",complete:false,rows:[{date:dateAt(0),sold:0,total:0}]}}}); assert.equal(legacyPartialDay.partial,true); assert.equal(legacyPartialDay.tone,"warning");
const skipped = context.dayUseCollectionPresentation({dayUsePresence:"unknown",dayUseScheduleStatus:"unavailable",bookingStatus:"미수집(빠른 순위 모드)",queryAttempted:false}); assert.equal(skipped.state,"not_requested"); assert.equal(skipped.tone,"info"); assert.doesNotMatch(skipped.label,/자료 미확보/);

const basicObserved = {...absent,collectionPurpose:"basic_db",collectionProfileFlags:{collectWeeklyRange:false},inventoryEvidence:{...absent.inventoryEvidence,lodging:{...absent.inventoryEvidence.lodging,rows:absent.inventoryEvidence.lodging.rows.slice(0,1)}}};
const baselineView = context.collectionLodgingPresentation(basicObserved); assert.equal(baselineView.expected,1); assert.equal(baselineView.missing,0); assert.equal(baselineView.label,"기준일 예약 수량"); assert.match(baselineView.note,/기간 상세 미수집 조건/);
const actualBasic = applyInventoryEvidence({bookingRangeDays:7,checkIn:"2026-10-13",collectionPurpose:"basic_db",collectionProfileFlags:{collectWeeklyRange:false},dayUsePresence:"absent",weeklyProductDetails:[{date:"2026-10-13",bizItemId:"actual-basic",saleType:"숙박",stock:16,bookingCount:2,price:100000}]});
assert.equal(actualBasic.inventoryEvidence.lodging.rows.length,7,"Use the real generated evidence with six future placeholders");
assert.equal(actualBasic.inventoryEvidence.lodging.missingDays,6);
const actualBasicBefore = JSON.stringify(actualBasic), actualBasicStats = JSON.stringify(context.salesStats(actualBasic)), actualBasicView = context.collectionLodgingPresentation(actualBasic);
assert.equal(actualBasicView.expected,1); assert.equal(actualBasicView.collected,1); assert.equal(actualBasicView.missing,0); assert.equal(actualBasicView.label,"기준일 예약 수량"); assert.doesNotMatch(actualBasicView.note,/6일 미수집|범위 검토|7일/);
assert.equal(JSON.stringify(actualBasic),actualBasicBefore); assert.equal(JSON.stringify(context.salesStats(actualBasic)),actualBasicStats,"Baseline wording does not alter supply, bookings or the existing rate policy");
const failedBasic = applyInventoryEvidence({bookingRangeDays:7,checkIn:"2026-10-13",collectionPurpose:"basic_db",collectionProfileFlags:{collectWeeklyRange:false},dayUsePresence:"unknown",weeklyProductDetails:[{date:"2026-10-13",bizItemId:"actual-basic",saleType:"숙박",stock:0,bookingCount:0,collectionFailed:true}]});
const failedBasicView = context.collectionLodgingPresentation(failedBasic); assert.equal(failedBasicView.expected,1); assert.equal(failedBasicView.collected,0); assert.equal(failedBasicView.missing,1,"A failed actual check-in response stays missing without counting unrequested future dates");
const scopedItem = {...absent,bookingRangeDays:14,checkIn:"2026-09-20"}; context.state.data.run.bookingRangeDays = 31; const ownScopeView = context.collectionLodgingPresentation(scopedItem); assert.equal(ownScopeView.expected,14); assert.equal(ownScopeView.missing,0,"The company's own collected period must precede another run's 31-day window"); context.state.data.run.bookingRangeDays = 3; const widerObservation = context.collectionLodgingPresentation(absent); assert.equal(widerObservation.expected,14); assert.match(widerObservation.note,/요청 3일·관측 14일 범위 검토/); context.state.data.run.bookingRangeDays = 14;
const missingAndShared = applyInventoryEvidence({weeklyDays:2,dayUsePresence:"present",dayUseScheduleStatus:"not_requested",weeklyProductDetails:[{...lodgingProducts[0],bizItemId:"A"},{...lodgingProducts[0],bizItemId:"B"},{...lodgingProducts[1],bizItemId:"A"}]});
const overlapStatus = context.collectionLodgingPresentation(missingAndShared); assert.equal(overlapStatus.productMissing,1); assert.equal(overlapStatus.shared,2); assert.match(overlapStatus.note,/일부 숙박 상품 미확보 1일/);

const mixedOnly = {required:true,capacityUncertain:true,reasons:[{code:"glamping_mixed_facility_types",severity:"warning",scope:"composition",message:"글램핑 집계에 펜션과 방갈로 등 여러 시설 상품이 포함돼 있습니다."}]};
const mixedCapacity = context.roomCapacityReviewPresentation(mixedOnly); assert.equal(mixedCapacity.reviewRequired,false); assert.equal(mixedCapacity.observationReviewRequired,false); assert.match(context.roomCapacityCompositionNoticeHtml(mixedCapacity),/여러 시설·객실 유형 포함/); assert.equal(context.roomCapacityWarningBadgeHtml(mixedCapacity),"");
const mixedDetails = context.roomCapacityReviewHtml(mixedCapacity); assert.match(mixedDetails,/<details class="room-capacity-review collection-capacity-notes is-info">/); assert.doesNotMatch(mixedDetails,/<details[^>]*\sopen(?:\s|>)/); assert.match(mixedDetails,/펜션과 방갈로/);
const mixedConflict = context.roomCapacityReviewPresentation({...mixedOnly,reasons:[...mixedOnly.reasons,{code:"stock_booking_conflict",severity:"warning",scope:"capacity",message:"공개 재고와 예약 수량이 서로 맞지 않습니다."}]}); assert.equal(mixedConflict.reviewRequired,true); assert.match(context.roomCapacityWarningBadgeHtml(mixedConflict),/객실 수 검토 필요/);
assert.match(inspectedHtml,/<details class="sheet-disclosure collection-calculation-disclosure"><summary><span>객실 수·예약 계산 기준<\/span>/); assert.doesNotMatch(inspectedHtml,/<details[^>]*\sopen(?:\s|>)/);

// Exercise the actual result renderer with lightweight surrounding services.
vm.runInContext(source.match(/^function searchAuditHtml\([^]*?^}/m)[0],context);
const sampleAudit = {version:1, query:"경남글램핑", mainCount:2, organicCount:1, excludedCount:1, adListCount:0,
  entries:[{position:1,name:"<img>",isAd:true,exclusion:"ad"},{position:2,name:"숙소",alsoAdvertised:true,organicRank:1}]};
assert.doesNotMatch(context.searchAuditHtml(sampleAudit),/<img>/);
assert.match(context.searchAuditHtml(sampleAudit),/숙소\(광고\)/);
const reviewedAudit = {...sampleAudit,review:{total:2,rangeLabel:"1-10",candidates:2,confirmed:1,unknown:1,unavailable:0},
  entries:[{position:1,name:"캠핑장",category:"캠핑",reviewRank:1,candidate:true,bookingEvidence:"unknown",exclusion:"category_unmatched"},
  {...sampleAudit.entries[1],reviewRank:2,candidate:true,bookingEvidence:"confirmed"}]};
const reviewedHtml = context.searchAuditHtml(reviewedAudit);
assert.match(context.searchAuditHtml({...reviewedAudit, managedRankLimit:20, managedCount:20}), /일반 순위 관리 20곳 · 21위부터 원본 보관/);
assert.match(reviewedHtml,/현재 기준 일반 2곳 .*당시 채택 1곳/);
assert.match(reviewedHtml,/후보 · 미확인.*숙박 분류 기준 미일치.*숙소\(광고\).*후보 · 확인/);
context.isAdminRole=()=>false;
assert.equal(context.searchAuditHtml(reviewedAudit),"");
assert.equal(context.searchAuditHtml(sampleAudit),"");
context.isAdminRole=()=>true;
vm.runInContext(source.match(/^function renderCompanies\([^]*?^}/m)[0],context);
context.els = {rankCount:{textContent:""},companyList:{innerHTML:""}};
let displayed = {...absent,rank:1,availabilityIndex:0};
context.rankedCompanyItems = ()=>[displayed]; context.inventoryLinked = ()=>true; context.companyRankInsight = ()=>({tone:"neutral"}); context.categoryText = ()=>"글램핑"; context.itemLocationLine = ()=>"검수 지역"; context.placeRankChangeForItem = ()=>null; context.companyEditShortcutHtml = ()=>""; context.companyBadges = ()=>""; context.priceBlock = ()=>""; context.platformChips = ()=>""; context.renderValidationBoard = ()=>"";
context.state.data.availability = {items:[displayed]}; context.renderCompanies();
let cardHtml = context.els.companyList.innerHTML; assert.match(cardHtml,/<span>14일 예약 합계<\/span><strong>47객실<\/strong>/); assert.match(cardHtml,/has-no-day-use/); assert.doesNotMatch(cardHtml,/class="collection-dayuse-status"|객실·박|47박/);
assert.ok(cardHtml.indexOf('class="mini-bars"') < cardHtml.indexOf("객실 수·예약 계산 기준"),"The graph appears before the separately folded calculation basis"); assert.doesNotMatch(cardHtml,/<details[^>]*\sopen(?:\s|>)/);
displayed = {...inspected,rank:1,availabilityIndex:0}; context.renderCompanies(); cardHtml = context.els.companyList.innerHTML; assert.match(cardHtml,/데이유즈 있음 · 예약수량 미수집/); assert.doesNotMatch(cardHtml,/일부 자료 미확인|客室|[\u3040-\u30ff]/);
displayed = {...inspected,name:"테스트 숙소",rank:9,providerRank:9,organicRank:2,inOrganicRange:true,alsoAdvertised:true,availabilityIndex:0};
context.renderCompanies();
assert.match(context.els.companyList.innerHTML,/<strong>테스트 숙소\(광고\)<\/strong>/);
assert.match(context.els.companyList.innerHTML,/일반 2위 · 원래 위치 9위/);
assert.equal(displayed.name,"테스트 숙소");
context.inventoryLinked = ()=>false;
displayed.alsoAdvertised = false;
context.state.data.ranking = {rankBasis:"reconstructed"};
context.renderCompanies();
assert.doesNotMatch(context.els.companyList.innerHTML,/\(광고\)|data-open-company=/);
assert.match(context.els.companyList.innerHTML,/미확보 · 당시 저장된 상세 자료 없음/);
console.log("inventory UI: scope-aware lodging coverage, day-use presence/request/response states, compact mixed facilities, nested disclosures and immutable figures passed");
