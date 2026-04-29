// ============================================================
// TASKTRACK — App Logic
// Palette: #FFF6F6 | #003049 | #D62828
// Kelas: X RPL 4 (hardcoded)
// ============================================================

const GAS_URL = "https://script.google.com/macros/s/AKfycbyVuuKj78-MgaDkWzNUmSqTmVX2BsJZhulPCGoD_DqsXvcF5X8yQ6rNLXdG97IK_qMu/exec";

const KELAS = "X RPL 4";

let state = {
  page: 'landing',  // landing | login | dashboard
  role: '',         // siswa | guru
  user: null,
  kelas: KELAS,
  tasks: [],
  filterSubject: 'all', // 'all' or subject name
  filterStatus: 'all',  // 'all' | 'pending' | 'done'
};

// ---- DOM refs ----
const appEl   = document.getElementById('app');
const loadEl  = document.getElementById('loading');

function showLoading(show) {
  if (show) {
    loadEl.classList.remove('hidden');
  } else {
    loadEl.classList.add('hidden');
  }
}

function navigate(page) {
  state.page = page;
  render();
}

// ---- API ----
async function fetchAPI(action, payload = {}) {
  if (GAS_URL === "YOUR_GOOGLE_APPS_SCRIPT_URL") {
    return mockAPI(action, payload);
  }
  try {
    const res = await fetch(GAS_URL, {
      method: 'POST',
      body: JSON.stringify({ action, ...payload }),
    });
    return await res.json();
  } catch (e) {
    alert("Gagal terhubung ke server.");
    return { success: false };
  }
}

// ---- RENDER ----
function render() {
  // Grid background
  appEl.innerHTML = '<div class="bg-grid"></div>';

  if (state.page === 'landing')        appEl.innerHTML += renderLanding();
  else if (state.page === 'login')     appEl.innerHTML += renderLogin();
  else if (state.page === 'dashboard') appEl.innerHTML += renderDashboard();

  // Bind events after DOM update
  bindEvents();

  if (state.page === 'dashboard') {
    renderTasksList();
  }
}

// ============================================================
// LANDING PAGE
// ============================================================
function renderLanding() {
  return `
  <div class="page-wrapper">
    <div class="fade-up text-center mb-6">
      <div style="display:inline-flex;align-items:center;gap:10px;background:rgba(0,48,73,.06);padding:8px 20px;border-radius:99px;margin-bottom:20px;">
        <span style="font-size:18px">🎯</span>
        <span style="font-size:13px;font-weight:600;color:var(--primary);letter-spacing:.5px">PLATFORM PRODUKTIVITAS SISWA SMK</span>
      </div>
      <h1 style="font-family:'Outfit',sans-serif;font-size:clamp(2.5rem,6vw,4rem);font-weight:900;line-height:1.1;color:var(--primary);letter-spacing:-1px;">
        Task<span style="color:var(--accent)">Track</span>
      </h1>
      <p style="font-size:1.05rem;color:var(--text-muted);margin-top:12px;max-width:400px;margin-left:auto;margin-right:auto;">
        Track Your Tasks, Master Your Time ✨
      </p>
    </div>

    <!-- Role Cards -->
    <div class="grid col-2 fade-up delay-1" style="max-width:560px;width:100%;">

      <div class="card role-card p-6 text-center" onclick="selectRole('siswa')">
        <div class="role-icon-wrap" style="background:rgba(0,48,73,.07);margin:0 auto;">
          👨‍🎓
        </div>
        <h2 style="font-family:'Outfit',sans-serif;font-size:1.4rem;font-weight:800;color:var(--primary);margin-bottom:6px;">Siswa</h2>
        <p style="font-size:13px;color:var(--text-muted);line-height:1.5;">Lihat & kerjakan tugas kelasmu</p>
        <div style="margin-top:16px;display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:var(--accent);">
          Masuk <span style="font-size:16px;">→</span>
        </div>
      </div>

      <div class="card role-card p-6 text-center" onclick="selectRole('guru')">
        <div class="role-icon-wrap" style="background:rgba(214,40,40,.07);margin:0 auto;">
          👩‍🏫
        </div>
        <h2 style="font-family:'Outfit',sans-serif;font-size:1.4rem;font-weight:800;color:var(--primary);margin-bottom:6px;">Guru</h2>
        <p style="font-size:13px;color:var(--text-muted);line-height:1.5;">Kelola & berikan tugas kelas</p>
        <div style="margin-top:16px;display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:var(--accent);">
          Masuk <span style="font-size:16px;">→</span>
        </div>
      </div>

    </div>

    <!-- Kelas chip -->
    <div class="fade-up delay-2" style="margin-top:28px;display:inline-flex;align-items:center;gap:8px;background:rgba(0,48,73,.05);padding:10px 20px;border-radius:99px;border:1px solid rgba(0,48,73,.1);">
      <span style="font-size:14px;">🏫</span>
      <span style="font-size:13px;font-weight:600;color:var(--primary);">Kelas ${KELAS}</span>
    </div>
  </div>`;
}

