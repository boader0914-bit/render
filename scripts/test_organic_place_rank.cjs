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
module.exports = summarize;
