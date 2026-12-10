// 山郷サポート 本社：宿泊とシフト（2026-12-10）。シフト表の記号の読み方と、ホームの枠・依頼の詳細の帯。窓口にはつながない（作りもののデータ）
const { test, expect } = require("@playwright/test");

test("記号の読み方：空欄は空き、out in は清掃、A・C は連泊", async ({ page }) => {
  await page.goto("sango-honsha/index.html");
  const r = await page.evaluate(() => ["", "out in", " out in", "out", "in", "A", "A ", "C", "見学会"].map((s) => stayMark(s).t));
  expect(r).toEqual(["空き", "out in", "out in", "out", "in", "連泊 A", "連泊 A", "連泊 C", "見学会"]);
});

test("ホームの枠：今日の棟ごとの記号・シフトの人・イベントが出る。今週は表", async ({ page }) => {
  await page.goto("sango-honsha/index.html");
  const html = await page.evaluate(() => {
    const t = ymd(new Date());
    S.stay = { updated: new Date().toISOString(), buildings: [{ id: "b1", label: "テ" }, { id: "b2", label: "ス" }],
      days: { [t]: { stay: { b1: "out in" }, event: "テスト：見学会", staff: [{ name: "テスト係", time: "9:00~17:00" }], off: 2 } } };
    stayTab = "today";
    const today = stayBoxHtml();
    stayTab = "week";
    const week = stayBoxHtml();
    return { today, week };
  });
  await page.setContent(`<div id="t">${html.today}</div><div id="w">${html.week}</div>`);
  await expect(page.locator("#t .stayRow")).toHaveCount(2);
  await expect(page.locator("#t .stayRow").first()).toContainText("清掃 11〜15時");
  await expect(page.locator("#t .stayRow").nth(1)).toContainText("空き");
  await expect(page.locator("#t .stayStaff").first()).toContainText("テスト係");
  await expect(page.locator("#t .stayStaff.muted")).toContainText("2人");
  await expect(page.locator("#t .stayEv")).toContainText("テスト：見学会");
  await expect(page.locator("#w table tr")).toHaveCount(4);   // 見出し・2棟・人数
});

test("依頼の詳細の帯：2週間、訪問予定日に枠。シフト表に無い棟は出さない", async ({ page }) => {
  await page.goto("sango-honsha/index.html");
  const r = await page.evaluate(() => {
    const t = ymd(new Date()), v = addD(t, 5);
    S.stay = { buildings: [{ id: "b1", label: "テ" }], days: { [v]: { stay: { b1: "A" }, staff: [], off: 0, event: "" } } };
    return { strip: stayStripHtml("b1", v), none: stayStripHtml("zz", v) };
  });
  await page.setContent(r.strip);
  await expect(page.locator(".sc")).toHaveCount(14);
  await expect(page.locator(".sc.vis")).toHaveCount(1);
  await expect(page.locator(".sc.vis")).toContainText("連泊 A");
  expect(r.none).toBe("");
});