// ============================================================
// LOGIN PAGE
// ============================================================
function renderLogin() {
  const isGuru = state.role === 'guru';
  return `
  <div class="page-wrapper">
    <div class="card pop-in" style="width:100%;max-width:420px;padding:0;overflow:hidden;border:none;">
      <!-- Top Banner -->
      <div style="background:linear-gradient(135deg,var(--primary),var(--primary-light));padding:32px 28px 28px;">
        <div style="font-size:40px;margin-bottom:12px;">${isGuru ? '👩‍🏫' : '👨‍🎓'}</div>
        <h2 style="font-family:'Outfit',sans-serif;font-size:1.6rem;font-weight:800;color:white;margin-bottom:4px;">
          Login ${isGuru ? 'Guru' : 'Siswa'}
        </h2>
        <p style="color:rgba(255,255,255,.6);font-size:13px;">Kelas ${KELAS}</p>
      </div>

      <!-- Form -->
      <div style="padding:28px;">
        <div class="input-group">
          <span class="input-icon">👤</span>
          <input type="text" id="username" class="input" placeholder="Username" />
        </div>
        <div class="input-group">
          <span class="input-icon">🔑</span>
          <input type="password" id="password" class="input" placeholder="Password" />
        </div>

        <div id="login-error" style="color:var(--accent);font-size:13px;margin-bottom:12px;display:none;"></div>

        <button class="btn btn-primary btn-full btn-lg" id="btn-login">
          Masuk ke Dashboard 🚀
        </button>
        <button class="btn btn-ghost btn-full mt-2" onclick="navigate('landing')">
          ← Kembali
        </button>

        <!-- Demo hint -->
        <div style="margin-top:20px;padding:14px;background:rgba(0,48,73,.04);border-radius:10px;border:1px dashed rgba(0,48,73,.15);">
          <p style="font-size:12px;font-weight:700;color:var(--primary);margin-bottom:4px;">💡 Demo Mode</p>
          <p style="font-size:12px;color:var(--text-muted);">Masukkan username dan password apa saja untuk mencoba tampilan.</p>
        </div>
      </div>
    </div>
  </div>`;
}

