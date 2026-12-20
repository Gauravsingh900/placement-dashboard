// ============================================================
// app.js — Frontend logic
// The frontend never touches the database directly. It calls the
// backend REST API with fetch(), sending the JWT token each time.
// After every change we re-fetch and re-render (simple + reliable).
// ============================================================
const $ = (id) => document.getElementById(id);
let token = localStorage.getItem('pd_token') || '';
let user = JSON.parse(localStorage.getItem('pd_user') || 'null');
let companies = [], topics = [], tasks = [], logs = [], stats = null;
let authMode = 'login';

// ---------- API helper: one place for headers + error handling ----------
async function api(path, options = {}) {
  const res = await fetch('/api' + path, {
    ...options,
    headers: { 'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(options.headers || {}) },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) { logout(); throw new Error('Session expired, please log in again'); }
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false;
  setTimeout(() => (t.hidden = true), 2600); }

// ---------- Auth ----------
function showAuth() { $('authScreen').hidden = false; }
function hideAuth() { $('authScreen').hidden = true; }
function logout() { token = ''; user = null;
  localStorage.removeItem('pd_token'); localStorage.removeItem('pd_user'); showAuth(); }

$('authToggle').addEventListener('click', (e) => {
  e.preventDefault();
  authMode = authMode === 'login' ? 'register' : 'login';
  $('nameField').hidden = authMode === 'login';
  $('authTitle').textContent = authMode === 'login' ? 'Welcome back' : 'Create your account';
  $('authSub').textContent = authMode === 'login' ? 'Login to your placement dashboard'
    : 'Start tracking your placement journey';
  $('authSubmit').textContent = authMode === 'login' ? 'Login' : 'Register';
  $('authToggle').textContent = authMode === 'login' ? 'New here? Create an account'
    : 'Already have an account? Login';
  $('authError').hidden = true;
});

$('authForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = { email: $('authEmail').value.trim(), password: $('authPassword').value };
  if (authMode === 'register') body.name = $('authName').value.trim();
  try {
    const data = await api('/auth/' + authMode, { method: 'POST', body });
    token = data.token; user = data.user;
    localStorage.setItem('pd_token', token);
    localStorage.setItem('pd_user', JSON.stringify(user));
    hideAuth(); toast('Welcome, ' + user.name + ' 👋');
    await loadAll();
  } catch (err) { $('authError').textContent = err.message; $('authError').hidden = false; }
});
$('logoutBtn').addEventListener('click', logout);

// ---------- Navigation (switch visible section) ----------
const TITLES = { overview: ['Overview', 'Your placement journey at a glance'],
  companies: ['Companies', 'Track every application and round'],
  dsa: ['DSA Tracker', 'Topics, confidence and revision'],
  study: ['Study Log', 'Daily tasks and study time'] };
$('nav').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-view]'); if (!btn) return;
  document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('active', b === btn));
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + btn.dataset.view));
  $('pageTitle').textContent = TITLES[btn.dataset.view][0];
  $('pageSub').textContent = TITLES[btn.dataset.view][1];
});

// ---------- Load everything from the API ----------
async function loadAll() {
  const search = encodeURIComponent($('companySearch').value.trim());
  const status = encodeURIComponent($('statusFilter').value);
  const [s, c, d, t, l] = await Promise.all([
    api('/stats'), api(`/companies?search=${search}&status=${status}`),
    api('/dsa'), api('/tasks'), api('/logs')]);
  stats = s; companies = c.companies; topics = d.topics; tasks = t.tasks; logs = l.logs;
  renderAll();
}
function renderAll() { renderOverview(); renderCompanies(); renderDsa(); renderStudy(); }

