"use strict";
/* 山郷サポート 本社：山郷から来た「対応の依頼」の進捗（業者への手配）と、山郷への請求を管理する。
   窓口（GAS）の honshaList / honshaSave だけを使う。合言葉は「本社用」（山郷側の管理者には渡さない）。 */
const APP_VERSION = 42;
const HONSHA_API_URL = "https://script.google.com/macros/s/AKfycbwK_-2R23HZfPtWS_NUzknStSt2DGKExK7EAyhzfQq598QIhcY0u8LLmpcE_q18OD0y/exec"; // 窓口のURL（人ごとの合言葉が無ければ使えない）
const P = "sango-honsha-";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const getLS = (k, d) => { try { const v = localStorage.getItem(P + k); return v == null ? (d || "") : v; } catch (e) { return d || ""; } };
const setLS = (k, v) => { try { localStorage.setItem(P + k, v); } catch (e) { /* 使えない時は無視 */ } };

const PROGRESS = [["", "未手配"], ["arranged", "手配済み"], ["scheduled", "施工待ち"], ["done", "施工完了"]];
const progLabel = (v) => (PROGRESS.find((p) => p[0] === v) || PROGRESS[0])[1];
// 山郷へのひとことの決まり文句（ボタンの名前, 入る文）。日程が決まる前の返事に使う。業者の名前は入れない（山郷に見せない）
const REPLY_TEMPLATES = [
  ["業者に連絡した", "業者に状況を連絡しました。日程が決まり次第お知らせします。"],
  ["日程の連絡待ち", "業者からの日程の連絡を待っています。決まり次第お知らせします。"],
  ["週明けに対応", "週明けに対応する予定です。日程が決まり次第お知らせします。"],
  ["本社で確認中", "本社で確認しています。少しお待ちください。"],
  ["使用中止のまま", "対応が終わるまで、使用中止のままでお願いします。"],
];
const SANGO_STATUS = { "": "依頼中", doing: "対応中", done: "完了" };

const S = { api: loadApi(), records: [], items: {}, syncedAt: 0, syncError: "", loaded: false, master: null, past: [] };
function loadApi() { try { const j = JSON.parse(getLS("api", "")); return j && j.url && j.token ? j : null; } catch (e) { return null; } }

/* ---------- 窓口 ---------- */
/** 窓口に送る。通信エラー（iPhone では「Load failed」）の時は、自動で2回までやり直す。症例・写真・点検の記録は、同じIDなら上書きなので、重ならない */
async function netFetch(url, init) {
  for (let k = 0; ; k++) {
    try { return await fetch(url, init); }
    catch (e) {
      if (e && e.name === "AbortError") throw new Error("時間がかかりすぎました。電波の良い所で、もう一度お試しください");
      if (k >= 2) throw new Error("窓口につながりませんでした。電波を確認して、もう一度お試しください（" + String((e && e.message) || e).slice(0, 40) + "）");
      await new Promise((r) => setTimeout(r, 1200 * (k + 1)));
    }
  }
}
async function apiCall(body, ms) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms || 60000);
  try {
    const res = await netFetch(S.api.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ token: S.api.token, ...body }), signal: ctl.signal, redirect: "follow" });
    let j; try { j = await res.json(); } catch (e) { throw new Error("窓口の応答が不正です（" + res.status + "）。URL・公開の設定・電波を確認してください"); }
    if (!j.ok) throw new Error(j.error === "unauthorized" ? "合言葉が違います（または、止められています）" : (j.error || "窓口からの返事が不正です"));
    return j;
  } finally { clearTimeout(timer); }
}
let loading = false;
async function loadAll(manual) {
  if (!S.api || loading) return false;
  loading = true;
  const api0 = S.api;
  try {
    const j = await apiCall({ action: "honshaList" });
    if (S.api !== api0) return false;
    S.records = (j.records || []).filter((r) => r && r.id).map((r) => ({ ...r, id: String(r.id), t: Date.parse(r.created_at) || 0 }));
    const items = {};
    const a = (j.honsha && j.honsha.items) || {}, b = S.items || {};
    for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) { items[id] = !a[id] ? b[id] : !b[id] ? a[id] : ((Number(b[id].at) || 0) > (Number(a[id].at) || 0) ? b[id] : a[id]); } // 手元で保存したばかりの値を、古い読み込みで巻き戻さない
    S.items = items;
    S.docs = j.docs || {};   // 依頼ごとの見積・書類（本社だけ）
    S.past = (j.past || []).filter((r) => r && r.id).map((r) => ({ ...r, id: String(r.id), t: Date.parse(r.created_at) || 0 })); // 過去の症例（読むだけ）
    S.syncedAt = Date.now(); S.syncError = ""; S.loaded = true;
    return true;
  } catch (e) {
    S.syncError = String((e && e.message) || e);
    if (manual) toast("読み込めませんでした：" + S.syncError.slice(0, 60));
    return false;
  } finally { loading = false; renderSync(); }
}
function renderSync() {
  const el = $("syncInfo"); if (!el) return;
  if (!S.api) { el.textContent = ""; return; }
  el.textContent = S.syncError ? "窓口につながりません" : S.syncedAt ? "自動更新 " + new Date(S.syncedAt).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" }) : "読み込み中…";
  el.className = "syncInfo" + (S.syncError ? " bad" : "");
}