// ============================================================
// DASHBOARD
// ============================================================
function renderDashboard() {
  const isGuru = state.role === 'guru';
  const stats   = getStats();
  const pct     = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;
  const urgent  = state.tasks.filter(t => t.status !== 'done' && daysUntil(t.deadline) <= 1);
  const subjects = ['all', ...new Set(state.tasks.map(t => t.subject))];

  return `
  <div class="dashboard-wrapper">

    <!-- NAVBAR -->
    <div class="navbar fade-up">
      <div>
        <div class="navbar-brand">Task<span>Track</span></div>
        <div class="navbar-info">${isGuru ? '👩\u200d🏫 Guru' : '👨\u200d🎓 Siswa'} · ${KELAS}</div>
      </div>
      <div class="navbar-user">
        <div style="text-align:right;">
          <div class="user-name">${state.user}</div>
          <div class="user-class">${KELAS}</div>
        </div>
        <div class="avatar">${isGuru ? '👩\u200d🏫' : '👨\u200d🎓'}</div>
        <button class="btn btn-ghost btn-sm" id="btn-logout" style="color:rgba(255,255,255,.6);font-size:13px;">Keluar</button>
      </div>
    </div>

    <!-- STAT CARDS -->
    <div class="grid col-4 fade-up delay-1 mb-4">
      <div class="stat-card stat-primary" data-icon="📋">
        <div class="stat-number">${stats.total}</div>
        <div class="stat-label" style="opacity:.8">Total Tugas</div>
      </div>
      <div class="stat-card stat-accent" data-icon="⏳">
        <div class="stat-number">${stats.pending}</div>
        <div class="stat-label" style="opacity:.8">Belum Selesai</div>
      </div>
      <div class="stat-card stat-green" data-icon="✅">
        <div class="stat-number">${stats.done}</div>
        <div class="stat-label" style="opacity:.8">Selesai</div>
      </div>
      <div class="stat-card" data-icon="📈" style="background:white;border:2px solid var(--gray-200);box-shadow:var(--shadow-sm);">
        <div class="stat-number" style="color:var(--primary);">${pct}%</div>
        <div class="stat-label" style="color:var(--text-muted);">Progress</div>
        <div class="progress-wrap mt-2"><div class="progress-bar" style="width:${pct}%"></div></div>
      </div>
    </div>

    <!-- URGENT ALERT -->
    ${urgent.length > 0 ? `
    <div class="fade-up delay-2 mb-4" style="background:linear-gradient(135deg,rgba(214,40,40,.08),rgba(214,40,40,.04));border:1.5px solid rgba(214,40,40,.2);border-radius:var(--r-lg);padding:16px 20px;">
      <div class="flex items-center gap-2" style="margin-bottom:10px;">
        <span style="font-size:18px;">🚨</span>
        <span style="font-family:'Outfit',sans-serif;font-weight:700;color:var(--accent);font-size:.95rem;">Perlu Perhatian — ${urgent.length} Tugas Mendesak</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        ${urgent.map(t => {
          const d = daysUntil(t.deadline);
          const label = d < 0 ? 'Terlambat!' : d === 0 ? 'Hari ini' : 'Besok';
          return '<span style="background:white;border:1px solid rgba(214,40,40,.25);border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;color:var(--accent);">' + t.subject + ' · ' + t.title + ' — ' + label + '</span>';
        }).join('')}
      </div>
    </div>` : ''}

    <!-- ADD TASK FORM (Guru only) -->
    ${isGuru ? `
    <div class="form-card mb-4 fade-up delay-2">
      <div class="flex items-center gap-3 mb-4">
        <div style="width:36px;height:36px;background:rgba(214,40,40,.1);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;">📝</div>
        <div>
          <div style="font-family:'Outfit',sans-serif;font-weight:700;font-size:1rem;color:var(--primary);">Berikan Tugas Baru</div>
          <div style="font-size:12px;color:var(--text-muted);">Untuk kelas ${KELAS}</div>
        </div>
      </div>
      <div class="grid col-3 gap-3">
        <input type="text" id="task-title"    class="input input-no-icon" style="margin:0" placeholder="📌 Judul Tugas" />
        <input type="text" id="task-subject"  class="input input-no-icon" style="margin:0" placeholder="📚 Mata Pelajaran" />
        <input type="date" id="task-deadline" class="input input-no-icon" style="margin:0" />
      </div>
      <div class="flex justify-end mt-4">
        <button class="btn btn-accent" id="btn-add-task"><span>Simpan Tugas</span> <span>✨</span></button>
      </div>
    </div>` : ''}

    <!-- FILTER BAR -->
    <div class="fade-up delay-3 mb-4">
      <div style="background:white;border-radius:var(--r-lg);padding:16px 20px;border:1px solid var(--gray-200);box-shadow:var(--shadow-sm);">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
          <!-- Subject Filter -->
          <div>
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:var(--text-muted);margin-bottom:8px;">📚 Filter Mata Pelajaran</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;" id="subject-filters">
              ${subjects.map(s => `
                <button class="filter-chip ${state.filterSubject === s ? 'active' : ''}" data-subject="${s}">
                  ${s === 'all' ? 'Semua' : s}
                </button>`).join('')}
            </div>
          </div>
          <!-- Status Filter -->
          <div>
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:var(--text-muted);margin-bottom:8px;">📋 Status</div>
            <div style="display:flex;gap:6px;">
              <button class="filter-chip ${state.filterStatus==='all'?'active':''}" data-status="all">Semua</button>
              <button class="filter-chip ${state.filterStatus==='pending'?'active':''}" data-status="pending">⏳ Belum</button>
              <button class="filter-chip ${state.filterStatus==='done'?'active':''}" data-status="done">✅ Selesai</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TASK LIST HEADER -->
    <div class="flex items-center gap-3 mb-3 fade-up delay-4">
      <div class="section-title"><span>📋</span> Daftar Tugas</div>
      <div class="section-divider"></div>
      <div style="font-size:12px;color:var(--text-muted);white-space:nowrap;" id="task-count">${stats.total} tugas</div>
    </div>

    <!-- TASKS GRID -->
    <div id="tasks-container" class="grid col-2"><!-- injected by JS --></div>

  </div>`;
}

