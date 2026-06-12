import { getLoggedInUser, getManageableAccounts, getCreatableLevels, createAccount, deleteAccount, getDynamicHierarchy, DAERAH_LIST } from './store.js';

export function renderManageAccounts(container) {
  const operator = getLoggedInUser();

  if (!operator) return;

  // PR tidak bisa mengelola akun
  if (operator.level === 'Ranting') {
    container.innerHTML = `
      <div class="info-panel-pw glass-card animate-fade-in text-center" style="max-width: 600px; margin: 40px auto; padding: 40px 20px;">
        <div style="color: var(--accent-color); margin-bottom: 20px;">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        </div>
        <h3>Akses Terbatas</h3>
        <p style="color: var(--text-secondary); margin-top: 10px; line-height: 1.6;">
          Sebagai operator Pimpinan Ranting, Anda tidak memiliki wewenang untuk membuat akun operator baru. 
          Hubungi Pimpinan Cabang (PC) Anda untuk pengelolaan akun.
        </p>
      </div>
    `;
    return;
  }

  const manageable = getManageableAccounts(operator);
  const creatableLevels = getCreatableLevels(operator);
  const hierarchy = getDynamicHierarchy();

  const levelLabels = {
    'Wilayah': 'PW', 'Daerah': 'PD', 'Cabang': 'PC', 'Ranting': 'PR'
  };

  container.innerHTML = `
    <div class="manage-accounts-page animate-fade-in">
      <div class="list-header-section">
        <div>
          <h2>Kelola Akun Operator</h2>
          <p>Mengelola akun login pimpinan di bawah wewenang <strong style="color: ${operator.color}">${operator.name}</strong></p>
        </div>
        <button class="btn btn-primary shadow-glow" id="btn-show-add-form">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Tambah Akun Baru
        </button>
      </div>

      <!-- FORM TAMBAH AKUN -->
      <div class="glass-card account-form-card animate-slide-up" id="add-account-form-card" style="display: none; margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
          <h3>Buat Akun Operator Baru</h3>
          <button class="btn btn-outline btn-sm" id="btn-close-add-form">✕ Tutup</button>
        </div>
        <form id="add-account-form" class="responsive-form">
          <div class="form-grid">
            <div class="form-group">
              <label for="acc-username">Username *</label>
              <input type="text" id="acc-username" placeholder="Contoh: pd_bandarlampung" required minlength="3">
            </div>
            <div class="form-group">
              <label for="acc-password">Password *</label>
              <input type="text" id="acc-password" placeholder="Minimal 4 karakter" required minlength="4">
            </div>
            <div class="form-group col-span-2">
              <label for="acc-name">Nama Lengkap Operator *</label>
              <input type="text" id="acc-name" placeholder="Contoh: Ahmad Fauzi (PD IPM Bandar Lampung)" required>
            </div>

            <div class="form-group">
              <label for="acc-level">Tingkat Pimpinan *</label>
              <select id="acc-level" required>
                <option value="">-- Pilih Tingkat --</option>
                ${creatableLevels.map(l => `<option value="${l}">${levelLabels[l]} - ${l}</option>`).join('')}
              </select>
            </div>

            <div class="form-group" id="acc-group-daerah" style="display: none;">
              <label for="acc-daerah">Daerah (Kab/Kota) *</label>
              <select id="acc-daerah">
                <option value="">-- Pilih Daerah --</option>
              </select>
            </div>

            <div class="form-group" id="acc-group-cabang" style="display: none;">
              <label for="acc-cabang">Nama Cabang (Kecamatan) *</label>
              <input type="text" id="acc-cabang" placeholder="Ketik nama kecamatan, contoh: Metro Barat">
            </div>

            <div class="form-group" id="acc-group-ranting" style="display: none;">
              <label for="acc-ranting">Nama Ranting (Sekolah/Kelurahan) *</label>
              <input type="text" id="acc-ranting" placeholder="Ketik nama sekolah/kelurahan, contoh: SMA Muhammadiyah 1 Metro">
            </div>

            <!-- Cabang selector for Ranting (pilih dari cabang yg ada) -->
            <div class="form-group" id="acc-group-cabang-select" style="display: none;">
              <label for="acc-cabang-select">Cabang Induk *</label>
              <select id="acc-cabang-select">
                <option value="">-- Pilih Cabang --</option>
              </select>
            </div>
          </div>

          <div class="form-actions-row" style="margin-top: 24px;">
            <button type="reset" class="btn btn-outline">Reset</button>
            <button type="submit" class="btn btn-primary shadow-glow">Buat Akun</button>
          </div>
        </form>
      </div>

      <!-- TABEL AKUN YANG ADA -->
      <div class="glass-card" style="padding: 0; overflow: hidden;">
        <div class="table-container">
          <table class="data-table" id="accounts-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Nama Operator</th>
                <th>Tingkat</th>
                <th>Wilayah Tugas</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody id="accounts-tbody">
              ${renderAccountRows(manageable)}
            </tbody>
          </table>
        </div>
      </div>

      ${manageable.length === 0 ? `
        <div class="glass-card text-center animate-fade-in" style="margin-top: 20px; padding: 40px;">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          <p style="margin-top: 12px; color: var(--text-muted);">Belum ada akun operator di bawah wewenang Anda.</p>
          <p style="color: var(--text-muted); font-size: 13px;">Klik tombol "Tambah Akun Baru" untuk membuat akun.</p>
        </div>
      ` : ''}
    </div>
  `;

  // Event: toggle form
  document.getElementById('btn-show-add-form').addEventListener('click', () => {
    const card = document.getElementById('add-account-form-card');
    card.style.display = card.style.display === 'none' ? 'block' : 'none';
  });

  document.getElementById('btn-close-add-form').addEventListener('click', () => {
    document.getElementById('add-account-form-card').style.display = 'none';
  });

  // Event: cascading form logic
  initAccountFormLogic(operator, hierarchy);

  // Event: submit form
  document.getElementById('add-account-form').addEventListener('submit', (e) => {
    e.preventDefault();
    handleCreateAccount(container, operator, hierarchy);
  });

  // Event: delete buttons
  document.querySelectorAll('.btn-delete-account').forEach(btn => {
    btn.addEventListener('click', () => {
      const username = btn.getAttribute('data-username');
      const name = btn.getAttribute('data-name');
      if (confirm(`Yakin ingin menghapus akun "${name}" (${username})?\nAkun yang dihapus tidak dapat dikembalikan.`)) {
        try {
          deleteAccount(username);
          renderManageAccounts(container);
        } catch (err) {
          alert(`Gagal menghapus: ${err.message}`);
        }
      }
    });
  });
}