/* ---------- 状態の判定 ---------- */
const item = (r) => S.items[r.id] || {};
function stage(r) { // todo 未手配／work 進行中／billing 請求待ち／billed 請求済み
  const it = item(r);
  if (it.billed) return "billed";
  if (it.progress === "done") return it.bill_kind === "none" ? "billed" : "billing";
  if (it.progress === "arranged" || it.progress === "scheduled") return "work";
  return "todo";
}
const STAGE_LABEL = { todo: "未手配", work: "進行中", billing: "請求待ち", billed: "請求済み" };
const stLabel = (r, st) => (st === "billed" && item(r).bill_kind === "none" && !item(r).billed ? "請求なし" : STAGE_LABEL[st]); // 請求区分「請求しない」は、施工完了で、請求待ちに出さず「請求なし」で終わり
const BILL_KINDS = [["", "未選択"], ["charge", "請求する"], ["none", "請求しない（保証・サービス）"], ["tbd", "未定"]];
const STAGE_CLS = { todo: "todo", work: "work", billing: "bill", billed: "ok" };
const yen = (v) => (v === "" || v == null || isNaN(Number(v)) ? "—" : Number(v).toLocaleString("ja-JP") + "円");
const fmtDate = (t) => { if (!t) return ""; const d = new Date(t); return d.getFullYear() + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + String(d.getDate()).padStart(2, "0"); };
const gross = (it) => (it.bill_amount !== "" && it.bill_amount != null && !isNaN(Number(it.bill_amount)) && it.cost !== "" && it.cost != null && !isNaN(Number(it.cost)) ? Number(it.bill_amount) - Number(it.cost) : null);
const route = () => { const h = location.hash.replace(/^#\/?/, ""); const [name, id] = h.split("/"); return { name: name || "map", id: id ? decodeURIComponent(id) : "" }; };

let toastTimer = null;
function toast(msg) { const el = $("toast"); el.textContent = msg; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 2800); }

/* ---------- 建物・分類の絵（山郷サポートの絵を使う。無ければ出さない） ---------- */
const bldImg = (id) => `<img class="bimg" src="art/bld-${esc(id)}.webp" alt="" loading="lazy" onerror="this.remove()">`;
const catImg = (id) => `<img class="cimg" src="art/${esc(String(id || "").toLowerCase())}.webp" alt="" loading="lazy" onerror="this.remove()">`;
const pad2 = (n) => String(n).padStart(2, "0");
const ymNow = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`; };

/* ---------- 新着（まだ開いていない依頼） ---------- */
const seenSet = () => { try { return new Set(JSON.parse(getLS("seen", "[]"))); } catch (e) { return new Set(); } };
function markSeen(ids) { const s = seenSet(); ids.forEach((i) => s.add(i)); setLS("seen", JSON.stringify([...s].slice(-800))); }
function initSeen() { if (getLS("seen") === "" && S.loaded) markSeen(S.records.map((r) => r.id)); } // 初めて開いた時は、今までの依頼を「新着」にしない
function updateTitle() { const s = seenSet(), n = S.records.filter((r) => !s.has(r.id)).length; document.title = (n ? `(${n}) ` : "") + "山郷サポート 本社"; }

/* ---------- 業者データ（手配先の候補。設計者の合言葉なら受け取れる。無くても使える） ---------- */
async function loadMaster() {
  try {
    const info = await apiCall({ action: "masterInfo" }, 20000);
    let cur = null; try { cur = JSON.parse(getLS("master", "null")); } catch (e) { cur = null; }
    if (cur && cur.v === info.version && cur.u === info.updated) { S.master = cur.data; return; }
    const got = await apiCall({ action: "masterGet" }, 60000);
    S.master = got.data; setLS("master", JSON.stringify({ v: got.version, u: got.updated, data: got.data }));
  } catch (e) { /* 本社用の合言葉だけでは受け取れない。候補が出ないだけ */ }
}
const entryOf = (r) => (S.master && S.master.entries ? S.master.entries.find((e) => e.b === r.building_id && e.c === r.category_id) : null);

/* ---------- 業者の「直接連絡OK（解禁）」：まだ山郷からの修繕実績がない業者は「本社経由」（業者データの direct が false） ---------- */
// 業者は、窓口が業者データに付けた key（Auth.gs の coKey_）でまとめる。key が無い古い業者データの時だけ、同じ比べ方をここでする
const coKey = (s) => String(s || "").normalize("NFKC").replace(/\s/g, "").replace(/株式会社|有限会社|合同会社|\((株|有)\)/g, "");
/** 業者データの業者を、名前ごとにまとめる（担当している建物・分類の数つき） */
function companyMap() {
  const m = new Map();
  ((S.master && S.master.entries) || []).forEach((e) => (e.none ? [] : e.companies || []).forEach((c) => {
    const k = c.key || coKey(c.name); if (!k) return;
    const o = m.get(k) || { key: k, name: c.name, phone: c.phone || "", contact: c.contact || "", direct: c.direct !== false, spots: [] };
    if (c.direct === false) o.direct = false;   // 1か所でも本社経由なら、本社経由として扱う（窓口は名前ごとにまとめて切り替える）
    o.spots.push(e); m.set(k, o);
  }));
  return m;
}
/** 手配先の名前（自由に書ける）から業者を探す：同じ名前か、名前に業者名が入っている（「map 河村さん」→ map）。いちばん長く合う業者 */
function coMatch(map, name) {
  const v = coKey(name); if (!v) return null;
  if (map.has(v)) return map.get(v);
  let best = null;
  map.forEach((c) => { if (c.key.length >= 2 && v.indexOf(c.key) >= 0 && (!best || c.key.length > best.key.length)) best = c; });
  return best;
}
const coOf = (name, map) => (name ? coMatch(map || companyMap(), name) : null);
/** その業者に、本社経由で手配した依頼（依頼の記録の「手配先」から数える）。exceptId の依頼は数えない */
function vendorStats(key, exceptId, map) {
  const m = map || companyMap();
  const list = S.records.filter((r) => r.id !== exceptId && item(r).vendor && (coMatch(m, item(r).vendor) || {}).key === key);
  const arranged = list.filter((r) => ["arranged", "scheduled", "done"].includes(item(r).progress));
  return { list, arranged: arranged.length, done: arranged.filter((r) => item(r).progress === "done").length };
}
/** 依頼の手配の画面の案内（手配先が本社経由の業者の時） */
function hqVendorNote(name, recId, map) {
  const co = coOf(name, map);
  if (!co || co.direct) return "";
  const st = vendorStats(co.key, recId, map);
  return st.done
    ? `<div class="hqNoteBox">「${esc(co.name)}」は、<b>本社経由</b>の業者です（本社経由の施工完了 ${st.done}件）。業者に「今後は山郷から直接連絡がいく」と伝えて了承をもらえたら、<a href="#/vendors">業者</a>の画面で「直接連絡OK」にできます。</div>`
    : `<div class="hqNoteBox first"><b>初回です。</b>「${esc(co.name)}」は、まだ山郷からの修繕実績がない業者（本社経由）です。<br>完了したら、業者に「<b>今後は山郷から直接連絡がいく</b>」と伝えて、了承をもらってください（請求の流れも確認）。了承をもらえたら、<a href="#/vendors">業者</a>の画面で「直接連絡OK」にします。</div>`;
}

/* ---------- 一覧 ---------- */
const F = { stage: "open", q: "", bld: "", late: "" };
const LATE_ARRANGE_DAYS = 3, LATE_BILL_DAYS = 30; // 窓口の朝のメールと同じ基準
/** 遅れ：手配（3日たっても未手配）／請求（施工完了から30日たっても未請求。「請求しない」は除く） */
function lateInfo() {
  const now = Date.now(), DAY = 86400000, arrange = [], bill = [];
  S.records.forEach((r) => {
    const st = stage(r), it = item(r);
    if (st === "todo" && r.t && now - r.t > LATE_ARRANGE_DAYS * DAY) arrange.push(r);
    if (st === "billing") { const dt = Date.parse(it.done_at) || Number(it.at) || 0; if (dt && now - dt > LATE_BILL_DAYS * DAY) bill.push(r); }
  });
  return { arrange, bill };
}
function lateBanner() {
  if (!S.loaded) return "";
  const l = lateInfo(); if (!l.arrange.length && !l.bill.length) return "";
  return `<div class="lateBanner">${l.arrange.length ? `<span>手配が遅れている依頼が <b>${l.arrange.length}件</b></span><button class="lateBtn" data-late="arrange">見る</button>` : ""}${l.bill.length ? `<span>請求が漏れていそうな依頼が <b>${l.bill.length}件</b></span><button class="lateBtn" data-late="bill">見る</button>` : ""}</div>`;
}
function wireLate(main) { main.querySelectorAll(".lateBtn").forEach((b) => (b.onclick = () => { F.late = b.dataset.late; F.stage = b.dataset.late === "bill" ? "billing" : "todo"; F.bld = ""; location.hash = "#/list"; })); }
function kpiHtml(counts) {
  const wait = S.records.filter((r) => stage(r) === "billing"), waitSum = wait.reduce((a, r) => a + (Number(item(r).bill_amount) || 0), 0);
  const ym = ymNow(), mon = S.records.filter((r) => item(r).bill_month === ym && (item(r).bill_amount || item(r).cost));
  const monBill = mon.reduce((a, r) => a + (Number(item(r).bill_amount) || 0), 0), monCost = mon.reduce((a, r) => a + (Number(item(r).cost) || 0), 0);
  const s = seenSet(), nNew = S.records.filter((r) => !s.has(r.id)).length;
  return `<div class="kpis">
    <button class="kpi todo" data-s="todo">${icn("order", "kIc")}<small>未手配</small><b>${counts.todo}</b>${nNew ? `<span class="kNew">新着 ${nNew}</span>` : ""}</button>
    <button class="kpi work" data-s="work">${icn("schedule", "kIc")}<small>進行中</small><b>${counts.work}</b></button>
    <button class="kpi bill" data-s="billing">${icn("invoice", "kIc")}<small>請求待ち</small><b>${counts.billing}</b><span>${waitSum ? yen(waitSum) : ""}</span></button>
    <div class="kpi ok">${icn("margin", "kIc")}<small>${Number(ym.slice(5))}月の請求</small><b class="yen">${monBill ? yen(monBill) : "—"}</b><span>${monBill ? "粗利 " + yen(monBill - monCost) : ""}</span></div></div>`;
}
function viewList(main) {
  if (!S.api) return viewEmptyApi(main);
  if (route().name === "list" && F.keepBld !== F.bld) { /* 建物画面から戻った時の絞り込みは、そのまま使う */ }
  const counts = { all: S.records.length, open: 0, todo: 0, work: 0, billing: 0, billed: 0, past: S.past.length };
  S.records.forEach((r) => { const st = stage(r); counts[st]++; if (st !== "billed") counts.open++; });
  const chips = [["open", "対応が必要"], ["todo", "未手配"], ["work", "進行中"], ["billing", "請求待ち"], ["billed", "請求済み"], ["all", "すべて"], ["past", "過去の症例"]];
  const blds = [...new Map([...S.records, ...S.past].map((r) => [r.building_id, r.building])).entries()];
  const lateSet = F.late ? new Set(lateInfo()[F.late].map((r) => r.id)) : null;
  main.innerHTML = `<h2>山郷からの依頼</h2>${lateBanner()}${F.late ? `<div class="lateNote">遅れている依頼だけを表示しています（${F.late === "bill" ? "請求漏れの疑い" : "手配の遅れ"}）<button class="lateBtn" id="lateOff">すべて表示</button></div>` : ""}${kpiHtml(counts)}
    <div class="chips">${chips.map(([k, l]) => `<button class="fchip${F.stage === k ? " on" : ""}" data-s="${k}">${l}<small>${counts[k]}</small></button>`).join("")}</div>
    <div class="searchRow"><input id="q" type="search" placeholder="建物・内容・業者で探す" value="${esc(F.q)}"> <select id="fb"><option value="">すべての建物</option>${blds.map(([id, n]) => `<option value="${esc(id)}"${F.bld === id ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></div>
    <div id="listBody"></div>`;
  main.querySelectorAll(".fchip, .kpi[data-s]").forEach((el) => (el.onclick = () => { F.stage = el.dataset.s; F.late = ""; viewList(main); }));
  wireLate(main); if ($("lateOff")) $("lateOff").onclick = () => { F.late = ""; viewList(main); };
  $("q").oninput = (e) => { F.q = e.target.value; renderListBody(); };
  $("fb").onchange = (e) => { F.bld = e.target.value; renderListBody(); };
  renderListBody();
}
const lateIds = () => new Set(lateInfo()[F.late || "arrange"].map((r) => r.id));
function renderListBody() {
  const box = $("listBody"); if (!box) return;
  const q = F.q.trim().toLowerCase(), seen = seenSet();
  if (F.stage === "past") { // 過去の症例：読むだけ（手配・請求の対象ではない）。新しい順
    const pl = S.past.filter((r) => (!F.bld || r.building_id === F.bld) && (!q || [r.building, r.category, r.what, r.how, r.vendor, r.cause, r.memo, r.hq_note].join(" ").toLowerCase().includes(q))).sort((a, b) => b.t - a.t);
    if (!pl.length) { box.innerHTML = `<div class="empty">該当する過去の症例はありません</div>`; return; }
    box.innerHTML = pl.slice(0, 150).map((r) => `<div class="card past"><div class="cardImg">${bldImg(r.building_id)}</div><div class="cardBody"><div class="top"><span class="ttl">${catImg(r.category_id)}${esc(r.building)}｜${esc(r.category)}</span><span class="chip">過去</span></div><div class="what">${esc(r.what)}</div><div class="meta">${r.t ? fmtDate(r.t) : "日付なし"}${r.vendor ? "　業者：" + esc(r.vendor) : ""}${r.amount !== "" && r.amount != null ? "　金額：" + (isFinite(Number(r.amount)) ? yen(Number(r.amount)) : esc(r.amount)) : ""}${r.cause ? "　原因：" + esc(r.cause) : ""}</div>${r.how || r.memo ? `<div class="meta">${esc([r.how, r.memo].filter(Boolean).join(" ／ "))}</div>` : ""}${r.hq_note ? `<div class="meta hqNote">本社用メモ（山郷には見えません）：${esc(r.hq_note)}</div>` : ""}</div></div>`).join("") + (pl.length > 150 ? `<div class="note" style="padding:8px 2px">新しい順に150件を表示しています（全${pl.length}件）。建物やキーワードで絞ってください</div>` : "");
    return;
  }
  const list = S.records.filter((r) => {
    const st = stage(r);
    if (F.stage === "open" ? st === "billed" : F.stage !== "all" && st !== F.stage) return false;
    if (F.bld && r.building_id !== F.bld) return false;
    if (F.late && !lateIds().has(r.id)) return false;
    if (q && ![r.building, r.category, r.what, r.how, r.sender, item(r).vendor, item(r).memo].join(" ").toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0) || b.t - a.t);
  if (!list.length) { box.innerHTML = `<div class="empty"><img class="emptyArt" src="art/hero.webp" alt="" onerror="this.remove()"><br>${S.loaded ? "該当する依頼はありません" : S.syncError ? esc(S.syncError) : "読み込んでいます…"}</div>`; return; }
  box.innerHTML = list.map((r) => {
    const st = stage(r), it = item(r);
    return `<a class="card ${r.urgent ? "urgent " : ""}${st}" href="#/r/${encodeURIComponent(r.id)}">
      <div class="cardImg">${bldImg(r.building_id)}</div>
      <div class="cardBody"><div class="top">${seen.has(r.id) ? "" : `<span class="chip new">新着</span>`}${r.urgent ? `<span class="chip urgent">急ぎ</span>` : ""}<span class="ttl">${catImg(r.category_id)}${esc(r.building)}｜${esc(r.category)}</span><span class="chip ${STAGE_CLS[st]}">${stLabel(r, st)}${st === "work" ? "（" + progLabel(it.progress) + "）" : ""}</span><span class="chip">山郷：${esc(SANGO_STATUS[r.sango_status] || "依頼中")}</span></div>
      <div class="what">${esc(r.what)}</div>
      <div class="meta">${fmtDate(r.t)}　${esc(r.sender)}${it.vendor ? "　手配先：" + esc(it.vendor) : ""}${it.bill_amount ? "　請求 " + yen(it.bill_amount) : ""}</div></div></a>`;
  }).join("");
}


/* ---------- 敷地マップ（メイン画面）：建物を押すと、その建物の依頼へ ---------- */
// 公式サイトの敷地イラストマップ（art/sitemap.svg、viewBox 891.396×527.086）の上に、建物の位置（viewBox の座標）を重ねる。
const MAP_W = 891.396, MAP_H = 527.086;
const BLDS = [ // id、名前、マップ上の位置（無い建物は、下の一覧から選ぶ）
  { id: "haru", name: "春", at: [15, 167, 34, 42] }, { id: "kou", name: "香", at: [26, 106, 34, 44] }, { id: "san", name: "山", at: [119, 131, 26, 31] }, { id: "reception", name: "レセプション", at: [197, 164, 17, 30] },
  { id: "u", name: "宇", at: [295, 312, 48, 68] }, { id: "chi", name: "地", at: [357, 297, 63, 59] }, { id: "wa", name: "和", at: [434, 329, 60, 32] },
  { id: "kumajirushi", name: "熊印雑貨", at: [507, 368, 17, 10] }, { id: "larch", name: "店舗レストラン棟", at: [544, 327, 87, 40] }, { id: "botanical", name: "ボタニカル", at: [680, 329, 44, 45] },
  { id: "haruka", name: "HARUKA（カフェ）", at: [475, 396, 56, 33] }, { id: "gaiko", name: "外構・敷地全体", at: null },
];
let mapSvg = null, selB = "", mapZone = "";
// スマホ（縦）では、敷地全体は押しにくいので、3つのエリアに分け、エリアを押すと、そこだけが大きく出る（座標は viewBox）
const ZONES = [
  { id: "n", name: "北エリア", sub: "春・香・レセプション", r: [0, 80, 270, 170] },
  { id: "c", name: "中央エリア", sub: "宇・地・和・熊印・HARUKA", r: [283, 285, 245, 160] },
  { id: "e", name: "東エリア", sub: "店舗棟・ボタニカル", r: [532, 290, 218, 150] },
];
const isNarrow = () => window.matchMedia && window.matchMedia("(max-width: 720px)").matches;
async function loadMapSvg() { if (mapSvg === null) { try { mapSvg = await (await fetch("art/sitemap.svg")).text(); } catch (e) { mapSvg = ""; } } return mapSvg; }
/** 建物ごとの状況：open＝請求済みでない依頼の数、tone＝いちばん急ぐ状態（todo 未手配／bill 請求待ち／work 進行中）、nNew＝新着 */
function bldStat(id) {
  const seen = seenSet(), list = S.records.filter((r) => r.building_id === id), open = list.filter((r) => stage(r) !== "billed");
  const has = (st) => open.some((r) => stage(r) === st);
  return { all: list.length, open: open.length, tone: has("todo") ? "todo" : has("billing") ? "bill" : has("work") ? "work" : "", nNew: list.filter((r) => !seen.has(r.id)).length, urgent: open.some((r) => r.urgent) };
}
/* 建物の中（平面図）：窓口から受け取る（社内の資料。公開のリポジトリには入れない） */
const FPH = { info: null, cache: new Map() };
/* ---------- 点検の状態（建物の中の図のピン用。見るだけ） ---------- */
const FPI = { data: null, at: 0 };
async function fphInsp() {   // 5分以内に読んだものは、そのまま使う
  if (!S.api) return null;
  if (FPI.data && Date.now() - FPI.at < 300000) return FPI.data;
  try { const j = await apiCall({ action: "inspectList" }, 45000); FPI.data = { items: j.items || [], logs: j.logs || [] }; FPI.at = Date.now(); } catch (e) { /* 読めなくても、図は見られる */ }
  return FPI.data;
}
/** 機器のピンの点検の状態（inspcore.js。リーダー・管理者と同じ判定）。索引は描くたびに1回だけ作る */
function fphPinOpts(bid) {
  let idx = new Map(), items = {};
  return { art: "../sango-support/art/insp-",
    prepare: () => { items = IC.byId(FPI.data ? FPI.data.items : []); idx = IC.index(FPI.data ? FPI.data.logs : []); },
    status: (eq) => IC.pinStatus(items, idx, bid, eq) };
}
async function fphInfo() { if (FPH.info) return FPH.info; if (!S.api) return null; FPH.info = await fpPlanInfo(apiCall); return FPH.info; }
const fphLoad = (bid) => fpPlanLoad(apiCall, bid);   // 端末に控え、版が同じなら控え（floorplan.js）
/* ---------- 宿泊とシフト（山郷シフト表を、窓口が読むだけ。2026-12-10） ----------
 * 記号：in＝チェックイン15時ごろ／out＝チェックアウト11時ごろ／out in＝11〜15時に清掃／A・C＝連泊（スタッフが部屋に入る。C はシーツ交換も） */
let stayTab = "today", stayBusy = false;
const ymd = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const addD = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return ymd(d); };
const WD = ["日", "月", "火", "水", "木", "金", "土"];
const dLabel = (s) => { const d = new Date(s + "T12:00:00"); return (d.getMonth() + 1) + "/" + d.getDate() + "（" + WD[d.getDay()] + "）"; };
/** 記号 → 表示（短い印・説明・色） */
function stayMark(raw) {
  const s = String(raw || "").trim(), k = s.toLowerCase().replace(/\s+/g, "");
  if (!s) return { t: "空き", d: "一日入れる", c: "free" };
  if (k === "outin") return { t: "out in", d: "清掃 11〜15時 → 15時 in", c: "oi" };
  if (k === "out") return { t: "out", d: "11時 out。そのあと空き", c: "out" };
  if (k === "in") return { t: "in", d: "15時ごろ in。それまで空き", c: "in" };
  if (k === "a") return { t: "連泊 A", d: "タオル・アメニティ・ゴミ回収・薪", c: "ac" };
  if (k === "c") return { t: "連泊 C", d: "A ＋シーツ交換", c: "ac" };
  return { t: s.slice(0, 12), d: "", c: "x" };
}
async function loadStay(force) {
  if (!S.api || stayBusy) return;
  if (!force && S.stay && Date.now() - S.stayAt < 5 * 60 * 1000) return;
  stayBusy = true;
  try { const j = await apiCall({ action: "stayShift" }, 60000); S.stay = j; S.stayAt = Date.now(); S.stayErr = ""; }
  catch (e) { S.stayErr = String((e && e.message) || e); }
  finally { stayBusy = false; const b = $("stayBox"); if (b) { b.innerHTML = stayBoxHtml(); wireStay(); } const d = $("stayStrip"); if (d) d.innerHTML = stayStripHtml(d.dataset.b, d.dataset.base); }
}
function stayBoxHtml() {
  if (!S.stay) return `<div class="note">${S.stayErr ? "シフト表を読めませんでした（" + esc(S.stayErr.slice(0, 60)) + "）" : "シフト表を読んでいます…"}</div>`;
  const today = ymd(new Date()), days = S.stay.days || {}, blds = S.stay.buildings || [];
  const tabs = [["today", "今日"], ["tomorrow", "明日"], ["week", "今週"]].map(([k, l]) => `<button type="button" class="stayTab${stayTab === k ? " on" : ""}" data-st="${k}">${l}${k === "today" ? " " + dLabel(today) : k === "tomorrow" ? " " + dLabel(addD(today, 1)) : ""}</button>`).join("");
  let body = "";
  if (stayTab === "week") {
    const ds = [0, 1, 2, 3, 4, 5, 6].map((i) => addD(today, i));
    body = `<div class="stayWeek"><table><tr><th></th>${ds.map((d) => `<th${d === today ? ' class="today"' : ""}>${esc(dLabel(d))}</th>`).join("")}</tr>${blds.map((b) => `<tr><th>${esc(b.label)}</th>${ds.map((d) => { const m = stayMark(((days[d] || {}).stay || {})[b.id]); return `<td><span class="sp ${m.c}" title="${esc(m.d)}">${esc(m.t)}</span></td>`; }).join("")}</tr>`).join("")}
      <tr><th>人</th>${ds.map((d) => `<td class="stayN">${((days[d] || {}).staff || []).length}人</td>`).join("")}</tr></table></div>`;
  } else {
    const d = stayTab === "today" ? today : addD(today, 1), day = days[d];
    if (!day) body = `<div class="note">この日は、シフト表にまだありません</div>`;
    else {
      body = `<div class="stayList">${blds.map((b) => { const m = stayMark(day.stay[b.id]); return `<div class="stayRow"><b>${esc(b.label)}</b><span class="sp ${m.c}">${esc(m.t)}</span><span class="stayD">${esc(m.d)}</span></div>`; }).join("")}</div>
        <div class="stayH">シフト（宿泊）</div>${(day.staff || []).map((p) => `<div class="stayStaff"><span>${esc(p.name)}</span><span>${esc(p.time)}</span></div>`).join("") || `<div class="note">働く人は、シフト表にありません</div>`}
        ${day.off ? `<div class="stayStaff muted"><span>休み・希望休など</span><span>${day.off}人</span></div>` : ""}
        ${day.event ? `<div class="stayEv">${esc(day.event)}</div>` : ""}`;
    }
  }
  const at = S.stay.updated ? new Date(S.stay.updated) : null;
  return `<div class="stayHead"><h3>宿泊とシフト</h3><span class="note">山郷シフト表 ${at ? at.getHours() + ":" + String(at.getMinutes()).padStart(2, "0") + " 時点" : ""}　<button type="button" class="linkBtn" id="stayReload">読み直す</button></span></div><div class="stayTabs">${tabs}</div>${body}`;
}
function wireStay() {
  document.querySelectorAll(".stayTab").forEach((b) => (b.onclick = () => { stayTab = b.dataset.st; const box = $("stayBox"); if (box) { box.innerHTML = stayBoxHtml(); wireStay(); } }));
  const r = $("stayReload"); if (r) r.onclick = () => { S.stay = null; const box = $("stayBox"); if (box) box.innerHTML = stayBoxHtml(); loadStay(true); };
}
/** 依頼の詳細：その棟の2週間（訪問予定日があれば、その2日前から） */
function stayStripHtml(bid, base) {
  if (!S.stay) return `<div class="note">${S.stayErr ? "シフト表を読めませんでした" : "シフト表を読んでいます…"}</div>`;
  if (!(S.stay.buildings || []).some((b) => b.id === bid)) return "";
  const today = ymd(new Date()), start = base && base > today ? addD(base, -2) : today, days = S.stay.days || {};
  const ds = Array.from({ length: 14 }, (_, i) => addD(start, i));
  return `<div class="stayStrip">${ds.map((d) => { const m = stayMark(((days[d] || {}).stay || {})[bid]), has = !!days[d]; return `<div class="sc${d === base ? " vis" : ""}${d === today ? " today" : ""}"><b>${esc(dLabel(d))}</b>${has ? `<span class="sp ${m.c}">${esc(m.t)}</span>` : `<span class="note">―</span>`}${d === base ? `<i>訪問予定</i>` : ""}</div>`; }).join("")}</div>
    <div class="stayLeg"><span><span class="sp free">空き</span>一日入れる</span><span><span class="sp out">out</span>11時以降</span><span><span class="sp in">in</span>15時まで</span><span><span class="sp oi">out in</span>清掃の11〜15時</span><span><span class="sp ac">連泊</span>スタッフ入室あり</span></div>`;
}
async function viewMap(main) {
  if (!S.api) return viewEmptyApi(main);
  const counts = { all: S.records.length, open: 0, todo: 0, work: 0, billing: 0, billed: 0 };
  S.records.forEach((r) => { const st = stage(r); counts[st]++; if (st !== "billed") counts.open++; });
  const svg0 = await loadMapSvg();
  const narrow = isNarrow(), zone = narrow ? ZONES.find((z) => z.id === mapZone) : null, [vx, vy, vw, vh] = zone ? zone.r : [0, 0, MAP_W, MAP_H];
  const svg = svg0 && zone ? svg0.replace(/viewBox="[^"]*"/, `viewBox="${vx} ${vy} ${vw} ${vh}"`) : svg0;
  const pc = (v, base, size) => (((v - base) / size) * 100).toFixed(2);
  const spots = narrow && !zone ? ZONES.map((z) => `<button class="zoneBtn" data-z="${z.id}" style="left:${pc(z.r[0], 0, MAP_W)}%;top:${pc(z.r[1], 0, MAP_H)}%;width:${((z.r[2] / MAP_W) * 100).toFixed(2)}%;height:${((z.r[3] / MAP_H) * 100).toFixed(2)}%"><b>${z.name}</b></button>`).join("")
    : BLDS.filter((b) => b.at && (!zone || (b.at[0] + b.at[2] / 2 >= vx && b.at[0] + b.at[2] / 2 <= vx + vw && b.at[1] + b.at[3] / 2 >= vy && b.at[1] + b.at[3] / 2 <= vy + vh))).map((b) => {
      const st = bldStat(b.id), [x, y, w, h] = b.at;
      return `<button class="spot ${st.tone}${st.nNew ? " new" : ""}${st.urgent ? " urg" : ""}" data-b="${esc(b.id)}" title="${esc(b.name)}${st.open ? "：対応が必要 " + st.open + "件" : ""}" style="left:${pc(x + w / 2, vx, vw)}%;top:${pc(y + h / 2, vy, vh)}%;--w:${((w / vw) * 100).toFixed(2)}%;--h:${((h / vh) * 100).toFixed(2)}%">${st.open ? `<span class="spotN">${st.open}</span>` : ""}<span class="spotName">${esc(b.name)}</span></button>`;
    }).join("");
  const chips = BLDS.map((b) => { const st = bldStat(b.id); return `<button class="bchip ${st.tone}" data-b="${esc(b.id)}">${esc(b.name)}${st.open ? `<b>${st.open}</b>` : ""}${st.nNew ? `<i>新着</i>` : ""}</button>`; }).join("");
  const todo = S.records.filter((r) => stage(r) === "todo").sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0) || b.t - a.t).slice(0, 5);
  main.innerHTML = `<h2>山郷の敷地</h2>${lateBanner()}${kpiHtml(counts)}
    <div class="panel stayPanel" id="stayBox">${stayBoxHtml()}</div>
    <div class="mapCard">${zone ? `<button class="zoneBack" id="zoneBack">← 敷地全体（${zone.name}を表示中）</button>` : ""}<div class="mapWrap${zone ? " zoomed" : ""}" style="aspect-ratio:${vw} / ${vh}">${svg || `<div class="empty">マップを読み込めませんでした。下の一覧から選んでください。</div>`}${svg ? spots : ""}</div>
      <div class="mapLegend"><span><i class="lg todo"></i>未手配あり</span><span><i class="lg bill"></i>請求待ちあり</span><span><i class="lg work"></i>進行中</span><span class="note">${narrow && !zone ? "エリアを押すと、拡大します" : "建物を押すと、その建物の吹き出しが出ます"}</span></div></div>
    <div class="bchips">${chips}</div>
    <h3 class="subH">いま手配が必要な依頼</h3>${todo.map((r) => `<a class="card urgentLine" href="#/r/${encodeURIComponent(r.id)}"><div class="cardImg">${bldImg(r.building_id)}</div><div class="cardBody"><div class="top">${r.urgent ? `<span class="chip urgent">急ぎ</span>` : ""}<span class="ttl">${catImg(r.category_id)}${esc(r.building)}｜${esc(r.category)}</span></div><div class="what">${esc(r.what)}</div><div class="meta">${fmtDate(r.t)}　${esc(r.sender)}</div></div></a>`).join("") || `<div class="note" style="padding:6px 2px">未手配の依頼は、ありません</div>`}`;
  wireStay(); loadStay(false);
  const wrap = main.querySelector(".mapWrap");
  const showPrev = (id) => { // 建物を押すと、その建物の近くに吹き出し（この建物ですか？ → 依頼／図面・点検）
    const b = BLDS.find((x) => x.id === id) || { id, name: id }, st = bldStat(id);
    const spot = wrap && wrap.querySelector(`.spot[data-b="${CSS.escape(id)}"]`);
    if (!spot || typeof mpShow !== "function") { location.hash = "#/b/" + encodeURIComponent(id); return; }   // マップに出ていない建物は、すぐ建物の画面へ
    main.querySelectorAll(".spot, .bchip").forEach((e) => e.classList.toggle("sel", e.dataset.b === id));
    mpShow(wrap, spot, {
      img: bldImg(id), name: b.name,
      stat: `${st.open ? `対応が必要な依頼 <b>${st.open}</b>件` : "対応が必要な依頼はありません"}${st.nNew ? `　<span class="chip new">新着 ${st.nNew}</span>` : ""}${st.urgent ? `　<span class="chip urgent">急ぎ</span>` : ""}<br>これまでの依頼 ${st.all}件`,
      buttons: [
        { label: "依頼", sub: "この建物の依頼", primary: true, onClick: () => { location.hash = "#/b/" + encodeURIComponent(id); } },
        { label: "図面・点検", sub: "建物の中の図", onClick: async () => {
          const info = await fphInfo();
          if (!(info && info.buildings && info.buildings[id]) || typeof fpOpen !== "function") return toast("この建物の図面は、まだありません");
          await fphInsp();   // 点検の状態（故障の連絡を受けた時に、点検の状況を業者に伝えられるように）
          fpOpen({ title: b.name, load: () => fphLoad(id), ...fphPinOpts(id) });
        } },
      ],
      onClose: () => { selB = ""; main.querySelectorAll(".spot.sel, .bchip.sel").forEach((e) => e.classList.remove("sel")); },
    });
    selB = id; fphInfo().then((info) => { if (info && info.buildings && info.buildings[id]) fphLoad(id).catch(() => {}); fphInsp(); });   // 先に受け取っておく
  };
  if (wrap) wrap.onclick = (e) => { if (!e.target.closest(".spot") && !e.target.closest(".mpPop") && !e.target.closest(".zoneBtn")) { selB = ""; mpHide(wrap); main.querySelectorAll(".spot.sel, .bchip.sel").forEach((x) => x.classList.remove("sel")); } };
  main.querySelectorAll(".spot, .bchip").forEach((el) => (el.onclick = (e) => { e.stopPropagation(); showPrev(el.dataset.b); }));
  main.querySelectorAll(".zoneBtn").forEach((el) => (el.onclick = () => { mapZone = el.dataset.z; selB = ""; viewMap(main); }));
  if ($("zoneBack")) $("zoneBack").onclick = () => { mapZone = ""; selB = ""; viewMap(main); };
  if (selB && wrap && wrap.querySelector(`.spot[data-b="${CSS.escape(selB)}"]`)) showPrev(selB); // 自動更新で描き直しても、選択を保つ
  main.querySelectorAll(".kpi[data-s]").forEach((el) => (el.onclick = () => { F.stage = el.dataset.s; F.bld = ""; F.late = ""; location.hash = "#/list"; }));
  wireLate(main);
}
/** 建物の画面：その建物の依頼だけ（マップに戻れる） */
function viewBuilding(main, id) {
  const b = BLDS.find((x) => x.id === id) || { id, name: id }, st = bldStat(id);
  F.bld = id;
  const counts = { all: 0, open: 0, todo: 0, work: 0, billing: 0, billed: 0, past: S.past.filter((r) => r.building_id === id).length };
  S.records.filter((r) => r.building_id === id).forEach((r) => { const s2 = stage(r); counts[s2]++; counts.all++; if (s2 !== "billed") counts.open++; });
  const chips = [["open", "対応が必要"], ["todo", "未手配"], ["work", "進行中"], ["billing", "請求待ち"], ["billed", "請求済み"], ["all", "すべて"], ["past", "過去の症例"]];
  main.innerHTML = `<p><a href="#/map" class="note">← 敷地マップ</a></p>
    <div class="hero enter">${bldImg(id)}<div class="heroText"><div class="heroSub">${st.open ? `対応が必要な依頼 ${st.open}件` : "対応が必要な依頼はありません"}${st.nNew ? `　<span class="chip new">新着 ${st.nNew}</span>` : ""}</div><h2>${esc(b.name)}</h2></div></div>
    <div class="chips">${chips.map(([k, l]) => `<button class="fchip${F.stage === k ? " on" : ""}" data-s="${k}">${l}<small>${counts[k]}</small></button>`).join("")}</div>
    <div id="listBody"></div>`;
  main.querySelectorAll(".fchip").forEach((el) => (el.onclick = () => { F.stage = el.dataset.s; viewBuilding(main, id); }));
  renderListBody();
}