// ============================================================
// TASKS LIST
// ============================================================
function renderTasksList() {
  const container = document.getElementById('tasks-container');
  if (!container) return;

  // Apply filters
  let filtered = state.tasks;
  if (state.filterSubject !== 'all') filtered = filtered.filter(t => t.subject === state.filterSubject);
  if (state.filterStatus  !== 'all') filtered = filtered.filter(t => t.status  === state.filterStatus);

  // Update count label
  const countEl = document.getElementById('task-count');
  if (countEl) countEl.textContent = filtered.length + ' tugas';

  if (filtered.length === 0) {
    container.innerHTML = '<div class="card empty-state"><span class="empty-icon">🔍</span><div class="empty-title">Tidak ada tugas</div><p class="empty-desc">Tidak ada tugas yang cocok dengan filter yang dipilih.</p></div>';
    return;
  }

  container.innerHTML = filtered.map((task, i) => {
    const isDone = task.status === 'done';
    const days   = daysUntil(task.deadline);
    let deadlineLabel, dlStyle = '';
    if (days < 0)       { deadlineLabel = '🔴 Terlambat ' + Math.abs(days) + ' hari'; dlStyle = 'background:rgba(214,40,40,.12);color:var(--accent);'; }
    else if (days === 0){ deadlineLabel = '🔥 Deadline hari ini!';                      dlStyle = 'background:rgba(214,40,40,.12);color:var(--accent);'; }
    else if (days === 1){ deadlineLabel = '⚠️ Besok!';                                  dlStyle = 'background:rgba(245,158,11,.12);color:#b45309;'; }
    else                { deadlineLabel = '📅 ' + formatDate(task.deadline); }

    return `
    <div class="task-card ${isDone?'done':''} fade-up" style="animation-delay:${i*.05}s" id="task-${task.id}">
      <div class="flex justify-between items-center" style="margin-bottom:10px;">
        <span class="badge ${isDone?'badge-done':'badge-pending'}">${isDone?'✓ Selesai':'⏳ Belum'}</span>
        <span style="font-size:11px;color:var(--text-muted);font-weight:600;">${task.created_by==='guru'||task.created_by!==state.user?'📌 Guru':'👤 Pribadi'}</span>
      </div>
      <div class="task-subject-tag">📚 ${task.subject}</div>
      <div class="task-title ${isDone?'striked':''}">${task.title}</div>
      <div class="deadline-tag" style="${dlStyle}">${deadlineLabel}</div>
      ${(!isDone && state.role==='siswa') ? '<button class="btn btn-accent btn-full mt-4 btn-sm btn-upload" data-id="'+task.id+'" style="font-size:13px;">📤 Upload Penyelesaian</button>' : ''}
      ${isDone ? '<div class="flex items-center gap-2 mt-4" style="font-size:12px;color:var(--green);font-weight:600;"><span>✅</span> Sudah dikerjakan</div>' : ''}
    </div>`;
  }).join('');

  document.querySelectorAll('.btn-upload').forEach(btn => {
    btn.addEventListener('click', () => openUploadModal(btn.dataset.id));
  });
}

