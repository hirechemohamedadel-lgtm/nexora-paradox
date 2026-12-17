import { createGenome, addExperiment, updateGenome } from "./genome.js";
import { LocalStore } from "./store.js";
import { CoreOrchestrator } from "./orchestrator.js";

const store = new LocalStore();
const core = new CoreOrchestrator(store);
let currentId = null;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
const dateText = value => new Date(value).toLocaleString("ar-DZ", { dateStyle:"medium", timeStyle:"short" });
const statusNames = { idea:"فكرة أولية", hypothesis:"فرضية", prototype:"نموذج أولي", tested:"اختُبر", archived:"مؤرشف" };
const outcomeNames = { unverified:"غير متحقق", passed:"نجحت وفق المعايير", failed:"فشلت", inconclusive:"غير حاسمة" };

function toast(message) {
  const el = $("#toast"); el.textContent = message; el.classList.add("show");
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}
function showView(name) {
  $$(".view").forEach(el => el.classList.toggle("active", el.id === `view-${name}`));
  $$(".nav-item").forEach(el => el.classList.toggle("active", el.dataset.view === name));
  const titles = { dashboard:"لوحة التحكم", new:"اختراع جديد", projects:"اختراعاتي", experiments:"سجل التجارب", detail:"ملف الاختراع" };
  $("#pageTitle").textContent = titles[name] || "NEXORA PARADOX";
  $("#sidebar").classList.remove("open");
  if (name === "dashboard") renderDashboard();
  if (name === "projects") renderProjects();
  if (name === "experiments") renderExperiments();
}
function projectCard(g) {
  return `<article class="project-card"><div><div class="project-meta"><span class="tag">${escapeHtml(g.domain)}</span><span class="tag">${statusNames[g.status] || "فكرة"}</span></div><h3>${escapeHtml(g.title)}</h3><p>${escapeHtml(g.problem.slice(0,135))}${g.problem.length>135?"…":""}</p><p style="margin-top:6px">آخر تحديث: ${dateText(g.updatedAt)}</p></div><button class="outline small" data-open="${escapeHtml(g.id)}">فتح الملف ←</button></article>`;
}
function renderDashboard() {
  const s = core.summary();
  $("#statTotal").textContent = s.total; $("#statActive").textContent = s.active;
  $("#statExperiments").textContent = s.experiments; $("#statVersions").textContent = s.versions;
  const items = store.list();
  $("#lastUpdated").textContent = items.length ? `آخر مشروع: ${dateText(items[0].updatedAt)}` : "لا توجد نشاطات بعد";
  const target = $("#recentList");
  target.className = items.length ? "project-list" : "project-list empty-state";
  target.innerHTML = items.length ? items.slice(0,3).map(projectCard).join("") : `<div class="empty-icon">◇</div><b>مختبرك فارغ حالياً</b><p>أنشئ أول اختراع لتبدأ في توثيق أفكارك وتجاربك.</p><button class="outline" id="emptyNew">إنشاء أول اختراع</button>`;
}
function renderProjects() {
  const items = store.list(), target = $("#allProjects");
  target.className = items.length ? "project-list" : "project-list empty-state";
  target.innerHTML = items.length ? items.map(projectCard).join("") : `<div class="empty-icon">◇</div><b>لا توجد اختراعات محفوظة</b><p>ابدأ بإنشاء مشروعك الأول.</p>`;
}
function renderExperiments() {
  const experiments = store.list().flatMap(g => g.experiments.map(e => ({...e, projectTitle:g.title, projectId:g.id}))).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  $("#allExperiments").innerHTML = experiments.length ? experiments.map(e => `<div class="experiment-item"><b>${escapeHtml(e.title)}</b><p>${escapeHtml(e.projectTitle)} · ${outcomeNames[e.outcome]}</p><p>${escapeHtml(e.result || "لم تسجل نتيجة بعد")}</p><small>${dateText(e.createdAt)}</small> <button class="text-button" data-open="${escapeHtml(e.projectId)}">فتح الاختراع</button></div>`).join("") : `<div class="empty-state"><div class="empty-icon">⌁</div><b>لا توجد تجارب بعد</b><p>أضف تجربة من داخل ملف أي اختراع.</p></div>`;
}
function openDetail(id) {
  const g = store.get(id); if (!g) return toast("تعذر العثور على الاختراع.");
  currentId = id; showView("detail");
  const experiments = g.experiments.length ? g.experiments.map(e => `<div class="experiment-item"><b>${escapeHtml(e.title)}</b><p>${escapeHtml(e.method || "لم تسجل الطريقة")}</p><p>${escapeHtml(e.result || "لم تسجل النتيجة")}</p><small>${outcomeNames[e.outcome]} · ${dateText(e.createdAt)}</small></div>`).join("") : `<p class="muted">لا توجد تجارب مسجلة. لا تعتبر الفرضية نتيجة اختبار.</p>`;
  $("#detailContent").innerHTML = `
    <div class="detail-head"><div class="project-meta"><span class="tag">${escapeHtml(g.domain)}</span><span class="tag">${statusNames[g.status]}</span></div><h1>${escapeHtml(g.title)}</h1><p>${escapeHtml(g.problem)}</p><small class="muted">أنشئ: ${dateText(g.createdAt)} · آخر تحديث: ${dateText(g.updatedAt)}</small></div>
    <div class="detail-grid">
      <section class="panel"><h3>Invention Genome</h3>
        <div class="kv"><div class="field-label">الفرضية</div><div class="field-value">${escapeHtml(g.hypothesis || "لم تحدد بعد")}</div></div>
        <div class="kv"><div class="field-label">آلية العمل</div><div class="field-value">${escapeHtml(g.mechanism || "لم تحدد بعد")}</div></div>
        <div class="kv"><div class="field-label">المكونات</div><div class="field-value">${escapeHtml((g.components || []).join("، ") || "لم تحدد بعد")}</div></div>
        <div class="kv"><div class="field-label">القيود والمتطلبات</div><div class="field-value">${escapeHtml(g.constraints || "لم تسجل")}</div></div>
        <button class="outline small" id="editGenome">تعديل بيانات Genome</button>
      </section>
      <section class="panel"><h3>حالة المشروع</h3><label class="field-label" for="statusSelect">المرحلة الحالية</label><select id="statusSelect" class="status-select">${Object.entries(statusNames).map(([v,n])=>`<option value="${v}" ${g.status===v?"selected":""}>${n}</option>`).join("")}</select>
        <div class="kv" style="margin-top:18px"><div class="field-label">عدد نسخ التصميم</div><div class="field-value">${g.versions.length}</div></div>
        <div class="kv"><div class="field-label">عدد التجارب</div><div class="field-value">${g.experiments.length}</div></div>
        <div class="kv"><div class="field-label">الأسبقية التقنية</div><div class="field-value">لم يتم التحقق منها بعد</div></div>
      </section>
    </div>
    <section class="panel"><h3>إضافة تجربة جديدة</h3><form id="experimentForm" class="form-panel" style="padding:0;border:0;background:none">
      <label>عنوان التجربة<input name="title" required maxlength="120" placeholder="مثال: اختبار ثبات النموذج تحت حمل محدد"></label>
      <label>الطريقة<textarea name="method" rows="2" placeholder="ما الإجراء أو الحساب الذي أجريته؟"></textarea></label>
      <label>النتيجة<textarea name="result" rows="2" placeholder="سجل الملاحظات والقياسات. لا تضع نتيجة متوقعة على أنها نتيجة فعلية."></textarea></label>
      <label>نتيجة التجربة<select name="outcome"><option value="unverified">غير متحقق</option><option value="passed">نجحت وفق المعايير</option><option value="failed">فشلت</option><option value="inconclusive">غير حاسمة</option></select></label>
      <div><button class="primary" type="submit">حفظ التجربة</button></div>
    </form></section>
    <section class="panel"><h3>سجل التجارب</h3>${experiments}</section>
    <section class="panel"><h3>تاريخ الإصدارات</h3>${g.versions.map(v=>`<div class="experiment-item"><b>Version ${v.version}</b><p>${escapeHtml(v.note)}</p><small>${dateText(v.createdAt)}</small></div>`).join("")}</section>
    <div class="notice"><b>حدود التحقق:</b> هذا الملف يوثق ما تدخله أنت. لا يوجد في v0.1 محرك بحث براءات آلي أو محاكاة فيزيائية أو إثبات علمي.</div>`;
  $("#statusSelect").addEventListener("change", e => {
    const updated = core.update(id, {status:e.target.value}, updateGenome);
    toast("تم تحديث حالة المشروع."); openDetail(updated.id);
  });
  $("#experimentForm").addEventListener("submit", e => {
    e.preventDefault(); const data = Object.fromEntries(new FormData(e.currentTarget));
    try { core.recordExperiment(id, data, addExperiment); toast("تم حفظ التجربة."); openDetail(id); }
    catch(err) { toast(err.message); }
  });
  $("#editGenome").addEventListener("click", () => editGenome(g));
}
function editGenome(g) {
  const hypothesis = prompt("اكتب الفرضية:", g.hypothesis || "");
  if (hypothesis === null) return;
  const mechanism = prompt("اشرح آلية العمل:", g.mechanism || "");
  if (mechanism === null) return;
  const componentsText = prompt("المكونات، افصل بينها بفواصل:", (g.components || []).join("، "));
  if (componentsText === null) return;
  core.update(g.id, {hypothesis, mechanism, components:componentsText.split(/[،,]/).map(x=>x.trim()).filter(Boolean)}, updateGenome);
  toast("تم تحديث Genome وإنشاء إصدار جديد."); openDetail(g.id);
}
function exportCurrent() {
  const g = store.get(currentId); if (!g) return;
  const blob = new Blob([JSON.stringify(g,null,2)], {type:"application/json"});
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = `nexora-${g.id}.json`; a.click(); URL.revokeObjectURL(url);
  toast("تم تجهيز ملف التصدير.");
}
function deleteCurrent() {
  const g = store.get(currentId); if (!g || !confirm(`هل تريد حذف "${g.title}" نهائياً من هذا المتصفح؟`)) return;
  store.delete(currentId); currentId = null; toast("تم حذف الاختراع."); showView("projects");
}

$("#newForm").addEventListener("submit", e => {
  e.preventDefault(); const data = Object.fromEntries(new FormData(e.currentTarget));
  try {
    const genome = core.create(data, createGenome);
    e.currentTarget.reset(); toast("تم إنشاء ملف الاختراع."); openDetail(genome.id);
  } catch(err) { toast(err.message); }
});
document.addEventListener("click", e => {
  const open = e.target.closest("[data-open]"); if (open) openDetail(open.dataset.open);
  const goto = e.target.closest("[data-goto]"); if (goto) showView(goto.dataset.goto);
  const nav = e.target.closest("[data-view]"); if (nav) showView(nav.dataset.view);
  if (e.target.closest("#heroNew,#topNew,#emptyNew")) showView("new");
});
$("#mobileMenu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#exportBtn").addEventListener("click", exportCurrent);
$("#deleteBtn").addEventListener("click", deleteCurrent);
renderDashboard();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