function renderAccountRows(accounts) {
  if (accounts.length === 0) return '';

  const levelColors = {
    'Daerah': '#d97706', 'Cabang': '#2563eb', 'Ranting': '#7c3aed', 'Wilayah': '#10b981'
  };
  const levelLabels = {
    'Wilayah': 'PW', 'Daerah': 'PD', 'Cabang': 'PC', 'Ranting': 'PR'
  };

  return accounts.map(acc => {
    const color = levelColors[acc.level] || '#10b981';
    const label = levelLabels[acc.level] || acc.level;

    let wilayah = '-';
    if (acc.level === 'Daerah') wilayah = acc.daerah;
    else if (acc.level === 'Cabang') wilayah = `${acc.daerah} › ${acc.cabang}`;
    else if (acc.level === 'Ranting') wilayah = `${acc.cabang} › ${acc.ranting}`;

    return `
      <tr class="table-row-item">
        <td><span class="kader-id-badge">${acc.username}</span></td>
        <td>
          <div class="kader-profile-cell">
            <div class="kader-avatar" style="background-color: ${color}20; color: ${color};">
              ${acc.name.charAt(0).toUpperCase()}
            </div>
            <div class="kader-name-info">
              <span class="kader-name-span">${acc.name}</span>
            </div>
          </div>
        </td>
        <td>
          <span class="status-pill" style="background-color: ${color}20; color: ${color};">${label} - ${acc.level}</span>
        </td>
        <td><span style="font-size: 13px; color: var(--text-secondary);">${wilayah}</span></td>
        <td>
          <div class="action-buttons-group">
            <button class="btn-action btn-action-delete btn-delete-account" 
              data-username="${acc.username}" data-name="${acc.name}" title="Hapus akun">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function initAccountFormLogic(operator, hierarchy) {
  const selectLevel = document.getElementById('acc-level');
  const groupDaerah = document.getElementById('acc-group-daerah');
  const groupCabang = document.getElementById('acc-group-cabang');
  const groupRanting = document.getElementById('acc-group-ranting');
  const groupCabangSelect = document.getElementById('acc-group-cabang-select');
  const selectDaerah = document.getElementById('acc-daerah');
  const inputCabang = document.getElementById('acc-cabang');
  const inputRanting = document.getElementById('acc-ranting');
  const selectCabangForRanting = document.getElementById('acc-cabang-select');

  selectLevel.addEventListener('change', () => {
    const level = selectLevel.value;

    groupDaerah.style.display = 'none';
    groupCabang.style.display = 'none';
    groupRanting.style.display = 'none';
    groupCabangSelect.style.display = 'none';

    if (level === 'Daerah') {
      groupDaerah.style.display = 'block';
      populateDaerah(operator);
    } else if (level === 'Cabang') {
      groupDaerah.style.display = 'block';
      groupCabang.style.display = 'block';
      populateDaerah(operator);
    } else if (level === 'Ranting') {
      groupDaerah.style.display = 'block';
      groupCabangSelect.style.display = 'block';
      groupRanting.style.display = 'block';
      populateDaerah(operator);
    }
  });

  function populateDaerah(op) {
    selectDaerah.innerHTML = '<option value="">-- Pilih Daerah --</option>';

    if (op.level === 'Wilayah') {
      DAERAH_LIST.forEach(d => {
        selectDaerah.innerHTML += `<option value="${d}">${d}</option>`;
      });
      selectDaerah.disabled = false;
    } else {
      selectDaerah.innerHTML = `<option value="${op.daerah}">${op.daerah}</option>`;
      selectDaerah.disabled = true;
    }

    selectDaerah.dispatchEvent(new Event('change'));
  }

  selectDaerah.addEventListener('change', () => {
    const daerahVal = selectDaerah.value;
    // Populate cabang select for Ranting creation
    selectCabangForRanting.innerHTML = '<option value="">-- Pilih Cabang Induk --</option>';

    if (daerahVal && hierarchy[daerahVal]) {
      const cabangs = Object.keys(hierarchy[daerahVal]);
      cabangs.forEach(c => {
        selectCabangForRanting.innerHTML += `<option value="${c}">${c}</option>`;
      });

      if (operator.level === 'Cabang') {
        selectCabangForRanting.innerHTML = `<option value="${operator.cabang}">${operator.cabang}</option>`;
        selectCabangForRanting.disabled = true;
      }
    }
  });
}

function handleCreateAccount(container, operator, hierarchy) {
  const level = document.getElementById('acc-level').value;
  
  let cabangVal = '';
  let rantingVal = '';

  if (level === 'Cabang') {
    cabangVal = document.getElementById('acc-cabang').value.trim();
  } else if (level === 'Ranting') {
    cabangVal = document.getElementById('acc-cabang-select').value;
    rantingVal = document.getElementById('acc-ranting').value.trim();
  }

  const data = {
    username: document.getElementById('acc-username').value.trim().toLowerCase(),
    password: document.getElementById('acc-password').value,
    name: document.getElementById('acc-name').value.trim(),
    level: level,
    daerah: document.getElementById('acc-daerah').value || '',
    cabang: cabangVal,
    ranting: rantingVal
  };

  // Validasi
  if (level === 'Cabang' && !cabangVal) {
    alert('Nama cabang (kecamatan) wajib diisi.');
    return;
  }
  if (level === 'Ranting' && !cabangVal) {
    alert('Pilih cabang induk terlebih dahulu.');
    return;
  }
  if (level === 'Ranting' && !rantingVal) {
    alert('Nama ranting (sekolah/kelurahan) wajib diisi.');
    return;
  }

  try {
    createAccount(data);
    alert(`Akun "${data.username}" berhasil dibuat!`);
    renderManageAccounts(container);
  } catch (err) {
    alert(`Gagal membuat akun: ${err.message}`);
  }
}
