"use strict";
/* 山郷サポート 管理者ビューア（PC用）。リーダーが「報告」した症例（JSON＋写真）をBox Driveのフォルダから読んで一覧し、
   管理者が金額・原因・メモを書き足して整理する。書き足した内容はフォルダ内の「管理データ.json」1ファイルに保存する。
   編集できるのは山郷側の管理者のPC1台だけ（ほかのPCは閲覧専用）。社内データはアプリに持たない。 */

const APP_VERSION = 52;
const ADMIN_API_URL = "https://script.google.com/macros/s/AKfycbwK_-2R23HZfPtWS_NUzknStSt2DGKExK7EAyhzfQq598QIhcY0u8LLmpcE_q18OD0y/exec"; // 窓口のURL（人ごとの合言葉が無ければ使えない）
const ADMIN_FILE = "管理データ.json";
const CAUSES = ["経年劣化", "施工不良", "使い方", "自然災害", "不明", "その他"];
const BLD_ORDER = ["haru", "kou", "wa", "chi", "u", "san", "larch", "haruka", "botanical", "kumajirushi", "reception", "gaiko"];
const P = "sango-admin-";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const getLS = (k, d = "") => { try { const v = localStorage.getItem(P + k); return v == null ? d : v; } catch (e) { return d; } };
const setLS = (k, v) => { try { localStorage.setItem(P + k, v); } catch (e) {} };
const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (t) => { if (!t) return "—"; const d = new Date(t); return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`; };
const fmtTime = (t) => { if (!t) return ""; const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const yen = (n) => (n === "" || n == null || isNaN(Number(n)) ? "—" : Number(n).toLocaleString("ja-JP") + "円");
const catNo = (id) => String(id || "").toLowerCase();
const fieldState = (r) => (r.src === "past" ? "—" : r.done ? "完了 " + fmtDate(r.done) : "対応中"); // リーダーが付けた「完了」

const ICONS = {
  search: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
  doc: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4"/><path d="M10 13h6M10 17h6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  reload: '<path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5"/>',
  bell: '<path d="M6 17V11a6 6 0 1 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/>',
  photo: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  tool: '<path d="M14 6a4 4 0 005 5l-8 8a2 2 0 01-3-3l8-8z"/>',
  filter: '<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0114 0"/>',
  down: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>',
};
const icon = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;
const fillIcons = (root) => root.querySelectorAll("[data-icon]").forEach((e) => { if (!e.firstChild) e.innerHTML = icon(e.dataset.icon); });

/* ---------- 状態 ---------- */
const S = { fileRecs: [], fileAdmin: null, fileGetters: new Map(), api: null, apiRecs: [], apiAdmin: null, apiGetters: new Map(), syncedAt: 0, syncError: "", records: [], admin: { kind: "sango-support-admin", schema: 1, items: {} }, photoGetters: new Map(), dirHandle: null, source: null, demo: false, writable: false };
const F = { req: false, src: "all", blds: new Set(), cats: new Set(), leader: "", period: "all", todo: false, q: "", sort: "new", sel: null, showHidden: false };
let SUM = { period: "365", src: "all" };

function toast(msg) { const t = $("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.tm); toast.tm = setTimeout(() => (t.hidden = true), 3000); }
function showLoading(msg) { $("loadingText").textContent = msg; $("loading").hidden = false; }
function hideLoading() { $("loading").hidden = true; }
const meAdmin = () => !!(S.api && !S.demo && S.api.me && S.api.me.caps && S.api.me.caps.indexOf("admin") >= 0 && !S.api.me.legacy); // 管理者の合言葉でつながっている
const canEdit = () => meAdmin() || getLS("edit") === "1";

/* ---------- データの取り込み ---------- */
const str = (v) => (v == null ? "" : String(v));
function norm(r, sender) {
  return {
    id: str(r.id), src: r.source === "past" ? "past" : "new", req: r.kind === "request", urgent: r.urgent === true || r.urgent === "true", buildingId: r.building_id || "", building: r.building || "", place: r.place && r.place.room ? r.place : null, categoryId: r.category_id || "", category: r.category || "",
    what: str(r.what), how: str(r.how), vendor: str(r.vendor), reporter: str(r.reporter), sender: str(sender).trim(), t: Date.parse(r.created_at) || 0,
    updated: Date.parse(r.updated_at || r.created_at) || 0, done: r.done_at ? Date.parse(r.done_at) || 0 : 0, photos: Array.isArray(r.photos) ? r.photos.map((p) => p && p.file).filter(Boolean) : [], amount0: r.amount == null ? "" : r.amount, cause0: str(r.cause), memo0: str(r.memo),
  };
}
const adm = (r) => {
  const it = S.admin.items[r.id] || {};
  return { amount: it.amount !== undefined && it.amount !== null ? it.amount : r.amount0, cause: it.cause != null ? it.cause : r.cause0, memo: it.memo != null ? it.memo : r.memo0, status: it.status || (r.src === "past" ? "done" : ""), at: it.at || 0, by: it.by || "", hidden: it.hidden === true };
};
const isHidden = (r) => adm(r).hidden;
const isTodo = (r) => r.src === "new" && !isHidden(r) && adm(r).status !== "done";
const titleOf = (r) => (r.what.split(/\n/)[0] || "（内容なし）").slice(0, 40);

async function ingest(entries) {
  const recs = new Map();
  const admins = [];
  const getters = new Map();
  let newer = 0;
  const put = (r, sender, past) => { // 壊れた1件で、同じファイルの残りが捨てられないようにする
    try {
      if (!r || !r.id) return;
      const n = norm(past ? { ...r, source: "past" } : r, sender);
      const old = recs.get(n.id);
      if (past || !old || n.updated >= old.updated) recs.set(n.id, n);
    } catch (err) { console.warn("読めない症例", err); }
  };
  for (const e of entries) {
    const lower = e.name.toLowerCase();
    if (/\.(jpe?g|png|webp|heic)$/.test(lower)) getters.set(e.name, e.get);
    else if (lower.endsWith(".json")) {
      try {
        const j = JSON.parse(await (await e.get()).text());
        if (j && j.schema > 1 && String(j.kind || "").startsWith("sango-support-")) newer++;
        if (j.kind === "sango-support-records") (j.records || []).forEach((r) => put(r, j.sender, false));
        else if (j.kind === "sango-support-past") (j.records || []).forEach((r) => put(r, "", true));
        else if (j.kind === "sango-support-admin" && j.items) admins.push(j);
      } catch (err) { console.warn("読めないJSON", e.name, err); }
    }
  }
  S.fileRecs = [...recs.values()];
  S.fileAdmin = mergeAdmins(admins);
  if (newer) setTimeout(() => toast("新しい形式のファイルがあります。ビューアが古いかもしれません（読み込めない項目があるかもしれません）"), 500);
  S.fileGetters = getters;
  clearUrls();
  rebuild();
}
/** Boxのフォルダ由来と窓口（GAS）由来を合わせて、画面が使う S.records／S.admin／S.photoGetters を作る（デモの時は窓口を混ぜない） */
function rebuild() {
  const recs = new Map();
  const put = (n) => { const old = recs.get(n.id); if (!old || n.updated >= old.updated) recs.set(n.id, n); };
  S.fileRecs.forEach(put);
  if (!S.demo) S.apiRecs.forEach(put);
  S.records = [...recs.values()];
  S.admin = mergeAdmins([S.fileAdmin || { items: {} }, ...(S.demo ? [] : [S.apiAdmin || { items: {} }])]);
  S.photoGetters = new Map([...S.fileGetters, ...(S.demo ? [] : S.apiGetters)]);
  // 読み直しで無くなった建物・分類・担当を絞り込みから外す（0件になって見えなくなるのを防ぐ）
  const ids = (k) => new Set(S.records.map((r) => r[k]));
  const bs = ids("buildingId"), cs = ids("categoryId"), ls = ids("sender");
  [...F.blds].forEach((x) => { if (!bs.has(x)) F.blds.delete(x); });
  [...F.cats].forEach((x) => { if (!cs.has(x)) F.cats.delete(x); });
  if (F.leader && !ls.has(F.leader)) F.leader = "";
}

/* ---------- 窓口（GAS）：スマホから送られた症例を自動で受け取る ---------- */
function loadApiCfg() { try { const j = JSON.parse(getLS("api", "")); return j && j.url && j.token ? j : null; } catch (e) { return null; } } // 保存した窓口の設定（合言葉と、つないだ人）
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
    if (!j.ok) throw new Error(j.error || "窓口からの返事が不正です");
    return j;
  } finally { clearTimeout(timer); }
}
function b64ToBlob(b64, mime) { const bin = atob(b64); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return new Blob([u8], { type: mime || "image/jpeg" }); }
let apiLoading = false;
async function loadApiRecords(manual) {
  if (!S.api || S.demo || apiLoading) return false;
  apiLoading = true;
  const api0 = S.api;
  try {
    const j = await apiCall({ action: "list" });
    if (S.api !== api0) return false; // 読み込み中に、つなぐのをやめた・つなぎ直した
    const recs = [];
    (j.records || []).forEach((r) => { try { if (r && r.id) recs.push(norm(r, r.sender)); } catch (e) { console.warn("読めない症例", e); } });
    (j.past || []).forEach((r) => { try { if (r && r.id) recs.push(norm({ ...r, source: "past" }, "")); } catch (e) { console.warn("読めない過去履歴", e); } }); // 窓口に取り込んだ過去履歴
    const g = new Map();
    recs.forEach((r) => r.photos.forEach((name) => g.set(name, async () => { const x = await apiCall({ action: "getPhoto", name }, 60000); return b64ToBlob(x.data, x.mime); })));
    S.apiRecs = recs;
    S.apiAdmin = mergeAdmins([j.admin && j.admin.items ? j.admin : { items: {} }, S.apiAdmin || { items: {} }]); // 手元で保存したばかりの値が、古い読み込み結果で巻き戻らないよう、項目ごとに新しい方を残す
    S.apiGetters = g;
    S.syncedAt = Date.now(); S.syncError = "";
    if (typeof inspLoad === "function") inspLoad(); // 点検も、いっしょに最新にする
    rebuild();
    hqLoad(false);
    return true;
  } catch (e) {
    S.syncError = String(e && e.message || e);
    if (manual) toast("窓口からの読み込みに失敗しました：" + S.syncError.slice(0, 60));
    return false;
  } finally { apiLoading = false; renderSync(); }
}
function renderSync() {
  const text = !S.api || S.demo ? "" : S.syncError ? "窓口につながりません" : S.syncedAt ? `自動更新 ${fmtTime(S.syncedAt)}` : "読み込み中…";
  ["syncInfo", "mSync"].forEach((id) => { const el = $(id); if (!el) return; el.textContent = text; el.className = "syncInfo" + (S.syncError && S.api && !S.demo ? " bad" : ""); });
}
function refreshView() {
  if (typeof MOBILE !== "undefined" && MOBILE) { // スマホ表示：入力中・開いている項目は、描き直さない
    const n = route().name, ae = document.activeElement;
    if (n === "r" || (ae && ae.id === "mQ") || (n === "insp" && document.querySelector("details[open]")) || n === "settings" || n === "help") return renderSync();
    mobileRender(); return;
  }
  const name = route().name;
  if (S.records.length && $("main").querySelector(".empty, .emptyBox") ) return render(); // 空表示のままだった画面を、症例が入ったら描き直す
  if (name === "list" && $("listBody")) { if (!$("sideExtra").contains(document.activeElement)) renderFilters(); renderListBody(); } // 左の選択欄を操作中は、作り直さない
  else if (name === "map") { viewMap($("main")); fillIcons($("main")); }
  else if (name === "summary") { viewSummary($("main")); fillIcons($("main")); }
  else if (name === "cal") viewCal($("main"));
  // 設定画面は、入力中の文字が消えないよう描き直さない（上の自動更新の表示だけ変わる）
}
async function autoRefresh() { if (S.api && !S.demo && !document.hidden && await loadApiRecords(false)) refreshView(); else renderSync(); }
function mergeAdmins(list) { // 項目ごとに、更新が新しい方を残す
  const out = { kind: "sango-support-admin", schema: 1, items: {}, updated_at: "" };
  for (const a of list) {
    if ((a.updated_at || "") > out.updated_at) out.updated_at = a.updated_at || "";
    for (const [id, it] of Object.entries(a.items || {})) { const cur = out.items[id]; if (!cur || (Number(it.at) || 0) > (Number(cur.at) || 0)) out.items[id] = it; }
  }
  return out;
}

const urlCache = new Map();
function clearUrls() { urlCache.forEach((p) => p.then((u) => u && URL.revokeObjectURL(u))); urlCache.clear(); }
function photoUrl(name) {
  if (urlCache.has(name)) return urlCache.get(name);
  const g = S.photoGetters.get(name);
  const p = g ? Promise.resolve().then(g).then((f) => URL.createObjectURL(f)).catch(() => "").then((u) => { if (!u) urlCache.delete(name); return u; }) : Promise.resolve("");
  urlCache.set(name, p);
  return p;
}

/* ---------- フォルダ（Box Drive） ---------- */
const IDB = "sango-admin";
const idb = () => new Promise((res, rej) => { const q = indexedDB.open(IDB, 1); q.onupgradeneeded = () => q.result.createObjectStore("kv"); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
const kvGet = async (k) => { const d = await idb(); return new Promise((res) => { const q = d.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); };
const kvSet = async (k, v) => { const d = await idb(); return new Promise((res) => { const tx = d.transaction("kv", "readwrite"); tx.objectStore("kv").put(v, k); tx.oncomplete = () => res(); tx.onerror = () => res(); }); };
const canPickFolder = "showDirectoryPicker" in window;

async function* walk(dir, depth = 0) {
  for await (const [name, h] of dir.entries()) {
    if (h.kind === "file") yield { name, h };
    else if (depth < 3) yield* walk(h, depth + 1);
  }
}
async function pickFolder() {
  if (!canPickFolder) return $("folderInput").click();
  try { S.dirHandle = await window.showDirectoryPicker({ id: "sango-reports", mode: "readwrite" }); } catch (e) { return; }
  await kvSet("dir", S.dirHandle);
  S.demo = false;
  await loadFromHandle();
}
async function reopenFolder() {
  if (S.demo) return startDemo();
  if (!S.dirHandle) return pickFolder();
  const ok = (await S.dirHandle.queryPermission({ mode: "readwrite" })) === "granted" || (await S.dirHandle.requestPermission({ mode: "readwrite" })) === "granted";
  if (!ok) return toast("フォルダを読む許可がありません。もう一度選んでください");
  await loadFromHandle();
}
async function loadFromHandle() {
  showLoading("フォルダを読んでいます...");
  try {
    const entries = [];
    for await (const f of walk(S.dirHandle)) entries.push({ name: f.name, get: () => f.h.getFile() });
    await ingest(entries);
    S.source = { name: S.dirHandle.name, at: Date.now(), files: entries.length };
    S.writable = true;
    toast(`症例 ${S.records.length}件・写真 ${S.photoGetters.size}枚を読み込みました`);
  } catch (e) {
    console.error(e);
    alert("フォルダを読めませんでした。設定からフォルダを選び直してください。");
  } finally { hideLoading(); boot(); }
}
$("folderInput").addEventListener("change", async (e) => {
  const files = [...e.target.files];
  e.target.value = "";
  if (!files.length) return;
  showLoading("フォルダを読んでいます...");
  S.demo = false; S.dirHandle = null; S.writable = false;
  await ingest(files.map((f) => ({ name: f.name, get: async () => f })));
  S.source = { name: "（選んだフォルダ）", at: Date.now(), files: files.length };
  hideLoading();
  toast(`症例 ${S.records.length}件を読み込みました（このブラウザでは閲覧のみ）`);
  boot();
});
async function startDemo() {
  showLoading("デモデータを作っています...");
  const d = await makeDemo();
  S.demo = true; S.dirHandle = null; S.writable = false;
  S.fileRecs = [...d.records.map((r) => norm(r, d.senderOf(r))), ...d.past.map((r) => norm(r, ""))];
  S.fileAdmin = { kind: "sango-support-admin", schema: 1, items: {} };
  S.fileGetters = new Map([...d.photoFiles].map(([n, f]) => [n, async () => f]));
  rebuild();
  S.source = { name: "デモ（架空のデータ）", at: Date.now(), files: 0 };
  clearUrls();
  hideLoading();
  boot();
}

/* ---------- 管理データの保存 ---------- */
async function readDiskAdmin() {
  let fh;
  try { fh = await S.dirHandle.getFileHandle(ADMIN_FILE); } catch (e) { if (e && e.name === "NotFoundError") return null; throw e; } // まだ無い時だけ「無い」。それ以外は保存を止める
  const text = await (await fh.getFile()).text();
  if (!text.trim()) return null;
  return JSON.parse(text); // 壊れていたら例外にして、他のPCの分を上書きしない
}
let saveBusy = false;
async function saveItem(r, patch) {
  if (saveBusy) { toast("保存中です。少しお待ちください"); return false; }
  if (!canEdit()) { toast("閲覧専用です。編集は設定で「編集する」を入れたPCだけです"); return false; }
  saveBusy = true;
  try {
    if (S.api && !S.demo) { // 窓口へ保存する
      const eff = adm(r);
      const full = { amount: eff.amount, cause: eff.cause, memo: eff.memo, status: eff.status, hidden: eff.hidden, ...patch }; // いま見えている値（Box由来を含む）に、変更を重ねて送る
      const j = await apiCall({ action: "adminSave", id: r.id, patch: full, by: getLS("name") }, 40000);
      if (!j.item) throw new Error("窓口の返事に保存結果がありません");
      S.apiAdmin = S.apiAdmin || { items: {} };
      S.apiAdmin.items = { ...S.apiAdmin.items, [r.id]: j.item };
      rebuild();
      toast("保存しました");
      return true;
    }
    const items = { ...S.admin.items };
    if (S.dirHandle) { // 他のPCが書いた分を取り込んでから書く（同じ症例は新しい方を残す）
      if ((await S.dirHandle.queryPermission({ mode: "readwrite" })) !== "granted" && (await S.dirHandle.requestPermission({ mode: "readwrite" })) !== "granted") { toast("書き込みの許可がありません"); return false; }
      const disk = await readDiskAdmin();
      if (disk && disk.items) for (const [id, it] of Object.entries(disk.items)) { const mine = items[id]; if (!mine || (it.at || 0) > (mine.at || 0)) items[id] = it; }
    }
    items[r.id] = { ...(items[r.id] || {}), ...patch, at: Date.now(), by: getLS("name") };
    const next = { ...S.admin, kind: "sango-support-admin", schema: 1, updated_at: new Date().toISOString(), items };
    const text = JSON.stringify(next, null, 1);
    if (S.demo) { S.fileAdmin = next; rebuild(); toast("デモなので保存はされません（画面の上では反映されます）"); return true; }
    if (S.dirHandle) {
      const fh = await S.dirHandle.getFileHandle(ADMIN_FILE, { create: true });
      const w = await fh.createWritable();
      try { await w.write(text); await w.close(); } catch (err) { try { await w.abort(); } catch (e2) {} throw err; }
      S.fileAdmin = next; rebuild();
      toast("保存しました");
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      a.download = ADMIN_FILE;
      a.click();
      S.fileAdmin = next; rebuild();
      toast("このブラウザではフォルダに書けないため、ファイルを保存しました。Boxのフォルダに入れてください");
    }
    return true;
  } catch (err) {
    console.error(err);
    alert((S.api && !S.demo ? "窓口に保存できませんでした。電波や窓口の状態を確認して、もう一度試してください。" : "保存できませんでした。Boxの同期中・ファイルのロック・容量を確認して、もう一度試してください。") + "\n（" + (err && err.message ? err.message : err) + "）");
    return false;
  } finally {
    saveBusy = false;
  }
}

/* ---------- 絞り込み ---------- */
function filtered() {
  const q = F.q.trim().toLowerCase();
  const now = Date.now();
  const days = F.period === "all" ? 0 : Number(F.period);
  let list = S.records.filter((r) => {
    if (!F.showHidden && isHidden(r)) return false;
    if (F.src !== "all" && r.src !== F.src) return false;
    if (F.blds.size && !F.blds.has(r.buildingId)) return false;
    if (F.cats.size && !F.cats.has(r.categoryId)) return false;
    if (F.leader && r.sender !== F.leader) return false;
    if (days && now - r.t > days * 86400000) return false;
    if (F.todo && !isTodo(r)) return false;
    if (F.req && !r.req) return false;
    if (q) {
      const a = adm(r);
      if (![r.what, r.how, r.vendor, r.reporter, r.sender, r.building, r.category, a.memo, a.cause].join(" ").toLowerCase().includes(q)) return false;
    }
    return true;
  });
  list.sort((x, y) => (F.sort === "new" ? y.t - x.t : x.t - y.t));
  return list;
}
const bldRank = (id) => { const i = BLD_ORDER.indexOf(id); return i < 0 ? 99 : i; };
function bldImg(id) { return `<img src="art/bld-${esc(id)}.webp" alt="" data-fb="x">`; }
function catImg(id) { return `<img src="art/${esc(catNo(id))}.webp" alt="" data-fb="x">`; }
document.addEventListener("error", (e) => { const t = e.target; if (t && t.tagName === "IMG" && t.dataset.fb) t.style.visibility = "hidden"; }, true);

/* ---------- ルーティング ---------- */
const route = () => { const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean); return { name: parts[0] || "map", id: parts[1] ? (() => { try { return decodeURIComponent(parts[1]); } catch (e) { return parts[1]; } })() : "" }; };
function boot() { renderHeader(); render(); }
function renderHeader() {
  const b = $("modeBadge");
  b.textContent = meAdmin() ? `編集できます（${S.api.me.name}）` : canEdit() ? "編集モード" : "閲覧専用";
  b.className = "modeBadge" + (canEdit() ? " edit" : "");
}
let viewTok = 0;
function render() {
  viewTok++;
  if (typeof MOBILE !== "undefined" && MOBILE) { mobileRender(); return; } // スマホ表示（mobile.js）
  const r = route();
  document.querySelectorAll(".sideNav > a").forEach((a) => a.classList.toggle("on", a.dataset.nav === (r.name === "r" ? "list" : r.name === "cal" ? "map" : r.name)));
  $("sideExtra").innerHTML = "";
  const main = $("main");
  window.scrollTo(0, 0);
  if (!S.records.length && r.name !== "settings" && r.name !== "insp" && r.name !== "help") return viewEmpty(main);
  if (r.name === "map") viewMap(main);
  else if (r.name === "list") { renderFilters(); viewList(main); }
  else if (r.name === "r") viewDetail(main, r.id);
  else if (r.name === "summary") viewSummary(main);
  else if (r.name === "cal") viewCal(main);
  else if (r.name === "insp") viewInsp(main);
  else if (r.name === "help") viewHelp(main);
  else if (r.name === "settings") viewSettings(main);
  else location.hash = "#/map";
  fillIcons(document.body);
}

function viewEmpty(main) {
  main.innerHTML = `<div class="empty panel"><h3>${S.api && !S.syncedAt && !S.syncError ? "窓口から読み込んでいます…" : "症例がまだ読み込まれていません"}</h3>
    <p>設定の「窓口につなぐ」で、スマホから送られた症例を自動で受け取れます。Boxのフォルダ（過去履歴・予備）を選ぶこともできます。</p>
    <p><button class="btn primary" id="emApi">設定を開く</button> <button class="btn" id="emPick">Boxのフォルダを選ぶ</button> <button class="btn" id="emDemo">デモデータで見てみる</button></p>
    ${S.dirHandle ? `<p><button class="btn" id="emReopen">前回のフォルダを開く</button></p>` : ""}</div>`;
  $("emApi").onclick = () => (location.hash = "#/settings"); $("emPick").onclick = pickFolder; $("emDemo").onclick = startDemo;
  const re = $("emReopen"); if (re) re.onclick = reopenFolder;
}

/* ---------- 左：絞り込み ---------- */
function renderFilters() {
  const bs = new Map(), cs = new Map(), leaders = new Set();
  const shown = S.records.filter((r) => F.showHidden || !isHidden(r));
  const idsOf = (k) => new Set(shown.map((r) => r[k]));
  const sb = idsOf("buildingId"), sc = idsOf("categoryId"), sl = idsOf("sender");
  [...F.blds].forEach((x) => { if (!sb.has(x)) F.blds.delete(x); }); // 見えていない建物・分類・担当の絞り込みは外す（0件になって戻せなくなるのを防ぐ）
  [...F.cats].forEach((x) => { if (!sc.has(x)) F.cats.delete(x); });
  if (F.leader && !sl.has(F.leader)) F.leader = "";
  shown.forEach((r) => {
    if (r.buildingId) { const b = bs.get(r.buildingId) || { name: r.building, n: 0 }; b.n++; bs.set(r.buildingId, b); }
    if (r.categoryId) { const c = cs.get(r.categoryId) || { name: r.category, n: 0 }; c.n++; cs.set(r.categoryId, c); }
    if (r.sender) leaders.add(r.sender);
  });
  const bl = [...bs].sort((a, b) => bldRank(a[0]) - bldRank(b[0]) || a[1].name.localeCompare(b[1].name));
  const cl = [...cs].sort((a, b) => a[0].localeCompare(b[0]));
  $("sideExtra").innerHTML = `
    <div class="fGroup"><div class="fTitle">${icon("home")}建物（敷地マップ）</div><div id="sideMap"></div>${bl.map(([id, b]) => `<label class="fRow"><input type="checkbox" data-b="${esc(id)}" ${F.blds.has(id) ? "checked" : ""}>${bldImg(id)}<span class="fn">${esc(b.name)}</span><span class="fc">${b.n}</span></label>`).join("")}</div>
    <div class="fGroup"><div class="fTitle">${icon("tool")}分類</div><div class="fGrid">${cl.map(([id, c]) => `<label class="fRow"><input type="checkbox" data-c="${esc(id)}" ${F.cats.has(id) ? "checked" : ""}><span class="fn">${esc(c.name)}</span></label>`).join("")}</div></div>
    <div class="fGroup"><div class="fTitle">${icon("user")}担当リーダー</div><select class="fSelect" id="fLeader"><option value="">すべて</option>${[...leaders].sort().map((l) => `<option value="${esc(l)}" ${F.leader === l ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
    <div class="fGroup"><div class="fTitle">${icon("cal")}期間</div><select class="fSelect" id="fPeriod">${[["all", "すべての期間"], ["30", "過去30日"], ["90", "過去3か月"], ["365", "過去1年"]].map(([v, l]) => `<option value="${v}" ${F.period === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    <label class="fRow"><input type="checkbox" id="fReq" ${F.req ? "checked" : ""}><span class="fn"><b>依頼だけ</b></span></label>
    <label class="fRow"><input type="checkbox" id="fTodo" ${F.todo ? "checked" : ""}><span class="fn"><b>未整理だけ</b></span></label>
    ${S.records.some(isHidden) ? `<label class="fRow"><input type="checkbox" id="fHidden" ${F.showHidden ? "checked" : ""}><span class="fn">非表示の症例も表示（${S.records.filter(isHidden).length}件）</span></label>` : ""}`;
  const side = $("sideExtra");
  if (typeof smRender === "function" && $("sideMap")) { // 敷地マップ：建物を押すと、その建物で絞り込み（もう一度押すと外れる）。数字＝未整理の症例
    const todoN = {}; shown.forEach((r) => { if (r.buildingId && r.src !== "past" && adm(r).status !== "done") todoN[r.buildingId] = (todoN[r.buildingId] || 0) + 1; });
    smRender($("sideMap"), { narrow: true, only: (id) => bs.has(id) || F.blds.has(id), badge: (id) => ({ n: todoN[id] || 0, tone: F.blds.has(id) ? "ok" : todoN[id] ? "warn" : "" }), onPick: (id) => { F.blds.has(id) ? F.blds.delete(id) : F.blds.add(id); renderListBody(); } }).catch(() => {});
  }
  side.querySelectorAll("[data-b]").forEach((el) => (el.onchange = () => { el.checked ? F.blds.add(el.dataset.b) : F.blds.delete(el.dataset.b); renderListBody(); }));
  side.querySelectorAll("[data-c]").forEach((el) => (el.onchange = () => { el.checked ? F.cats.add(el.dataset.c) : F.cats.delete(el.dataset.c); renderListBody(); }));
  $("fLeader").onchange = (e) => { F.leader = e.target.value; renderListBody(); };
  $("fPeriod").onchange = (e) => { F.period = e.target.value; renderListBody(); };
  $("fReq").onchange = (e) => { F.req = e.target.checked; renderListBody(); };
  $("fTodo").onchange = (e) => { F.todo = e.target.checked; renderListBody(); };
  const fh = $("fHidden"); if (fh) fh.onchange = (e) => { F.showHidden = e.target.checked; renderListBody(); };
}

/* ---------- 敷地マップ（最初の画面）：建物を押すと、その建物の近くに吹き出し。「症例」で一覧へ、「図面・点検」で建物の中の図 ---------- */
let mapSel = "";
/* 建物の中（平面図）：窓口から受け取る（社内の資料。公開のリポジトリには入れない） */
const FPA = { info: null, cache: new Map() };
async function fpaInfo() { if (FPA.info) return FPA.info; if (!S.api || S.demo) return null; FPA.info = await fpPlanInfo(apiCall); return FPA.info; }
/** 機器のピンの点検の状態（inspcore.js。リーダー・本社と同じ判定）。索引は描くたびに1回だけ作る */
function fpaPinOpts(bid) {
  let idx = new Map(), items = {};
  return { art: "../sango-support/art/insp-",
    prepare: () => { items = IC.byId(IA.data ? IA.data.items : []); idx = IC.index(IA.data ? IA.data.logs : []); },
    status: (eq) => IC.pinStatus(items, idx, bid, eq) };
}
/** 点検の読み込み中なら終わるまで待ち、まだなら読む（読み込み中に図を開くと、全部「項目なし」になっていた） */
async function fpaInspReady() {
  for (let i = 0; i < 60 && !IA.data && IA.busy; i++) await new Promise((r) => setTimeout(r, 250));
  if (!IA.data) { try { await inspLoad(); } catch (e) { /* 点検が読めなくても、図は見られる */ } }
}
const fpaLoad = (bid) => fpPlanLoad(apiCall, bid);   // 端末に控え、版が同じなら控え（floorplan.js）
/* ---------- 施工の予定（本社が入れた訪問予定日。2026-12-10）。業者の名前は出さない（建物・分類と内容だけ）。点検は混ぜない ----------
 * PC：マップの上に今週・来週の帯、「ひと月で見る」で月のカレンダー（#/cal）。スマホ：「依頼」タブのいちばん上に、近い予定の一覧 */
let calYM = "";
const sYmd = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const sAdd = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return sYmd(d); };
const SWD = ["日", "月", "火", "水", "木", "金", "土"];
const sLbl = (s) => { const d = new Date(s + "T12:00:00"); return (d.getMonth() + 1) + "/" + d.getDate() + "（" + SWD[d.getDay()] + "）"; };
/** 予定（訪問予定日がある依頼）と、日程未定（手配済み・施工待ちで、訪問予定日が無い依頼） */
function schedItems() {
  const dated = [], undated = [];
  if (!HQ_ST) return { dated, undated, ready: false };
  S.records.filter((r) => r.req && r.src === "new" && !isHidden(r)).forEach((r) => {
    const st = HQ_ST[r.id]; if (!st) return;
    const done = st.state === "done" || adm(r).status === "done";
    const v = String(st.visit_at || "").slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) dated.push({ r, date: v, done });
    else if (!done && (st.state === "arranged" || st.state === "scheduled")) undated.push({ r });
  });
  dated.sort((a, b) => a.date.localeCompare(b.date));
  return { dated, undated, ready: true };
}
const schedChip = (x) => `<a class="schedChip${x.done ? " done" : ""}${x.r.urgent ? " urg" : ""}" href="#/r/${encodeURIComponent(x.r.id)}" title="${esc(x.r.building + "・" + x.r.category + "：" + titleOf(x.r))}">${esc(x.r.building)}・${esc(x.r.category)}</a>`;
/** PC：今週（月曜から）と来週の2週間 */
function schedStripHtml() {
  const s = schedItems();
  if (!s.ready) return `<div class="schedHead"><h3>施工の予定</h3></div><div class="note">本社の手配の状況を読んでいます…</div>`;
  const today = sYmd(new Date()), d0 = new Date(today + "T12:00:00"); const mon = sAdd(today, -((d0.getDay() + 6) % 7));
  const days = Array.from({ length: 14 }, (_, i) => sAdd(mon, i));
  const cells = days.map((d) => `<div class="schedDay${d === today ? " today" : ""}${d < today ? " past" : ""}"><b>${esc(sLbl(d))}${d === today ? " 今日" : ""}</b>${s.dated.filter((x) => x.date === d).map(schedChip).join("")}</div>`).join("");
  const und = s.undated.length ? `<div class="schedUnd"><span class="chip">日程未定 ${s.undated.length}件</span>${s.undated.map((x) => schedChip(x)).join("")}</div>` : "";
  return `<div class="schedHead"><h3>施工の予定（今週・来週）</h3><a class="linkBtn" href="#/cal">ひと月で見る ›</a></div><div class="schedGrid">${cells}</div>${und}<div class="note schedNote">本社が入れた「訪問予定日」です。押すと、その依頼を開きます。終わった予定は薄く出ます。</div>`;
}
/** PC：月のカレンダー（#/cal） */
function viewCal(main) {
  const today = sYmd(new Date());
  if (!calYM) calYM = today.slice(0, 7);
  const s = schedItems();
  const first = new Date(calYM + "-01T12:00:00"), start = sAdd(calYM + "-01", -((first.getDay() + 6) % 7));
  const days = Array.from({ length: 42 }, (_, i) => sAdd(start, i));
  const [y, m] = calYM.split("-").map(Number);
  main.innerHTML = `<h2>施工の予定</h2><div class="panel">
    <div class="schedHead"><div class="calNav"><button class="btn small" id="calPrev">‹ 前の月</button><b>${y}年${m}月</b><button class="btn small" id="calNext">次の月 ›</button><button class="btn small" id="calNow">今月</button></div><a class="linkBtn" href="#/map">← マップへ</a></div>
    ${s.ready ? "" : `<div class="note">本社の手配の状況を読んでいます…</div>`}
    <div class="calWeek">${["月", "火", "水", "木", "金", "土", "日"].map((w) => `<b>${w}</b>`).join("")}</div>
    <div class="calGrid">${days.map((d) => `<div class="schedDay${d === today ? " today" : ""}${d.slice(0, 7) !== calYM ? " other" : ""}"><b>${Number(d.slice(8))}</b>${s.dated.filter((x) => x.date === d).map(schedChip).join("")}</div>`).join("")}</div>
    ${s.undated.length ? `<div class="schedUnd"><span class="chip">日程未定 ${s.undated.length}件</span>${s.undated.map(schedChip).join("")}</div>` : ""}
    <div class="note schedNote">本社が入れた「訪問予定日」です。業者の名前は出しません。点検の予定は「点検」の画面で見られます。</div></div>`;
  const mv = (n) => { const d = new Date(calYM + "-01T12:00:00"); d.setMonth(d.getMonth() + n); calYM = sYmd(d).slice(0, 7); viewCal(main); };
  $("calPrev").onclick = () => mv(-1); $("calNext").onclick = () => mv(1); $("calNow").onclick = () => { calYM = today.slice(0, 7); viewCal(main); };
}
/** スマホ：近い予定（昨日から30日先まで）と、日程未定 */
function schedListHtml() {
  const s = schedItems();
  if (!s.ready) return "";
  const today = sYmd(new Date()), from = sAdd(today, -1), to = sAdd(today, 30);
  const list = s.dated.filter((x) => x.date >= from && x.date <= to);
  if (!list.length && !s.undated.length) return `<div class="mBox schedM"><div class="mH">施工の予定</div><div class="note">30日先までの予定はありません</div></div>`;
  return `<div class="mBox schedM"><div class="mH">施工の予定</div>${list.map((x) => `<a class="schedRow${x.done ? " done" : ""}" href="#/r/${encodeURIComponent(x.r.id)}"><span class="schedD${x.date === today ? " today" : ""}">${x.date === today ? "今日" : esc(sLbl(x.date))}</span><span><b>${esc(x.r.building)}・${esc(x.r.category)}</b><small>${esc(titleOf(x.r))}</small></span></a>`).join("")}
    ${s.undated.map((x) => `<a class="schedRow" href="#/r/${encodeURIComponent(x.r.id)}"><span class="schedD und">未定</span><span><b>${esc(x.r.building)}・${esc(x.r.category)}</b><small>${esc(titleOf(x.r))}</small></span></a>`).join("")}</div>`;
}
/** 本社の状況を読み終えたら、予定の枠だけ描き直す */
function schedRefresh() {
  const b = $("schedBox"); if (b) b.innerHTML = schedStripHtml();
  const m = $("schedM"); if (m) m.innerHTML = schedListHtml();
  if (route().name === "cal" && !MOBILE) viewCal($("main"));
}
function viewMap(main) {
  const live = S.records.filter((r) => !isHidden(r));
  const st = (id) => { const l = live.filter((r) => r.buildingId === id); return { all: l.length, todo: l.filter(isTodo).length, req: l.filter((r) => r.req && r.src === "new" && adm(r).status !== "done").length, urgent: l.some((r) => r.req && r.urgent && adm(r).status !== "done") }; };
  const nTodo = live.filter(isTodo).length, nReq = live.filter((r) => r.req && r.src === "new" && adm(r).status !== "done").length;
  main.innerHTML = `<h2 class="mapH">山郷の敷地</h2>${hqBannerHtml()}
    <div class="mapKpis"><a class="mapKpi" href="#/list" data-todo="1"><small>未整理の症例</small><b>${nTodo}</b></a><a class="mapKpi" href="#/list" data-req="1"><small>依頼（対応中）</small><b>${nReq}</b></a><a class="mapKpi" href="#/list"><small>症例の合計</small><b>${live.length}</b></a></div>
    ${MOBILE ? "" : `<div class="panel schedPanel" id="schedBox">${schedStripHtml()}</div>`}
    <div class="panel mapPanel"><div id="siteMapMain"></div></div>`;
  main.querySelectorAll(".mapKpi").forEach((a) => (a.onclick = () => { F.blds = new Set(); F.todo = !!a.dataset.todo; F.req = !!a.dataset.req; }));
  const prev = () => { // 建物を押すと、その建物の近くに吹き出し（この建物ですか？ → 症例／図面・点検）
    const wrap = $("siteMapMain") && $("siteMapMain").querySelector(".smWrap");
    if (!wrap) return;
    wrap.onclick = (e) => { if (!e.target.closest(".smSpot") && !e.target.closest(".mpPop")) { mapSel = ""; if (typeof mpHide === "function") mpHide(wrap); wrap.querySelectorAll(".smSpot.ok").forEach((el) => el.classList.remove("ok")); } };
    const spot = mapSel && wrap.querySelector(`.smSpot[data-b="${CSS.escape(mapSel)}"]`);
    if (!spot || typeof mpShow !== "function") return;
    const s = st(mapSel), name = typeof smName === "function" ? smName(mapSel) : mapSel, bid = mapSel;
    mpShow(wrap, spot, {
      img: bldImg(bid), name,
      stat: `未整理 <b>${s.todo}</b>件　依頼（対応中）<b>${s.req}</b>件<br>症例 ${s.all}件${s.urgent ? `　<span style="color:#a3322a;font-weight:800">急ぎあり</span>` : ""}`,
      buttons: [
        { label: "症例", sub: "この建物の一覧", primary: true, onClick: () => { F.blds = new Set([bid]); F.todo = false; F.req = false; location.hash = "#/list"; } },
        { label: "図面・点検", sub: "建物の中の図", onClick: async () => {
          const info = await fpaInfo();
          if (!(info && info.buildings && info.buildings[bid]) || typeof fpOpen !== "function") return toast("この建物の図面は、まだありません");
          await fpaInspReady();
          fpOpen({ title: name, load: () => fpaLoad(bid), noPlan: true, ...fpaPinOpts(bid),   // 元の図面は、管理者には出さない（本社だけ）
            equipAction: "点検の履歴を見る",
            onEquip: (eq, close) => { const it = IA.data && IA.data.items.find((x) => x.id === IC.itemId(eq.insp)); close(); if (!it) return; IA.mode = "list"; IA.group = it.group; IA.sel = { i: it.id, b: bid }; location.hash = "#/insp"; } });
        } },
      ],
      onClose: () => { mapSel = ""; },
    });
    fpaInfo().then((info) => { if (info && info.buildings && info.buildings[bid]) fpaLoad(bid).catch(() => {}); });   // 図面の有無を聞き、先に受け取っておく（押した時に待たない）
  };
  if (typeof smRender === "function") {
    const narrow = (typeof MOBILE !== "undefined" && MOBILE) || innerWidth <= 720;
    smRender($("siteMapMain"), { narrow, badge: (id) => { const s = st(id); return { n: s.todo, tone: id === mapSel ? "ok" : s.urgent ? "todo" : s.todo ? "warn" : "", urgent: s.urgent }; }, onPick: (id) => { mapSel = id; viewMap(main); fillIcons(main); } }).then(prev).catch(() => {});
  }
}

/* ---------- 症例一覧 ---------- */
const pvOpen = () => getLS("pv", innerWidth >= 1500 ? "1" : "0") === "1";
function viewList(main) {
  const pvOn = pvOpen();
  main.innerHTML = `<div class="listLayout${pvOn ? "" : " noPv"}"><section class="panel">
    <div class="listTop"><h2>症例一覧</h2>
      <div class="seg" id="srcSeg">${[["all", "すべて"], ["new", "新しい症例"], ["past", "過去"]].map(([v, l]) => `<button data-v="${v}" class="${F.src === v ? "on" : ""}">${l}</button>`).join("")}</div>
      <span class="grow"></span><span class="cnt" id="listCnt"></span>
      <button class="btn" id="pvToggle" style="min-height:34px;padding:0 12px">${pvOn ? "プレビューを閉じる" : "プレビューを開く"}</button>
      <select class="sortSel" id="sortSel"><option value="new" ${F.sort === "new" ? "selected" : ""}>新しい順</option><option value="old" ${F.sort === "old" ? "selected" : ""}>古い順</option></select></div>
    <table class="tbl"><thead><tr><th>日付</th><th>建物</th><th>分類</th><th>何が起きたか</th><th>報告した人／担当</th><th>写真</th><th>状態</th></tr></thead><tbody id="listBody"></tbody></table>
    <div id="listEmpty" class="empty" hidden>条件に合う症例がありません。</div></section>
    <aside class="panel pv" id="preview"></aside></div>`;
  $("globalSearch").value = F.q;
  $("srcSeg").querySelectorAll("button").forEach((b) => (b.onclick = () => { F.src = b.dataset.v; viewList(main); fillIcons(main); }));
  $("sortSel").onchange = (e) => { F.sort = e.target.value; renderListBody(); };
  $("pvToggle").onclick = () => { setLS("pv", pvOn ? "0" : "1"); viewList(main); fillIcons(main); };
  renderListBody();
}
const reqChips = (r) => (r.req ? `<span class="chip req">依頼</span>${r.urgent ? `<span class="chip urgent">急ぎ</span>` : ""}` : "");
function stateChip(r) { return (r.req && r.src === "new" && hqIsNew(r.id) ? `<span class="chip hqNewChip">本社から新着</span>` : "") + reqChips(r) + (isHidden(r) ? `<span class="chip hid">非表示</span>` : r.src === "past" ? `<span class="chip past">過去</span>` : adm(r).status === "done" ? `<span class="chip done">${r.req ? "完了" : "整理済み"}</span>` : adm(r).status === "doing" ? `<span class="chip doing">対応中</span>` : `<span class="chip todo">${r.req ? "依頼中" : "未整理"}</span>`); }
function renderListBody() {
  const list = filtered();
  $("listCnt").textContent = `全 ${list.length} 件`;
  $("listEmpty").hidden = list.length > 0;
  if (!list.some((r) => r.id === F.sel)) F.sel = list.length ? list[0].id : null;
  $("listBody").innerHTML = list.map((r) => `<tr class="row ${r.id === F.sel ? "sel" : ""}${isHidden(r) ? " isHidden" : ""}" data-id="${esc(r.id)}">
    <td class="cDate">${fmtDate(r.t)}<br>${fmtTime(r.t)}</td>
    <td><div class="cBld">${bldImg(r.buildingId)}<span>${esc(r.building)}</span></div></td>
    <td><span class="cCat">${catImg(r.categoryId)}${esc(r.category)}</span></td>
    <td class="cWhat"><b>${esc(titleOf(r))}</b><span>${esc(r.what)}</span></td>
    <td class="cPeople"><b>${esc(r.reporter || "—")}</b><span>担当 ${esc(r.sender || "—")}</span></td>
    <td><span class="cPhoto">${icon("photo")}${r.photos.length}</span></td><td>${stateChip(r)}</td></tr>`).join("");
  $("listBody").querySelectorAll("tr.row").forEach((tr) => {
    tr.onclick = () => {
      if (!pvOpen()) { location.hash = "#/r/" + encodeURIComponent(tr.dataset.id); return; } // プレビューを閉じている時は、そのまま詳細へ
      F.sel = tr.dataset.id; $("listBody").querySelectorAll("tr.row").forEach((x) => x.classList.toggle("sel", x === tr)); renderPreview();
    };
    tr.ondblclick = () => (location.hash = "#/r/" + encodeURIComponent(tr.dataset.id));
  });
  fillIcons($("listBody"));
  renderPreview();
}
async function renderPreview() {
  if (!pvOpen()) return;
  const box = $("preview");
  const r = S.records.find((x) => x.id === F.sel);
  if (!r) { box.innerHTML = `<div class="note">症例を選ぶと、ここに内容が出ます。</div>`; return; }
  const a = adm(r);
  box.innerHTML = `<div class="pvHero">${bldImg(r.buildingId)}${stateChip(r)}</div>
    <dl class="facts"><dt>建物</dt><dd>${esc(r.building)}</dd>${r.place ? `<dt>場所</dt><dd>${esc(placeText(r.place))}</dd>` : ""}<dt>分類</dt><dd>${esc(r.category)}</dd><dt>件名</dt><dd>${esc(titleOf(r))}</dd><dt>報告日</dt><dd>${fmtDate(r.t)} ${fmtTime(r.t)}</dd><dt>報告した人</dt><dd>${esc(r.reporter || "—")}</dd><dt>担当リーダー</dt><dd>${esc(r.sender || "—")}</dd><dt>現場の状況</dt><dd>${esc(fieldState(r))}</dd></dl>
    <div class="sub">何が起きたか</div><div class="pvText">${esc(r.what)}</div>
    ${r.how ? `<div class="sub">どう対応したか</div><div class="pvText">${esc(r.how)}</div>` : ""}
    ${r.photos.length ? `<div class="sub">写真 ${r.photos.length}枚</div><div class="thumbs" id="pvThumbs"></div>` : ""}
    ${a.memo ? `<div class="sub">対応メモ</div><div class="pvText">${esc(a.memo)}</div>` : ""}
    <button class="btn primary wide" id="pvOpen" style="margin-top:10px">詳細を見る</button>`;
  $("pvOpen").onclick = () => (location.hash = "#/r/" + encodeURIComponent(r.id));
  fillIcons(box);
  const th = $("pvThumbs");
  if (th) for (const name of r.photos.slice(0, 3)) { const u = await photoUrl(name); if (!u) continue; const im = document.createElement("img"); im.alt = ""; im.src = u; im.onclick = () => showLightbox(u); th.appendChild(im); if (F.sel !== r.id) return; }
}
function showLightbox(src) { if (!src) return; const lb = $("lightbox"); lb.innerHTML = `<img src="${src}" alt="">`; lb.hidden = false; lb.onclick = () => { lb.hidden = true; lb.innerHTML = ""; }; }


/* ---------- 症例の場所（リーダーが図で選んだ部屋）。「図で場所を見る」で、その部屋に色を付けた図を開く ---------- */
const placeText = (p) => (p ? (p.floor_label ? p.floor_label + "・" : "") + p.room : "");
const placeHtml = (r) => (r && r.place && r.place.room ? `<div class="placeLine">場所：<b>${esc(placeText(r.place))}</b><button type="button" class="btn placeBtn" data-place="${esc(r.id)}">図で場所を見る</button></div>` : "");
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-place]");
  if (!b || typeof fpOpen !== "function") return;
  e.preventDefault(); e.stopPropagation();
  const r = S.records.find((x) => x.id === b.dataset.place);
  if (!r || !r.place) return;
  fpOpen({ title: r.building + "：場所", load: () => fpaLoad(r.buildingId), noPlan: true, roomView: { floor: r.place.floor, floorLabel: r.place.floor_label, room: r.place.room } });
});


/* ---------- 「報告のみ」の症例を、本社への依頼にする（管理者） ----------
 * 業者の手配が要るのに「報告のみ」で届いた症例を、管理者が本社に回す。窓口の adminRequest：症例を依頼にして、本社にメール（初めての時だけ）。
 * ひとことは、管理者のメモの頭に【本社へ依頼】として残る。依頼にしたあとは、手配の状況がこの画面に出る */
const hqAskHtml = (r, mobile) => (!r.req && r.src === "new" && S.api && !S.demo && canEdit()
  ? `<div class="${mobile ? "mBox" : "panel"} hqAsk"${mobile ? "" : ' style="margin-bottom:12px"'}><${mobile ? 'div class="mH"' : "h3"}>本社に依頼する</${mobile ? "div" : "h3"}><div class="note">「報告のみ」で届いた症例です。業者の手配や、本社の確認が必要なら、本社に依頼できます（本社にメールが届き、この画面に「手配の状況」が出るようになります）。</div><button type="button" class="btn primary" data-hqreq="${esc(r.id)}">本社に依頼する</button></div>`
  : "");
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-hqreq]");
  if (!b) return;
  const r = S.records.find((x) => x.id === b.dataset.hqreq);
  if (!r) return;
  const dlg = document.createElement("div"); dlg.className = "hqDlgBack";
  dlg.innerHTML = `<div class="hqDlg" role="dialog"><h3>本社に依頼する</h3><div class="note">${esc(r.building)}｜${esc(r.category)}${r.place ? "｜" + esc(placeText(r.place)) : ""}<br>${esc(titleOf(r))}</div>
    <label class="hqChk"><input type="checkbox" id="hqUrg"> 急ぎ（お客様に影響がある・すぐ見てほしい）</label>
    <label class="hqLbl">本社へのひとこと（任意）</label><textarea id="hqNote" maxlength="300" placeholder="例）11/5 に現地確認します。業者の手配をお願いします"></textarea>
    <div class="hqBtns"><button class="btn" id="hqNo">やめる</button><button class="btn primary" id="hqGo">本社に依頼する</button></div></div>`;
  document.body.appendChild(dlg);
  const close = () => dlg.remove();
  dlg.onclick = (ev) => { if (ev.target === dlg) close(); };
  dlg.querySelector("#hqNo").onclick = close;
  dlg.querySelector("#hqGo").onclick = async () => {
    const go = dlg.querySelector("#hqGo"); go.disabled = true; go.textContent = "送っています…";
    try {
      const j = await apiCall({ action: "adminRequest", id: r.id, urgent: dlg.querySelector("#hqUrg").checked, note: dlg.querySelector("#hqNote").value.trim(), by: getLS("name") }, 40000);
      const res = j.result || {};
      close();
      toast(res.already ? "この症例は、もう本社への依頼になっています" : "本社に依頼しました" + (res.notified ? "（本社にメールを送りました）" : ""));
      await loadApiRecords(true);
      if (typeof render === "function") render();
    } catch (err) { go.disabled = false; go.textContent = "本社に依頼する"; alert("依頼できませんでした。\n（" + String((err && err.message) || err) + "）"); }
  };
}, true);

/* ---------- 症例の詳細 ---------- */
/** 手配の状況（本社が入れた内容のうち、山郷に見せてよいものだけ）。依頼の症例の詳細に出す */
const REQ_STEPS = [["received", "依頼を受けた"], ["arranged", "手配済み"], ["scheduled", "施工待ち"], ["done", "施工完了"]];
/** 本社からの連絡（経過。新しい順）。前の窓口（経過が無い）の時は、ひとこと1件を出す */
function hqMsgsHtml(st) {
  if (!st) return "";
  const a = (st.replies && st.replies.length ? st.replies : st.reply ? [{ t: "", text: st.reply }] : []).slice().reverse();
  if (!a.length) return "";
  const dt = (s) => { const d = new Date(s); return isNaN(d) ? "" : (d.getMonth() + 1) + "/" + d.getDate() + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  return `<div class="reqLine"><b>本社からの連絡</b></div><ol class="hqMsgs">${a.map((x, i) => `<li${i === 0 ? ' class="new"' : ""}>${x.t ? `<span class="hqT">${esc(dt(x.t))}</span>` : ""}<span class="hqX">${esc(x.text)}</span></li>`).join("")}</ol>`;
}
/** 本社が立てた「続きの依頼」（元の依頼には follows、続きの依頼には parent）。2026-11-18 */
const hasRec = (id) => typeof S !== "undefined" && Array.isArray(S.records) && S.records.some((x) => x.id === id);
function followsHtml(st) {
  if (!st) return "";
  const lbl = (k) => ((REQ_STEPS.find(([x]) => x === k) || [])[1] || "");
  const d = (s) => { const t = new Date(s); return isNaN(t) ? "" : (t.getMonth() + 1) + "/" + t.getDate(); };
  let h = "";
  if (st.parent) h += `<div class="reqLine followLine"><b>元の依頼：</b>${hasRec(st.parent.id) ? `<a href="#/r/${encodeURIComponent(st.parent.id)}">${esc(d(st.parent.created_at))}　${esc(st.parent.what)}</a>` : `${esc(d(st.parent.created_at))}　${esc(st.parent.what)}`}<div class="mutedText">本社が、元の依頼の続きとして立てた依頼です。</div></div>`;
  if (st.follows && st.follows.length) h += `<div class="reqLine followLine"><b>続きの依頼（本社が立てました）</b><ul class="followList">${st.follows.map((f) => `<li>${hasRec(f.id) ? `<a href="#/r/${encodeURIComponent(f.id)}">${esc(f.what)}</a>` : esc(f.what)}<span class="chip">${esc(lbl(f.state))}</span>${f.visit_at ? `<span class="mutedText">訪問予定 ${esc(String(f.visit_at).replace(/-/g, "/"))}</span>` : ""}${f.reply ? `<div class="mutedText">本社から：${esc(f.reply)}</div>` : ""}</li>`).join("")}</ul></div>`;
  return h;
}
function reqStatusHtml(st) {
  const cur = st ? Math.max(0, REQ_STEPS.findIndex(([k]) => k === st.state)) : 0;
  const est = st && st.estimate !== "" && st.estimate != null ? (typeof st.estimate === "number" ? st.estimate.toLocaleString("ja-JP") + "円" : esc(st.estimate)) : "";
  return `<h3>手配の状況</h3><ol class="reqSteps">${REQ_STEPS.map(([k, l], i) => `<li class="${i < cur ? "done" : i === cur ? "now" : ""}"><span>${i + 1}</span>${l}</li>`).join("")}</ol>
    ${st && st.visit_at ? `<div class="reqLine"><b>訪問予定日：</b>${esc(String(st.visit_at).replace(/-/g, "/"))}</div>` : ""}${hqMsgsHtml(st)}${followsHtml(st)}${est ? `<div class="reqLine"><b>業者の金額の目安：</b>${est}<span class="note">　※目安です。確定の金額ではありません</span></div>` : ""}
    ${!st ? `<div class="note">本社が確認しています。手配が進むと、ここに出ます。</div>` : ""}`;
}
/* ---------- 本社からの新着。端末ごとに「見た時点」（段階＋一番新しい連絡の日時）を持つ。初めての時は、今ある分を見たことにする ---------- */
let HQ_ST = null, hqAt = 0;
const hqKey = (st) => (st ? st.state + "|" + (((st.replies || []).slice(-1)[0] || {}).t || "") + (st.follows || []).map((f) => "|" + f.state + (f.t || "")).join("") : "");   // 続きの依頼の段階・連絡が変わった時も新着にする
function hqSeen() { try { return JSON.parse(getLS("hq-seen", "") || "null"); } catch (e) { return null; } }
function hqTake(status) {
  HQ_ST = status || {};
  if (!hqSeen()) { const m = { __init: 1 }; Object.keys(HQ_ST).forEach((id) => (m[id] = hqKey(HQ_ST[id]))); setLS("hq-seen", JSON.stringify(m)); }
}
const hqIsNew = (id) => { const st = HQ_ST && HQ_ST[id]; return !!st && hqKey(st) !== ((hqSeen() || {})[id] || ""); };
function hqMarkSeen(id) { const st = HQ_ST && HQ_ST[id]; if (!st) return; const m = hqSeen() || { __init: 1 }; m[id] = hqKey(st); setLS("hq-seen", JSON.stringify(m)); hqDot(); }
const hqNewIds = () => (HQ_ST ? S.records.filter((r) => r.req && r.src === "new" && hqIsNew(r.id)).map((r) => r.id) : []);
function hqDot() { const n = hqNewIds().length; document.querySelectorAll(".hqBadge").forEach((el) => { el.textContent = n; el.hidden = !n; }); }
function hqBannerHtml() {
  const ids = hqNewIds(); if (!ids.length) return "";
  return `<a class="hqBanner" href="${ids.length === 1 ? "#/r/" + encodeURIComponent(ids[0]) : MOBILE ? "#/req" : "#/list"}"><b>本社から新しい連絡があります（${ids.length}件）</b><span>見る ›</span></a>`;
}
async function hqLoad(force) {   // 依頼の一覧を読んだあとに、一緒に読む（2分に1回まで）
  if (!S.api || S.demo || (!force && Date.now() - hqAt < 120000)) return;
  hqAt = Date.now();
  try {
    const j = await apiCall({ action: "requestStatus" }, 20000), before = hqNewIds().join();
    hqTake(j.status); hqDot(); schedRefresh();
    if (before !== hqNewIds().join()) refreshView();
  } catch (e) { /* 次の自動更新で */ }
}
async function fillReqStatus(id) {
  const box = $("reqBox"); if (!box || !S.api || S.demo) return;
  try { const j = await apiCall({ action: "requestStatus" }, 20000); hqTake(j.status); if ($("reqBox") === box) { box.innerHTML = reqStatusHtml((j.status || {})[id] || null); hqMarkSeen(id); } }
  catch (e) { box.innerHTML = `<h3>手配の状況</h3><div class="note">読み込めませんでした（電波・窓口を確認してください）</div>`; }
}
async function viewDetail(main, id) {
  const r = S.records.find((x) => x.id === id);
  if (!r) { location.hash = "#/list"; return; }
  const a = adm(r), edit = canEdit();
  const sim = S.records.filter((x) => !isHidden(x) && x.id !== r.id && x.buildingId === r.buildingId && x.categoryId === r.categoryId).sort((x, y) => y.t - x.t).slice(0, 6);
  const sim2 = sim.length ? sim : S.records.filter((x) => !isHidden(x) && x.id !== r.id && x.categoryId === r.categoryId).sort((x, y) => y.t - x.t).slice(0, 6);
  queueMicrotask(() => fillReqStatus(id)); // 下の main.innerHTML のあとに、手配の状況を読む
  main.innerHTML = `<div class="detailTop"><a class="backLink" href="#/list">← 一覧に戻る</a></div>
    <div class="detailLayout"><div>
      <div class="panel"><div class="dHead"><div class="pvHero">${bldImg(r.buildingId)}</div><div><h2>${esc(r.building)} ${stateChip(r)}</h2>${placeHtml(r)}
        <div class="dFacts"><div><span>分類</span>${esc(r.category)}</div><div><span>件名</span>${esc(titleOf(r))}</div><div><span>報告日</span>${fmtDate(r.t)} ${fmtTime(r.t)}</div><div><span>報告した人</span>${esc(r.reporter || "—")}</div><div><span>担当リーダー</span>${esc(r.sender || "—")}</div><div><span>対応した業者</span>${esc(r.vendor || "—")}</div><div><span>現場の状況</span>${esc(fieldState(r))}</div></div></div></div></div>
      ${r.req && r.src === "new" && S.api && !S.demo ? `<div class="panel" id="reqBox" style="margin-bottom:12px"><h3>手配の状況</h3><div class="note">読み込んでいます…</div></div>` : hqAskHtml(r, false)}
      <div class="two"><div class="panel"><h3>何が起きたか</h3><div class="pvText">${esc(r.what)}</div></div><div class="panel"><h3>どう対応したか</h3><div class="pvText">${esc(r.how || "（まだ書かれていません）")}</div></div></div>
      ${r.photos.length ? `<div class="panel" style="margin-top:12px"><h3>写真 <span class="note">計 ${r.photos.length} 枚</span></h3><div class="photoGrid" id="dPhotos"></div></div>` : ""}
      <div class="panel" style="margin-top:12px"><h3>管理者による整理${edit ? "" : "　<span class=\"note\">（閲覧専用です。編集は山郷側の管理者のPCで行います）</span>"}</h3>
        <div class="editRow"><div><label>金額（円）</label><input id="eAmt" type="number" min="0" step="1" value="${esc(a.amount)}" ${edit ? "" : "disabled"}>${r.src === "past" ? `<div class="note" style="margin-top:4px">過去の事例：業者見積額の目安です（自社で対応した作業は、メモに作業時間があります）</div>` : ""}</div>
          <div><label>原因の分類</label><select id="eCause" ${edit ? "" : "disabled"}><option value="">（未選択）</option>${CAUSES.map((c) => `<option ${a.cause === c ? "selected" : ""}>${c}</option>`).join("")}${a.cause && !CAUSES.includes(a.cause) ? `<option selected>${esc(a.cause)}</option>` : ""}</select></div>
          <div><label>メモ</label><textarea id="eMemo" maxlength="500" ${edit ? "" : "disabled"}>${esc(a.memo)}</textarea></div></div>
        <div class="editBtns"><button class="btn primary" id="eDone" ${edit ? "" : "disabled"}>${a.status === "done" ? (r.req ? "完了（内容を保存）" : "整理済み（内容を保存）") : (r.req ? "完了にする" : "整理済みにする")}</button>${r.req && a.status !== "done" ? `<button class="btn" id="eDoing" ${edit ? "" : "disabled"}>${a.status === "doing" ? "対応中（内容を保存）" : "対応中にする"}</button>` : ""}
          <button class="btn" id="eSave" ${edit ? "" : "disabled"}>保存</button>${a.status === "done" && r.src === "new" ? `<button class="btn" id="eUndo" ${edit ? "" : "disabled"}>未整理に戻す</button>` : ""}
          <button class="btn" id="eHide" ${edit ? "" : "disabled"}>${a.hidden ? "非表示を解除する" : "この症例を非表示にする"}</button>
          <span class="note">${a.at ? `最終更新 ${fmtDate(a.at)} ${fmtTime(a.at)}${a.by ? "　" + esc(a.by) : ""}` : ""}</span></div></div>
    </div>
    <aside class="panel"><h3>似た症例</h3>${sim2.length ? sim2.map((x) => `<div class="simItem" data-id="${esc(x.id)}">${bldImg(x.buildingId)}<div class="t"><b>${esc(titleOf(x))}</b>${esc(x.building)}｜${esc(x.category)}｜${fmtDate(x.t)}</div>${stateChip(x)}</div>`).join("") : `<div class="note">同じ分類の症例はまだありません。</div>`}</aside></div>`;
  main.querySelectorAll(".simItem").forEach((el) => (el.onclick = () => (location.hash = "#/r/" + encodeURIComponent(el.dataset.id))));
  const tok = viewTok;
  const read = () => ({ amount: $("eAmt").value === "" ? (typeof a.amount === "string" && a.amount !== "" && isNaN(Number(a.amount)) ? a.amount : "") : Number($("eAmt").value), cause: $("eCause").value, memo: $("eMemo").value.trim() });
  const done = async (patch) => {
    if (!(await saveItem(r, patch))) return;
    if (tok === viewTok && route().name === "r" && route().id === id) { viewDetail(main, id); fillIcons(main); } // 保存中に別の画面へ移っていたら描き直さない
  };
  if (edit) {
    $("eSave").onclick = () => done(read());
    $("eDone").onclick = () => done({ ...read(), status: "done" });
    const dg = $("eDoing"); if (dg) dg.onclick = () => done({ ...read(), status: "doing" });
    const u = $("eUndo"); if (u) u.onclick = () => done({ ...read(), status: "" });
    $("eHide").onclick = async () => {
      const hide = !a.hidden;
      if (hide && !confirm("この症例を非表示にしますか？\n一覧・まとめ・CSVから隠れます（元のデータは消えません。あとで解除できます）。")) return;
      if (!(await saveItem(r, { hidden: hide }))) return;
      if (tok !== viewTok || route().name !== "r" || route().id !== id) return;
      if (hide) location.hash = "#/list"; else { viewDetail(main, id); fillIcons(main); }
    };
  }
  fillIcons(main);
  const grid = $("dPhotos");
  if (grid) for (const name of r.photos) {
    const src = await photoUrl(name);
    if (tok !== viewTok || !grid.isConnected) return; // 別の画面に移っていたら続けない
    if (!src) continue; // 取得できなかった写真は並べない
    const im = document.createElement("img"); im.alt = ""; im.src = src; im.onclick = () => showLightbox(src); grid.appendChild(im);
  }
}

/* ---------- まとめ ---------- */
function viewSummary(main) {
  const days = SUM.period === "all" ? 0 : Number(SUM.period), now = Date.now();
  const bySrc = (r) => SUM.src === "all" || r.src === SUM.src;
  const list = S.records.filter((r) => !isHidden(r) && bySrc(r) && (!days || now - r.t <= days * 86400000));
  const bs = new Map(), cs = new Map(), matrix = {}, vendors = new Map();
  list.forEach((r) => {
    if (r.buildingId) bs.set(r.buildingId, r.building);
    if (r.categoryId) cs.set(r.categoryId, r.category);
    const k = r.buildingId + "|" + r.categoryId; matrix[k] = (matrix[k] || 0) + 1;
    if (r.vendor && !["自分で対応", "未定"].includes(r.vendor)) vendors.set(r.vendor, (vendors.get(r.vendor) || 0) + 1);
  });
  const bl = [...bs].sort((a, b) => bldRank(a[0]) - bldRank(b[0])), cl = [...cs].sort((a, b) => a[0].localeCompare(b[0]));
  const lvl = (n) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 10 ? 3 : 4);
  const thisMonth = list.filter((r) => { const d = new Date(r.t), n = new Date(); return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth(); }).length;
  const catCount = cl.map(([id, name]) => [name, list.filter((r) => r.categoryId === id).length]).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const vList = [...vendors].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const months = [];
  for (let i = 11; i >= 0; i--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); months.push({ y: d.getFullYear(), m: d.getMonth(), n: 0 }); }
  S.records.filter((r) => !isHidden(r) && bySrc(r)).forEach((r) => { const d = new Date(r.t); const m = months.find((x) => x.y === d.getFullYear() && x.m === d.getMonth()); if (m) m.n++; });
  const mx = Math.max(1, ...months.map((m) => m.n)), bmax = (arr) => Math.max(1, ...arr.map((x) => x[1]));
  const bars = (arr) => arr.map(([n, c]) => `<div class="barRow"><span>${esc(n)}</span><div class="bar"><i style="width:${(c / bmax(arr)) * 100}%"></i></div><b>${c}件</b></div>`).join("") || `<div class="note">データがありません</div>`;
  main.innerHTML = `<div class="listTop"><h2>まとめ</h2><span class="note">登録された症例を、建物・分類・業者・月ごとに集計しています。</span><span class="grow"></span>
      <div class="seg" id="sumSeg">${[["all", "すべて"], ["new", "新規のみ"], ["past", "過去のみ"]].map(([v, l]) => `<button data-v="${v}" class="${SUM.src === v ? "on" : ""}">${l}</button>`).join("")}</div>
      <select class="sortSel" id="sumPeriod">${[["365", "過去1年"], ["90", "過去3か月"], ["30", "過去30日"], ["all", "すべての期間"]].map(([v, l]) => `<option value="${v}" ${SUM.period === v ? "selected" : ""}>${l}</option>`).join("")}</select>
      <button class="btn primary" id="csvBtn">${icon("down")}Excel（CSV）に書き出す</button></div>
    <div class="kpis"><div class="kpi"><small>総症例数</small><div class="v">${list.length}<i>件</i></div></div><div class="kpi"><small>未整理</small><div class="v">${list.filter(isTodo).length}<i>件</i></div></div>
      <div class="kpi"><small>今月の件数</small><div class="v">${thisMonth}<i>件</i></div></div><div class="kpi"><small>対応業者数</small><div class="v">${vendors.size}<i>社</i></div></div></div>
    <div class="panel"><h3>建物 × 分類の件数 <span class="note">色が濃いほど件数が多いことを示します</span></h3>
      <table class="heat"><thead><tr><th></th>${cl.map(([id, n]) => `<th>${catImg(id)}${esc(n)}</th>`).join("")}</tr></thead><tbody>${bl.map(([bid, bn]) => `<tr><td class="name">${bldImg(bid)}${esc(bn)}</td>${cl.map(([cid]) => { const n = matrix[bid + "|" + cid] || 0; return `<td class="h${lvl(n)}">${n}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>
    <div class="charts"><div class="panel"><h3>分類ごとの件数</h3>${bars(catCount)}</div><div class="panel"><h3>業者ごとの件数</h3>${bars(vList)}</div>
      <div class="panel"><h3>月ごとの件数（直近12か月）</h3><div class="vbars">${months.map((m) => `<div class="vb"><b>${m.n || ""}</b><i style="height:${(m.n / mx) * 100}%"></i>${m.m + 1}月</div>`).join("")}</div></div></div>`;
  $("sumSeg").querySelectorAll("button").forEach((b) => (b.onclick = () => { SUM.src = b.dataset.v; if (SUM.src === "past") SUM.period = "all"; viewSummary(main); fillIcons(main); })); // 過去は古い日付なので、期間は「すべて」に切り替える
  $("sumPeriod").onchange = (e) => { SUM.period = e.target.value; viewSummary(main); fillIcons(main); };
  $("csvBtn").onclick = () => exportCsv(list);
}
function exportCsv(list) {
  const q = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
  const qs = (v) => q(/^[=+@\t\r]|^-(?!\d+(\.\d+)?$)/.test(String(v == null ? "" : v)) ? "'" + v : v); // 文字の先頭が = + @ - だと、Excelが数式と解釈するため先頭に ' を付ける
  const head = ["区分", "日付", "建物", "分類", "何が起きたか", "どう対応したか", "対応した業者", "報告した人", "担当リーダー", "写真", "金額", "原因の分類", "メモ", "状態", "現場の状況"];
  const rows = list.sort((a, b) => b.t - a.t).map((r) => { const a = adm(r); return [qs(r.src === "past" ? "過去" : "新規"), qs(fmtDate(r.t)), qs(r.building), qs(r.category), qs(r.what), qs(r.how), qs(r.vendor), qs(r.reporter), qs(r.sender), q(r.photos.length), typeof a.amount === "number" ? q(a.amount) : qs(a.amount), qs(a.cause), qs(a.memo), qs(r.src === "past" ? "過去" : a.status === "done" ? "整理済み" : "未整理"), qs(fieldState(r))].join(","); });
  const blob = new Blob(["﻿" + [head.map(q).join(","), ...rows].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `山郷サポート_症例一覧_${(() => { const d = new Date(); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); })()}.csv`;
  a.click();
  toast("書き出しました");
}

/* ---------- 設定 ---------- */
function viewSettings(main) {
  const hiddenN = S.records.filter(isHidden).length;
  const n = S.records.length - hiddenN, todo = S.records.filter(isTodo).length, past = S.records.filter((r) => r.src === "past" && !isHidden(r)).length;
  main.innerHTML = `<div class="settingBox"><div class="listTop"><h2>設定</h2></div>
    <div class="panel"><h3>窓口につなぐ（自動で最新になります）</h3>
      <p class="note">スマホから送られた症例が、数十秒おきに自動で入ります。木村から受け取った、あなたの合言葉（人ごとに違います）を入れてください（この PC のブラウザにだけ保存されます）。</p>
      <p><input id="apiToken" class="fSelect" type="password" placeholder="あなたの合言葉" value="${esc(S.api ? S.api.token : "")}" autocomplete="off"></p>
      <p><button class="btn primary" id="apiSave">つないで読み込む</button> ${S.api ? `<button class="btn" id="apiOff">つなぐのをやめる</button>` : ""}</p>
      <p class="note">${S.api ? (S.syncError ? `<span class="statusWarn">つながりません：${esc(S.syncError)}</span>` : S.syncedAt ? `<span class="statusOk">つながっています</span>　最終更新 ${fmtDate(S.syncedAt)} ${fmtTime(S.syncedAt)}　症例 ${S.apiRecs.length}件` : "読み込み中…") : "未接続"}</p></div>
    ${typeof MOBILE !== "undefined" && MOBILE ? "" : (S.api && !S.demo ? `    <div class="panel"><h3>Boxのフォルダ</h3><p class="note"><span class="statusOk">自動です</span>　合言葉でつながっているので、症例・過去履歴・整理した内容は、窓口から自動で入ります。フォルダを選ぶ必要はありません。</p><details><summary class="note" style="cursor:pointer">予備として、Boxのフォルダを読む（通常は使いません）</summary>
      <p class="note">過去履歴（過去履歴.json）や、メールでBoxに届いた報告が入っているフォルダ（Box Drive の「8.山郷サポート」）を選びます。窓口につないでいれば、新しい症例は窓口から入ります。</p>
      <p>${S.source ? `<span class="statusOk">読み込み済み</span>　${esc(S.source.name)}　症例 ${n}件（うち過去 ${past}件）・未整理 ${todo}件${hiddenN ? `・非表示 ${hiddenN}件` : ""}・写真 ${S.photoGetters.size}枚` : `<span class="statusWarn">未読み込み</span>`}</p>
      <p><button class="btn primary" id="sPick">フォルダを選ぶ</button> <button class="btn" id="sReload">読み直す</button> <button class="btn" id="sDemo">デモデータで見る</button></p>
      ${canPickFolder ? "" : `<p class="note">このブラウザではフォルダへの保存ができません。Edge か Chrome で開くと、整理した内容をフォルダに保存できます。</p>`}</details></div>` : `    <div class="panel"><h3>Boxのフォルダ（過去履歴・予備）</h3>
      <p class="note">過去履歴（過去履歴.json）や、メールでBoxに届いた報告が入っているフォルダ（Box Drive の「8.山郷サポート」）を選びます。窓口につないでいれば、新しい症例は窓口から入ります。</p>
      <p>${S.source ? `<span class="statusOk">読み込み済み</span>　${esc(S.source.name)}　症例 ${n}件（うち過去 ${past}件）・未整理 ${todo}件${hiddenN ? `・非表示 ${hiddenN}件` : ""}・写真 ${S.photoGetters.size}枚` : `<span class="statusWarn">未読み込み</span>`}</p>
      <p><button class="btn primary" id="sPick">フォルダを選ぶ</button> <button class="btn" id="sReload">読み直す</button> <button class="btn" id="sDemo">デモデータで見る</button></p>
      ${canPickFolder ? "" : `<p class="note">このブラウザではフォルダへの保存ができません。Edge か Chrome で開くと、整理した内容をフォルダに保存できます。</p>`}</div>`)}
    ${meAdmin() ? `<div class="panel"><h3>編集</h3><p><span class="statusOk">編集できます</span>　${esc(S.api.me.name)}さん（${esc(S.api.me.role)}）</p><p class="note">管理者の合言葉でつながっているので、金額・原因・メモを編集できます。ほかの管理者が整理した内容も、窓口で自動で合わさります（同じ項目は、新しい方が残ります）。記録には、あなたの名前が残ります。</p></div>` : `<div class="panel"><h3>編集モード</h3>
      <label><input type="checkbox" id="sEdit" ${canEdit() ? "checked" : ""}> このPCで金額・原因・メモを編集する</label>
      <p class="note">窓口につないでいない時（Boxのフォルダだけを使う時）の編集です。整理した内容は、選んだフォルダの「${ADMIN_FILE}」1ファイルに保存されます。</p>
      <p><label class="note">編集者の名前（更新の記録に残ります）</label><br><input id="sName" class="fSelect" style="max-width:260px" value="${esc(getLS("name"))}" placeholder="例）山田"></p></div>`}
    ${S.api && !S.demo ? `<div class="panel"><h3>質問・要望・不具合</h3><p class="note">困ったこと、直してほしいことを、木村に送れます。</p><p><button class="btn" id="fbOpen">質問・要望を送る</button></p></div>` : ""}
    <div class="panel"><h3>更新</h3><p class="note">アプリの版：${APP_VERSION}　／　新しい機能や直しが出た時に押します（設定や合言葉は、消えません）。</p><p><button class="btn primary" id="upData">データを最新にする</button> <button class="btn" id="upApp">アプリ本体を最新にする（読み直し）</button></p><p class="note" id="upMsg"></p></div>
    ${typeof viewModePanelHtml === "function" ? viewModePanelHtml() : ""}
    <div class="panel"><h3>原因の分類</h3><p class="note">症例の詳細の「原因の分類」で、選べる項目です：${CAUSES.join("・")}。「整理」で原因を記録しておくと、まとめで、原因ごとの件数を集計できます（ここでは、変更できません。変えたい時は、木村に連絡してください）。</p></div>
    <div class="panel"><h3>このアプリについて</h3><p class="note">バージョン ${APP_VERSION}　／　症例のデータはこのアプリには含まれず、選んだフォルダから毎回読みます。</p></div></div>`;
  $("apiSave").onclick = async () => {
    const token = $("apiToken").value.trim(), url = ADMIN_API_URL;
    if (token.length < 32) return alert("合言葉が短すぎます。コピーし損ねていないか、確認してください");
    const prev = S.api, was = S.demo;
    S.api = { url, token };
    let who;
    try { who = await apiCall({ action: "ping" }, 30000); }
    catch (e) { S.api = prev; return alert(/unauthorized/.test(String(e && e.message)) ? "合言葉が違います（または、止められています）" : "つながりませんでした：" + String(e && e.message || e)); }
    if (who.legacy || !who.caps || who.caps.indexOf("admin") < 0) { S.api = prev; return alert(who.legacy ? "共通の合言葉ではなく、自分の合言葉を入れてください" : "この合言葉は、管理者ビューアでは使えません（役割：" + (who.user_role || "") + "）"); }
    S.api = { url, token, me: { name: who.name, role: who.user_role, caps: who.caps, legacy: !!who.legacy } };
    if (was) { S.demo = false; S.fileRecs = []; S.fileAdmin = null; S.fileGetters = new Map(); S.source = null; } // デモは、つながってから終わらせる
    if (!prev || prev.token !== token) { S.apiRecs = []; S.apiAdmin = null; S.apiGetters = new Map(); S.syncedAt = 0; } // 別の窓口なら、前の窓口のデータは捨てる
    apiLoading = false; // 読み込み中でも、つなぎ直した分を読む（前の読み込みの結果は捨てられる）
    setLS("api", JSON.stringify(S.api));
    showLoading("窓口から読み込んでいます...");
    await loadApiRecords(true);
    hideLoading();
    toast("窓口につながりました");
    renderHeader(); viewSettings($("main")); fillIcons($("main"));
  };
  const off = $("apiOff"); if (off) off.onclick = () => { if (!confirm("窓口につなぐのをやめますか？（窓口の症例は、この画面から消えます。再びつなげば戻ります）")) return; setLS("api", ""); S.api = null; S.apiRecs = []; S.apiAdmin = null; S.apiGetters = new Map(); rebuild(); renderSync(); viewSettings($("main")); fillIcons($("main")); };
  if ($("sPick")) { $("sPick").onclick = pickFolder; $("sReload").onclick = reopenFolder; $("sDemo").onclick = startDemo; }
  if (typeof wireViewMode === "function") wireViewMode();
  const fbo = $("fbOpen"); if (fbo) fbo.onclick = openFeedback;
  if ($("upData")) {
    $("upData").onclick = async () => { $("upData").disabled = true; $("upMsg").textContent = "最新にしています…"; try { if (S.api && !S.demo) { await loadApiRecords(true); if (typeof inspLoad === "function") await inspLoad(); $("upMsg").textContent = "最新にしました"; } else $("upMsg").textContent = "窓口につないでいません（合言葉を入れてください）"; } finally { $("upData").disabled = false; } };
    $("upApp").onclick = () => { $("upApp").disabled = true; $("upMsg").textContent = "読み直しています…"; updateApp(); };
  }
  if ($("sEdit")) $("sEdit").onchange = (e) => { setLS("edit", e.target.checked ? "1" : "0"); renderHeader(); toast(e.target.checked ? "編集モードにしました" : "閲覧専用にしました"); };
  if ($("sName")) $("sName").onchange = (e) => setLS("name", e.target.value.trim());
}

/* ---------- 起動 ---------- */
$("globalSearch").addEventListener("input", (e) => { F.q = e.target.value; if (route().name !== "list") location.hash = "#/list"; else if ($("listBody")) renderListBody(); });
$("reloadBtn").innerHTML = icon("reload");
/* ---------- お知らせ（ベル）：新機能と、修正・改善 ---------- */
const ANNOUNCEMENTS = [ // 新しいものを先頭に。機能を足したら、ここに足す
  { date: "2026-12-10", type: "feature", text: "本社が決めた「業者が伺う日（訪問予定日）」が、カレンダーで見られるようになりました。PC はマップの上に今週・来週の予定（「ひと月で見る」で月のカレンダー）、スマホは「依頼」タブのいちばん上に近い予定が出ます。押すと、その依頼を開きます。" },
  { date: "2026-12-10", type: "feature", text: "新しい棟「山（Villa -SAN-）」が入りました。敷地マップ（香の駐車場とレセプションのあいだ）と建物の一覧から選べます。連絡先も入っています（分からない分類は本社へ）。" },
  { date: "2026-11-18", type: "feature", text: "依頼の対応の途中で別の対応が必要になった時（補修の時に別の傷が見つかった、など）、本社が「続きの依頼」を立てるようになりました。依頼の「手配の状況」に、元の依頼・続きの依頼が出て、押すとそちらを開けます。続きの依頼は、送った人が「本社」の依頼として一覧にも出ます。" },
  { date: "2026-11-16", type: "feature", text: "本社から依頼に新しい連絡が来ると、マップの上に「本社から新しい連絡があります」の帯と、症例一覧（スマホは「依頼」タブ）に件数の印が出るようになりました。一覧にも「本社から新着」の印が付きます。症例を開いて見ると消えます。" },
  { date: "2026-11-16", type: "feature", text: "依頼の「手配の状況」で、本社からの連絡が、日時つきで新しい順に並ぶようになりました（一番新しい連絡は黄色）。前の連絡も残るので、手配の流れが追えます。" },
  { date: "2026-11-06", type: "feature", text: "店舗と宇の現地確認の結果を、建物の中の図に入れました（確かめた機器に印、無かった機器は外し、図に無かった床下点検口・散水栓・避難はしご・非常用照明・壁の給気口・ルフロなどを足しました）。点検に「灯油の残量チェック」「点検口がふさがっていないか」「避難はしごの自主点検」「ルフロの目視・清掃」「壁の給気口のフィルター洗浄・交換」を足し、凍結対策に「散水栓の水落とし」を足しました。" },
  { date: "2026-11-01", type: "feature", text: "「報告のみ」で届いた症例を、管理者が「本社に依頼する」で本社に回せるようになりました（症例の詳細にボタン。急ぎ・ひとことも付けられます）。本社にメールが届き、この画面に「手配の状況」が出るようになります。" },
  { date: "2026-10-25", type: "feature", text: "症例に「場所」（リーダーが図で選んだ部屋）が出るようになりました。「図で場所を見る」で、その部屋が色付きで出ます。" },
  { date: "2026-10-25", type: "fix", text: "建物の一覧から「LARCH（バックヤード）」を外しました（店舗にまとめました）。業者の分類に「外装（屋根・外壁）」が増えました。" },
  { date: "2026-10-20", type: "fix", text: "点検の「図で場所を見る」で、管理者の図は見るだけなのに「ピンを押して、印を付けられます」と出ていたのを直しました。" },
  { date: "2026-10-20", type: "fix", text: "建物の中の図の読み込みを速くしました（一度開いた図は端末に控え、マップで建物を押した時に先に受け取ります）。" },
  { date: "2026-10-20", type: "feature", text: "点検の一覧で、点検の履歴に「図で場所を見る」を足しました（スマホ表示にも）。その点検の機器だけが図で濃く出ます。" },
  { date: "2026-10-20", type: "fix", text: "建物の中の図：ピンの色（期限が近い＝期限が今月）を、リーダー・本社とそろえました。起動してすぐ図を開くと、ピンが全部「項目なし」になることがあったのを直しました。" },
  { date: "2026-10-20", type: "feature", text: "点検の記録に「点検した機器」が残るようになりました（リーダーが印を付けた機器）。建物の中の図のピンを押すと、その機器の点検の記録が出ます。点検の履歴にも、点検した機器が出ます。" },
  { date: "2026-10-20", type: "feature", text: "建物の中の図に、点検する機器のピンを出しました（試し：図面から読んだ下書き）。色で点検の状態、ピンの下に次の期限が出て、毎月・年1回などに絞れます。ピンを押すと、点検の一覧でその点検の履歴を開けます。" },
  { date: "2026-10-18", type: "feature", text: "建物の中の図：和の案内図を追加しました。開いた時や「全体」を押した時に、建物が画面の真ん中に来るようにしました。管理者の画面では「元の図面」の切替をなくし、案内図だけにしました（案内図がまだない棟は、元の図面が出ます）。" },
  { date: "2026-10-18", type: "feature", text: "敷地マップで建物を押すと、その建物の横に吹き出しが出るようになりました。「症例」でその建物の一覧へ、「図面・点検」で建物の中の図を開けます。" },
  { date: "2026-10-18", type: "feature", text: "建物の中の図に「案内図」を追加しました（店舗・春・香から。ほかの棟も順に足します）。「案内図／元の図面」で切り替えられます。店舗はイラストです。" },
  { date: "2026-10-18", type: "fix", text: "建物の中の図が、開くまでに時間がかかったり「図がない」と出たりするのを直しました。" },
  { date: "2026-10-13", type: "feature", text: "ベルの「お知らせ」を追加しました。新しい機能や直しを、ここでお知らせします。" },
  { date: "2026-10-13", type: "feature", text: "スマホ表示の症例の詳細にも、依頼の「手配の状況」が出るようになりました。" },
  { date: "2026-10-12", type: "feature", text: "依頼の症例の詳細に「手配の状況」が出ます（手配済み・施工待ち・施工完了、訪問予定日、本社からのひとこと、業者の金額の目安）。" },
  { date: "2026-10-12", type: "feature", text: "点検に「項目の管理」を追加しました。使わない項目や、この棟では不要な項目を選べます。項目の追加・周期の変更は「本社に修正を依頼」から。" },
  { date: "2026-10-12", type: "feature", text: "最初の画面が「敷地マップ」になりました。建物を押すと、画像と状況が出て、その建物の症例の一覧へ進めます。" },
  { date: "2026-10-12", type: "feature", text: "点検の「年間予定」で、項目ごとに予定月を変えられるようになりました（リーダーの画面・期限・メールに反映されます）。" },
];
const annSeen = () => parseInt(getLS("ann-seen", "0"), 10) || 0;
function refreshBell() { ["bellBtn", "mBell"].forEach((id) => { const b = $(id); if (b) b.classList.toggle("dot", ANNOUNCEMENTS.length > annSeen()); }); }
function openAnnouncements() {
  let tab = "feature";
  const root = document.createElement("div"); root.className = "fbBack";
  const draw = () => {
    const list = ANNOUNCEMENTS.filter((x) => (x.type === "fix" ? "fix" : "feature") === tab), n = (t) => ANNOUNCEMENTS.filter((x) => (x.type === "fix" ? "fix" : "feature") === t).length;
    root.innerHTML = `<div class="fbBox"><h3>お知らせ</h3><div class="iaTabs" style="margin-bottom:8px"><button class="iaTab${tab === "feature" ? " on" : ""}" data-t="feature">新機能（${n("feature")}）</button><button class="iaTab${tab === "fix" ? " on" : ""}" data-t="fix">修正・改善（${n("fix")}）</button></div>
      <div class="annList">${list.map((x) => `<div class="annItem"><small>${esc(x.date)}</small>${esc(x.text)}</div>`).join("") || `<div class="note">まだありません</div>`}</div><p><button class="btn" id="annClose">閉じる</button></p></div>`;
    root.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tab = b.dataset.t; draw(); }));
    root.querySelector("#annClose").onclick = () => root.remove();
  };
  draw(); document.body.appendChild(root);
  setLS("ann-seen", String(ANNOUNCEMENTS.length)); refreshBell();
}
$("bellBtn").innerHTML = icon("bell"); $("bellBtn").onclick = openAnnouncements;
$("mBell").onclick = openAnnouncements; refreshBell();
$("reloadBtn").onclick = async () => { if (S.api && !S.demo) { await loadApiRecords(true); refreshView(); } if (S.dirHandle || S.demo) await reopenFolder(); };
window.addEventListener("hashchange", render);
fillIcons(document.body);
(async () => {
  S.api = loadApiCfg();
  try { S.dirHandle = (await kvGet("dir")) || null; } catch (e) {}
  if (S.dirHandle) {
    try { if ((await S.dirHandle.queryPermission({ mode: "readwrite" })) === "granted") { await loadFromHandle(); } else boot(); } catch (e) { boot(); }
  } else boot();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("service-worker.js").catch(() => {});
  renderSync();
  if (S.api) loadApiRecords(false).then(() => refreshView()); // 窓口は、画面を出したあとに読む（遅くても画面は止まらない）
  setInterval(autoRefresh, 45000); // 開いている間、45秒おきに最新にする
  document.addEventListener("visibilitychange", () => { if (!document.hidden) autoRefresh(); });
})();

/** 質問・要望・不具合を送る（窓口のシートに残り、木村にメールが届く） */
function openFeedback() {
  const kinds = ["質問", "要望", "不具合", "その他"];
  let kind = "質問";
  const root = document.createElement("div");
  root.className = "fbBack";
  root.innerHTML = `<div class="fbBox"><h3>質問・要望・不具合を送る</h3><div class="fbKinds">${kinds.map((k, i) => `<button class="btn${i === 0 ? " primary" : ""}" data-v="${k}">${k}</button>`).join(" ")}</div>
    <textarea id="fbText" maxlength="1000" placeholder="例）点検の画面で、○○が出ません"></textarea><p class="note">画面の名前や、何をした時かを書くと、早く直せます。</p><p id="fbMsg" class="note" style="color:#b4531c"></p>
    <p><button class="btn primary" id="fbSend">送る</button> <button class="btn" id="fbNo">やめる</button></p></div>`;
  document.body.appendChild(root);
  root.querySelectorAll(".fbKinds .btn").forEach((b) => (b.onclick = () => { kind = b.dataset.v; root.querySelectorAll(".fbKinds .btn").forEach((x) => x.classList.toggle("primary", x === b)); }));
  root.querySelector("#fbNo").onclick = () => root.remove();
  root.querySelector("#fbSend").onclick = async () => {
    const text = root.querySelector("#fbText").value.trim(); if (!text) { root.querySelector("#fbMsg").textContent = "内容を入れてください"; return; }
    root.querySelector("#fbSend").disabled = true;
    try { await apiCall({ action: "feedback", kind, text, app: "admin", app_version: APP_VERSION }, 30000); root.remove(); toast("送りました。ありがとうございます"); }
    catch (e) { root.querySelector("#fbMsg").textContent = "送れませんでした：" + String((e && e.message) || e).slice(0, 60); root.querySelector("#fbSend").disabled = false; }
  };
}

/** アプリ本体を最新にする：古い保存（キャッシュ）を消して、読み直す。症例・設定・合言葉は消えない（端末のデータは、そのまま） */
async function updateApp() {
  try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch (e) { /* 無ければ次へ */ }
  try { for (const k of await caches.keys()) await caches.delete(k); } catch (e) { /* 無ければ次へ */ }
  try { await fetch(location.pathname, { cache: "reload" }); } catch (e) { /* 電波がなければ、そのまま読み直す */ }
  location.reload();
}
