// 標準施工手引書の「項目ごと」（v143・2026-12-06）：カード（見出し・その項目の図・本文）⇔ ページ全体。
// 検索から開くと、言葉が当たった項目のカードへ送る（図の中の書き込みだけの時はその図を持つカード）。図を押すとページ全体で色。
// 手引書は fixtures/fake-tebiki.js の作りもの（schema 2）。本物の手引書・図は使わない。
const { test: base, expect, receiveManual } = require("../fixtures/app");
const { useFakeGas } = require("../fixtures/fake-gas");
const { fakeTebikiPackCards } = require("../fixtures/fake-tebiki");

const test = base.extend({
  gas: async ({ page }, use) => {
    await use(await useFakeGas(page, { tebiki: fakeTebikiPackCards() }));
  },
});

async function receiveBoth(app) {
  await receiveManual(app);
  await app.waitForFunction(() => tebikiMeta && tebikiMeta.pages.length === 3, null, { timeout: 45000 });
}

test("カードの図は端末に Blob で残り、meta には鍵だけ（重い図を meta に入れない）", async ({ app, errors }) => {
  await receiveBoth(app);
  const st = await app.evaluate(async () => {
    const meta = await dbGet("meta", "tebiki");
    const r101 = await dbGet("tebikiPages", "101");
    return {
      cards: meta.pages.map((p) => (p.cards || []).length),
      keys: Object.keys(r101.figs).sort(),
      blobs: Object.values(r101.figs).every((b) => b instanceof Blob),
      metaSize: JSON.stringify(meta).length < 20000,
      noFigsInMeta: !("figs" in meta),
    };
  });
  expect(st).toEqual({ cards: [2, 2, 0], keys: ["101_0_0", "101_1_0", "art_101_1"], blobs: true, metaSize: true, noFigsInMeta: true });
  expect(errors).toEqual([]);
});

test("ページを開くと項目ごと。図を押すとページ全体でその場所に色。切り替えで戻れる。カードの無いページはページ全体だけ", async ({ app, errors }) => {
  await receiveBoth(app);
  await app.evaluate(() => goTebikiList());
  await app.locator(".tbCard", { hasText: "Ⅰ：テスト配筋" }).click();
  await expect(app.locator("#tebikiView")).toBeVisible();
  await expect(app.locator("#tbSeg")).toBeVisible();
  await expect(app.locator("#tbItems")).toBeVisible();
  await expect(app.locator("#tbWrap")).toBeHidden();
  await expect(app.locator("#tbItems .tbIc")).toHaveCount(2);
  await expect(app.locator("#tbItems .tbIc h3")).toHaveText(["Ａ：テストかぶり厚さ", "Ｂ：テストスペーサー"]);
  await expect(app.locator("#tbItems .tbFig img").first()).toHaveAttribute("src", /^blob:/);
  await expect(app.locator("#tbItems .tbArt")).toHaveCount(1); // 絵は「イメージ」と添える
  await expect(app.locator("#tbItems .tbArt span")).toContainText("イメージ");
  // 図を押す → その図だけが開く（v145。拡大して見られる）。「ページのどこか見る」でページ全体・その図の場所に1つ色
  await app.locator("#tbItems .tbFig").nth(1).click();
  await expect(app.locator("#tbWrap")).toBeVisible();
  await expect(app.locator("#tbItems")).toBeHidden();
  await expect(app.locator("#tbFigBar")).toBeVisible();
  await expect(app.locator("#tbFigTtl")).toContainText("Ｂ：テストスペーサー");
  await expect(app.locator("#tbPaper .tbBox")).toHaveCount(0);
  expect(await app.evaluate(() => $("tbImg").src === tbFigUrl && !!tbFigUrl)).toBe(true);
  await app.locator("#tbFigPage").click();
  await expect(app.locator("#tbFigBar")).toBeHidden();
  await expect(app.locator("#tbPaper .tbBox")).toHaveCount(1);
  expect(await app.evaluate(() => $("tbImg").src === tbUrl)).toBe(true);
  const fit = await app.evaluate(() => ({ scale: tbScale, paper: $("tbPaper").clientWidth, stage: $("tbStage").clientWidth }));
  expect(fit.scale).toBe(1);
  expect(fit.paper).toBe(fit.stage); // 隠れていた図面も幅いっぱいに合わせ直す
  // 項目ごとに戻る
  await app.locator("#tbModeItems").click();
  await expect(app.locator("#tbItems")).toBeVisible();
  // 隣のページ（102）も項目ごと。その次（201）はカードが無いのでページ全体だけ（切り替えも出さない）
  await app.locator("#tbNext").click();
  await expect(app.locator("#tbTtl")).toContainText("102");
  await expect(app.locator("#tbItems .tbIc")).toHaveCount(2);
  await app.locator("#tbNext").click();
  await expect(app.locator("#tbTtl")).toContainText("201");
  await expect(app.locator("#tbSeg")).toBeHidden();
  await expect(app.locator("#tbWrap")).toBeVisible();
  await expect(app.locator("#tbImg")).toHaveAttribute("src", /^blob:/);
  await app.locator("#tbClose").click();
  await expect(app.locator("#tebikiListView")).toBeVisible();
  expect(errors).toEqual([]);
});