// ============================================================
// EVENTS
// ============================================================
function bindEvents() {
  const btnLogin  = document.getElementById('btn-login');
  const btnLogout = document.getElementById('btn-logout');
  const btnAdd    = document.getElementById('btn-add-task');

  if (btnLogin)  btnLogin.addEventListener('click', handleLogin);
  if (btnLogout) btnLogout.addEventListener('click', handleLogout);
  if (btnAdd)    btnAdd.addEventListener('click', handleAddTask);

  const passEl = document.getElementById('password');
  if (passEl) passEl.addEventListener('keydown', e => { if (e.key === 'Enter') handleLogin(); });

  // Subject filter chips
  document.querySelectorAll('[data-subject]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.filterSubject = btn.dataset.subject;
      document.querySelectorAll('[data-subject]').forEach(b => b.classList.toggle('active', b.dataset.subject === state.filterSubject));
      renderTasksList();
    });
  });

  // Status filter chips
  document.querySelectorAll('[data-status]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.filterStatus = btn.dataset.status;
      document.querySelectorAll('[data-status]').forEach(b => b.classList.toggle('active', b.dataset.status === state.filterStatus));
      renderTasksList();
    });
  });
}

// ============================================================
// ACTIONS
// ============================================================
function selectRole(role) {
  state.role = role;
  navigate('login');
}

async function handleLogin() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const errEl    = document.getElementById('login-error');

  if (!username || !password) {
    errEl.textContent = '⚠️ Harap isi username dan password!';
    errEl.style.display = 'block';
    return;
  }
  errEl.style.display = 'none';

  showLoading(true);
  const res = await fetchAPI('login', { username, password, role: state.role, kelas: KELAS });

  if (res.success || GAS_URL === "YOUR_GOOGLE_APPS_SCRIPT_URL") {
    state.user  = username;
    state.kelas = KELAS;
    await loadTasks();
    showLoading(false);
    navigate('dashboard');
  } else {
    showLoading(false);
    errEl.textContent = '❌ Login gagal. Cek username/password.';
    errEl.style.display = 'block';
  }
}

function handleLogout() {
  state.user  = null;
  state.tasks = [];
  navigate('landing');
}

async function loadTasks() {
  const res = await fetchAPI('getTasks', { class: KELAS });
  state.tasks = res.tasks || [];
}

async function handleAddTask() {
  const title    = document.getElementById('task-title').value.trim();
  const subject  = document.getElementById('task-subject').value.trim();
  const deadline = document.getElementById('task-deadline').value;

  if (!title || !subject || !deadline) {
    alert('⚠️ Harap isi semua kolom!');
    return;
  }

  showLoading(true);
  const newTask = {
    id: 'T' + Date.now(), title, subject, deadline,
    status: 'pending', class: KELAS, created_by: state.user
  };

  const res = await fetchAPI('addTask', { task: newTask });
  if (res.success || GAS_URL === "YOUR_GOOGLE_APPS_SCRIPT_URL") {
    state.tasks.unshift(newTask);
    renderTasksList();
    document.getElementById('task-title').value    = '';
    document.getElementById('task-subject').value  = '';
    document.getElementById('task-deadline').value = '';
  }
  showLoading(false);
}

