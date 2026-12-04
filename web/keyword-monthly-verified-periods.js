(function initVerifiedPeriods() {
  "use strict";

  const panel = document.getElementById("keywordMonthlyVerifiedPeriods");
  if (!panel) return;

  const status = panel.querySelector(".kmvp-status");
  const retry = panel.querySelector(".kmvp-retry");
  const results = panel.querySelector(".kmvp-results");
  const number = new Intl.NumberFormat("ko-KR");
  const percent = new Intl.NumberFormat("ko-KR", { style: "percent", maximumFractionDigits: 1 });
  const isCount = (value) => Number.isFinite(value) && value >= 0;
  let request = null;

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
    return isCount(value) ? number.format(value) : "—";
  }

  function rate(value) {
    return Number.isFinite(value) && value >= 0 && value <= 1 ? percent.format(value) : "—";
  }

  function coverage(summary) {
    if (!isCount(summary.observedCompanyDays) || !isCount(summary.expectedCompanyDays)) return "—";
    const counts = `${count(summary.observedCompanyDays)} / ${count(summary.expectedCompanyDays)} 업체·일`;
    if (!summary.expectedCompanyDays) return counts;
    return `${counts} (${rate(summary.observedCompanyDays / summary.expectedCompanyDays)})`;
  }

  function range(start, end) {
    if (start && end) return start === end ? end : `${start} ~ ${end}`;
    return end ? `${end}까지` : "—";
  }

  function table(title, headers, rows, textColumn = -1) {
    const section = element("section", null, "kmvp-table-section");
    section.append(element("h3", title));
    if (!rows.length) {
      section.append(element("p", "표시할 검증 자료가 없습니다.", "kmvp-note"));
      return section;
    }
    const scroll = element("div", null, "kmvp-table-scroll");
    scroll.tabIndex = 0;
    scroll.setAttribute("role", "region");
    scroll.setAttribute("aria-label", title);
    const grid = element("table");
    grid.setAttribute("aria-label", title);
    const headings = grid.createTHead().insertRow();
    headers.forEach((label, index) => {
      const heading = element("th", label, index === textColumn ? "kmvp-table-text" : "");
      heading.scope = "col";
      headings.append(heading);
    });
    const body = grid.createTBody();
    for (const cells of rows) {
      const row = body.insertRow();
      const heading = element("th", cells[0]);
      heading.scope = "row";
      row.append(heading);
      cells.slice(1).forEach((value, index) => {
        row.append(element("td", value, index + 1 === textColumn ? "kmvp-table-text" : ""));
      });
    }
    scroll.append(grid);
    section.append(scroll);
    return section;
  }

  function renderReport(parent, report) {
    const summary = report.summary;
    const dates = element("p", null, "kmvp-dates");
    dates.append(element("span", `숙박일 ${range(report.startDate, report.endDate)}`));
    dates.append(element("span", `수집일 ${range(report.collectionFrom, report.collectionThrough)}`));
    if (report.earlierCollectionIncluded === true) {
      dates.append(element("span", "앞선 수집의 관측 자료도 포함합니다.", "kmvp-note"));
    }
    const countsKnown = report.companies.length === summary.companyCount &&
      report.companies.every((company) => isCount(company.observedDays));
    const unobservedCompanies = countsKnown
      ? report.companies.filter((company) => company.observedDays === 0).length
      : null;
    const figures = element("dl", null, "kmvp-figures");
    for (const [label, value] of [
      ["검증 대상 업체", count(summary.companyCount)],
      ["수량 미관측 업체", count(unobservedCompanies)],
      ["수량 확인 범위", coverage(summary)],
      ["확인된 공개예약", count(summary.confirmedPublicBookings)],
      ["부분 확인 공개예약", count(summary.partialPublicBookings)],
      ["유효 공급", count(summary.verifiedSupply)],
      ["예약 추정", count(summary.estimatedReservations)]
    ]) {
      const figure = element("div");
      figure.append(element("dt", label), element("dd", value));
      figures.append(figure);
    }
    const explanation = element("p", "업체·일은 업체와 숙박일의 조합 수입니다. 부분 확인 공개예약은 확인된 공개예약에 포함된 소계입니다. 수량 미관측 업체에서도 공개예약 일부가 확인될 수 있습니다. —는 미확인 자료입니다.", "kmvp-note");
    const daily = table("숙박일별 검증 결과",
      ["숙박일", "수량 확인 업체·일", "확인된 공개예약", "부분 확인 공개예약", "유효 공급", "예약 추정"],
      report.daily.map((day) => [
        day.date,
        coverage(day),
        count(day.confirmedPublicBookings),
        count(day.partialPublicBookings),
        count(day.verifiedSupply),
        count(day.estimatedReservations)
      ])
    );
    const companies = table("업체별 검증 결과",
      ["업체", "수량 확인일", "공개예약 확인일", "미확인일", "확인된 공개예약", "유효 공급", "예약 추정", "예약 추정률", "확인 상태"],
      report.companies.map((company) => [
        company.name || company.id,
        count(company.observedDays),
        count(company.confirmedPublicDays),
        count(company.unresolvedDays),
        count(company.confirmedPublicBookings),
        count(company.verifiedSupply),
        count(company.estimatedReservations),
        rate(company.reservationRate),
        company.reason || "—"
      ]),
      8
    );
    parent.replaceChildren(dates, figures, explanation, daily, companies);
  }

  function showReports(data) {
    if (data?.schemaVersion !== 1 || !Array.isArray(data.reports)) throw new Error("Invalid report");
    if (data.status === "empty" && !data.reports.length) {
      status.textContent = "아직 게시된 검증 저장분이 없습니다.";
      return;
    }
    if (data.status !== "available" || !data.reports.length) throw new Error("Missing report");
    const reports = data.reports.slice().sort((first, second) =>
      second.month.localeCompare(first.month) || first.keyword.localeCompare(second.keyword, "ko")
    );
    const selection = element("label", "검증 범위");
    selection.className = "kmvp-select";
    const select = element("select");
    reports.forEach((report, index) => {
      const label = `${report.keyword} · ${report.month} · 숙박`;
      const option = element("option", label);
      option.value = String(index);
      select.append(option);
    });
    selection.append(select);
    const detail = element("div");
    select.addEventListener("change", () => renderReport(detail, reports[select.selectedIndex]));
    renderReport(detail, reports[0]);
    results.replaceChildren(selection, detail);
    results.hidden = false;
    status.textContent = "";
  }

  function clear() {
    const pending = request;
    request = null;
    pending?.abort();
    status.textContent = "";
    retry.hidden = true;
    results.hidden = true;
    results.replaceChildren();
  }

  async function load() {
    if (!allowed() || !panel.open || request) return;
    clear();
    const current = new AbortController();
    request = current;
    status.textContent = "검증 저장분을 확인하는 중입니다.";
    function showFailure() {
      if (request !== current || !allowed() || !panel.open) return;
      request = null;
      status.textContent = "검증 저장분을 불러오지 못했습니다.";
      retry.hidden = false;
    }
    const timeout = window.setTimeout(() => {
      showFailure();
      current.abort();
    }, 8000);
    try {
      const response = await fetch("/api/keyword-monthly/verified-periods", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        redirect: "error",
        headers: { Accept: "application/json" },
        signal: current.signal
      });
      if (response.status === 401 || response.status === 403) {
        if (request === current) status.textContent = "검증 저장분을 조회하려면 관리자 인증이 필요합니다.";
        return;
      }
      if (!response.ok) throw new Error("Report unavailable");
      const data = await response.json();
      if (request === current && allowed() && panel.open) showReports(data);
    } catch {
      showFailure();
    } finally {
      window.clearTimeout(timeout);
      if (request === current) request = null;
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