test("検索から開くと、言葉が当たった項目のカードへ送る（本文・見出し→図の中の書き込みの順）。どこにも無い時だけページ全体", async ({ app, errors }) => {
  await receiveBoth(app);
  await app.evaluate(() => goTebikiList());
  // 本文に当たる：101 の B
  await app.locator("#tbFindInput").fill("スペーサー");
  await app.locator("#tebikiFound .tbHit").first().locator(".tbHd").click();
  await expect(app.locator("#tbItems")).toBeVisible();
  await expect(app.locator("#tbItems .tbIc.hit h3")).toHaveText("Ｂ：テストスペーサー");
  await expect(app.locator("#tbItems .tbIc.hit mark").first()).toContainText("スペーサ"); // 長音「ー」は探す時に読み飛ばす（今までの検索と同じ）
  await app.locator("#tbClose").click();
  // 図の中の書き込みだけに当たる：102 の「かぶり厚さの参考」→ その図を持つ B
  await app.evaluate(() => openTebikiViewer("102", { term: "かぶり厚さの参考" }));
  await expect(app.locator("#tbItems .tbIc.hit h3")).toHaveText("Ｂ：テスト参考");
  // 隣のページに言葉が無い時は、項目ごとのまま（ページ全体にしない）
  await app.locator("#tbNext").click();
  await expect(app.locator("#tbTtl")).toContainText("201");
  await app.locator("#tbPrev").click();
  await app.locator("#tbPrev").click();
  await expect(app.locator("#tbTtl")).toContainText("101");
  await expect(app.locator("#tbItems")).toBeVisible();
  // ページ全体に切り替えると、言葉の行に色
  await app.evaluate(() => openTebikiViewer("101", { term: "かぶり厚さ" }));
  await app.locator("#tbModeWhole").click();
  await expect(app.locator("#tbPaper .tbBox")).toHaveCount(2);
  expect(errors).toEqual([]);
});

test("v144 バグチェック：ページ全体を選んだら前後に送ってもページ全体のまま・検索で押した行のカードへ・図を押すと倍率1で印は消えない", async ({ app, errors }) => {
  await receiveBoth(app);
  // 人が「ページ全体」を選ぶ → 次のページ（102、カードあり）でもページ全体のまま
  await app.evaluate(() => openTebikiViewer("101"));
  await app.locator("#tbModeWhole").click();
  await app.locator("#tbNext").click();
  await expect(app.locator("#tbTtl")).toContainText("102");
  await expect(app.locator("#tbWrap")).toBeVisible();
  await expect(app.locator("#tbItems")).toBeHidden();
  // 「項目ごと」に戻すと、送っても項目ごと
  await app.locator("#tbModeItems").click();
  await app.locator("#tbPrev").click();
  await expect(app.locator("#tbItems")).toBeVisible();
  await app.locator("#tbClose").click();
  // 検索：同じページの2つ目のカードの行を押すと、そのカード（言葉は1つ目のカードにもある）
  await app.evaluate(() => openTebikiViewer("101", { term: "かぶり", line: "かぶり厚さを確かめる" }));
  await expect(app.locator("#tbItems .tbIc.hit h3")).toHaveText("Ａ：テストかぶり厚さ"); // 「かぶり厚さを確かめる」はどのカードの文・図にも無いので、言葉の当たる最初のカード
  await app.evaluate(() => openTebikiViewer("102", { term: "かぶり", line: "かぶり厚さの参考" }));
  await expect(app.locator("#tbItems .tbIc.hit h3")).toHaveText("Ｂ：テスト参考"); // 行の場所を図に含むカード
  // 図を押す：拡大していても倍率1・左右0、印は1つのまま
  await app.locator("#tbModeWhole").click();
  await app.evaluate(() => tbSetScale(3));
  await app.locator("#tbModeItems").click();
  await app.locator("#tbItems .tbFig").first().click();
  expect(await app.evaluate(() => tbScale)).toBe(1); // 図は倍率 1 で開く
  await app.locator("#tbFigPage").click();
  await expect(app.locator("#tbPaper .tbBox")).toHaveCount(1);
  expect(await app.evaluate(() => [tbScale, $("tbStage").scrollLeft])).toEqual([1, 0]);
  // 図を開いたまま「項目ごと」→ 図は閉じて、次にページ全体を出すとページの図面に戻っている
  await app.locator("#tbModeItems").click();
  await app.locator("#tbItems .tbFig").first().click();
  await app.locator("#tbModeItems").click();
  await app.locator("#tbModeWhole").click();
  expect(await app.evaluate(() => [!!tbFigOpen, $("tbImg").src === tbUrl, $("tbFigBar").hidden])).toEqual([false, true, true]);
  // v142 で schema 2 を取り込んだ記録（importedBy なし）は受け取り直しの対象
  expect(await app.evaluate(() => [tebikiNeedsReimport(), (() => { const b = tebikiMeta.importedBy; delete tebikiMeta.importedBy; const r = tebikiNeedsReimport() && tebikiUpdateAvailable(); tebikiMeta.importedBy = b; return r; })()])).toEqual([false, true]);
  expect(errors).toEqual([]);
});
