import { getLoggedInUser, getCadres, getVisibleCadres, getDynamicHierarchy } from './store.js';

export function renderStructure(container) {
  const operator = getLoggedInUser();
  if (!operator) return;
  const allCadres = getCadres();
  const visibleCadres = getVisibleCadres(operator);

  // Layout utama: Kiri Tree View, Kanan Detail Anggota Unit
  container.innerHTML = `
    <div class="structure-header animate-fade-in">
      <h2>Struktur Organisasi IPM Lampung</h2>
      <p>Menjelajahi unit kepemimpinan dari Wilayah, Daerah, Cabang, hingga Ranting</p>
    </div>

    <div class="structure-layout-grid animate-slide-up">
      <!-- Panel Kiri: Pohon Hierarki -->
      <div class="structure-tree-panel glass-card">
        <h3>Pohon Struktur Pimpinan</h3>
        <p class="panel-subtitle">Klik nama unit untuk melihat daftar kader aktif di dalamnya</p>
        <div class="tree-root-container" id="org-tree-container">
          <!-- Diisi dinamis -->
        </div>
      </div>

      <!-- Panel Kanan: Daftar Kader di Unit Terpilih -->
      <div class="structure-detail-panel glass-card">
        <h3 id="unit-detail-title">Detail Kader Unit</h3>
        <p class="panel-subtitle" id="unit-detail-subtitle">Pilih salah satu unit pimpinan di sebelah kiri</p>
        <div class="unit-cadre-list" id="unit-cadres-container">
          <div class="empty-detail-state">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            <p>Silakan klik salah satu pimpinan pada pohon struktur untuk memuat anggota.</p>
          </div>
        </div>
      </div>
    </div>
  `;

  // Render pohon struktur (hierarki dinamis dari akun operator)
  const hierarchy = getDynamicHierarchy();
  const treeContainer = document.getElementById('org-tree-container');
  buildStructureTree(treeContainer, operator, allCadres, hierarchy);

  // Daftarkan event handler klik simpul pohon
  initTreeClickHandlers(allCadres);
}

// Fungsi membuat HTML pohon secara rekursif/bertingkat sesuai wewenang operator
function buildStructureTree(container, operator, allCadres, hierarchy) {
  let html = '';

  if (operator.level === 'Wilayah') {
    // PW melihat Root Wilayah
    const pwCount = allCadres.filter(c => c.level === 'Wilayah').length;
    const totalLampung = allCadres.length;
    
    html += `
      <div class="tree-node node-level-wilayah expanded" data-type="Wilayah" data-daerah="" data-cabang="" data-ranting="">
        <div class="node-title">
          <span class="node-toggle-icon">▼</span>
          <span class="node-badge node-badge-pw">PW</span>
          <span class="node-name">PW IPM Lampung</span>
          <span class="node-count-pill">${pwCount} Wilayah / ${totalLampung} Total</span>
        </div>
        <div class="node-children">
          ${Object.keys(hierarchy).map(daerah => renderDaerahNode(daerah, allCadres, hierarchy)).join('')}
        </div>
      </div>
    `;
  } else if (operator.level === 'Daerah') {
    // Mulai dari Daerah Operator
    html += renderDaerahNode(operator.daerah, allCadres, hierarchy, true);
  } else if (operator.level === 'Cabang') {
    // Mulai dari Cabang Operator
    html += renderCabangNode(operator.daerah, operator.cabang, allCadres, hierarchy, true);
  } else if (operator.level === 'Ranting') {
    // Mulai dari Ranting Operator
    html += renderRantingNode(operator.daerah, operator.cabang, operator.ranting, allCadres);
  }

  container.innerHTML = html;
}

