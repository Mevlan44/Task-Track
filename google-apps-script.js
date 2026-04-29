// ==========================================
// CARA INSTALL DI GOOGLE SPREADSHEET
// ==========================================
// 1. Buka Google Spreadsheet baru
// 2. Buat 3 sheet (tab di bawah): "tasks", "users", "completions"
//    - Sheet "tasks"       baris 1: id | title | subject | deadline | status | class | created_by
//    - Sheet "users"       baris 1: username | password | role | class
//    - Sheet "completions" baris 1: id | jenis_tugas | nama_siswa | tanggal_selesai | kelas | task_id
// 3. Klik menu Ekstensi > Apps Script
// 4. Hapus semua kode, paste kode ini ke sana.
// 5. Klik tombol Simpan (icon disket)
// 6. Klik menu Terapkan (Deploy) > Deployment baru (New deployment)
//    - Pilih jenis: Aplikasi Web (Web App)
//    - Deskripsi: TaskTrack v1
//    - Jalankan sebagai: Saya (Me)
//    - Siapa yang memiliki akses: Siapa saja (Anyone)
// 7. Klik Terapkan (Deploy). Beri izin otorisasi (Review Permissions -> Advanced -> Go to script).
// 8. Copy "URL Aplikasi Web" dan paste ke variabel GAS_URL di file app.js.

const SHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();

// Menerima request POST dari Frontend
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    if (action === 'getTasks') return ContentService.createTextOutput(JSON.stringify(getTasks(data))).setMimeType(ContentService.MimeType.JSON);
    if (action === 'addTask') return ContentService.createTextOutput(JSON.stringify(addTask(data))).setMimeType(ContentService.MimeType.JSON);
    if (action === 'updateTaskStatus') return ContentService.createTextOutput(JSON.stringify(updateTaskStatus(data))).setMimeType(ContentService.MimeType.JSON);
    if (action === 'submitCompletion') return ContentService.createTextOutput(JSON.stringify(submitCompletion(data))).setMimeType(ContentService.MimeType.JSON);
    if (action === 'login') return ContentService.createTextOutput(JSON.stringify(loginUser(data))).setMimeType(ContentService.MimeType.JSON);

    return ContentService.createTextOutput(JSON.stringify({success: false, message: 'Action not found'})).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({success: false, error: error.toString()})).setMimeType(ContentService.MimeType.JSON);
  }
}

// Untuk test ping GET request
function doGet(e) {
  return ContentService.createTextOutput("API TaskTrack Aktif!").setMimeType(ContentService.MimeType.TEXT);
}

// --- FUNGSI ---

function getTasks(data) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName('tasks');
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return { success: true, tasks: [] };
  
  const headers = rows[0];
  const tasks = [];
  
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const task = {
      id: row[0],
      title: row[1],
      subject: row[2],
      deadline: row[3],
      status: row[4],
      class: row[5],
      created_by: row[6]
    };
    
    // Filter by class (jika data class dikirim)
    if (!data.class || task.class === data.class) {
      tasks.push(task);
    }
  }
  
  return { success: true, tasks: tasks };
}

function addTask(data) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName('tasks');
  const t = data.task;
  
  sheet.appendRow([t.id, t.title, t.subject, t.deadline, t.status, t.class, t.created_by]);
  return { success: true };
}

function updateTaskStatus(data) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName('tasks');
  const rows = sheet.getDataRange().getValues();
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === data.id) { // Kolom 0 adalah ID
      sheet.getRange(i + 1, 5).setValue(data.status); // Kolom 5 adalah Status
      return { success: true };
    }
  }
  return { success: false, message: 'Task not found' };
}

function loginUser(data) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName('users');
  const rows = sheet.getDataRange().getValues();
  
  // Sederhana: cek user ada atau tidak. Jika tidak ada, buat baru otomatis (karena ini simple app).
  let userExists = false;
  
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === data.username && rows[i][1] === data.password) {
      userExists = true;
      break;
    }
  }
  
  if (!userExists) {
    // Auto register untuk mempermudah (tidak direkomendasikan untuk production asli)
    sheet.appendRow([data.username, data.password, data.role, data.kelas || '']);
  }
  
  return { success: true };
}

// Simpan data penyelesaian tugas ke sheet "completions"
// Kolom: id | jenis_tugas | nama_siswa | tanggal_selesai | kelas | task_id
function submitCompletion(data) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName('completions');
  const c = data.completion;

  sheet.appendRow([
    c.id,
    c.jenis_tugas,
    c.nama_siswa,
    c.tanggal_selesai,
    c.kelas,
    c.task_id
  ]);

  // Juga update status tugas di sheet tasks menjadi 'done'
  updateTaskStatus({ id: c.task_id, status: 'done' });

  return { success: true };
}
