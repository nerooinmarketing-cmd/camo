const loginScreen = document.getElementById('loginScreen');
const adminPanel = document.getElementById('adminPanel');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');
const refreshBtn = document.getElementById('refreshBtn');
const toast = document.getElementById('toast');
const studentsBody = document.getElementById('studentsBody');
const ageStatsBody = document.getElementById('ageStatsBody');
const statTotal = document.getElementById('statTotal');
const statGirls = document.getElementById('statGirls');
const statBoys = document.getElementById('statBoys');
const statRemaining = document.getElementById('statRemaining');
const capacityInput = document.getElementById('capacityInput');
const saveCapacityBtn = document.getElementById('saveCapacityBtn');
const toggleRegistrationBtn = document.getElementById('toggleRegistrationBtn');
const downloadExcelBtn = document.getElementById('downloadExcelBtn');
const searchInput = document.getElementById('searchInput');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const closeEditModal = document.getElementById('closeEditModal');
const cancelEditBtn = document.getElementById('cancelEditBtn');

let students = [];
let settings = null;
let filteredStudents = [];

function getToken() {
  return localStorage.getItem('karacihan_admin_token');
}

function setToken(token) {
  localStorage.setItem('karacihan_admin_token', token);
}

function clearToken() {
  localStorage.removeItem('karacihan_admin_token');
}

function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  setTimeout(() => {
    toast.className = 'toast';
  }, 3500);
}

function showPanel() {
  loginScreen.classList.add('hidden');
  adminPanel.classList.remove('hidden');
}

function showLogin() {
  adminPanel.classList.add('hidden');
  loginScreen.classList.remove('hidden');
}