// Buka modal upload penyelesaian tugas
function openUploadModal(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  const today = new Date().toISOString().split('T')[0];

  // Buat overlay modal
  const existing = document.getElementById('upload-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'upload-modal';
  modal.style.cssText = 'position:fixed;inset:0;z-index:999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,48,73,.55);backdrop-filter:blur(6px);animation:fadeModalIn .2s ease;';
  modal.innerHTML = `
    <div style="background:white;border-radius:24px;box-shadow:0 32px 64px rgba(0,48,73,.2);width:100%;max-width:460px;overflow:hidden;animation:popIn .25s ease;">
      <!-- Header -->
      <div style="background:linear-gradient(135deg,var(--primary),var(--primary-light));padding:24px 28px 20px;">
        <div style="font-size:28px;margin-bottom:8px;">📤</div>
        <div style="font-family:'Outfit',sans-serif;font-size:1.25rem;font-weight:800;color:white;">Upload Penyelesaian Tugas</div>
        <div style="color:rgba(255,255,255,.65);font-size:13px;margin-top:4px;">${task.subject} · ${task.title}</div>
      </div>
      <!-- Form -->
      <div style="padding:24px;">
        <div style="margin-bottom:14px;">
          <label style="font-size:12px;font-weight:700;color:var(--primary);text-transform:uppercase;letter-spacing:.5px;display:block;margin-bottom:6px;">Nama Siswa</label>
          <input id="up-nama" class="input input-no-icon" style="margin:0;" value="${state.user}" placeholder="Nama lengkap" />
        </div>
        <div style="margin-bottom:14px;">
          <label style="font-size:12px;font-weight:700;color:var(--primary);text-transform:uppercase;letter-spacing:.5px;display:block;margin-bottom:6px;">Jenis Tugas</label>
          <input id="up-jenis" class="input input-no-icon" style="margin:0;" value="${task.title}" placeholder="Nama tugas" />
        </div>
        <div style="margin-bottom:20px;">
          <label style="font-size:12px;font-weight:700;color:var(--primary);text-transform:uppercase;letter-spacing:.5px;display:block;margin-bottom:6px;">Tanggal Penyelesaian</label>
          <input id="up-tanggal" type="date" class="input input-no-icon" style="margin:0;" value="${today}" max="${today}" />
        </div>
        <!-- Info spreadsheet -->
        <div style="background:rgba(0,48,73,.04);border:1px dashed rgba(0,48,73,.15);border-radius:10px;padding:12px 14px;margin-bottom:20px;font-size:12px;color:var(--text-muted);">
          📊 Data akan dikirim ke Spreadsheet:<br>
          <span style="color:var(--primary);font-weight:600;">ID · Jenis Tugas · Nama Siswa · Tanggal Selesai</span>
        </div>
        <div style="display:flex;gap:10px;">
          <button id="modal-cancel" style="flex:1;padding:12px;border-radius:10px;border:2px solid var(--gray-200);background:white;font-weight:600;font-size:14px;cursor:pointer;font-family:'Inter',sans-serif;color:var(--text-muted);">Batal</button>
          <button id="modal-submit" style="flex:2;padding:12px;border-radius:10px;border:none;background:linear-gradient(135deg,var(--primary),var(--primary-light));color:white;font-weight:700;font-size:14px;cursor:pointer;font-family:'Outfit',sans-serif;box-shadow:0 4px 12px rgba(0,48,73,.25);">✅ Kirim Penyelesaian</button>
        </div>
      </div>
    </div>`;

  document.body.appendChild(modal);

  document.getElementById('modal-cancel').addEventListener('click', () => modal.remove());
  modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
  document.getElementById('modal-submit').addEventListener('click', () => submitCompletion(taskId, modal));
}

async function submitCompletion(taskId, modal) {
  const nama    = document.getElementById('up-nama').value.trim();
  const jenis   = document.getElementById('up-jenis').value.trim();
  const tanggal = document.getElementById('up-tanggal').value;

  if (!nama || !jenis || !tanggal) {
    alert('⚠️ Harap isi semua kolom!');
    return;
  }

  const submitBtn = document.getElementById('modal-submit');
  submitBtn.textContent = 'Mengirim...';
  submitBtn.style.opacity = '.7';
  submitBtn.disabled = true;

  const completion = {
    id: 'C' + Date.now(),
    task_id: taskId,
    jenis_tugas: jenis,
    nama_siswa: nama,
    tanggal_selesai: tanggal,
    kelas: KELAS
  };

  const res = await fetchAPI('submitCompletion', { completion });

  if (res.success || GAS_URL === "YOUR_GOOGLE_APPS_SCRIPT_URL") {
    // Update task status di state
    const task = state.tasks.find(t => t.id === taskId);
    if (task) task.status = 'done';

    modal.remove();
    updateStatsUI();   // update progress bar & angka tanpa full re-render
    renderTasksList(); // refresh daftar tugas
  } else {
    alert('❌ Gagal mengirim. Coba lagi.');
    submitBtn.textContent = '✅ Kirim Penyelesaian';
    submitBtn.style.opacity = '1';
    submitBtn.disabled = false;
  }
}

// Update stat cards & progress bar tanpa re-render seluruh dashboard
function updateStatsUI() {
  const stats = getStats();
  const pct   = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

  const numEls = document.querySelectorAll('.stat-number');
  if (numEls.length >= 3) {
    numEls[0].textContent = stats.total;
    numEls[1].textContent = stats.pending;
    numEls[2].textContent = stats.done;
    numEls[3] && (numEls[3].textContent = pct + '%');
  }
  const bar = document.querySelector('.progress-bar');
  if (bar) bar.style.width = pct + '%';
}


// ============================================================
// HELPERS
// ============================================================
function getStats() {
  const total   = state.tasks.length;
  const done    = state.tasks.filter(t => t.status === 'done').length;
  const pending = total - done;
  return { total, done, pending };
}

function daysUntil(dateStr) {
  const today = new Date(); today.setHours(0,0,0,0);
  const due   = new Date(dateStr + 'T00:00:00');
  return Math.round((due - today) / 86400000);
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ============================================================
// MOCK DATA
// ============================================================
async function mockAPI(action, payload) {
  return new Promise(resolve => {
    setTimeout(() => {
      if (action === 'getTasks') {
        resolve({
          success: true,
          tasks: [
            { id:'1', title:'Latihan Soal Matriks',      subject:'Matematika',        deadline: futureDate(1),  status:'pending', class: KELAS, created_by:'guru' },
            { id:'2', title:'Membuat Layout Web',         subject:'Pemrograman Web',   deadline: futureDate(3),  status:'done',    class: KELAS, created_by:'guru' },
            { id:'3', title:'Essay Proklamasi',           subject:'Sejarah Indonesia', deadline: futureDate(0),  status:'pending', class: KELAS, created_by:'guru' },
            { id:'4', title:'Konfigurasi Router',         subject:'Jaringan Komputer', deadline: futureDate(5),  status:'pending', class: KELAS, created_by:'guru' },
            { id:'5', title:'Laporan PKL Bab 1',          subject:'Pemrograman Web',   deadline: futureDate(7),  status:'done',    class: KELAS, created_by:'guru' },
            { id:'6', title:'Soal UTS Semester 1',        subject:'Matematika',        deadline: futureDate(-1), status:'pending', class: KELAS, created_by:'guru' },
            { id:'7', title:'Desain ERD Database',        subject:'Basis Data',        deadline: futureDate(2),  status:'pending', class: KELAS, created_by:'guru' },
            { id:'8', title:'Pidato Bahasa Inggris',      subject:'Bahasa Inggris',    deadline: futureDate(4),  status:'done',    class: KELAS, created_by:'guru' },
          ]
        });
      } else {
        resolve({ success: true });
      }
    }, 400);
  });
}

function futureDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

// ============================================================
// START
// ============================================================
render();
