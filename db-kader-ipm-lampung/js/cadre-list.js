import { getVisibleCadres, getLoggedInUser, deleteCadre, getCadres, canModifyCadre, updateCadre, getDynamicHierarchy } from './store.js';

let currentSort = { column: 'id', direction: 'asc' };
let filters = { search: '', daerah: '', cabang: '', ranting: '', training: '', gender: '', status: '' };

export function renderCadreList(container) {
  const operator = getLoggedInUser();
  if (!operator) return;
  const visibleCadres = getVisibleCadres(operator);
  const hierarchy = getDynamicHierarchy();

  // Tentukan opsi Daerah, Cabang, Ranting yang tersedia untuk filter berdasarkan operator yang aktif
  let daerahOptions = [];
  let cabangOptions = [];
  let rantingOptions = [];

  if (operator.level === 'Wilayah') {
    daerahOptions = Object.keys(hierarchy);
    if (filters.daerah && hierarchy[filters.daerah]) {
      cabangOptions = Object.keys(hierarchy[filters.daerah]);
      if (filters.cabang && hierarchy[filters.daerah][filters.cabang]) {
        rantingOptions = hierarchy[filters.daerah][filters.cabang];
      }
    }
  } else if (operator.level === 'Daerah') {
    daerahOptions = [operator.daerah];
    filters.daerah = operator.daerah;
    cabangOptions = Object.keys(hierarchy[operator.daerah] || {});
    if (filters.cabang && hierarchy[operator.daerah]?.[filters.cabang]) {
      rantingOptions = hierarchy[operator.daerah][filters.cabang];
    }
  } else if (operator.level === 'Cabang') {
    daerahOptions = [operator.daerah];
    filters.daerah = operator.daerah;
    cabangOptions = [operator.cabang];
    filters.cabang = operator.cabang;
    rantingOptions = hierarchy[operator.daerah]?.[operator.cabang] || [];
  } else if (operator.level === 'Ranting') {
    daerahOptions = [operator.daerah];
    filters.daerah = operator.daerah;
    cabangOptions = [operator.cabang];
    filters.cabang = operator.cabang;
    rantingOptions = [operator.ranting];
    filters.ranting = operator.ranting;
  }

  // Lakukan Filter Data
  let filteredData = visibleCadres.filter(item => {
    // Search
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchId = item.id.toLowerCase().includes(q);
      const matchEmail = item.email.toLowerCase().includes(q);
      const matchPosition = item.position.toLowerCase().includes(q);
      if (!matchName && !matchId && !matchEmail && !matchPosition) return false;
    }
    
    // Daerah
    if (filters.daerah && item.daerah !== filters.daerah && item.level !== 'Wilayah') return false;
    
    // Cabang
    if (filters.cabang && item.cabang !== filters.cabang) return false;
    
    // Ranting
    if (filters.ranting && item.ranting !== filters.ranting) return false;
    
    // Training
    if (filters.training && !item.training.includes(filters.training)) return false;
    
    // Gender
    if (filters.gender && item.gender !== filters.gender) return false;
    
    // Status
    if (filters.status && item.status !== filters.status) return false;

    return true;
  });

  // Lakukan Pengurutan Data (Sorting)
  filteredData.sort((a, b) => {
    let valA = a[currentSort.column] || '';
    let valB = b[currentSort.column] || '';
    
    if (Array.isArray(valA)) valA = valA.length;
    if (Array.isArray(valB)) valB = valB.length;
    
    if (typeof valA === 'string') {
      return currentSort.direction === 'asc' 
        ? valA.localeCompare(valB) 
        : valB.localeCompare(valA);
    } else {
      return currentSort.direction === 'asc' 
        ? valA - valB 
        : valB - valA;
    }
  });

  // Render HTML Struktur Halaman
  container.innerHTML = `
    <div class="list-header-section animate-fade-in">
      <div>
        <h2>Database Kader Terintegrasi</h2>
        <p>Menampilkan <strong class="highlight-num">${filteredData.length}</strong> kader terdaftar</p>
      </div>
      <button class="btn btn-accent shadow-glow" id="btn-export-csv">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 8px;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
        Ekspor CSV
      </button>
    </div>

    <!-- Filter Card -->
    <div class="filter-panel glass-card animate-slide-up">
      <div class="filter-grid">
        <!-- Pencarian -->
        <div class="filter-group col-span-2">
          <label for="filter-search">Cari Kader</label>
          <div class="search-input-wrapper">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" id="filter-search" placeholder="Cari nama, NBA, jabatan..." value="${filters.search}">
          </div>
        </div>

        <!-- Filter Daerah -->
        <div class="filter-group">
          <label for="filter-daerah">Daerah (PD)</label>
          <select id="filter-daerah" ${operator.level !== 'Wilayah' ? 'disabled' : ''}>
            <option value="">-- Semua Daerah --</option>
            ${daerahOptions.map(d => `<option value="${d}" ${filters.daerah === d ? 'selected' : ''}>${d}</option>`).join('')}
          </select>
        </div>

        <!-- Filter Cabang -->
        <div class="filter-group">
          <label for="filter-cabang">Cabang (PC)</label>
          <select id="filter-cabang" ${['Cabang', 'Ranting'].includes(operator.level) ? 'disabled' : ''}>
            <option value="">-- Semua Cabang --</option>
            ${cabangOptions.map(c => `<option value="${c}" ${filters.cabang === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>

        <!-- Filter Ranting -->
        <div class="filter-group">
          <label for="filter-ranting">Ranting (PR)</label>
          <select id="filter-ranting" ${operator.level === 'Ranting' ? 'disabled' : ''}>
            <option value="">-- Semua Ranting --</option>
            ${rantingOptions.map(r => `<option value="${r}" ${filters.ranting === r ? 'selected' : ''}>${r}</option>`).join('')}
          </select>
        </div>

        <!-- Filter Pelatihan -->
        <div class="filter-group">
          <label for="filter-training">Pelatihan Utama</label>
          <select id="filter-training">
            <option value="">-- Semua Pelatihan --</option>
            <option value="TM I" ${filters.training === 'TM I' ? 'selected' : ''}>TM I (Dasar)</option>
            <option value="TM II" ${filters.training === 'TM II' ? 'selected' : ''}>TM II (Madya)</option>
            <option value="TM III" ${filters.training === 'TM III' ? 'selected' : ''}>TM III (Lanjut)</option>
            <option value="Pelatihan Fasilitator 1" ${filters.training === 'Pelatihan Fasilitator 1' ? 'selected' : ''}>Pelatihan Fasilitator 1</option>
            <option value="Pelatihan Fasilitator 2" ${filters.training === 'Pelatihan Fasilitator 2' ? 'selected' : ''}>Pelatihan Fasilitator 2</option>
          </select>
        </div>

        <!-- Filter Gender -->
        <div class="filter-group">
          <label for="filter-gender">Gender</label>
          <select id="filter-gender">
            <option value="">-- Semua Gender --</option>
            <option value="L" ${filters.gender === 'L' ? 'selected' : ''}>Laki-laki</option>
            <option value="P" ${filters.gender === 'P' ? 'selected' : ''}>Perempuan</option>
          </select>
        </div>

        <!-- Filter Status -->
        <div class="filter-group">
          <label for="filter-status">Status</label>
          <select id="filter-status">
            <option value="">-- Semua Status --</option>
            <option value="Aktif" ${filters.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
            <option value="Tidak Aktif" ${filters.status === 'Tidak Aktif' ? 'selected' : ''}>Tidak Aktif</option>
            <option value="Alumni" ${filters.status === 'Alumni' ? 'selected' : ''}>Alumni</option>
          </select>
        </div>
      </div>
      <div class="filter-actions-row">
        <button class="btn btn-outline btn-sm" id="btn-reset-filters">Reset Filter</button>
      </div>
    </div>

    <!-- Tabel Data -->
    <div class="table-container glass-card animate-slide-up" style="margin-top: 20px;">
      <table class="data-table">
        <thead>
          <tr>
            <th data-col="id" class="sortable ${currentSort.column === 'id' ? currentSort.direction : ''}">NBA</th>
            <th data-col="name" class="sortable ${currentSort.column === 'name' ? currentSort.direction : ''}">Nama Lengkap</th>
            <th>Tingkat/Jabatan</th>
            <th>Struktur Organisasi</th>
            <th>Pelatihan</th>
            <th data-col="status" class="sortable ${currentSort.column === 'status' ? currentSort.direction : ''}">Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          ${filteredData.length === 0 ? `
            <tr>
              <td colspan="7" class="table-empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"></circle><path d="M16 16s-1.5-2-4-2-4 2-4 2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>
                <p>Tidak ada data kader yang cocok dengan filter pencarian.</p>
              </td>
            </tr>
          ` : filteredData.map(item => renderTableRow(item, operator)).join('')}
        </tbody>
      </table>
    </div>

    <!-- Modal Detail Kader -->
    <div class="modal-overlay" id="cadre-detail-modal">
      <div class="modal-content glass-card">
        <div class="modal-header">
          <h3 id="modal-title">Detail Informasi Kader</h3>
          <button class="modal-close-btn" id="close-detail-modal">&times;</button>
        </div>
        <div class="modal-body" id="modal-detail-body">
          <!-- Diisi dinamis -->
        </div>
      </div>
    </div>

    <!-- Modal Edit Kader -->
    <div class="modal-overlay" id="cadre-edit-modal">
      <div class="modal-content glass-card">
        <div class="modal-header">
          <h3>Edit Data Kader</h3>
          <button class="modal-close-btn" id="close-edit-modal">&times;</button>
        </div>
        <div class="modal-body">
          <form id="edit-cadre-form" class="responsive-form">
            <!-- Diisi dinamis via JS -->
          </form>
        </div>
      </div>
    </div>
  `;

  // Bind Event Listeners
  bindEvents(container, filteredData, operator);
}

// Render Satu Baris Tabel
function renderTableRow(item, operator) {
  const allowedToEdit = canModifyCadre(operator, item);
  
  // Format Struktur Organisasi
  let orgText = '';
  if (item.level === 'Wilayah') {
    orgText = '<span class="org-badge level-wilayah">PW Lampung</span>';
  } else {
    const dName = item.daerah.replace("Kabupaten ", "").replace("Kota ", "");
    if (item.level === 'Daerah') {
      orgText = `<span class="org-badge level-daerah">PD ${dName}</span>`;
    } else if (item.level === 'Cabang') {
      orgText = `<span class="org-badge level-daerah">PD ${dName}</span> ➔ <span class="org-badge level-cabang">PC ${item.cabang}</span>`;
    } else if (item.level === 'Ranting') {
      orgText = `<span class="org-badge level-daerah">PD ${dName}</span> ➔ <span class="org-badge level-cabang">PC ${item.cabang}</span> ➔ <span class="org-badge level-ranting" title="${item.ranting}">PR ${item.ranting.length > 18 ? item.ranting.substring(0, 15) + '...' : item.ranting}</span>`;
    }
  }

  // Format Status Badge
  let statusClass = 'status-aktif';
  if (item.status === 'Tidak Aktif') statusClass = 'status-nonaktif';
  if (item.status === 'Alumni') statusClass = 'status-alumni';

  return `
    <tr class="table-row-item">
      <td><span class="kader-id-badge">${item.id}</span></td>
      <td>
        <div class="kader-profile-cell">
          <div class="kader-avatar" style="background-color: ${item.gender === 'L' ? 'rgba(37, 99, 235, 0.15)' : 'rgba(236, 72, 153, 0.15)'}; color: ${item.gender === 'L' ? '#2563eb' : '#ec4899'}">
            ${item.name.charAt(0).toUpperCase()}
          </div>
          <div class="kader-name-info">
            <span class="kader-name-span">${item.name}</span>
            <span class="kader-gender-span">${item.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</span>
          </div>
        </div>
      </td>
      <td>
        <div class="position-cell">
          <span class="kader-level-lbl">${item.level}</span>
          <span class="kader-pos-lbl">${item.position || 'Anggota'}</span>
        </div>
      </td>
      <td>
        <div class="org-flow-container">${orgText}</div>
      </td>
      <td>
        <div class="training-badges-row">
          ${item.training.length === 0 ? '<span class="training-badge tm-none">Belum Pelatihan</span>' : 
            item.training.map(t => `<span class="training-badge tm-${t.toLowerCase().replace(/\s+/g, '')}">${t}</span>`).join('')}
        </div>
      </td>
      <td>
        <span class="status-pill ${statusClass}">${item.status}</span>
      </td>
      <td>
        <div class="action-buttons-group">
          <button class="btn-action btn-action-view" data-id="${item.id}" title="Lihat Detail">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
          </button>
          
          <button class="btn-action btn-action-edit" data-id="${item.id}" ${allowedToEdit ? '' : 'disabled style="opacity: 0.3; cursor: not-allowed;"'} title="${allowedToEdit ? 'Edit Data' : 'Anda tidak punya wewenang'}">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          </button>
          
          <button class="btn-action btn-action-delete" data-id="${item.id}" ${allowedToEdit ? '' : 'disabled style="opacity: 0.3; cursor: not-allowed;"'} title="${allowedToEdit ? 'Hapus Data' : 'Anda tidak punya wewenang'}">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
          </button>
        </div>
      </td>
    </tr>
  `;
}

// Ikat Event Listener pada Komponen
function bindEvents(container, filteredData, operator) {
  // 1. Filter Input Events
  const searchInput = document.getElementById('filter-search');
  searchInput.addEventListener('input', (e) => {
    filters.search = e.target.value;
    renderCadreList(container);
    // Kembalikan fokus ke pencarian
    document.getElementById('filter-search').focus();
    // Atur kursor ke ujung teks
    const len = document.getElementById('filter-search').value.length;
    document.getElementById('filter-search').setSelectionRange(len, len);
  });

  ['daerah', 'cabang', 'ranting', 'training', 'gender', 'status'].forEach(field => {
    const el = document.getElementById(`filter-${field}`);
    if (el) {
      el.addEventListener('change', (e) => {
        filters[field] = e.target.value;
        // Jika filter daerah berubah, kosongkan cabang dan ranting
        if (field === 'daerah') {
          filters.cabang = '';
          filters.ranting = '';
        }
        // Jika filter cabang berubah, kosongkan ranting
        if (field === 'cabang') {
          filters.ranting = '';
        }
        renderCadreList(container);
      });
    }
  });

  // Reset Filters
  document.getElementById('btn-reset-filters').addEventListener('click', () => {
    filters = { search: '', daerah: '', cabang: '', ranting: '', training: '', gender: '', status: '' };
    renderCadreList(container);
  });

  // 2. Sort Table Columns
  const headers = container.querySelectorAll('.sortable');
  headers.forEach(h => {
    h.addEventListener('click', () => {
      const col = h.getAttribute('data-col');
      if (currentSort.column === col) {
        currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
      } else {
        currentSort.column = col;
        currentSort.direction = 'asc';
      }
      renderCadreList(container);
    });
  });

  // 3. Export CSV
  document.getElementById('btn-export-csv').addEventListener('click', () => {
    exportToCSV(filteredData);
  });

  // 4. Action: View Details
  container.querySelectorAll('.btn-action-view').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const item = filteredData.find(c => c.id === id);
      showDetailModal(item);
    });
  });

  // 5. Action: Delete
  container.querySelectorAll('.btn-action-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const item = filteredData.find(c => c.id === id);
      if (confirm(`Apakah Anda yakin ingin menghapus data kader "${item.name}"? Tindakan ini tidak dapat dibatalkan.`)) {
        try {
          deleteCadre(id);
          alert("Kader berhasil dihapus dari database.");
          renderCadreList(container);
        } catch (err) {
          alert(err.message);
        }
      }
    });
  });

  // 6. Action: Edit
  container.querySelectorAll('.btn-action-edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const item = filteredData.find(c => c.id === id);
      showEditModal(item, container);
    });
  });
}

// Menampilkan Modal Detail
function showDetailModal(item) {
  const modal = document.getElementById('cadre-detail-modal');
  const body = document.getElementById('modal-detail-body');
  
  const formattedTraining = item.training.length === 0 
    ? 'Belum mengikuti pelatihan formal' 
    : item.training.map(t => `<span class="training-badge tm-${t.toLowerCase().replace(/\s+/g, '')}">${t}</span>`).join(' ');

  body.innerHTML = `
    <div class="kader-detail-grid">
      <div class="detail-avatar-container">
        <div class="detail-big-avatar" style="background-color: ${item.gender === 'L' ? 'rgba(37, 99, 235, 0.15)' : 'rgba(236, 72, 153, 0.15)'}; color: ${item.gender === 'L' ? '#2563eb' : '#ec4899'}">
          ${item.name.charAt(0).toUpperCase()}
        </div>
        <h4>${item.name}</h4>
        <span class="detail-pos">${item.position || 'Anggota'}</span>
        <span class="kader-id-badge" style="margin-top: 8px;">NBA: ${item.id}</span>
      </div>

      <div class="detail-info-list">
        <div class="d-info-item">
          <strong>Gender:</strong>
          <span>${item.gender === 'L' ? 'Laki-laki (Ikhwan)' : 'Perempuan (Akhwat)'}</span>
        </div>
        <div class="d-info-item">
          <strong>Tanggal Lahir:</strong>
          <span>${item.birthDate ? formatDate(item.birthDate) : '-'}</span>
        </div>
        <div class="d-info-item">
          <strong>Nomor Telepon:</strong>
          <span>${item.phone || '-'}</span>
        </div>
        <div class="d-info-item">
          <strong>Alamat Email:</strong>
          <span>${item.email || '-'}</span>
        </div>
        <div class="d-info-item">
          <strong>Tingkat Kepemimpinan:</strong>
          <span>Pimpinan ${item.level}</span>
        </div>
        <div class="d-info-item">
          <strong>Struktur Pimpinan:</strong>
          <span>
            ${item.level === 'Wilayah' ? 'Pimpinan Wilayah IPM Lampung' : ''}
            ${item.level === 'Daerah' ? `Pimpinan Daerah IPM ${item.daerah}` : ''}
            ${item.level === 'Cabang' ? `Pimpinan Cabang IPM ${item.cabang} (${item.daerah})` : ''}
            ${item.level === 'Ranting' ? `Pimpinan Ranting IPM ${item.ranting}<br><small class="text-muted">PC ${item.cabang}, PD ${item.daerah}</small>` : ''}
          </span>
        </div>
        <div class="d-info-item">
          <strong>Tanggal Masuk IPM:</strong>
          <span>${item.dateJoined ? formatDate(item.dateJoined) : '-'}</span>
        </div>
        <div class="d-info-item">
          <strong>Riwayat Pelatihan Kader:</strong>
          <div style="margin-top: 5px;">${formattedTraining}</div>
        </div>
        <div class="d-info-item">
          <strong>Status Kaderisasi:</strong>
          <span style="font-weight: bold; color: ${item.status === 'Aktif' ? 'var(--primary-color)' : item.status === 'Alumni' ? 'var(--accent-color)' : '#ef4444'}">${item.status}</span>
        </div>
      </div>
    </div>
  `;

  modal.style.display = 'flex';

  // Bind Close
  document.getElementById('close-detail-modal').onclick = () => {
    modal.style.display = 'none';
  };
  
  modal.onclick = (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  };
}

// Menampilkan Modal Edit
function showEditModal(item, container) {
  const modal = document.getElementById('cadre-edit-modal');
  const form = document.getElementById('edit-cadre-form');
  const operator = getLoggedInUser();

  // Membangun Form Edit
  form.innerHTML = `
    <div class="form-grid">
      <!-- NBA (Nomor Buku Anggota) -->
      <div class="form-group col-span-2">
        <label for="edit-nba">Nomor Buku Anggota (NBA) *</label>
        <input type="text" id="edit-nba" value="${item.id}" required>
      </div>

      <div class="form-group col-span-2">
        <label for="edit-name">Nama Lengkap *</label>
        <input type="text" id="edit-name" value="${item.name}" required>
      </div>

      <div class="form-group">
        <label for="edit-gender">Gender *</label>
        <select id="edit-gender" required>
          <option value="L" ${item.gender === 'L' ? 'selected' : ''}>Laki-laki</option>
          <option value="P" ${item.gender === 'P' ? 'selected' : ''}>Perempuan</option>
        </select>
      </div>

      <div class="form-group">
        <label for="edit-birthDate">Tanggal Lahir</label>
        <input type="date" id="edit-birthDate" value="${item.birthDate || ''}">
      </div>

      <div class="form-group">
        <label for="edit-phone">No Telepon</label>
        <input type="text" id="edit-phone" value="${item.phone || ''}">
      </div>

      <div class="form-group">
        <label for="edit-email">Email</label>
        <input type="email" id="edit-email" value="${item.email || ''}">
      </div>

      <div class="form-group">
        <label for="edit-position">Jabatan Organisasi</label>
        <input type="text" id="edit-position" value="${item.position || ''}" placeholder="Ketua, Bidang PIP, dll">
      </div>

      <div class="form-group">
        <label for="edit-status">Status Keaktifan</label>
        <select id="edit-status">
          <option value="Aktif" ${item.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
          <option value="Tidak Aktif" ${item.status === 'Tidak Aktif' ? 'selected' : ''}>Tidak Aktif</option>
          <option value="Alumni" ${item.status === 'Alumni' ? 'selected' : ''}>Alumni</option>
        </select>
      </div>

      <div class="form-group">
        <label for="edit-dateJoined">Tanggal Masuk</label>
        <input type="date" id="edit-dateJoined" value="${item.dateJoined || ''}">
      </div>
      
      <!-- Wilayah Terkunci (Sesuai Hirarki Edit) -->
      <div class="form-group col-span-2 panel-locked-context">
        <strong>Afiliasi Struktur:</strong>
        <p style="margin: 4px 0 0 0; font-size: 13px; color: var(--text-secondary);">
          Daerah: <strong>${item.daerah || 'PW Wilayah'}</strong> | 
          Cabang: <strong>${item.cabang || '-'}</strong> | 
          Ranting: <strong>${item.ranting || '-'}</strong>
        </p>
        <small class="text-muted">Afiliasi struktural tidak dapat dipindahkan dari menu edit cepat. Ini untuk memelihara integritas database masing-masing operator.</small>
      </div>

      <div class="form-group col-span-2">
        <label>Pelatihan yang Diikuti (Pilih semua yang berlaku)</label>
        <div class="checkbox-group-row">
          <label class="chk-lbl"><input type="checkbox" name="edit-training" value="TM I" ${item.training.includes('TM I') ? 'checked' : ''}> TM I</label>
          <label class="chk-lbl"><input type="checkbox" name="edit-training" value="TM II" ${item.training.includes('TM II') ? 'checked' : ''}> TM II</label>
          <label class="chk-lbl"><input type="checkbox" name="edit-training" value="TM III" ${item.training.includes('TM III') ? 'checked' : ''}> TM III</label>
          <label class="chk-lbl"><input type="checkbox" name="edit-training" value="Pelatihan Fasilitator 1" ${item.training.includes('Pelatihan Fasilitator 1') ? 'checked' : ''}> Pelatihan Fasilitator 1</label>
          <label class="chk-lbl"><input type="checkbox" name="edit-training" value="Pelatihan Fasilitator 2" ${item.training.includes('Pelatihan Fasilitator 2') ? 'checked' : ''}> Pelatihan Fasilitator 2</label>
        </div>
      </div>
    </div>

    <div class="form-actions-row" style="margin-top: 20px;">
      <button type="button" class="btn btn-outline" id="btn-cancel-edit">Batal</button>
      <button type="submit" class="btn btn-primary shadow-glow">Simpan Perubahan</button>
    </div>
  `;

  modal.style.display = 'flex';

  // Handler Batal
  const closeModal = () => { modal.style.display = 'none'; };
  document.getElementById('close-edit-modal').onclick = closeModal;
  document.getElementById('btn-cancel-edit').onclick = closeModal;
  modal.onclick = (e) => { if (e.target === modal) closeModal(); };

  // Handler Submit
  form.onsubmit = (e) => {
    e.preventDefault();
    
    // Kumpulkan training
    const chks = form.querySelectorAll('input[name="edit-training"]:checked');
    const selectedTraining = Array.from(chks).map(c => c.value);

    const updatedData = {
      id: document.getElementById('edit-nba').value,
      name: document.getElementById('edit-name').value,
      gender: document.getElementById('edit-gender').value,
      birthDate: document.getElementById('edit-birthDate').value,
      phone: document.getElementById('edit-phone').value,
      email: document.getElementById('edit-email').value,
      position: document.getElementById('edit-position').value,
      status: document.getElementById('edit-status').value,
      dateJoined: document.getElementById('edit-dateJoined').value,
      training: selectedTraining,
      // Pertahankan struktur lama
      daerah: item.daerah,
      cabang: item.cabang,
      ranting: item.ranting,
      level: item.level
    };

    try {
      updateCadre(item.id, updatedData);
      alert("Data kader berhasil diperbarui.");
      modal.style.display = 'none';
      renderCadreList(container);
    } catch (err) {
      alert(err.message);
    }
  };
}

// Ekspor Data ke CSV
function exportToCSV(data) {
  if (data.length === 0) {
    alert("Tidak ada data untuk diekspor.");
    return;
  }

  const csvRows = [];
  
  // Headers
  const headers = ['Nomor Buku Anggota (NBA)', 'Nama Lengkap', 'Gender', 'Tanggal Lahir', 'No Telepon', 'Email', 'Tingkat', 'Daerah', 'Cabang', 'Ranting', 'Jabatan', 'Pelatihan', 'Status', 'Tanggal Gabung'];
  csvRows.push(headers.join(','));

  // Data Rows
  for (const row of data) {
    const values = [
      row.id,
      `"${row.name.replace(/"/g, '""')}"`,
      row.gender === 'L' ? 'Laki-laki' : 'Perempuan',
      row.birthDate || '',
      row.phone || '',
      row.email || '',
      row.level,
      `"${(row.daerah || '').replace(/"/g, '""')}"`,
      `"${(row.cabang || '').replace(/"/g, '""')}"`,
      `"${(row.ranting || '').replace(/"/g, '""')}"`,
      `"${(row.position || 'Anggota').replace(/"/g, '""')}"`,
      `"${row.training.join('; ')}"`,
      row.status,
      row.dateJoined || ''
    ];
    csvRows.push(values.join(','));
  }

  const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `database_kader_ipm_lampung_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Utility Format Tanggal
function formatDate(dateStr) {
  if (!dateStr) return '';
  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const day = parseInt(parts[2]);
  const month = months[parseInt(parts[1]) - 1];
  const year = parts[0];
  return `${day} ${month} ${year}`;
}
