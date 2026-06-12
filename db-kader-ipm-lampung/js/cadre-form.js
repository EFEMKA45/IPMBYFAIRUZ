import { getLoggedInUser, addCadre, getDynamicHierarchy, DAERAH_LIST } from './store.js';

export function renderCadreForm(container) {
  const operator = getLoggedInUser();

  if (!operator) {
    container.innerHTML = '<div class="loader-placeholder">Silakan login terlebih dahulu.</div>';
    return;
  }

  // Bangun form dinamis berdasarkan tingkat operator
  container.innerHTML = `
    <div class="form-header-section animate-fade-in">
      <h2>Form Input Data Kader</h2>
      <p>Menginput data kader baru di bawah wewenang pimpinan: <strong style="color: ${operator.color}">${operator.name}</strong></p>
    </div>

    <div class="form-container-box glass-card animate-slide-up" style="max-width: 800px; margin: 20px auto;">
      <form id="add-cadre-form" class="responsive-form">
        <div class="form-grid">
          <!-- NBA (Nomor Buku Anggota) -->
          <div class="form-group col-span-2">
            <label for="cadre-nba">Nomor Buku Anggota (NBA) *</label>
            <input type="text" id="cadre-nba" placeholder="Masukkan Nomor Buku Anggota (NBA) kader..." required>
          </div>

          <!-- Nama Lengkap -->
          <div class="form-group col-span-2">
            <label for="cadre-name">Nama Lengkap *</label>
            <input type="text" id="cadre-name" placeholder="Masukkan nama lengkap kader..." required>
          </div>

          <!-- Gender -->
          <div class="form-group">
            <label for="cadre-gender">Gender *</label>
            <select id="cadre-gender" required>
              <option value="">-- Pilih Gender --</option>
              <option value="L">Laki-laki (Ikhwan)</option>
              <option value="P">Perempuan (Akhwat)</option>
            </select>
          </div>

          <!-- Tanggal Lahir -->
          <div class="form-group">
            <label for="cadre-birthdate">Tanggal Lahir</label>
            <input type="date" id="cadre-birthdate">
          </div>

          <!-- No Telepon -->
          <div class="form-group">
            <label for="cadre-phone">Nomor Telepon</label>
            <input type="text" id="cadre-phone" placeholder="Contoh: 0812-xxxx-xxxx">
          </div>

          <!-- Email -->
          <div class="form-group">
            <label for="cadre-email">Email</label>
            <input type="email" id="cadre-email" placeholder="Contoh: kader@email.com">
          </div>

          <!-- Pembatas Hirarki Wilayah -->
          <div class="col-span-2 form-section-title">
            <span>Struktur Kepemimpinan Kader</span>
          </div>

          <!-- Tingkat Pimpinan Kader yang diinput -->
          <div class="form-group">
            <label for="cadre-level">Tingkat Pimpinan *</label>
            <select id="cadre-level" required>
              <!-- Diisi dinamis berdasarkan kemampuan operator -->
            </select>
          </div>

          <!-- Daerah -->
          <div class="form-group">
            <label for="cadre-daerah">Daerah (PD) *</label>
            <select id="cadre-daerah" required>
              <!-- Diisi dinamis -->
            </select>
          </div>

          <!-- Cabang -->
          <div class="form-group" id="group-cabang" style="display: none;">
            <label for="cadre-cabang">Cabang (PC) *</label>
            <select id="cadre-cabang">
              <!-- Diisi dinamis dari akun PC yang terdaftar -->
            </select>
          </div>

          <!-- Ranting -->
          <div class="form-group" id="group-ranting" style="display: none;">
            <label for="cadre-ranting">Ranting (PR) *</label>
            <select id="cadre-ranting">
              <!-- Diisi dinamis dari akun PR yang terdaftar -->
            </select>
          </div>

          <!-- Pembatas Organisasi -->
          <div class="col-span-2 form-section-title">
            <span>Detail Jabatan & Pengaderan</span>
          </div>

          <!-- Jabatan -->
          <div class="form-group">
            <label for="cadre-position">Jabatan Organisasi</label>
            <input type="text" id="cadre-position" placeholder="Contoh: Ketua Umum, Sekretaris Bidang PIP, dll">
          </div>

          <!-- Status Keaktifan -->
          <div class="form-group">
            <label for="cadre-status">Status Keaktifan *</label>
            <select id="cadre-status" required>
              <option value="Aktif">Aktif</option>
              <option value="Tidak Aktif">Tidak Aktif</option>
              <option value="Alumni">Alumni</option>
            </select>
          </div>

          <!-- Tanggal Gabung -->
          <div class="form-group">
            <label for="cadre-datejoined">Tanggal Gabung IPM</label>
            <input type="date" id="cadre-datejoined">
          </div>

          <!-- Checkbox Pelatihan Kader -->
          <div class="form-group col-span-2">
            <label>Pelatihan Formal yang Telah Diikuti</label>
            <div class="checkbox-group-row">
              <label class="chk-lbl"><input type="checkbox" name="cadre-training" value="TM I"> Taruna Melati I</label>
              <label class="chk-lbl"><input type="checkbox" name="cadre-training" value="TM II"> Taruna Melati II</label>
              <label class="chk-lbl"><input type="checkbox" name="cadre-training" value="TM III"> Taruna Melati III</label>
              <label class="chk-lbl"><input type="checkbox" name="cadre-training" value="Pelatihan Fasilitator 1"> Pelatihan Fasilitator 1</label>
              <label class="chk-lbl"><input type="checkbox" name="cadre-training" value="Pelatihan Fasilitator 2"> Pelatihan Fasilitator 2</label>
            </div>
          </div>
        </div>

        <div class="form-actions-row" style="margin-top: 30px;">
          <button type="reset" class="btn btn-outline" id="btn-reset-form">Reset Form</button>
          <button type="submit" class="btn btn-primary shadow-glow">Simpan Data Kader</button>
        </div>
      </form>
    </div>
  `;

  // Tanggal Gabung default ke hari ini
  document.getElementById('cadre-datejoined').value = new Date().toISOString().split('T')[0];

  // Inisialisasi logika dropdown hierarki pimpinan
  initFormHierarchyLogic(operator);
  
  // Daftarkan Handler Submit
  const form = document.getElementById('add-cadre-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleSubmit(form, operator);
  });
}