// ---------- Overview ----------
function bar(label, value, max) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return `<div class="bar-row"><span>${esc(label)}</span>
    <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div><span>${value}</span></div>`;
}
function renderOverview() {
  if (!stats) return;
  $('streakVal').textContent = stats.streak;
  const hours = (stats.studyMinutes / 60).toFixed(1);
  $('statCards').innerHTML = [
    ['🏢 Applications', stats.totalCompanies, `${stats.byStatus.Offer || 0} offer(s) · ${stats.byStatus.Interview || 0} in interview`],
    ['🧠 DSA Solved', stats.dsaSolved, `of ${stats.dsaTarget} target questions`],
    ['📚 Study Time', hours + 'h', 'total logged study'],
    ['✅ Tasks Done', `${stats.tasksDone}/${stats.tasksTotal}`, 'daily tasks completed'],
  ].map(([label, num, sub]) =>
    `<div class="card"><small>${label}</small><div class="num">${num}</div><div class="sub">${sub}</div></div>`).join('');

  const statuses = ['Applied', 'OA', 'Interview', 'Offer', 'Rejected'];
  $('statusChart').innerHTML = stats.totalCompanies
    ? statuses.map((s) => bar(s, stats.byStatus[s] || 0, stats.totalCompanies)).join('')
    : '<p class="empty">No applications yet — add your first company.</p>';
  $('dsaChart').innerHTML = topics.length
    ? topics.map((t) => bar(t.name, t.solved, Math.max(t.target, t.solved))).join('')
    : '<p class="empty">No DSA topics yet.</p>';

  $('deadlineList').innerHTML = stats.deadlines.length ? stats.deadlines.map((d) =>
    `<li><span><b>${esc(d.name)}</b> <span class="badge b-${esc(d.status)}">${esc(d.status)}</span></span>
     <span class="muted">${esc(d.deadline)}</span></li>`).join('')
    : '<li class="muted">No upcoming deadlines. Add a deadline to a company.</li>';
  $('revisionList').innerHTML = stats.revisions.length ? stats.revisions.map((r) =>
    `<li><span><b>${esc(r.name)}</b></span><span class="muted">due ${esc(r.revision_due)}</span></li>`).join('')
    : '<li class="muted">Nothing due for revision. Great!</li>';
}

// ---------- Companies ----------
function renderCompanies() {
  $('companyEmpty').hidden = companies.length > 0;
  $('companyGrid').innerHTML = companies.map((c) => `
    <div class="card company">
      <div class="row" style="justify-content:space-between"><h3>${esc(c.name)}</h3>
      <span class="badge b-${esc(c.status)}">${esc(c.status)}</span></div>
      <div class="meta">${esc(c.role || 'Role not set')}<br>
      ${c.package_lpa ? '💰 ' + c.package_lpa + ' LPA<br>' : ''}
      ${c.applied_date ? 'Applied: ' + esc(c.applied_date) + '<br>' : ''}
      ${c.deadline ? '⏰ Deadline: ' + esc(c.deadline) + '<br>' : ''}
      ${c.notes ? '📝 ' + esc(c.notes) : ''}</div>
      <div class="actions"><button class="ghost" onclick="editCompany(${c.id})">✏️ Edit</button>
      <button class="ghost danger" onclick="deleteCompany(${c.id})">🗑 Delete</button></div>
    </div>`).join('');
}
let searchTimer;
$('companySearch').addEventListener('input', () => { clearTimeout(searchTimer);
  searchTimer = setTimeout(loadAll, 300); }); // debounce: wait until typing pauses
$('statusFilter').addEventListener('change', loadAll);

function openModal(company) {
  $('modalTitle').textContent = company ? 'Edit company' : 'Add company';
  $('cId').value = company?.id || ''; $('cName').value = company?.name || '';
  $('cRole').value = company?.role || ''; $('cPackage').value = company?.package_lpa || '';
  $('cStatus').value = company?.status || 'Applied';
  $('cDate').value = company?.applied_date || ''; $('cDeadline').value = company?.deadline || '';
  $('cNotes').value = company?.notes || '';
  $('modalBackdrop').hidden = false;
}
window.editCompany = (id) => openModal(companies.find((c) => c.id === id));
window.deleteCompany = async (id) => {
  if (!confirm('Delete this company?')) return;
  await api('/companies/' + id, { method: 'DELETE' }); toast('Company deleted'); loadAll();
};
$('addCompanyBtn').addEventListener('click', () => openModal(null));
$('cancelModal').addEventListener('click', () => ($('modalBackdrop').hidden = true));
$('companyForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = { name: $('cName').value.trim(), role: $('cRole').value.trim(),
    package_lpa: $('cPackage').value ? Number($('cPackage').value) : null,
    status: $('cStatus').value, applied_date: $('cDate').value,
    deadline: $('cDeadline').value, notes: $('cNotes').value.trim() };
  try {
    if ($('cId').value) await api('/companies/' + $('cId').value, { method: 'PUT', body });
    else await api('/companies', { method: 'POST', body });
    $('modalBackdrop').hidden = true; toast('Company saved ✅'); loadAll();
  } catch (err) { alert(err.message); }
});

