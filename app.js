const form = document.getElementById('studentForm');
const submitButton = document.getElementById('submitButton');
const toast = document.getElementById('toast');
const capacityModal = document.getElementById('capacityModal');
const closeCapacityModal = document.getElementById('closeCapacityModal');
const capacityMessage = document.getElementById('capacityMessage');
const capacitySubText = document.getElementById('capacitySubText');
const capacityFill = document.getElementById('capacityFill');
const remainingCapacity = document.getElementById('remainingCapacity');
const agePreview = document.getElementById('agePreview');
const birthDay = document.getElementById('birthDay');
const birthMonth = document.getElementById('birthMonth');
const birthYear = document.getElementById('birthYear');
const studentStreet = document.getElementById('studentStreet');
const parentStreet = document.getElementById('parentStreet');
const studentAddress = document.getElementById('studentAddress');
const parentAddress = document.getElementById('parentAddress');

const FIXED_ADDRESS = {
  city: 'Konya',
  district: 'Meram',
  neighborhood: 'Havzan Mahallesi'
};

const HAVZAN_STREETS = [
  'Adaletli Sokak',
  'Ağırbaş Sokak',
  'Alimli Sokak',
  'Altınsaçak Sokak',
  'Azerbaycan Caddesi',
  'Babil Sokak',
  'Bayındırhane Sokak',
  'Baykara Sokak',
  'Benekli Sokak',
  'Beyazizzade Sokak',
  'Büyükada Sokak',
  'Demirbaş Sokak',
  'Derbent Sokak',
  'Dilek Sokak',
  'Dokuzpınar Sokak',
  'Dolapdere Sokak',
  'Doruk Sokak',
  'Duruk Sokak',
  'Ebu Suud Efendi Caddesi',
  'Edalı Sokak',
  'Emirhisar Sokak',
  'Eski Meram Caddesi',
  'Gazze Caddesi',
  'Havzan Caddesi',
  'Hilal Sokak',
  'Hisardibi Sokak',
  'Irmakbaşı Sokak',
  'İbni Firuz Sokak',
  'Karacihan Cami Kavşağı',
  'Keklik Sokak',
  'Kılıç Sokak',
  'Kocaçam Sokak',
  'Kocadağ Sokak',
  'Koryürek Sokak',
  'Kültür Sokak',
  'Kürşat Sokak',
  'Kızılcık Sokak',
  'Maarif Sokak',
  'Mamak Sokak',
  'Mansur Sokak',
  'Menekşe Sokak',
  'Merasim Sokak',
  'Mercan Sokak',
  'Metin Alakoç Sokak',
  'Muhsindede Sokak',
  'Oltu Sokak',
  'Safir Sokak',
  'Seciye Sokak',
  'Selek Sokak',
  'Sıddık Sokak',
  'Sığırcık Sokak',
  'Şehir Caddesi',
  'Şenoba Sokak',
  'Tanguç Sokak',
  'Taşdemir Sokak',
  'Temizci Sokak',
  'Teyessür Sokak',
  'Tezcan Sokak',
  'Ümit Sokak',
  'Umut Paşa Sokak',
  'Vukuf Sokak',
  'Yeni Elektrik Santral Caddesi',
  'Yeni Meram Caddesi'
];

let currentSettings = null;

function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  setTimeout(() => {
    toast.className = 'toast';
  }, 3500);
}

function fillBirthSelects() {
  birthDay.innerHTML = '<option value="">Gün</option>';
  birthMonth.innerHTML = '<option value="">Ay</option>';
  birthYear.innerHTML = '<option value="">Yıl</option>';

  for (let day = 1; day <= 31; day += 1) {
    birthDay.insertAdjacentHTML('beforeend', `<option value="${day}">${day}</option>`);
  }

  const months = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ];

  months.forEach((month, index) => {
    birthMonth.insertAdjacentHTML('beforeend', `<option value="${index + 1}">${month}</option>`);
  });

  const thisYear = new Date().getFullYear();
  for (let year = thisYear; year >= thisYear - 30; year -= 1) {
    birthYear.insertAdjacentHTML('beforeend', `<option value="${year}">${year}</option>`);
  }
}

function fillStreetSelect(selectElement) {
  if (!selectElement) return;
  selectElement.innerHTML = '<option value="">Sokak / cadde seçiniz</option>';
  HAVZAN_STREETS.forEach((street) => {
    selectElement.insertAdjacentHTML('beforeend', `<option value="${street}">${street}</option>`);
  });
}

function composeFixedAddress(street, detail) {
  const cleanStreet = String(street || '').trim();
  const cleanDetail = String(detail || '').trim().replace(/\s+/g, ' ');
  return `${FIXED_ADDRESS.city} / ${FIXED_ADDRESS.district} / ${FIXED_ADDRESS.neighborhood} / ${cleanStreet} / ${cleanDetail}`;
}

function calculateAge(day, month, year) {
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);

  if (!d || !m || !y) return null;

  const birth = new Date(y, m - 1, d);
  if (birth.getFullYear() !== y || birth.getMonth() !== m - 1 || birth.getDate() !== d) return null;

  const today = new Date();
  let age = today.getFullYear() - y;
  const passed = today.getMonth() + 1 > m || (today.getMonth() + 1 === m && today.getDate() >= d);
  if (!passed) age -= 1;
  return age;
}

