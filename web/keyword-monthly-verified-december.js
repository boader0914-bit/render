(function initVerifiedDecember() {
  "use strict";

  const panel = document.getElementById("keywordMonthlyVerifiedDecember");
  if (!panel) return;

  const status = panel.querySelector(".kmvp-status");
  const retry = panel.querySelector(".kmvp-retry");
  const results = panel.querySelector(".kmvp-results");
  const number = new Intl.NumberFormat("ko-KR");
  const percent = new Intl.NumberFormat("ko-KR", { style: "percent", maximumFractionDigits: 1 });
  const koreaClock = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  });
  let pending = null;

  function allowed() {
    return document.body.classList.contains("role-admin") &&
      !document.body.classList.contains("admin-user-view");
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function count(value) {
    return Number.isSafeInteger(value) && value >= 0 ? number.format(value) : "—";
  }

  function rate(value) {
    return Number.isFinite(value) && value >= 0 && value <= 1 ? percent.format(value) : "—";
  }

  function coverage(product) {
    const { coveredCompanyDays, expectedCompanyDays } = product;
    const sample = count(coveredCompanyDays) + " / " + count(expectedCompanyDays);
    return rate(product.coverageRate) + " (" + sample + ")";
  }

  function estimatedRevenue(product) {
    if (product.estimatedRevenue == null) return "—";
    return count(product.estimatedRevenue) + " (" + count(product.revenueCoveredCompanyDays) + " 업체·일)";
  }

  function renderTable(reports, kind, title) {
    const section = element("section", null, "kmvp-table-section");
    const scroll = element("div", null, "kmvp-table-scroll");
    scroll.tabIndex = 0;
    scroll.setAttribute("role", "region");
    scroll.setAttribute("aria-label", title);
    const table = element("table");
    table.setAttribute("aria-label", title);
    const headings = table.createTHead().insertRow();
    for (const label of [
      "키워드", "관측 마감일", kind === "lodging" ? "마지막 확인 숙박일" : "마지막 확인 이용일",
      "유효 공급", "공개예약", "전화·타채널 추정", "예약 추정 합계", "예약 추정률",
      "자료 충족률 (업체·일)", "부분 관측 업체·일", "가격 확인분 추정액 (원)"
    ]) {
      const heading = element("th", label);
      heading.scope = "col";
      headings.append(heading);
    }
    const body = table.createTBody();
    for (const report of reports) {
      const product = report.products[kind];
      const row = body.insertRow();
      const label = element("th", report.keyword);
      label.scope = "row";
      row.append(label);
      for (const value of [
        product.latestAdoptedDay ?? "—", product.latestObservedStayDay ?? "—",
        count(product.supply), count(product.publicBookings), count(product.phoneBookings),
        count(product.sold), rate(product.reservationRate), coverage(product),
        count(product.partialRows), estimatedRevenue(product)
      ]) row.append(element("td", value));
    }
    scroll.append(table);
    section.append(element("h3", title), scroll);
    return section;
  }

  function showSnapshot(data) {
    if (data?.schemaVersion !== 1 || !Array.isArray(data.reports)) throw new Error("Invalid snapshot");
    if (data.status === "empty" && data.reports.length === 0) {
      status.textContent = "게시된 12월 검증 저장분이 없습니다.";
      return;
    }
    const capturedAt = Date.parse(data.capturedAt);
    if (data.status !== "available" || data.month !== "2026-12" ||
      data.reportStart !== "2026-12-01" || data.reportEnd !== "2026-12-31" ||
      !Number.isFinite(capturedAt) || data.reports.length !== 14 ||
      new Set(data.reports.map(report => report?.keyword)).size !== 14) throw new Error("Invalid snapshot");

    const reports = data.reports.slice().sort((first, second) => first.keyword.localeCompare(second.keyword, "ko"));
    const dates = element("p", null, "kmvp-dates");
    dates.append(
      element("span", "대상 숙박·이용일 " + data.reportStart + " ~ " + data.reportEnd),
      element("span", "사본 확보 " + koreaClock.format(new Date(capturedAt)) + " KST")
    );
    const lodging = renderTable(reports, "lodging", "숙박 검증 수치");
    const quantity = element("p", "숙박 수량 단위는 실·박입니다. 예약 추정률의 분모는 유효 공급이며, 자료 충족률은 정상 관측 업체·일을 대상 업체·일로 나눈 비율입니다.", "kmvp-note");
    const incomplete = element("p", "부분 관측은 예약 추정 합계와 구분합니다. 추정액은 가격이 확인된 업체·일의 소계입니다. —는 미관측입니다.", "kmvp-note");
    const dayuse = reports.every(report => report.products.dayuse.observedRows === 0 && report.products.dayuse.supply === null)
      ? element("p", "데이유즈는 14개 키워드 모두 유효 수량 미관측입니다.", "kmvp-note")
      : renderTable(reports, "dayuse", "데이유즈 검증 수치");

    results.replaceChildren(dates, lodging, quantity, incomplete, dayuse);
    results.hidden = false;
    status.textContent = "";
  }

  function clear() {
    const current = pending;
    pending = null;
    current?.abort();
    panel.removeAttribute("aria-busy");
    status.textContent = "";
    retry.hidden = true;
    results.hidden = true;
    results.replaceChildren();
  }

  async function load() {
    if (!allowed() || !panel.open || pending) return;
    clear();
    const request = new AbortController();
    pending = request;
    panel.setAttribute("aria-busy", "true");
    status.textContent = "12월 검증 저장분을 확인하는 중입니다.";
    const isCurrent = () => pending === request && allowed() && panel.open;
    function showFailure() {
      if (!isCurrent()) return;
      pending = null;
      panel.removeAttribute("aria-busy");
      status.textContent = "12월 검증 저장분을 불러오지 못했습니다.";
      retry.hidden = false;
    }
    const timeout = window.setTimeout(() => {
      showFailure();
      request.abort();
    }, 8000);
    try {
      const response = await fetch("/api/keyword-monthly/verified-december", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        signal: request.signal,
        headers: { Accept: "application/json" }
      });
      if (response.status === 401 || response.status === 403) {
        if (isCurrent()) status.textContent = "12월 검증 저장분을 조회하려면 관리자 인증이 필요합니다.";
        return;
      }
      if (!response.ok) throw new Error("Snapshot unavailable");
      const data = await response.json();
      if (isCurrent()) showSnapshot(data);
    } catch {
      showFailure();
    } finally {
      window.clearTimeout(timeout);
      if (pending === request) {
        pending = null;
        panel.removeAttribute("aria-busy");
      }
    }
  }

  function updateAccess() {
    panel.hidden = !allowed();
    if (panel.hidden) {
      panel.open = false;
      clear();
    }
  }

  panel.addEventListener("toggle", () => {
    if (panel.open) void load();
    else clear();
  });
  retry.addEventListener("click", () => void load());
  window.addEventListener("pagehide", () => {
    panel.open = false;
    clear();
  });
  new MutationObserver(updateAccess).observe(document.body, { attributeFilter: ["class"] });
  updateAccess();
})();