async function api(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401) {
    clearToken();
    showLogin();
  }

  if (!res.ok || data.success === false) {
    throw new Error(data.message || 'İşlem başarısız oldu.');
  }

  return data;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatDate(dateString) {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}.${month}.${year}`;
}

function renderStats(stats) {
  statTotal.textContent = stats.total;
  statGirls.textContent = stats.girls;
  statBoys.textContent = stats.boys;
  statRemaining.textContent = stats.remaining;
  capacityInput.value = stats.max_capacity;
  toggleRegistrationBtn.textContent = stats.registration_open ? 'Tüm Kayıtları Durdur' : 'Kayıtları Aç';
  toggleRegistrationBtn.className = stats.registration_open ? 'btn warning' : 'btn success';

  ageStatsBody.innerHTML = '';
  Object.entries(stats.by_age).forEach(([age, row]) => {
    ageStatsBody.insertAdjacentHTML('beforeend', `
      <tr>
        <td><strong>${age} Yaş</strong></td>
        <td>${row.Kız}</td>
        <td>${row.Erkek}</td>
        <td><strong>${row.Toplam}</strong></td>
      </tr>
    `);
  });
}

function renderStudents() {
  const query = searchInput.value.trim().toLowerCase();
  filteredStudents = students.filter((student) => {
    const searchable = [
      student.student_name,
      student.student_surname,
      student.tc_no,
      student.parent_gsm,
      student.parent_name,
      student.parent_surname
    ].join(' ').toLowerCase();
    return searchable.includes(query);
  });

  studentsBody.innerHTML = '';

  if (filteredStudents.length === 0) {
    studentsBody.innerHTML = '<tr><td colspan="13">Kayıt bulunamadı.</td></tr>';
    return;
  }

  filteredStudents.forEach((student, index) => {
    const genderClass = student.gender === 'Kız' ? 'gender-kiz' : 'gender-erkek';
    studentsBody.insertAdjacentHTML('beforeend', `
      <tr class="${genderClass}">
        <td>${student.serial_no || index + 1}</td>
        <td>${escapeHtml(student.student_name)}</td>
        <td>${escapeHtml(student.student_surname)}</td>
        <td>${escapeHtml(student.tc_no)}</td>
        <td>${formatDate(student.birth_date)}</td>
        <td>${escapeHtml(student.gender)}</td>
        <td>${escapeHtml(student.age)}</td>
        <td>${escapeHtml(student.student_address)}</td>
        <td>${escapeHtml(student.parent_name)}</td>
        <td>${escapeHtml(student.parent_surname)}</td>
        <td>${escapeHtml(student.parent_address)}</td>
        <td>${escapeHtml(student.parent_gsm)}</td>
        <td class="actions-cell">
          <button class="table-btn edit" type="button" data-action="edit" data-id="${student.id}">Düzenle</button>
          <button class="table-btn delete" type="button" data-action="delete" data-id="${student.id}">Sil</button>
        </td>
      </tr>
    `);
  });
}

async function loadDashboard() {
  const data = await api('/api/admin-students');
  students = data.students || [];
  settings = data.settings;
  renderStats(data.stats);
  renderStudents();
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = loginForm.querySelector('button');
  submit.disabled = true;
  submit.textContent = 'Giriş yapılıyor...';

  try {
    const password = new FormData(loginForm).get('password');
    const res = await fetch('/api/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Giriş yapılamadı.');

    setToken(data.token);
    showPanel();
    showToast('Giriş başarılı.', 'success');
    await loadDashboard();
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    submit.disabled = false;
    submit.textContent = 'Panele Giriş Yap';
  }
});

logoutBtn.addEventListener('click', () => {
  clearToken();
  showLogin();
});

refreshBtn.addEventListener('click', async () => {
  try {
    await loadDashboard();
    showToast('Panel yenilendi.', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
});

saveCapacityBtn.addEventListener('click', async () => {
  try {
    const maxCapacity = Number(capacityInput.value);
    await api('/api/admin-settings', {
      method: 'PATCH',
      body: JSON.stringify({ max_capacity: maxCapacity })
    });
    await loadDashboard();
    showToast('Kontenjan güncellendi.', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
});

toggleRegistrationBtn.addEventListener('click', async () => {
  if (!settings) return;
  const nextValue = !settings.registration_open;
  const confirmText = nextValue
    ? 'Kayıtları tekrar açmak istiyor musunuz?'
    : 'Tüm yeni kayıtları durdurmak istiyor musunuz?';

  if (!confirm(confirmText)) return;

  try {
    await api('/api/admin-settings', {
      method: 'PATCH',
      body: JSON.stringify({ registration_open: nextValue })
    });
    await loadDashboard();
    showToast(nextValue ? 'Kayıtlar açıldı.' : 'Tüm yeni kayıtlar durduruldu.', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
});

studentsBody.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const student = students.find((item) => item.id === button.dataset.id);
  if (!student) return;

  if (button.dataset.action === 'edit') {
    openEditModal(student);
  }

  if (button.dataset.action === 'delete') {
    const ok = confirm(`${student.student_name} ${student.student_surname} kaydını silmek istiyor musunuz?`);
    if (!ok) return;

    try {
      await api('/api/admin-student', {
        method: 'DELETE',
        body: JSON.stringify({ id: student.id })
      });
      await loadDashboard();
      showToast('Kayıt silindi.', 'success');
    } catch (error) {
      showToast(error.message, 'error');
    }
  }
});

function openEditModal(student) {
  editForm.id.value = student.id;
  editForm.student_name.value = student.student_name || '';
  editForm.student_surname.value = student.student_surname || '';
  editForm.tc_no.value = student.tc_no || '';
  editForm.birth_date.value = student.birth_date || '';
  editForm.gender.value = student.gender || 'Kız';
  editForm.student_address.value = student.student_address || '';
  editForm.parent_name.value = student.parent_name || '';
  editForm.parent_surname.value = student.parent_surname || '';
  editForm.parent_address.value = student.parent_address || '';
  editForm.parent_gsm.value = student.parent_gsm || '';
  editModal.classList.add('show');
}

function closeModal() {
  editModal.classList.remove('show');
}

closeEditModal.addEventListener('click', closeModal);
cancelEditBtn.addEventListener('click', closeModal);

editForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(editForm).entries());

  try {
    await api('/api/admin-student', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    closeModal();
    await loadDashboard();
    showToast('Kayıt güncellendi.', 'success');
  } catch (error) {
    alert(error.message);
    showToast(error.message, 'error');
  }
});

searchInput.addEventListener('input', renderStudents);

downloadExcelBtn.addEventListener('click', () => {
  const rows = filteredStudents.map((student, index) => ({
    'S.NO': student.serial_no || index + 1,
    'ADI': student.student_name,
    'SOYADI': student.student_surname,
    'TC NO': student.tc_no,
    'DOĞUM TARİHİ': formatDate(student.birth_date),
    'CİNSİYET': student.gender,
    'YAŞI': student.age,
    'ADRES': student.student_address,
    'VELİ ADI': student.parent_name,
    'VELİ SOYADI': student.parent_surname,
    'VELİ ADRESİ': student.parent_address,
    'GSM NUMARASI': student.parent_gsm,
    'KAYIT TARİHİ': student.created_at ? new Date(student.created_at).toLocaleString('tr-TR') : ''
  }));

  if (rows.length === 0) {
    showToast('Excel için kayıt bulunamadı.', 'error');
    return;
  }

  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 8 }, { wch: 18 }, { wch: 18 }, { wch: 14 }, { wch: 14 },
    { wch: 12 }, { wch: 8 }, { wch: 36 }, { wch: 18 }, { wch: 18 },
    { wch: 36 }, { wch: 16 }, { wch: 22 }
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Kayıtlar');
  XLSX.writeFile(wb, `karacihan-kayit-listesi-${new Date().toISOString().slice(0, 10)}.xlsx`);
});

if (getToken()) {
  showPanel();
  loadDashboard().catch((error) => {
    showToast(error.message, 'error');
    clearToken();
    showLogin();
  });
} else {
  showLogin();
}