function updateAgePreview() {
  const age = calculateAge(birthDay.value, birthMonth.value, birthYear.value);
  if (age === null) {
    agePreview.value = 'Doğum tarihi seçiniz';
    return;
  }

  if (age < 7 || age > 14) {
    agePreview.value = `${age} yaş - kriter dışı`;
    agePreview.style.color = '#991b1b';
  } else {
    agePreview.value = `${age} yaş - kayıt uygun`;
    agePreview.style.color = '#166534';
  }
}

function setFormDisabled(disabled) {
  Array.from(form.elements).forEach((element) => {
    element.disabled = disabled;
  });
  closeCapacityModal.disabled = false;
}

async function loadSettings() {
  try {
    const res = await fetch('/api/settings');
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Kontenjan bilgisi alınamadı.');

    currentSettings = data;
    capacityMessage.textContent = data.message;
    remainingCapacity.textContent = data.remaining;
    const usedPercent = data.max_capacity > 0 ? Math.min((data.active_count / data.max_capacity) * 100, 100) : 100;
    capacityFill.style.width = `${usedPercent}%`;
    capacitySubText.textContent = `Toplam kontenjan: ${data.max_capacity} • Kayıtlı öğrenci: ${data.active_count} • Kalan: ${data.remaining}`;

    if (!data.is_available) {
      submitButton.disabled = true;
      setFormDisabled(true);
      closeCapacityModal.textContent = 'Bilgilendirmeyi Kapat';
    }
  } catch (error) {
    capacityMessage.textContent = 'Kontenjan bilgisi şu anda alınamadı.';
    capacitySubText.textContent = error.message;
    showToast(error.message, 'error');
  }
}

function formToPayload() {
  const data = new FormData(form);
  const payload = Object.fromEntries(data.entries());

  payload.student_address = composeFixedAddress(payload.student_street, payload.student_address_detail);
  payload.parent_address = composeFixedAddress(payload.parent_street, payload.parent_address_detail);

  if (studentAddress) studentAddress.value = payload.student_address;
  if (parentAddress) parentAddress.value = payload.parent_address;

  delete payload.student_street;
  delete payload.student_address_detail;
  delete payload.parent_street;
  delete payload.parent_address_detail;

  return payload;
}

function validateBeforeSubmit(payload) {
  const tc = String(payload.tc_no || '').replace(/\D/g, '');
  const gsm = String(payload.parent_gsm || '').replace(/\D/g, '');
  const age = calculateAge(payload.birth_day, payload.birth_month, payload.birth_year);

  if (!studentStreet.value) return 'Öğrenci sokak/cadde seçimi zorunludur.';
  if (!form.elements.student_address_detail.value.trim()) return 'Öğrenci kapı no / açık tarif alanı zorunludur.';
  if (!parentStreet.value) return 'Veli sokak/cadde seçimi zorunludur.';
  if (!form.elements.parent_address_detail.value.trim()) return 'Veli kapı no / açık tarif alanı zorunludur.';
  if (tc.length !== 11) return 'T.C. No 11 haneli olmalıdır.';
  if (gsm.length < 10 || gsm.length > 11) return 'GSM numarası 10 veya 11 haneli olmalıdır.';
  if (age === null) return 'Geçerli doğum tarihi seçiniz.';
  if (age < 7 || age > 14) return 'Bu öğrenci 7-14 yaş kriterine uymuyor. Kayıt işlemi yapılamaz.';
  if (currentSettings && !currentSettings.is_available) return 'Kayıtlarımız şu anda kapalı veya kontenjan dolu.';
  return null;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = formToPayload();
  const errorMessage = validateBeforeSubmit(payload);
  if (errorMessage) {
    alert(errorMessage);
    showToast(errorMessage, 'error');
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Kayıt gönderiliyor...';

  try {
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (!data.success) {
      alert(data.message || 'Kayıt yapılamadı.');
      showToast(data.message || 'Kayıt yapılamadı.', 'error');
      return;
    }

    alert('Kaydınız başarıyla alınmıştır.');
    showToast('Kaydınız başarıyla alınmıştır.', 'success');
    form.reset();
    if (studentAddress) studentAddress.value = '';
    if (parentAddress) parentAddress.value = '';
    updateAgePreview();
    await loadSettings();
  } catch (error) {
    alert(error.message || 'Kayıt sırasında hata oluştu.');
    showToast(error.message || 'Kayıt sırasında hata oluştu.', 'error');
  } finally {
    if (!currentSettings || currentSettings.is_available) submitButton.disabled = false;
    submitButton.textContent = 'Kaydı Tamamla';
  }
});

closeCapacityModal.addEventListener('click', () => {
  capacityModal.classList.remove('show');
});

[birthDay, birthMonth, birthYear].forEach((select) => {
  select.addEventListener('change', updateAgePreview);
});

fillBirthSelects();
fillStreetSelect(studentStreet);
fillStreetSelect(parentStreet);
loadSettings();
updateAgePreview();