/* ---------- 詳細 ---------- */
const photoCache = new Map();
function photoUrl(name) {
  if (!photoCache.has(name)) photoCache.set(name, apiCall({ action: "getPhoto", name }, 60000).then((x) => { const bin = atob(x.data); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return URL.createObjectURL(new Blob([u8], { type: x.mime || "image/jpeg" })); }).catch(() => { photoCache.delete(name); return null; }));
  return photoCache.get(name);
}
const STEPS = ["依頼を受けた", "手配済み", "施工待ち", "施工完了", "請求済み"];
const STEP_ICONS = ["order", "arrange", "schedule", "done", "invoice"];
const icn = (n, c) => `<img class="${c || "ic"}" src="art/ic-${n}.webp" alt="" onerror="this.remove()">`;
const stepIdx = (r) => { const it = item(r); return it.billed ? 4 : it.progress === "done" ? 3 : it.progress === "scheduled" ? 2 : it.progress === "arranged" ? 1 : 0; };
let viewTok = 0, saveBusy = false, replyBusy = false;
/** 山郷への連絡の経過（新しい順）。一番新しい1件だけ取り消せる */
function replyListHtml(list) {
  const a = (list || []).slice().reverse();
  if (!a.length) return `<div class="note replyNone">山郷への連絡は、まだありません</div>`;
  return `<div class="replyH">これまでの連絡（山郷に見えています。新しい順）</div><ol class="replyLog">${a.map((x, i) => `<li><span class="replyT">${esc(fmtDT(x.t))}${x.by ? "　" + esc(x.by) : ""}</span><span class="replyX">${esc(x.text)}</span>${i === 0 ? `<button type="button" class="linkBtn" id="replyUndo">取り消す</button>` : ""}</li>`).join("")}</ol>`;
}
/** 本社メモの経過（新しい順。山郷には見えない）。一番新しい1件だけ取り消せる */
function memoListHtml(list) {
  const a = (list || []).slice().reverse();
  if (!a.length) return `<div class="note replyNone">メモは、まだありません</div>`;
  return `<ol class="replyLog memoLog">${a.map((x, i) => `<li><span class="replyT">${esc(fmtDT(x.t)) || "（日時なし）"}${x.by ? "　" + esc(x.by) : ""}</span><span class="replyX">${esc(x.text)}</span>${i === 0 ? `<button type="button" class="linkBtn" id="memoUndo">取り消す</button>` : ""}</li>`).join("")}</ol>`;
}
/* ---------- 見積・書類（業者の見積 PDF など。本社だけ。窓口のドライブ「山郷サポート_書類」） ---------- */
const DOC_MAX = 10 * 1024 * 1024, DOC_TYPES = { "application/pdf": "PDF", "image/jpeg": "写真", "image/png": "写真" };
const fmtSize = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + "MB" : Math.max(1, Math.round(n / 1024)) + "KB");
function docListHtml(list) {
  const a = (list || []).slice().reverse();
  if (!a.length) return `<div class="note replyNone">書類は、まだありません</div>`;
  return `<ul class="docList">${a.map((d) => `<li><button type="button" class="linkBtn docOpen" data-doc="${esc(d.id)}">${esc(d.name)}</button><span class="chip">${esc(DOC_TYPES[d.mime] || "")}</span><span class="replyT">${esc(fmtSize(d.size))}　${esc(fmtDT(d.at))}${d.by ? "　" + esc(d.by) : ""}</span>${d.note ? `<span class="docNote">${esc(d.note)}</span>` : ""}<button type="button" class="linkBtn docRm" data-doc="${esc(d.id)}">取り消す</button></li>`).join("")}</ul>`;
}
const fileB64 = (f) => new Promise((ok, ng) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(",")[1] || ""); fr.onerror = () => ng(new Error("ファイルを読めませんでした")); fr.readAsDataURL(f); });
const fmtDT = (s) => { const d = new Date(s); return isNaN(d) ? "" : (d.getMonth() + 1) + "/" + d.getDate() + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };

/* ---------- 症例の場所（リーダーが図で選んだ部屋）。「図で場所を見る」で、その部屋に色を付けた図を開く ---------- */
const placeText = (p) => (p ? (p.floor_label ? p.floor_label + "・" : "") + p.room : "");
const placeHtml = (r) => (r && r.place && r.place.room ? `<div class="placeLine">場所：<b>${esc(placeText(r.place))}</b><button type="button" class="btn placeBtn" data-place="${esc(r.id)}">図で場所を見る</button></div>` : "");
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-place]");
  if (!b || typeof fpOpen !== "function") return;
  e.preventDefault(); e.stopPropagation();
  const r = S.records.find((x) => x.id === b.dataset.place);
  if (!r || !r.place) return;
  fpOpen({ title: r.building + "：場所", load: () => fphLoad(r.building_id), noPlan: true, roomView: { floor: r.place.floor, floorLabel: r.place.floor_label, room: r.place.room } });
});

/* ---------- 関連する依頼（本社が立てた「続きの依頼」。parent_id でつなぐ） ---------- */
function relHtml(r) {
  const parent = r.parent_id ? S.records.find((x) => x.id === r.parent_id) : null;
  const kids = S.records.filter((x) => x.parent_id === r.id).sort((a, b) => a.t - b.t);
  const row = (x, lbl) => `<li><span class="chip">${lbl}</span><a href="#/r/${encodeURIComponent(x.id)}">${esc(fmtDate(x.t))}　${esc(String(x.what || "").slice(0, 60))}</a><span class="note">　${esc(progLabel(item(x).progress || ""))}</span></li>`;
  return `<div class="panel relPanel"><h3>関連する依頼</h3>
    ${parent || kids.length ? `<ul class="relList">${parent ? row(parent, "元の依頼") : ""}${kids.map((x) => row(x, "続きの依頼")).join("")}</ul>` : `<div class="note">続きの対応が出た時（補修の時に別の傷が見つかった、など）は、「続きの依頼を立てる」で別の依頼にします。請求も別々に管理できます。</div>`}
    <div class="btnRow"><button type="button" class="btn" id="followOpen">＋続きの依頼を立てる</button></div>
    <div class="followBox" id="followBox" hidden>
      <label for="followWhat">続きの内容（山郷のリーダー・管理者にも見えます。業者の名前は書かない）</label>
      <textarea id="followWhat" maxlength="500" rows="2" placeholder="例）扉の交換（11/5 の補修の時に、扉に別の傷が見つかったため）"></textarea>
      <label class="vChk"><input type="checkbox" id="followClose"${(item(r).progress || "") !== "done" ? " checked" : ""}>この依頼（元の依頼）を「施工完了」にする</label>
      <label class="vChk"><input type="checkbox" id="followUrgent">急ぎ</label>
      <div class="btnRow"><button type="button" class="btn primary" id="followGo">続きの依頼を立てる</button><button type="button" class="btn" id="followCancel">やめる</button></div></div></div>`;
}
function viewDetail(main, id) {
  const r = S.records.find((x) => x.id === id);
  if (!r) { main.innerHTML = `<div class="empty">${S.loaded ? "その依頼は見つかりません。" : "読み込んでいます…"}<br><br><a class="btn" href="#/list">一覧へ戻る</a></div>`; return; }
  markSeen([r.id]); updateTitle();
  const it = item(r), tok = ++viewTok, si = stepIdx(r);
  const vendors = [...new Set(Object.values(S.items).map((x) => x.vendor).filter(Boolean))];
  const en = entryOf(r), cands = en && !en.none ? (en.companies || []) : [];
  main.innerHTML = `<p><a href="${F.bld ? "#/b/" + encodeURIComponent(F.bld) : "#/list"}" class="note">← ${F.bld ? "建物の画面" : "依頼の一覧"}</a></p>
    <div class="hero">${bldImg(r.building_id)}<div class="heroText"><div class="heroSub">${catImg(r.category_id)}${esc(r.category)}</div><h2>${r.urgent ? `<span class="chip urgent">急ぎ</span> ` : ""}${esc(r.building)}</h2>${placeHtml(r)}</div></div>
    <ol class="steps">${STEPS.map((l, i) => `<li class="${i < si ? "done" : i === si ? "now" : ""}">${icn(STEP_ICONS[i], "stepIc")}<span>${i + 1}</span>${l}</li>`).join("")}</ol>
    <div class="panel"><h3>依頼の内容　<span class="chip">山郷：${esc(SANGO_STATUS[r.sango_status] || "依頼中")}</span></h3>
      <dl class="kv"><dt>日付</dt><dd>${fmtDate(r.t)}</dd><dt>送った人</dt><dd>${esc(r.sender)}</dd><dt>何が起きたか</dt><dd>${esc(r.what)}</dd><dt>対応・希望</dt><dd>${esc(r.how || "—")}</dd><dt>山郷が見た業者</dt><dd>${esc(r.vendor || "—")}</dd></dl>
      <div class="photos" id="photos"></div></div>
    ${relHtml(r)}
    <div class="panel stayPanel" id="stayDetail"><h3>${esc(r.building)}の宿泊（業者の日程を決める時に）</h3><div id="stayStrip" data-b="${esc(r.building_id)}" data-base="${esc(it.visit_at || "")}">${stayStripHtml(r.building_id, it.visit_at || "")}</div></div>
    <div class="panel replyPanel"><h3>山郷への返事（山郷に表示されます）</h3>
      <div class="note" style="margin-bottom:8px">リーダー・管理者の画面に、「手配済み」の段階と、ここに書いた内容が出ます。<b>手配先の名前・粗利を乗せた請求額は、出ません。</b></div>
      <div class="form">
        <div><label>訪問予定日（業者が伺う日）</label><input type="date" id="fVisit" value="${esc(it.visit_at || "")}"></div>
        <div><label>業者の金額の目安（円。山郷に表示）</label><input type="text" id="fEstm" maxlength="40" placeholder="例）100000（約10万円なら、そのまま）" value="${esc(it.estimate == null ? "" : it.estimate)}"></div>
      </div>
      <div class="note">訪問予定日と金額の目安は、下の「保存する」で保存します。</div>
      <div class="replyAdd"><label for="fReply">山郷への連絡を足す（送ると、日時つきで下の経過に積まれます。前の連絡は書き換えません）</label>
        <textarea id="fReply" maxlength="200" rows="2" placeholder="例）業者から連絡がありました。11/20 午前に伺います"></textarea>
        <div class="replyTpl"><span class="note">よく使う連絡（押すと欄に入ります。直してから送れます）</span>${REPLY_TEMPLATES.map((t, i) => `<button type="button" class="tplBtn" data-tpl="${i}">${esc(t[0])}</button>`).join("")}</div>
        <div class="btnRow"><button type="button" class="btn primary" id="fReplySend">山郷に送る</button><span class="note">日程が決まっていなくても送れます</span></div></div>
      <div id="replyList">${replyListHtml(it.replies)}</div></div>
    <div class="panel"><h3>手配と請求（山郷側には見えません）</h3>
      ${en ? `<div class="cands"><div class="note">この建物・分類の担当業者（業者データより）${en.none ? "：設置なし" : ""}</div>${cands.map((c) => `<span class="cand"><button type="button" class="candBtn" data-v="${esc(c.name)}">${esc(c.name)}</button>${c.use ? `<span class="note">（${esc(c.use)}）</span>` : ""}${c.direct === false ? `<span class="chip hq" title="まだ山郷からの修繕実績がない業者。山郷のリーダーの画面では、電話が本社に回ります">本社経由</span>` : ""}${c.phone ? `<a class="tel" href="tel:${esc(String(c.phone).replace(/[^\d+]/g, ""))}">${esc(c.phone)}</a>` : ""}</span>`).join("") || `<span class="note">登録なし</span>`}${en.note ? `<div class="note">備考：${esc(en.note.slice(0, 120))}</div>` : ""}</div>` : ""}
      <div id="hqVNote">${hqVendorNote(it.vendor, r.id)}</div>
      <div class="form">
        <div><label>手配先の業者</label><input type="text" id="fVendor" list="vendorList" maxlength="60" value="${esc(it.vendor || "")}"><datalist id="vendorList">${vendors.map((v) => `<option value="${esc(v)}">`).join("")}</datalist></div>
        <div><label>進捗</label><select id="fProg">${PROGRESS.map(([k, l]) => `<option value="${k}"${(it.progress || "") === k ? " selected" : ""}>${l}</option>`).join("")}</select></div>
        <div><label>手配した日</label><input type="date" id="fArr" value="${esc(it.arranged_at || "")}"></div>
        <div><label>見積番号</label><input type="text" id="fEst" maxlength="40" value="${esc(it.est_no || "")}"></div>
        <div><label>業者への支払い（円）</label><input type="number" id="fCost" min="0" step="1" value="${esc(it.cost == null ? "" : it.cost)}"></div>
        <div><label>請求区分</label><select id="fKind">${BILL_KINDS.map(([k, l]) => `<option value="${k}"${(it.bill_kind || "") === k ? " selected" : ""}>${l}</option>`).join("")}</select></div>
        <div><label>山郷への請求額（円）</label><input type="number" id="fBill" min="0" step="1" value="${esc(it.bill_amount == null ? "" : it.bill_amount)}"></div>
        <div><label>請求月</label><input type="month" id="fMonth" value="${esc(it.bill_month || "")}"></div>
        <div class="checkRow"><input type="checkbox" id="fBilled"${it.billed ? " checked" : ""}><label for="fBilled" style="margin:0;color:inherit">請求済み</label></div>
      </div>
      <div class="memoBox"><label for="fMemoAdd">本社メモを足す（日時と名前つきで下に積まれます。前のメモは書き換えません）</label>
        <textarea id="fMemoAdd" maxlength="500" rows="2" placeholder="例）メーカーから見積 299,000円。注文書は署名して返送"></textarea>
        <div class="btnRow"><button type="button" class="btn" id="fMemoSend">メモを足す</button><span class="note">「保存する」を押した時も、書きかけのメモは一緒に足されます</span></div>
        <div id="memoList">${memoListHtml(it.memos)}</div></div>
      <div class="btnRow"><button class="btn primary" id="fSave">保存する</button><span class="sum" id="gross"></span><span class="note">${it.at ? "最終更新 " + new Date(Number(it.at)).toLocaleString("ja-JP") + (it.by ? "　" + esc(it.by) : "") : ""}</span></div></div>
    <div class="panel docPanel" id="docPanel"><h3>見積・書類（本社だけ。山郷には見えません）</h3>
      <div class="note" style="margin-bottom:8px">業者の見積 PDF などを、この依頼に付けて残します。PDF・写真（JPEG・PNG）、1つ 10MB まで。ここに落としても入れられます。</div>
      <div class="docAdd"><input type="file" id="docFile" accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png" multiple>
        <input type="text" id="docNote" maxlength="100" placeholder="ひとこと（任意）例）TJM 見積 #F18R">
        <button type="button" class="btn primary" id="docSend">入れる</button></div>
      <div id="docList">${docListHtml((S.docs || {})[r.id])}</div></div>`;
  const upGross = () => { const g = gross({ cost: $("fCost").value, bill_amount: $("fBill").value }); $("gross").textContent = g == null ? "" : "粗利 " + g.toLocaleString("ja-JP") + "円"; };
  upGross(); $("fCost").oninput = upGross; $("fBill").oninput = upGross;
  const coMap = companyMap();   // 業者のまとめは、この画面を開いた時に1回だけ作る（打つたびに作り直さない）
  const upNote = () => { $("hqVNote").innerHTML = hqVendorNote($("fVendor").value.trim(), r.id, coMap); };   // 手配先が本社経由の業者なら、案内を出す
  $("fVendor").oninput = upNote;
  main.querySelectorAll(".tplBtn").forEach((b) => (b.onclick = () => { const f = $("fReply"); f.value = REPLY_TEMPLATES[Number(b.dataset.tpl)][1]; f.focus(); }));   // 欄の文を入れ替える（つなげない）
  // 山郷への連絡：送る（1件足す）・一番新しい1件を取り消す。ほかの欄の書きかけを消さないよう、経過の所だけを描き直す
  const replyCall = async (patch, btn, okMsg) => {
    if (replyBusy) return;
    replyBusy = true; if (btn) btn.disabled = true;
    try {
      const j = await apiCall({ action: "honshaSave", id: r.id, patch, by: getLS("name", "木村") }, 40000);
      if (!j.item) throw new Error("窓口の返事に保存結果がありません");
      S.items = { ...S.items, [r.id]: j.item };
      if (tok === viewTok && $("replyList")) { $("replyList").innerHTML = replyListHtml(j.item.replies); bindUndo(); }
      toast(okMsg); return true;
    } catch (e) { alert("送れませんでした。電波や窓口の状態を確認して、もう一度試してください。\n（" + String((e && e.message) || e) + "）"); return false; }
    finally { replyBusy = false; if (btn) btn.disabled = false; }
  };
  const bindUndo = () => { const u = $("replyUndo"); if (u) u.onclick = () => { if (confirm("一番新しい連絡を取り消しますか？（山郷の画面からも消えます）")) replyCall({ reply_undo: true }, u, "取り消しました"); }; };
  bindUndo();
  const memoCall = async (patch, btn, okMsg) => {
    if (replyBusy) return false;
    replyBusy = true; if (btn) btn.disabled = true;
    try {
      const j = await apiCall({ action: "honshaSave", id: r.id, patch, by: getLS("name", "木村") }, 40000);
      if (!j.item) throw new Error("窓口の返事に保存結果がありません");
      S.items = { ...S.items, [r.id]: j.item };
      if (tok === viewTok && $("memoList")) { $("memoList").innerHTML = memoListHtml(j.item.memos); bindMemoUndo(); }
      toast(okMsg); return true;
    } catch (e) { alert("保存できませんでした。電波や窓口の状態を確認して、もう一度試してください。\n（" + String((e && e.message) || e) + "）"); return false; }
    finally { replyBusy = false; if (btn) btn.disabled = false; }
  };
  const bindMemoUndo = () => { const u = $("memoUndo"); if (u) u.onclick = () => { if (confirm("一番新しいメモを取り消しますか？")) memoCall({ memo_undo: true }, u, "メモを取り消しました"); }; };
  bindMemoUndo();
  $("fMemoSend").onclick = async () => {
    const t = $("fMemoAdd").value.trim();
    if (!t) { toast("メモの文を入れてください"); $("fMemoAdd").focus(); return; }
    if (await memoCall({ memo_add: t }, $("fMemoSend"), "メモを足しました")) $("fMemoAdd").value = "";
  };
  loadStay(false);   // 宿泊（シフト表）。この棟がシフト表に無ければ、枠ごと出さない
  if (S.stay && !(S.stay.buildings || []).some((b) => b.id === r.building_id)) $("stayDetail").hidden = true;
  // ---- 続きの依頼 ----
  $("followOpen").onclick = () => { $("followBox").hidden = false; $("followOpen").hidden = true; $("followWhat").focus(); };
  $("followCancel").onclick = () => { $("followBox").hidden = true; $("followOpen").hidden = false; };
  $("followGo").onclick = async () => {
    const what = $("followWhat").value.trim();
    if (!what) { toast("続きの内容を書いてください"); $("followWhat").focus(); return; }
    const close = $("followClose").checked;
    if (!confirm(`続きの依頼を立てますか？${close ? "\n（この依頼は「施工完了」になります）" : ""}\n山郷のリーダー・管理者の画面にも出ます。`)) return;
    $("followGo").disabled = true;
    try {
      const j = await apiCall({ action: "honshaFollow", parent_id: r.id, what, urgent: $("followUrgent").checked, close_parent: close, by: getLS("name", "木村") }, 60000);
      await loadAll(false);
      toast("続きの依頼を立てました");
      location.hash = "#/r/" + encodeURIComponent(j.result.id);
    } catch (e) { alert("立てられませんでした。\n（" + String((e && e.message) || e) + "）"); const b = $("followGo"); if (b) b.disabled = false; }
  };
  // ---- 見積・書類 ----
  let docBusy = false;
  const setDocs = (list) => { S.docs = { ...(S.docs || {}), [r.id]: list || [] }; if (tok === viewTok && $("docList")) { $("docList").innerHTML = docListHtml(list); bindDocs(); } };
  const sendDocs = async (files) => {
    if (docBusy) return;
    files = [...(files || [])];
    if (!files.length) { toast("ファイルを選んでください"); return; }
    const bad = files.filter((f) => !DOC_TYPES[f.type] || f.size > DOC_MAX || !f.size);
    if (bad.length) { alert("入れられないファイルがあります（PDF・JPEG・PNG、10MB まで）：\n" + bad.map((f) => f.name).join("\n")); return; }
    docBusy = true; $("docSend").disabled = true;
    let done = 0;
    try {
      for (const f of files) {
        $("docSend").textContent = `送っています… ${done + 1}/${files.length}`;
        const j = await apiCall({ action: "docPut", record_id: r.id, name: f.name, mime: f.type, note: $("docNote").value.trim(), data: await fileB64(f) }, 180000);
        done++; setDocs(j.docs);
      }
      toast(`書類を ${done}件 入れました`); $("docFile").value = ""; $("docNote").value = "";
    } catch (e) { alert(`入れられませんでした（${done}件は入りました）。\n（` + String((e && e.message) || e) + "）"); }
    finally { docBusy = false; const b = $("docSend"); if (b) { b.disabled = false; b.textContent = "入れる"; } }
  };
  const bindDocs = () => {
    main.querySelectorAll(".docOpen").forEach((b) => (b.onclick = async () => {
      const w = window.open("", "_blank");   // 先に開いておく（待ったあとに開くと、止められることがある）
      try {
        const j = await apiCall({ action: "docGet", id: b.dataset.doc }, 120000);
        const bin = atob(j.data), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([u8], { type: j.mime }));
        if (w) w.location.href = url; else { const a = document.createElement("a"); a.href = url; a.download = j.name; a.click(); }
        setTimeout(() => URL.revokeObjectURL(url), 600000);
      } catch (e) { if (w) w.close(); alert("開けませんでした。\n（" + String((e && e.message) || e) + "）"); }
    }));
    main.querySelectorAll(".docRm").forEach((b) => (b.onclick = async () => {
      const d = ((S.docs || {})[r.id] || []).find((x) => x.id === b.dataset.doc);
      if (!d || !confirm(`「${d.name}」を一覧から取り消しますか？（ファイルは窓口のドライブのゴミ箱に移ります。戻せます）`)) return;
      try { const j = await apiCall({ action: "docRemove", id: d.id }, 60000); setDocs(j.docs); toast("取り消しました"); }
      catch (e) { alert("取り消せませんでした。\n（" + String((e && e.message) || e) + "）"); }
    }));
  };
  bindDocs();
  $("docSend").onclick = () => sendDocs($("docFile").files);
  const dp = $("docPanel");
  dp.ondragover = (e) => { e.preventDefault(); dp.classList.add("drop"); };
  dp.ondragleave = () => dp.classList.remove("drop");
  dp.ondrop = (e) => { e.preventDefault(); dp.classList.remove("drop"); sendDocs(e.dataTransfer && e.dataTransfer.files); };
  $("fReplySend").onclick = async () => {
    const t = $("fReply").value.trim();
    if (!t) { toast("連絡の文を入れてください"); $("fReply").focus(); return; }
    if (await replyCall({ reply_add: t }, $("fReplySend"), "山郷に送りました")) $("fReply").value = "";
  };
  main.querySelectorAll(".candBtn").forEach((b) => (b.onclick = () => { $("fVendor").value = b.dataset.v; if (!$("fProg").value) $("fProg").value = "arranged"; if (!$("fArr").value) $("fArr").value = new Date().toISOString().slice(0, 10); upNote(); }));
  $("fSave").onclick = async () => {
    if (saveBusy) return;
    saveBusy = true; $("fSave").disabled = true;
    try {
      const patch = { vendor: $("fVendor").value.trim(), progress: $("fProg").value, arranged_at: $("fArr").value, est_no: $("fEst").value.trim(), cost: $("fCost").value, bill_amount: $("fBill").value, bill_month: $("fMonth").value, bill_kind: $("fKind").value, visit_at: $("fVisit").value, estimate: $("fEstm").value.trim(), billed: $("fBilled").checked };
      const memoT = $("fMemoAdd").value.trim(); if (memoT) patch.memo_add = memoT;   // 書きかけのメモも一緒に足す
      if (patch.billed && !patch.bill_month) { toast("請求済みにするには、請求月を入れてください"); return; }
      const j = await apiCall({ action: "honshaSave", id: r.id, patch, by: getLS("name", "木村") }, 40000);
      if (!j.item) throw new Error("窓口の返事に保存結果がありません");
      S.items = { ...S.items, [r.id]: j.item };
      toast("保存しました");
      if (tok === viewTok && route().name === "r" && route().id === id) viewDetail(main, id);
    } catch (e) { alert("保存できませんでした。電波や窓口の状態を確認して、もう一度試してください。\n（" + String((e && e.message) || e) + "）"); }
    finally { saveBusy = false; const b = $("fSave"); if (b) b.disabled = false; }
  };
  const box = $("photos");
  (async () => { for (const name of r.photos.map((p) => p && p.file).filter(Boolean)) { const u = await photoUrl(name); if (tok !== viewTok || !box.isConnected) return; if (!u) continue; const im = document.createElement("img"); im.src = u; im.alt = ""; im.onclick = () => { const lb = $("lightbox"); lb.innerHTML = `<img src="${u}" alt="">`; lb.hidden = false; lb.onclick = () => { lb.hidden = true; lb.innerHTML = ""; }; }; box.appendChild(im); } })();
}