function initFormHierarchyLogic(operator) {
  const selectLevel = document.getElementById('cadre-level');
  const selectDaerah = document.getElementById('cadre-daerah');
  const selectCabang = document.getElementById('cadre-cabang');
  const selectRanting = document.getElementById('cadre-ranting');
  
  const groupCabang = document.getElementById('group-cabang');
  const groupRanting = document.getElementById('group-ranting');

  // Ambil hierarki dinamis dari akun yang terdaftar
  const hierarchy = getDynamicHierarchy();

  // 1. Tentukan pilihan tingkat yang boleh diinput oleh operator
  selectLevel.innerHTML = '';
  if (operator.level === 'Wilayah') {
    selectLevel.innerHTML = `
      <option value="Wilayah">Wilayah (PW)</option>
      <option value="Daerah">Daerah (PD)</option>
      <option value="Cabang">Cabang (PC)</option>
      <option value="Ranting">Ranting (PR)</option>
    `;
  } else if (operator.level === 'Daerah') {
    selectLevel.innerHTML = `
      <option value="Daerah">Daerah (PD)</option>
      <option value="Cabang">Cabang (PC)</option>
      <option value="Ranting">Ranting (PR)</option>
    `;
  } else if (operator.level === 'Cabang') {
    selectLevel.innerHTML = `
      <option value="Cabang">Cabang (PC)</option>
      <option value="Ranting">Ranting (PR)</option>
    `;
  } else if (operator.level === 'Ranting') {
    selectLevel.innerHTML = `
      <option value="Ranting">Ranting (PR)</option>
    `;
  }

  // 2. Isi data Daerah
  selectDaerah.innerHTML = '';
  if (operator.level === 'Wilayah') {
    selectDaerah.innerHTML = '<option value="">-- Pilih Daerah --</option>';
    DAERAH_LIST.forEach(d => {
      selectDaerah.innerHTML += `<option value="${d}">${d}</option>`;
    });
    selectDaerah.disabled = false;
  } else {
    selectDaerah.innerHTML = `<option value="${operator.daerah}">${operator.daerah}</option>`;
    selectDaerah.disabled = true;
  }

  // Fungsi memperbarui Cabang dropdown (dari akun PC terdaftar)
  function updateCabangDropdown() {
    const daerahVal = selectDaerah.value;
    selectCabang.innerHTML = '<option value="">-- Pilih Cabang --</option>';
    if (daerahVal && hierarchy[daerahVal]) {
      const cabangs = Object.keys(hierarchy[daerahVal]);
      cabangs.forEach(c => {
        selectCabang.innerHTML += `<option value="${c}">${c}</option>`;
      });
    }

    if (['Cabang', 'Ranting'].includes(operator.level)) {
      selectCabang.innerHTML = `<option value="${operator.cabang}">${operator.cabang}</option>`;
      selectCabang.disabled = true;
    }
  }

  // Fungsi memperbarui Ranting dropdown (dari akun PR terdaftar)
  function updateRantingDropdown() {
    const daerahVal = selectDaerah.value;
    const cabangVal = selectCabang.value;
    selectRanting.innerHTML = '<option value="">-- Pilih Ranting --</option>';
    if (daerahVal && cabangVal && hierarchy[daerahVal]?.[cabangVal]) {
      const rantings = hierarchy[daerahVal][cabangVal];
      rantings.forEach(r => {
        selectRanting.innerHTML += `<option value="${r}">${r}</option>`;
      });
    }

    if (operator.level === 'Ranting') {
      selectRanting.innerHTML = `<option value="${operator.ranting}">${operator.ranting}</option>`;
      selectRanting.disabled = true;
    }
  }

  // Event handler saat tingkat pimpinan kader diubah
  selectLevel.addEventListener('change', () => {
    const level = selectLevel.value;
    if (level === 'Wilayah' || level === 'Daerah') {
      groupCabang.style.display = 'none';
      groupRanting.style.display = 'none';
      selectCabang.required = false;
      selectRanting.required = false;
    } else if (level === 'Cabang') {
      groupCabang.style.display = 'block';
      groupRanting.style.display = 'none';
      selectCabang.required = true;
      selectRanting.required = false;
      updateCabangDropdown();
    } else if (level === 'Ranting') {
      groupCabang.style.display = 'block';
      groupRanting.style.display = 'block';
      selectCabang.required = true;
      selectRanting.required = true;
      updateCabangDropdown();
      updateRantingDropdown();
    }
  });

  selectCabang.addEventListener('change', () => {
    updateRantingDropdown();
  });

  // Jalankan perubahan awal
  selectLevel.dispatchEvent(new Event('change'));
}