// Fungsi merender node Daerah
function renderDaerahNode(daerahName, allCadres, hierarchy, startExpanded = false) {
  const dCount = allCadres.filter(c => c.daerah === daerahName && c.level === 'Daerah').length;
  const dTotal = allCadres.filter(c => c.daerah === daerahName).length;
  const cabangs = hierarchy[daerahName] ? Object.keys(hierarchy[daerahName]) : [];
  const hasChildren = cabangs.length > 0;
  
  return `
    <div class="tree-node node-level-daerah ${startExpanded ? 'expanded' : ''}" data-type="Daerah" data-daerah="${daerahName}" data-cabang="" data-ranting="">
      <div class="node-title">
        <span class="node-toggle-icon">${hasChildren ? (startExpanded ? '▼' : '▶') : '•'}</span>
        <span class="node-badge node-badge-pd">PD</span>
        <span class="node-name">PD IPM ${daerahName.replace("Kabupaten ", "").replace("Kota ", "")}</span>
        <span class="node-count-pill">${dCount} Daerah / ${dTotal} Total</span>
      </div>
      <div class="node-children" style="display: ${startExpanded ? 'block' : 'none'}">
        ${cabangs.map(cabang => renderCabangNode(daerahName, cabang, allCadres, hierarchy)).join('')}
      </div>
    </div>
  `;
}

// Fungsi merender node Cabang
function renderCabangNode(daerahName, cabangName, allCadres, hierarchy, startExpanded = false) {
  const cCount = allCadres.filter(c => c.daerah === daerahName && c.cabang === cabangName && c.level === 'Cabang').length;
  const cTotal = allCadres.filter(c => c.daerah === daerahName && c.cabang === cabangName).length;
  const rantings = hierarchy[daerahName]?.[cabangName] || [];
  const hasChildren = rantings.length > 0;

  return `
    <div class="tree-node node-level-cabang ${startExpanded ? 'expanded' : ''}" data-type="Cabang" data-daerah="${daerahName}" data-cabang="${cabangName}" data-ranting="">
      <div class="node-title">
        <span class="node-toggle-icon">${hasChildren ? (startExpanded ? '▼' : '▶') : '•'}</span>
        <span class="node-badge node-badge-pc">PC</span>
        <span class="node-name">PC IPM ${cabangName}</span>
        <span class="node-count-pill">${cCount} Cabang / ${cTotal} Total</span>
      </div>
      <div class="node-children" style="display: ${startExpanded ? 'block' : 'none'}">
        ${rantings.map(ranting => renderRantingNode(daerahName, cabangName, ranting, allCadres)).join('')}
      </div>
    </div>
  `;
}

// Fungsi merender node Ranting
function renderRantingNode(daerahName, cabangName, rantingName, allCadres) {
  const rCount = allCadres.filter(c => 
    c.daerah === daerahName && 
    c.cabang === cabangName && 
    c.ranting === rantingName
  ).length;

  return `
    <div class="tree-node node-level-ranting" data-type="Ranting" data-daerah="${daerahName}" data-cabang="${cabangName}" data-ranting="${rantingName}">
      <div class="node-title">
        <span class="node-toggle-icon">•</span>
        <span class="node-badge node-badge-pr">PR</span>
        <span class="node-name" title="${rantingName}">PR IPM ${rantingName.length > 25 ? rantingName.substring(0, 22) + '...' : rantingName}</span>
        <span class="node-count-pill">${rCount} Kader</span>
      </div>
    </div>
  `;
}

