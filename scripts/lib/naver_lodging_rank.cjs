"use strict";

// Only match a complete leaf category. A store named "캠핑" or a parent category is not evidence.
const NAVER_LODGING_CATEGORY = /^(?:숙박(?:업|시설)?|숙소|캠핑|기타숙박업|글램핑(?:장)?|(?:오토)?캠핑장|(?:일반|자동차)?야영장|카라반(?:캠핑장)?|캐러밴|(?:관광)?펜션|풀빌라(?:펜션)?|(?:관광|비즈니스|부티크|가족)?호텔|리조트|콘도(?:미니엄)?|모텔|여관|여인숙|(?:농어촌)?민박|게스트하우스|호스텔|(?:한옥)?스테이|한옥숙박|생활숙박시설)$/u;
function categoryExclusion(category) {
  const leaf = String(category || "").split(/[>,/·]/u).at(-1).replace(/\s/gu, "");
  if (!leaf) return "missing_category";
  return NAVER_LODGING_CATEGORY.test(leaf) ? null : "category_unmatched";
}

// Re-evaluate categorization in memory only. Do not rewrite historical ranks, booking flags or DB records.
function reviewSavedPlaces(audit, overallRows, ranges, rangeLabel) {
  if (audit?.list !== "placeList" || !Array.isArray(audit.entries)) return audit;
  const main = audit.entries.filter(e => e?.source === "main");
  if (main.length !== audit.mainCount || main.some((e,i) => e.position !== i+1)) return audit;
  const booking = new Map(overallRows.map(row => [String(row.place_id),row.예약]));
  const advertised = new Set(audit.entries.filter(e => e?.isAd === true && e.placeId).map(e => e.placeId));
  const seen = new Set();
  const review = { total:0, candidates:0, confirmed:0, unavailable:0, unknown:0, rangeLabel };
  const entries = audit.entries.map(entry => {
    if (entry.source !== "main" || entry.isAd !== false || !entry.name || !/^[1-9]\d{0,19}$/.test(entry.placeId)) return entry;
    if (entry.exclusion && entry.exclusion !== "category_unmatched") return entry;
    if (seen.has(entry.placeId)) return { ...entry, reviewExclusion:"duplicate" };
    if (entry.exclusion && categoryExclusion(entry.category)) return entry;
    seen.add(entry.placeId);
    const reviewRank = ++review.total;
    const candidate = ranges.some(r => reviewRank >= r.from && reviewRank <= r.to);
    const flag = booking.get(entry.placeId);
    const bookingEvidence = flag === "Y" ? "confirmed" : flag === "N" ? "unavailable" : "unknown";
    if (candidate) {
      review.candidates++;
      review[bookingEvidence]++;
    }
    return { ...entry, reviewRank, candidate, bookingEvidence,
      reviewAd:entry.alsoAdvertised || advertised.has(entry.placeId) };
  });
  return { ...audit, entries, review };
}
module.exports = { categoryExclusion, reviewSavedPlaces };
