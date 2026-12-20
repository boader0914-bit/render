"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const source = fs.readFileSync(path.join(__dirname, "glamping_app_server.cjs"), "utf8");
const context = vm.createContext({
  ADMIN_COLLECTION_RANK_SAFETY_MAX: 50, rowSearchRegion: () => "", rowAddressRegion: () => "",
  rowDisplayRegion: () => "", regionBoundaryInfo: () => ({}), jsonArrayField: () => [],
  naverChannelObservationFromItem: () => ({}), compactKeyword: s => s.trim()
});
for (const name of ["rankingRowBase","summarizeRankingRows","numericField","availabilityPlaceKey",
  "extractNaverPlaceId","rankIncludedInRanges","parseRankRanges"]) {
  vm.runInContext(source.match(new RegExp("^function " + name + "\\([^]*?^}", "m"))[0], context);
}
const summarize = context.summarizeRankingRows;
const rows = [3,9,10,11].map((rank,i) => ({overall_rank:rank,place_id:String(100+i),업체명:"테스트 숙소"}));
const before = JSON.stringify(rows);
const ads = [{place_id:"100",업체명:"다른 표기",ad_order:3},{place_id:"100",ad_order:2},
  {place_id:"999",업체명:"테스트 숙소",ad_order:1},{업체명:"테스트 숙소",ad_order:4}];
const legacy = {searchMode:"keyword",detailRankRanges:"1-3",naverAttemptedQueries:[{searchType:"placeList",matched:4}]};
const ranking = summarize(rows,ads,[],{items:[{placeId:"101"}]},legacy);
assert.equal(ranking.rankBasis,"reconstructed");
assert.equal(ranking.total,4);
assert.equal(ranking.inventoryLinkedCount,1);
assert.deepEqual(Array.from(ranking.items, i => [i.organicRank,i.providerRank,i.alsoAdvertised,i.inOrganicRange,i.hasInventory]),
  [[1,3,true,true,false],[2,9,false,true,true],[3,10,false,true,false],[4,11,false,false,false]]);
assert.equal(ranking.items[0].adRank,2);
assert.equal(ranking.items[0].name,"테스트 숙소");
assert.equal(summarize(rows,[],[],{},{...legacy,searchMode:"company"}).rankBasis,"");
const current = {...legacy,naverRankBasis:"organic-lodging-v1"};
assert.equal(summarize([],ads,[],{},current).items.length,0);
assert.equal(summarize(rows,ads,[],{},current).items[0].organicRank,3);
assert.equal(JSON.stringify(rows),before);
const { categoryExclusion, reviewSavedPlaces } = require("./lib/naver_lodging_rank.cjs");
for (const category of ["캠핑", "숙박 > 캠핑", "기타숙박업", "기타 숙박업", "펜션"]) assert.equal(categoryExclusion(category), null);
for (const category of ["캠핑용품", "캠핑 > 매장", "기타숙박업협회", "캠핑카대여"]) assert.equal(categoryExclusion(category), "category_unmatched");
const base = {source:"main", name:"샘플", category:"캠핑", isAd:false, placeId:"101", exclusion:"category_unmatched"};
const archive = {list:"placeList", mainCount:7, entries:[
  {...base, source:"ads", position:1, isAd:true, exclusion:"ad"},
  {...base, position:1}, {...base, position:2},
  {...base, position:3, placeId:"102", category:"기타숙박업"},
  {...base, position:4, placeId:"103", category:"펜션", organicRank:1, exclusion:null},
  {...base, position:5, placeId:"104", category:"캠핑용품"},
  {...base, position:6, placeId:"105", isAd:true, exclusion:"ad"},
  {...base, position:7, placeId:null, exclusion:"invalid_id"}
]};
const original = JSON.stringify(archive);
const result = reviewSavedPlaces(archive, [{place_id:"103",예약:"Y"}], [{from:1,to:3}], "1-3");
assert.equal(JSON.stringify(archive),original);
assert.equal(result.entries[1].reviewAd,true);
assert.deepEqual(result.entries.filter(e=>e.candidate).map(e=>[e.reviewRank,e.placeId]),[[1,"101"],[2,"102"],[3,"103"]]);
assert.deepEqual(result.review,{total:3, candidates:3, confirmed:1, unavailable:0, unknown:2, rangeLabel:"1-3"});
assert.equal(reviewSavedPlaces({...archive, mainCount:8},[],[]).review,undefined);
module.exports = summarize;