/* ---------- 請求 ---------- */
const qs = (v) => { let s = String(v == null ? "" : v); if (/^[=+@\t\r]/.test(s) || (/^-/.test(s) && isNaN(Number(s)))) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
function viewBill(main) {
  if (!S.api) return viewEmptyApi(main);
  const billed = S.records.filter((r) => item(r).billed || item(r).bill_amount), waiting = S.records.filter((r) => stage(r) === "billing");
  const months = {};
  billed.forEach((r) => { const it = item(r), m = it.bill_month || "（月が未入力）"; (months[m] = months[m] || []).push(r); });
  const keys = Object.keys(months).sort().reverse();
  const sum = (list, f) => list.reduce((a, r) => a + (Number(f(item(r))) || 0), 0);
  const maxBill = Math.max(1, ...keys.map((m) => sum(months[m], (x) => x.bill_amount)));
  main.innerHTML = `<h2>請求</h2>
    <div class="panel"><h3>請求待ち（施工完了で、まだ請求していない）<span class="chip bill">${waiting.length}件</span></h3>
      ${waiting.length ? `<table class="tbl"><tr><th>日付</th><th>建物・分類</th><th>内容</th><th>手配先</th><th class="num">請求額</th></tr>${waiting.sort((a, b) => a.t - b.t).map((r) => `<tr class="link" data-id="${esc(r.id)}"><td>${fmtDate(r.t)}</td><td>${esc(r.building)}｜${esc(r.category)}</td><td>${esc(r.what.slice(0, 30))}</td><td>${esc(item(r).vendor || "")}</td><td class="num">${yen(item(r).bill_amount)}</td></tr>`).join("")}</table>` : `<div class="note">ありません</div>`}</div>
    <div class="panel"><h3>月ごとの請求</h3>
      ${keys.length ? `<div class="bars">${keys.slice(0, 8).map((m) => { const l = months[m], b = sum(l, (x) => x.bill_amount), c = sum(l, (x) => x.cost); return `<div class="barRow"><span class="barM">${esc(m)}</span><div class="barT"><div class="barB" style="width:${Math.round((b / maxBill) * 100)}%"></div></div><span class="barV">${yen(b)}<small>粗利 ${yen(b - c)}</small></span></div>`; }).join("")}</div>
      <table class="tbl"><tr><th>請求月</th><th class="num">件数</th><th class="num">請求額</th><th class="num">業者への支払い</th><th class="num">粗利</th></tr>${keys.map((m) => { const l = months[m], b = sum(l, (x) => x.bill_amount), c = sum(l, (x) => x.cost); return `<tr><td>${esc(m)}</td><td class="num">${l.length}</td><td class="num">${yen(b)}</td><td class="num">${yen(c)}</td><td class="num">${yen(b - c)}</td></tr>`; }).join("")}</table>
      <div class="btnRow"><button class="btn" id="csv">請求の一覧をCSVに出す</button><span class="note">Excelで開けます</span></div>` : `<div class="empty" style="margin:0"><img class="emptyArt" src="art/hero.webp" alt="" onerror="this.remove()"><br>請求額や請求月を入れた依頼が、ここに出ます</div>`}</div>`;
  main.querySelectorAll("tr.link").forEach((el) => (el.onclick = () => (location.hash = "#/r/" + encodeURIComponent(el.dataset.id))));
  const c = $("csv"); if (c) c.onclick = () => {
    const head = ["請求月", "請求済み", "日付", "建物", "分類", "内容", "手配先", "見積番号", "手配日", "請求額", "業者への支払い", "粗利", "メモ"];
    const rows = billed.sort((a, b) => String(item(b).bill_month || "").localeCompare(String(item(a).bill_month || "")) || b.t - a.t).map((r) => { const it = item(r), g = gross(it); return [it.bill_month || "", it.billed ? "済" : "未", fmtDate(r.t), r.building, r.category, r.what, it.vendor, it.est_no, it.arranged_at, it.bill_amount, it.cost, g == null ? "" : g, it.memo].map(qs).join(","); });
    const blob = new Blob(["﻿" + [head.map(qs).join(","), ...rows].join("\r\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "山郷_請求一覧_" + new Date().toISOString().slice(0, 10) + ".csv"; a.click();
  };
}

/* ---------- 業者（本社経由 → 直接連絡OK） ---------- */
let vOpen = "", vBusy = false, vEdit = "";   // 「直接連絡OKにする」の確認／「電話・担当を直す」を開いている業者
function viewVendors(main) {
  if (!S.api) return viewEmptyApi(main);
  if (!S.master) { main.innerHTML = `<h2>業者（直接連絡OK）</h2><div class="empty">業者データを受け取れませんでした。<br>窓口の更新（本社の合言葉で業者データを受け取れるようにする）のあとで使えます。<br><br><button class="btn" id="vRetry">もう一度受け取る</button></div>`; $("vRetry").onclick = async () => { await loadMaster(); viewVendors(main); }; return; }
  const cm = companyMap();
  const all = [...cm.values()].map((c) => ({ ...c, st: vendorStats(c.key, null, cm) })).sort((a, b) => b.st.done - a.st.done || b.st.arranged - a.st.arranged || a.name.localeCompare(b.name, "ja"));
  const hq = all.filter((c) => !c.direct), ok = all.filter((c) => c.direct);
  const nm = (id, list, key) => ((list || []).find((x) => x.id === id) || {})[key] || id;
  const spotTxt = (c) => c.spots.slice(0, 4).map((e) => nm(e.b, S.master.buildings, "name") + "・" + nm(e.c, S.master.categories, "label")).join("／") + (c.spots.length > 4 ? ` ほか${c.spots.length - 4}か所` : "");
  const editBox = (c) => vEdit !== c.key ? "" : `<div class="vConfirm vEditBox">
        <div class="form"><div><label>電話番号</label><input type="tel" id="veP" maxlength="30" value="${esc(c.phone)}"></div><div><label>担当者</label><input type="text" id="veT" maxlength="40" value="${esc(c.contact)}"></div></div>
        <div class="note">この業者の、すべての建物・分類の連絡先が変わります。</div>
        <div class="vSpots">${c.spots.map((e) => { const u = ((e.companies || []).find((x) => (x.key || coKey(x.name)) === c.key) || {}).use || ""; return `<span class="vSpot">${esc(nm(e.b, S.master.buildings, "name"))}・${esc(nm(e.c, S.master.categories, "label"))}${u ? `<span class="vSpotUse">${esc(u)}</span>` : ""} <button class="linkBtn vUseBtn" data-b="${esc(e.b)}" data-c="${esc(e.c)}" data-u="${esc(u)}">用途</button> <button class="linkBtn vRmBtn" data-b="${esc(e.b)}" data-c="${esc(e.c)}">外す</button></span>`; }).join("")}</div>
        <div class="vAddRow"><span class="vAddLbl">担当する所を足す</span><select id="veB"><option value="">建物</option>${(S.master.buildings || []).map((b) => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join("")}</select><select id="veC"><option value="">分類</option>${(S.master.categories || []).map((x) => `<option value="${esc(x.id)}">${esc(x.label)}</option>`).join("")}</select><button class="btn small" id="veAdd">＋足す</button></div>
        <div class="btnRow"><button class="btn primary" id="veGo">電話・担当を保存して、配り直す</button><button class="btn" id="veCancel">やめる</button></div></div>`;
  const row = (c) => `<div class="vRow${c.st.done ? " ready" : ""}" data-k="${esc(c.key)}">
      <div class="vMain"><div class="vName">${esc(c.name)}${c.st.done ? `<span class="chip ok">解禁できます</span>` : ""}</div>
        <div class="meta">${c.phone ? esc(c.phone) : "電話なし"}${c.contact ? "　" + esc(c.contact) : ""}　｜　担当：${esc(spotTxt(c))}</div></div>
      <div class="vNum"><small>本社経由で手配</small><b>${c.st.arranged}</b></div>
      <div class="vNum"><small>施工完了</small><b>${c.st.done}</b></div>
      <div class="vAct"><button class="btn${c.st.done ? " primary" : ""} vOpenBtn" data-k="${esc(c.key)}">直接連絡OKにする</button><button class="btn small vEditBtn" data-k="${esc(c.key)}">電話・担当・建物を直す</button></div>
      ${editBox(c)}
      ${vOpen === c.key ? `<div class="vConfirm">
        <div class="note">山郷のリーダーの画面で、この業者に<b>直接電話できる</b>ようになります（次に開いた時に反映）。2つとも確かめてから押してください。</div>
        <label class="vChk"><input type="checkbox" id="vc1">本社経由で手配し、施工が完了した${c.st.done ? `（この画面の記録で ${c.st.done}件）` : `　<span class="warnText">※この画面の記録では、まだ施工完了が0件です</span>`}</label>
        <label class="vChk"><input type="checkbox" id="vc2">業者に「今後は山郷から直接連絡がいく」と伝えて、了承をもらった（請求の流れも確認した）</label>
        <div class="btnRow"><button class="btn primary" id="vGo" disabled>直接連絡OKにして、配り直す</button><button class="btn" id="vCancel">やめる</button></div></div>` : ""}
    </div>`;
  main.innerHTML = `<h2>業者（直接連絡OK・登録）</h2>
    <div class="panel"><h3>業者を登録する（建物・分類に足す）</h3>
      <div class="note" style="margin-bottom:8px">山郷のリーダー・管理者の画面の「連絡先」に出ます（次に開いた時に反映）。足した業者は「本社経由」から始まります。担当が変わった時は、下の一覧の「電話・担当・建物を直す」で直せます。</div>
      <div class="form">
        <div><label>建物</label><select id="vaB"><option value="">選ぶ</option>${(S.master.buildings || []).map((b) => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join("")}</select></div>
        <div><label>分類</label><select id="vaC"><option value="">選ぶ</option>${(S.master.categories || []).map((x) => `<option value="${esc(x.id)}">${esc(x.label)}</option>`).join("")}</select></div>
        <div><label>業者の名前</label><input type="text" id="vaN" maxlength="60" list="vaList" placeholder="例）キッチンハウス"><datalist id="vaList">${all.map((c) => `<option value="${esc(c.name)}">`).join("")}</datalist></div>
        <div><label>電話番号</label><input type="tel" id="vaP" maxlength="30" placeholder="例）011-000-0000"></div>
        <div><label>担当者</label><input type="text" id="vaT" maxlength="40" placeholder="例）山田"></div>
        <div><label>用途（何の時にかけるか。任意）</label><input type="text" id="vaU" maxlength="40" placeholder="例）修理（エラー表示・故障）"></div>
        <div><label>今の連絡先</label><div class="meta" id="vaNow">建物と分類を選ぶと出ます</div></div>
      </div>
      <div class="btnRow"><button class="btn primary" id="vaGo">登録して、配り直す</button></div></div>
    <div class="panel"><h3>本社経由の業者 <span class="chip hq">${hq.length}社</span></h3>
      <div class="note" style="margin-bottom:8px">まだ山郷からの修繕実績がない業者です。山郷のリーダーの画面では、電話番号を押すと本社に回ります。<br><b>直接連絡OKにする目安</b>：① 本社経由で1回以上手配して、施工が完了した　② 業者に「今後は山郷から直接連絡がいく」と伝えて、了承をもらった（請求の流れも確認）。件数は、依頼の「手配先」から数えています。</div>
      ${hq.map(row).join("") || `<div class="note">本社経由の業者は、ありません</div>`}</div>
    <div class="panel"><h3>直接連絡OKの業者 <span class="chip ok">${ok.length}社</span></h3>
      ${ok.map((c) => `<div class="vRow" data-k="${esc(c.key)}"><div class="vMain"><div class="vName">${esc(c.name)}</div><div class="meta">${c.phone ? esc(c.phone) : "電話なし"}　｜　担当：${esc(spotTxt(c))}</div></div><div class="vNum"><small>本社経由で手配</small><b>${c.st.arranged}</b></div><div class="vNum"><small>施工完了</small><b>${c.st.done}</b></div><div class="vAct"><button class="btn small vBackBtn" data-k="${esc(c.key)}">本社経由に戻す</button><button class="btn small vEditBtn" data-k="${esc(c.key)}">電話・担当・建物を直す</button></div>${editBox(c)}</div>`).join("") || `<div class="note">まだ、ありません</div>`}
      <div class="note" style="margin-top:8px">ここで切り替えると、窓口の業者データがすぐに配り直されます。元の表（csv/vendor_phones.csv の direct 列）も、あとで同じに直してください（置き直した時に、食い違いがあれば知らせが出ます）。</div></div>`;
  const setDirect = async (c, direct) => {
    if (vBusy) return; vBusy = true;
    try {
      const j = await apiCall({ action: "masterSetDirect", name: c.name, direct }, 60000);
      const res = j.result || {};
      if (res.data) { S.master = res.data; setLS("master", JSON.stringify({ v: res.version, u: res.updated, data: res.data })); }
      vOpen = "";
      toast(direct ? `「${c.name}」を直接連絡OKにしました（リーダーの画面には、次に開いた時に反映）` : `「${c.name}」を本社経由に戻しました`);
    } catch (e) { alert("切り替えられませんでした。\n（" + String((e && e.message) || e) + "）"); }
    finally { vBusy = false; if (route().name === "vendors") viewVendors(main); }
  };
  main.querySelectorAll(".vOpenBtn").forEach((b) => (b.onclick = () => { vOpen = vOpen === b.dataset.k ? "" : b.dataset.k; viewVendors(main); }));
  if ($("vGo")) {
    const c = hq.find((x) => x.key === vOpen);
    const upd = () => { $("vGo").disabled = !($("vc1").checked && $("vc2").checked); };
    $("vc1").onchange = upd; $("vc2").onchange = upd;
    $("vCancel").onclick = () => { vOpen = ""; viewVendors(main); };
    $("vGo").onclick = () => { if (c) setDirect(c, true); };
  }
  main.querySelectorAll(".vBackBtn").forEach((b) => (b.onclick = () => { const c = ok.find((x) => x.key === b.dataset.k); if (c && confirm(`「${c.name}」を本社経由に戻しますか？（山郷のリーダーの画面で、電話が本社に回るようになります）`)) setDirect(c, false); }));
  // ---- 業者の登録・編集（窓口 masterSetVendor） ----
  const setVendor = async (body, okMsg, keepOpen) => {
    if (vBusy) return; vBusy = true;
    try {
      const j = await apiCall(Object.assign({ action: "masterSetVendor" }, body), 60000);
      const res = j.result || {};
      if (res.data) { S.master = res.data; setLS("master", JSON.stringify({ v: res.version, u: res.updated, data: res.data })); }
      if (!keepOpen) vEdit = ""; toast(okMsg + "（リーダー・管理者の画面には、次に開いた時に反映）");
      return true;
    } catch (e) { alert("保存できませんでした。\n（" + String((e && e.message) || e) + "）"); return false; }
    finally { vBusy = false; if (route().name === "vendors") viewVendors(main); }
  };
  main.querySelectorAll(".vEditBtn").forEach((b) => (b.onclick = () => { vEdit = vEdit === b.dataset.k ? "" : b.dataset.k; vOpen = ""; viewVendors(main); }));
  if ($("veGo")) {
    const c = cm.get(vEdit);
    $("veCancel").onclick = () => { vEdit = ""; viewVendors(main); };
    $("veGo").onclick = () => { if (c) setVendor({ op: "edit", name: c.name, phone: $("veP").value.trim(), contact: $("veT").value.trim() }, `「${c.name}」の電話・担当を直しました`); };
    $("veAdd").onclick = () => {
      const b = $("veB").value, cat = $("veC").value;
      if (!c || !b || !cat) { alert("建物と分類を選んでください"); return; }
      const where = nm(b, S.master.buildings, "name") + "・" + nm(cat, S.master.categories, "label");
      if (c.spots.some((e) => e.b === b && e.c === cat)) { alert(`${where} には、もう入っています`); return; }
      // 用途は、同じ分類のほかの建物で入れてある用途を引き継ぐ（例：宇・ガスに足すと、香・ガスの「機器の交換…」が付く）。違う分類の用途は引き継がない
      const useOf = (e) => ((e.companies || []).find((x) => (x.key || coKey(x.name)) === c.key) || {}).use || "";
      const inherit = (c.spots.find((e) => e.c === cat && useOf(e)) ? useOf(c.spots.find((e) => e.c === cat && useOf(e))) : "");
      setVendor(Object.assign({ op: "add", name: c.name, b, c: cat, phone: c.phone, contact: c.contact }, inherit ? { use: inherit } : {}), `「${c.name}」を ${where} に足しました${inherit ? `（用途「${inherit}」を引き継ぎ）` : ""}`, true);
    };
    main.querySelectorAll(".vUseBtn").forEach((b) => (b.onclick = () => {
      const where = nm(b.dataset.b, S.master.buildings, "name") + "・" + nm(b.dataset.c, S.master.categories, "label");
      const u = prompt(`${where} で「${c.name}」に何の時にかけるか（例：修理（エラー表示・故障））。空にすると消します。`, b.dataset.u || "");
      if (u === null || !c) return;
      setVendor({ op: "use", name: c.name, b: b.dataset.b, c: b.dataset.c, use: u.trim() }, `「${c.name}」の ${where} での用途を${u.trim() ? "直しました" : "消しました"}`, true);
    }));
    main.querySelectorAll(".vRmBtn").forEach((b) => (b.onclick = () => {
      const where = nm(b.dataset.b, S.master.buildings, "name") + "・" + nm(b.dataset.c, S.master.categories, "label");
      if (c && confirm(`「${c.name}」を、${where} の連絡先から外しますか？`)) setVendor({ op: "remove", name: c.name, b: b.dataset.b, c: b.dataset.c }, `「${c.name}」を ${where} から外しました`, true);
    }));
  }
  const vaNow = () => {
    const e = (S.master.entries || []).find((x) => x.b === $("vaB").value && x.c === $("vaC").value);
    $("vaNow").textContent = !$("vaB").value || !$("vaC").value ? "建物と分類を選ぶと出ます" : e && !e.none && (e.companies || []).length ? e.companies.map((x) => x.name).join("／") : "（まだ無し）";
  };
  $("vaB").onchange = vaNow; $("vaC").onchange = vaNow;
  $("vaN").onchange = () => { const c = cm.get(coKey($("vaN").value)); if (c) { if (!$("vaP").value) $("vaP").value = c.phone; if (!$("vaT").value) $("vaT").value = c.contact; } };
  $("vaGo").onclick = () => {
    const b = $("vaB").value, cat = $("vaC").value, n = $("vaN").value.trim();
    if (!b || !cat || !n) { alert("建物・分類・業者の名前を入れてください"); return; }
    const where = nm(b, S.master.buildings, "name") + "・" + nm(cat, S.master.categories, "label");
    const known = cm.get(coKey(n));
    if (!confirm(`「${n}」を ${where} の連絡先に足しますか？${known ? "\n（今ある業者です。電話・担当は、すべての建物で、ここに入れた値になります）" : "\n（新しい業者です。本社経由から始まります）"}`)) return;
    setVendor({ op: "add", name: known ? known.name : n, b, c: cat, phone: $("vaP").value.trim() || (known ? known.phone : ""), contact: $("vaT").value.trim() || (known ? known.contact : ""), use: $("vaU").value.trim() }, `「${n}」を ${where} に足しました`);
  };
}

/* ---------- 使い方 ---------- */
function viewHelp(main) {
  const sec = (title, items) => `<div class="panel"><h3>${title}</h3><ol class="helpList">${items.map((i) => `<li>${i}</li>`).join("")}</ol></div>`;
  main.innerHTML = `<h2>使い方</h2>
    ${sec("画面の見方", ["左のメニューは、<b>マップ・依頼・請求・使い方・設定</b>です。最初に開くのは<b>マップ</b>（山郷の敷地）です。", "マップの建物は、色と数字で状況が分かります。<b>オレンジ＝未手配あり</b>、黄土色＝請求待ちあり、紺＝進行中。右上の数字が、対応が必要な依頼の数です。新着がある建物は、ふちが脈打ちます。", "建物を押すと、マップの下に<b>建物の画像と状況</b>が出ます。「<b>この建物を開く</b>」で、その建物の依頼の一覧へ進みます。スマホでは、まずエリア（北・中央・東）を押して拡大します。", "マップに無い建物（店舗バックヤード・外構）は、マップの下の建物の一覧から選びます。", "画面の上に<b>赤い帯</b>が出たら、遅れがあります（「依頼から3日たっても未手配」「施工完了から30日たっても未請求」）。「見る」で、その依頼だけを表示します。朝のメールでも知らせます。"])}
    ${sec("この画面でできること", ["山郷のリーダーが「対応を依頼する」で送った依頼を、一覧で受けて、<b>業者への手配の進み具合</b>と、<b>山郷への請求</b>を管理します。", "山郷側の管理者・リーダーには、ここに入れた金額・粗利・手配先は、見えません。"])}
    ${sec("依頼を受けて、手配する", ["業者の見積 PDF などは、依頼の詳細の「<b>見積・書類</b>」に入れて残せます（本社だけ。山郷には見えません）。押すと開けます。", "依頼が届くと、メールが来ます。この画面を開くと、「<b>新着</b>」の印が付いた依頼が、一覧に出ます（急ぎは先頭）。", "依頼を開くと、写真・内容と、この建物・分類の<b>担当業者（電話番号つき）</b>が出ます。業者の名前を押すと、「手配先」に入ります。", "<b>手配先・進捗・手配した日・見積番号</b>を入れて「保存」。進捗は、「未手配 → 手配済み → 施工待ち → 施工完了」と進めます。上の帯で、今どこかが分かります。", "業者とのやり取りなどは「<b>本社メモを足す</b>」で残します（山郷には見えません）。日時と名前つきで積まれ、前のメモは書き換えません。間違えた時は、一番新しい1件だけ取り消せます。", "上の4つの数字（未手配・進行中・請求待ち・今月の請求）を押すと、その状態の依頼だけが出ます。"])}
    ${sec("山郷に返事する（山郷に表示されます）", ["依頼の詳細の「<b>山郷への返事</b>」に、<b>訪問予定日</b>・<b>ひとこと</b>・<b>業者の金額の目安</b>を入れて保存すると、リーダー・管理者の画面の「手配の状況」に出ます。", "山郷に見えるのは、手配の段階（手配済み・施工待ち・施工完了）と、この3つだけです。<b>手配先の名前・粗利を乗せた請求額・粗利は、見えません。</b>金額の目安は、業者の金額を、そのまま入れます。"])}
    ${sec("業者の「直接連絡OK」（解禁）", ["まだ山郷からの修繕実績がない業者は「<b>本社経由</b>」です。山郷のリーダーの画面では、電話番号を押すと、本社に電話するか、症例で対応を依頼するように案内されます。", "依頼の手配先が本社経由の業者だと、手配の欄に「<b>初回です</b>」の案内が出ます。施工が完了したら、業者に「今後は山郷から直接連絡がいく」と伝えて、了承をもらいます（請求の流れも確認）。", "左のメニューの「<b>業者</b>」に、本社経由の業者と、本社経由で手配した件数・施工完了の件数が出ます。了承をもらったら「<b>直接連絡OKにする</b>」→ 2つの確認にチェック → 押すと、業者データが配り直され、リーダーの画面には次に開いた時に反映されます。", "間違えた時は、「直接連絡OKの業者」の「本社経由に戻す」で戻せます。"])}
    ${sec("業者を登録する・電話や担当を直す", ["「<b>業者</b>」の画面の上の「<b>業者を登録する</b>」で、建物・分類を選び、業者の名前・電話・担当者を入れて「登録して、配り直す」。山郷のリーダー・管理者の画面の「連絡先」に、次に開いた時に出ます。足した業者は「本社経由」から始まります。", "担当や電話が変わった時は、一覧の「<b>電話・担当・建物を直す</b>」。電話・担当を直すと、その業者の、すべての建物・分類の連絡先が変わります。同じ枠で、担当する建物・分類を「＋足す」「外す」もできます。「用途」で、その建物・分類で何の時にかけるか（例：修理（エラー表示・故障））を入れると、山郷のリーダーの画面で業者名の下に出ます。", "ここで直した分は、窓口に残ります。元の表（csv）から業者データを置き直しても、戻りません。"])}
    ${sec("請求を管理する", ["依頼の詳細で、<b>請求区分</b>（請求する／請求しない＝保証・サービス／未定）を選びます。「請求しない」は、施工完了で、請求待ちに出ずに「請求なし」で終わります。", "<b>業者への支払い</b>と<b>山郷への請求額</b>を入れると、<b>粗利</b>が自動で出ます。", "請求書を出したら、<b>請求月</b>を入れて「請求済み」にチェックして保存します（請求月が無いと、請求済みにできません）。請求書そのものは、見積アプリのPDFで、これまでどおり社内で処理します。", "「請求」の画面に、<b>請求待ち</b>（施工完了で、まだ請求していないもの）と、<b>月ごとの請求額・粗利</b>が出ます。「CSVに出す」で、Excelで開けます。"])}
    ${sec("過去の症例", ["「依頼」の一覧と、建物の画面にある「<b>過去の症例</b>」で、これまでの修繕の記録（業者・金額・原因・メモ）を見られます（見るだけです）。", "新しい順に150件まで出ます。建物とキーワードで絞り込めます。山郷に見せない<b>本社用メモ</b>（茶色の枠）が付くことがあります。"])}
    ${sec("困った時", ["「窓口につながりません」は、ネットワークを確認して、右上の「↻」を押します。", "新しい機能が出ない時は、設定の「更新」にある2つのボタンを押します。", "山郷側の管理者が使う管理者ビューアとは、別の画面です（合言葉の役割が違うため）。"])}`;
}

/* ---------- 設定 ---------- */
function viewEmptyApi(main) { main.innerHTML = `<div class="empty"><img class="emptyArt" src="art/hero.webp" alt="" onerror="this.remove()"><h3>まだ窓口につながっていません</h3><p>設定で、あなたの合言葉を入れてください。</p><a class="btn primary" href="#/settings">設定を開く</a></div>`; }
async function updateApp() {
  try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch (e) { /* 無ければ次へ */ }
  try { for (const k of await caches.keys()) await caches.delete(k); } catch (e) { /* 無ければ次へ */ }
  try { await fetch(location.pathname, { cache: "reload" }); } catch (e) { /* 電波がなければ、そのまま読み直す */ }
  location.reload();
}
function viewSettings(main) {
  main.innerHTML = `<h2>設定</h2>
    <div class="panel"><h3>更新</h3><p class="note">アプリの版：${APP_VERSION}　／　新しい機能や直しが出た時に押します（設定や合言葉は、消えません）。</p><p><button class="btn primary" id="upData">データを最新にする</button> <button class="btn" id="upApp">アプリ本体を最新にする（読み直し）</button></p><p class="note" id="upMsg"></p></div>
    <div class="panel"><h3>窓口につなぐ</h3>
      <p class="note">${S.api ? (S.syncError ? `<span class="warnText">つながりません：${esc(S.syncError)}</span>` : S.syncedAt ? `<span class="okText">つながっています</span>　依頼 ${S.records.length}件` : "読み込み中…") : "まだつながっていません"}</p>
      <div class="form"><div class="wide"><label>あなたの合言葉</label><input type="password" id="apiToken" autocomplete="off" value="${esc(S.api ? S.api.token : "")}"></div></div>
      <div class="btnRow"><button class="btn primary" id="apiSave">つないで読み込む</button>${S.api ? `<button class="btn" id="apiOff">つなぐのをやめる</button>` : ""}</div>
      <p class="note">この画面は、本社（設計者）の合言葉の人だけが使えます。山郷側の管理者・リーダーの合言葉では、金額・粗利は見えません。</p></div>
    <div class="panel"><h3>更新者の名前</h3><input type="text" id="sName" maxlength="20" value="${esc(getLS("name", "木村"))}"><p class="note">保存の記録に残ります。</p></div>
    <div class="panel"><h3>このアプリについて</h3><p class="note">バージョン ${APP_VERSION}　／　開いている間は45秒おきに自動で更新します。建物・分類の絵は、山郷サポートのものを使っています。</p></div>`;
  $("upData").onclick = async () => { $("upData").disabled = true; $("upMsg").textContent = "最新にしています…"; try { if (S.api) { const ok = await loadAll(true); await loadMaster(); $("upMsg").textContent = ok ? "最新にしました" : "読み込めませんでした"; } else $("upMsg").textContent = "窓口につないでいません"; } finally { $("upData").disabled = false; } };
  $("upApp").onclick = () => { $("upApp").disabled = true; $("upMsg").textContent = "読み直しています…"; updateApp(); };
  $("apiSave").onclick = async () => {
    const token = $("apiToken").value.trim(), url = HONSHA_API_URL;
    if (token.length < 32) return alert("合言葉が短すぎます。コピーし損ねていないか、確認してください");
    const prev = S.api; S.api = { url, token };
    try { const j = await apiCall({ action: "ping" }, 30000); if (j.legacy && j.role !== "honsha") throw new Error("共通の合言葉ではありません"); if (!j.caps || j.caps.indexOf("honsha") < 0) throw new Error("この合言葉は、本社画面では使えません（役割：" + (j.user_role || "") + "）"); } catch (e) { S.api = prev; return alert("つながりませんでした：" + String((e && e.message) || e)); }
    if (!prev || prev.token !== token) { S.records = []; S.items = {}; S.loaded = false; S.syncedAt = 0; S.master = null; }
    setLS("api", JSON.stringify({ url, token })); loading = false;
    await loadAll(true); initSeen(); loadMaster(); toast("窓口につながりました"); render();
  };
  const off = $("apiOff"); if (off) off.onclick = () => { if (!confirm("窓口につなぐのをやめますか？（この画面の情報は消えます）")) return; setLS("api", ""); S.api = null; S.records = []; S.items = {}; S.loaded = false; S.master = null; render(); renderSync(); };
  $("sName").onchange = (e) => setLS("name", e.target.value.trim());
}

/* ---------- 画面の切り替え ---------- */
let lastName = "";
function render() {
  const r = route(), main = $("main");
  if (r.name === "map" || (r.name === "list" && lastName !== "r")) F.bld = ""; // 建物の絞り込みは、建物の画面から入った時だけ使う
  lastName = r.name;
  document.querySelectorAll(".sideNav a").forEach((a) => a.classList.toggle("on", a.dataset.nav === (r.name === "r" ? "list" : r.name === "b" ? "map" : r.name)));
  window.scrollTo(0, 0);
  if (r.name === "r") viewDetail(main, r.id);
  else if (r.name === "map") viewMap(main);
  else if (r.name === "b") viewBuilding(main, r.id);
  else if (r.name === "bill") viewBill(main);
  else if (r.name === "vendors") viewVendors(main);
  else if (r.name === "help") viewHelp(main);
  else if (r.name === "settings") viewSettings(main);
  else viewList(main);
  renderSync(); updateTitle();
}
function refreshView() { // 自動更新のあと。入力中の画面（詳細・設定）は触らない
  const n = route().name;
  if (n === "list" && $("listBody")) { renderListBody(); const m = $("main"); if (!m.contains(document.activeElement) || !["INPUT", "SELECT"].includes(document.activeElement.tagName)) viewListChips(); }
  else if (n === "bill") viewBill($("main"));
  else if (n === "vendors" && !vOpen && !vEdit && !document.activeElement.closest?.(".panel")) viewVendors($("main"));   // 解禁の確認を開いている間は描き直さない
  else if (n === "map") viewMap($("main"));
  else if (n === "b") { const m = $("main"); if (!m.contains(document.activeElement)) viewBuilding(m, route().id); }
  updateTitle();
}
function viewListChips() { // 件数の表示と、上の数字だけ更新する（検索欄の入力は消さない）
  const counts = { all: S.records.length, open: 0, todo: 0, work: 0, billing: 0, billed: 0 };
  S.records.forEach((r) => { const st = stage(r); counts[st]++; if (st !== "billed") counts.open++; });
  document.querySelectorAll(".fchip").forEach((el) => { const s = el.querySelector("small"); if (s) s.textContent = counts[el.dataset.s]; });
  const k = document.querySelector(".kpis"); if (k) k.outerHTML = kpiHtml(counts), document.querySelectorAll(".kpi[data-s]").forEach((el) => (el.onclick = () => { F.stage = el.dataset.s; viewList($("main")); }));
}
async function autoRefresh() { if (S.api && !document.hidden && (await loadAll(false))) refreshView(); else renderSync(); }

$("reloadBtn").onclick = async () => { if (S.api) { await loadAll(true); const n = route().name; if (n === "list" || n === "bill" || n === "map" || n === "b" || n === "vendors") render(); else if (n === "r" && !$("fSave")) render(); } };
window.addEventListener("hashchange", render);
render();
if (S.api) { loadAll(false).then(() => { initSeen(); loadMaster().then(() => { if (route().name === "r" || route().name === "vendors") render(); }); const n = route().name; if (n === "list" || n === "bill" || n === "map" || n === "b" || (n === "r" && !S.loaded) || (n === "r" && !document.querySelector("#photos"))) render(); else refreshView(); }); }
setInterval(autoRefresh, 45000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) autoRefresh(); });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("service-worker.js").catch(() => {});