function handleSubmit(form, operator) {
  const checkboxes = form.querySelectorAll('input[name="cadre-training"]:checked');
  const training = Array.from(checkboxes).map(c => c.value);

  const level = document.getElementById('cadre-level').value;
  
  const cadreData = {
    id: document.getElementById('cadre-nba').value,
    name: document.getElementById('cadre-name').value,
    gender: document.getElementById('cadre-gender').value,
    birthDate: document.getElementById('cadre-birthdate').value,
    phone: document.getElementById('cadre-phone').value,
    email: document.getElementById('cadre-email').value,
    level: level,
    daerah: (level === 'Wilayah') ? '' : document.getElementById('cadre-daerah').value,
    cabang: (level === 'Cabang' || level === 'Ranting') ? document.getElementById('cadre-cabang').value : '',
    ranting: level === 'Ranting' ? document.getElementById('cadre-ranting').value : '',
    position: document.getElementById('cadre-position').value || 'Anggota',
    status: document.getElementById('cadre-status').value,
    dateJoined: document.getElementById('cadre-datejoined').value,
    training: training
  };

  try {
    addCadre(cadreData);
    alert(`Sukses! Kader "${cadreData.name}" berhasil ditambahkan ke database.`);
    form.reset();
    document.getElementById('cadre-datejoined').value = new Date().toISOString().split('T')[0];
    const dbTab = document.querySelector('[data-tab="database"]');
    if (dbTab) dbTab.click();
  } catch (err) {
    alert(`Gagal menyimpan data: ${err.message}`);
  }
}