function initTreeClickHandlers(allCadres) {
  const nodes = document.querySelectorAll('.tree-node');

  nodes.forEach(node => {
    const titleEl = node.querySelector('.node-title');
    const toggleIcon = node.querySelector('.node-toggle-icon');
    const childrenContainer = node.querySelector('.node-children');

    titleEl.addEventListener('click', (e) => {
      // 1. Logika Expand/Collapse jika memiliki anak
      if (childrenContainer) {
        const isExpanded = node.classList.contains('expanded');
        if (isExpanded) {
          node.classList.remove('expanded');
          childrenContainer.style.display = 'none';
          if (toggleIcon.innerText === '▼') toggleIcon.innerText = '▶';
        } else {
          node.classList.add('expanded');
          childrenContainer.style.display = 'block';
          if (toggleIcon.innerText === '▶') toggleIcon.innerText = '▼';
        }
      }

      // Hentikan gelembung event agar tidak memicu klik pada simpul induk
      e.stopPropagation();

      // Hapus kelas terpilih (active-node) di pohon lain
      document.querySelectorAll('.node-title').forEach(t => t.classList.remove('active-node'));
      titleEl.classList.add('active-node');

      // 2. Logika Mengisi Detail Panel Kanan
      const type = node.getAttribute('data-type');
      const daerah = node.getAttribute('data-daerah');
      const cabang = node.getAttribute('data-cabang');
      const ranting = node.getAttribute('data-ranting');

      loadUnitMembers(type, daerah, cabang, ranting, allCadres);
    });
  });
}

function loadUnitMembers(type, daerah, cabang, ranting, allCadres) {
  const titleEl = document.getElementById('unit-detail-title');
  const subtitleEl = document.getElementById('unit-detail-subtitle');
  const container = document.getElementById('unit-cadres-container');

  let filtered = [];
  let unitTitle = '';
  let unitSubtitle = '';

  if (type === 'Wilayah') {
    filtered = allCadres.filter(c => c.level === 'Wilayah');
    unitTitle = 'PW IPM Provinsi Lampung';
    unitSubtitle = 'Daftar pengurus struktural tingkat Wilayah';
  } else if (type === 'Daerah') {
    filtered = allCadres.filter(c => c.daerah === daerah && c.level === 'Daerah');
    unitTitle = `PD IPM ${daerah}`;
    unitSubtitle = `Kader struktural di tingkat Daerah (tidak termasuk Cabang/Ranting)`;
  } else if (type === 'Cabang') {
    filtered = allCadres.filter(c => c.daerah === daerah && c.cabang === cabang && c.level === 'Cabang');
    unitTitle = `PC IPM ${cabang}`;
    unitSubtitle = `Kader struktural tingkat Cabang di Kecamatan ${cabang}`;
  } else if (type === 'Ranting') {
    filtered = allCadres.filter(c => c.daerah === daerah && c.cabang === cabang && c.ranting === ranting);
    unitTitle = `PR IPM ${ranting}`;
    unitSubtitle = `Kader di tingkat Ranting (Sekolah/Kelurahan)`;
  }

  titleEl.innerText = unitTitle;
  subtitleEl.innerText = unitSubtitle;

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-detail-state">
        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        <p>Belum ada data kader yang diinput khusus di tingkat struktural ini.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(item => {
    const formattedTraining = item.training.length === 0 
      ? 'Belum mengikuti pelatihan' 
      : item.training.join(', ');

    return `
      <div class="member-detail-card glass-card">
        <div class="member-card-main">
          <div class="member-card-avatar" style="background-color: ${item.gender === 'L' ? 'rgba(37, 99, 235, 0.15)' : 'rgba(236, 72, 153, 0.15)'}; color: ${item.gender === 'L' ? '#2563eb' : '#ec4899'}">
            ${item.name.charAt(0).toUpperCase()}
          </div>
          <div class="member-card-info">
            <h5>${item.name}</h5>
            <span class="member-pos">${item.position || 'Anggota'}</span>
            <span class="member-meta">NBA: ${item.id} | ${item.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</span>
          </div>
          <span class="status-pill status-${item.status === 'Aktif' ? 'aktif' : item.status === 'Alumni' ? 'alumni' : 'nonaktif'}" style="font-size: 10px; padding: 2px 8px;">
            ${item.status}
          </span>
        </div>
        <div class="member-card-footer">
          <div><strong>Pelatihan:</strong> ${formattedTraining}</div>
          <div style="margin-top: 3px;"><strong>No Hp:</strong> ${item.phone || '-'}</div>
        </div>
      </div>
    `;
  }).join('');
}