// ---------- DSA ----------
function renderDsa() {
  $('dsaGrid').innerHTML = topics.map((t) => {
    const pct = Math.min(100, Math.round((t.solved / Math.max(t.target, 1)) * 100));
    const stars = [1, 2, 3, 4, 5].map((n) =>
      `<button class="${n <= t.confidence ? 'on' : ''}" onclick="setConfidence(${t.id},${n})" title="Confidence ${n}">★</button>`).join('');
    return `<div class="card topic"><h3>${esc(t.name)}</h3>
      <div class="muted">${t.solved} / ${t.target} solved · ${pct}%</div>
      <div class="progress"><div style="width:${pct}%"></div></div>
      <div class="stars">${stars}</div>
      <label>Revision due<input type="date" value="${esc(t.revision_due)}"
        onchange="setRevision(${t.id}, this.value)" /></label>
      <div class="actions"><button class="primary" onclick="bumpSolved(${t.id},1)">+1 Solved</button>
      <button class="ghost" onclick="bumpSolved(${t.id},-1)">−1</button>
      <button class="ghost danger" onclick="deleteTopic(${t.id})">🗑</button></div></div>`;
  }).join('') || '<p class="empty">No topics yet — add one.</p>';
}
window.bumpSolved = async (id, delta) => {
  const t = topics.find((x) => x.id === id);
  await api('/dsa/' + id, { method: 'PUT', body: { solved: Math.max(0, t.solved + delta) } }); loadAll();
};
window.setConfidence = async (id, n) => { await api('/dsa/' + id, { method: 'PUT', body: { confidence: n } }); loadAll(); };
window.setRevision = async (id, date) => { await api('/dsa/' + id, { method: 'PUT', body: { revision_due: date } }); toast('Revision date saved'); loadAll(); };
window.deleteTopic = async (id) => { if (!confirm('Delete this topic?')) return;
  await api('/dsa/' + id, { method: 'DELETE' }); loadAll(); };
$('addTopicBtn').addEventListener('click', async () => {
  const name = prompt('Topic name (e.g. Sliding Window)');
  if (!name) return;
  try { await api('/dsa', { method: 'POST', body: { name } }); toast('Topic added'); loadAll(); }
  catch (err) { alert(err.message); }
});

// ---------- Study: tasks + logs ----------
function renderStudy() {
  $('taskList').innerHTML = tasks.length ? tasks.map((t) => `
    <li><span><input type="checkbox" style="width:auto" ${t.done ? 'checked' : ''}
      onchange="toggleTask(${t.id})" />
      <span class="${t.done ? 'done-title' : ''}">${esc(t.title)}</span>
      <span class="muted">${esc(t.task_date)}</span></span>
      <button class="icon-btn" onclick="deleteTask(${t.id})">✕</button></li>`).join('')
    : '<li class="muted">No tasks yet. Add today\'s first task above.</li>';
  $('logList').innerHTML = logs.length ? logs.map((l) => `
    <li><span><b>${esc(l.topic)}</b><br><span class="muted">${esc(l.log_date)} · ${l.minutes} min</span></span>
      <button class="icon-btn" onclick="deleteLog(${l.id})">✕</button></li>`).join('')
    : '<li class="muted">No study logged yet. Your streak starts with the first entry!</li>';
}
window.toggleTask = async (id) => { await api(`/tasks/${id}/toggle`, { method: 'PATCH' }); loadAll(); };
window.deleteTask = async (id) => { await api('/tasks/' + id, { method: 'DELETE' }); loadAll(); };
window.deleteLog = async (id) => { await api('/logs/' + id, { method: 'DELETE' }); loadAll(); };
$('taskForm').addEventListener('submit', async (e) => { e.preventDefault();
  await api('/tasks', { method: 'POST', body: { title: $('taskInput').value.trim() } });
  $('taskInput').value = ''; loadAll(); });
$('logForm').addEventListener('submit', async (e) => { e.preventDefault();
  await api('/logs', { method: 'POST', body: { topic: $('logTopic').value.trim(),
    minutes: Number($('logMinutes').value), log_date: $('logDate').value } });
  $('logTopic').value = ''; toast('Study logged 🔥'); loadAll(); });

// ---------- Export / Import backup ----------
$('exportBtn').addEventListener('click', async () => {
  const data = await api('/export');
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'placement-dashboard-backup.json'; a.click();
  toast('Backup downloaded');
});
$('importFile').addEventListener('change', async (e) => {
  const file = e.target.files[0]; if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const res = await api('/import', { method: 'POST', body: data });
    toast(res.message); loadAll();
  } catch (err) { alert('Import failed: ' + err.message); }
  e.target.value = '';
});

// ---------- Start ----------
$('logDate').value = new Date().toISOString().slice(0, 10);
if (token) { hideAuth(); loadAll().catch(() => showAuth()); } else showAuth();
