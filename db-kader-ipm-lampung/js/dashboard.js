import { getVisibleCadres, getLoggedInUser, getCadres } from './store.js';

export function renderDashboard(container) {
  const operator = getLoggedInUser();
  if (!operator) return;
  const cadres = getVisibleCadres(operator);
  
  // Hitung Metrik Utama
  const totalKader = cadres.length;
  const kaderAktif = cadres.filter(c => c.status === 'Aktif').length;
  const kaderAlumni = cadres.filter(c => c.status === 'Alumni').length;
  const totalLaki = cadres.filter(c => c.gender === 'L').length;
  const totalPerempuan = cadres.filter(c => c.gender === 'P').length;

  // Hitung Pelatihan (Lulusan)
  const tm1 = cadres.filter(c => c.training.includes('TM I')).length;
  const tm2 = cadres.filter(c => c.training.includes('TM II')).length;
  const tm3 = cadres.filter(c => c.training.includes('TM III')).length;
  const pf1 = cadres.filter(c => c.training.includes('Pelatihan Fasilitator 1')).length;
  const pf2 = cadres.filter(c => c.training.includes('Pelatihan Fasilitator 2')).length;

  // Data Persebaran per Daerah (untuk peta/daftar daerah)
  const allCadres = getCadres(); // Ambil semua untuk menghitung perbandingan
  const daerahList = [
    { name: "Kota Bandar Lampung", x: 190, y: 320, r: 25 },
    { name: "Kota Metro", x: 220, y: 240, r: 20 },
    { name: "Lampung Selatan", x: 280, y: 350, r: 35 },
    { name: "Lampung Tengah", x: 170, y: 200, r: 40 },
    { name: "Lampung Timur", x: 300, y: 220, r: 35 },
    { name: "Lampung Utara", x: 110, y: 140, r: 30 },
    { name: "Pringsewu", x: 130, y: 290, r: 22 },
    { name: "Pesawaran", x: 160, y: 340, r: 24 },
    { name: "Tanggamus", x: 80, y: 330, r: 30 },
    { name: "Way Kanan", x: 45, y: 70, r: 28 },
    { name: "Lampung Barat", x: 40, y: 160, r: 28 },
    { name: "Pesisir Barat", x: 20, y: 260, r: 26 },
    { name: "Tulang Bawang", x: 240, y: 100, r: 32 },
    { name: "Tulang Bawang Barat", x: 170, y: 100, r: 26 },
    { name: "Mesuji", x: 290, y: 40, r: 26 }
  ];

  // Hitung jumlah kader di masing-masing daerah
  const daerahData = daerahList.map(d => {
    // Jika operator di bawah daerah tertentu, batasi hanya melihat daerahnya
    const count = allCadres.filter(c => c.daerah === d.name).length;
    return { ...d, count };
  });

  // Susun HTML Dashboard
  container.innerHTML = `
    <div class="dashboard-header-block animate-fade-in">
      <div class="welcome-text">
        <h2>Dashboard Analitik</h2>
        <p>Memantau data kader IPM se-Provinsi Lampung. Operator Aktif: <strong style="color: ${operator.color}">${operator.name}</strong></p>
      </div>
      <div class="last-sync-badge">
        <span class="pulse-indicator"></span>
        Terhubung Terintegrasi
      </div>
    </div>

    <!-- Baris Metrik Utama -->
    <div class="metrics-grid animate-slide-up">
      <div class="metric-card glass-card">
        <div class="metric-icon total-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
        </div>
        <div class="metric-info">
          <h3>Total Kader</h3>
          <p class="metric-value">${totalKader}</p>
          <span class="metric-label">Dalam jangkauan operator</span>
        </div>
      </div>
      
      <div class="metric-card glass-card">
        <div class="metric-icon active-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
        </div>
        <div class="metric-info">
          <h3>Kader Aktif</h3>
          <p class="metric-value">${kaderAktif}</p>
          <span class="metric-label">${Math.round((kaderAktif / (totalKader || 1)) * 100)}% Tingkat Keaktifan</span>
        </div>
      </div>

      <div class="metric-card glass-card">
        <div class="metric-icon alumni-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"></path></svg>
        </div>
        <div class="metric-info">
          <h3>Alumni IPM</h3>
          <p class="metric-value">${kaderAlumni}</p>
          <span class="metric-label">Kader purna tugas</span>
        </div>
      </div>

      <div class="metric-card glass-card">
        <div class="metric-icon gender-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v8M8 12h8"></path></svg>
        </div>
        <div class="metric-info">
          <h3>Rasio Gender</h3>
          <p class="metric-value font-sm">${totalLaki} L / ${totalPerempuan} P</p>
          <span class="metric-label">Laki-laki vs Perempuan</span>
        </div>
      </div>
    </div>

    <div class="dashboard-charts-layout animate-slide-up">
      <!-- Peta Interaktif Lampung -->
      <div class="chart-box map-box glass-card">
        <div class="chart-header">
          <h3>Peta Sebaran Kader se-Lampung</h3>
          <p>Visualisasi geografis kader tingkat Daerah (Kabupaten/Kota)</p>
        </div>
        <div class="map-container">
          <svg id="lampung-svg-map" viewBox="0 0 380 400" width="100%" height="100%">
            <!-- Latar belakang laut estetik -->
            <rect width="380" height="400" fill="rgba(15, 23, 42, 0.05)" rx="16"></rect>
            
            <!-- Grid Koordinat Halus -->
            <g stroke="rgba(255,255,255,0.02)" stroke-width="1">
              <line x1="50" y1="0" x2="50" y2="400"></line>
              <line x1="100" y1="0" x2="100" y2="400"></line>
              <line x1="150" y1="0" x2="150" y2="400"></line>
              <line x1="200" y1="0" x2="200" y2="400"></line>
              <line x1="250" y1="0" x2="250" y2="400"></line>
              <line x1="300" y1="0" x2="300" y2="400"></line>
              <line x1="350" y1="0" x2="350" y2="400"></line>
              <line x1="0" y1="50" x2="380" y2="50"></line>
              <line x1="0" y1="100" x2="380" y2="100"></line>
              <line x1="0" y1="150" x2="380" y2="150"></line>
              <line x1="0" y1="200" x2="380" y2="200"></line>
              <line x1="0" y1="250" x2="380" y2="250"></line>
              <line x1="0" y1="300" x2="380" y2="300"></line>
              <line x1="0" y1="350" x2="380" y2="350"></line>
            </g>

            <!-- Penghubung jalur data (nodes connection) -->
            <g stroke="rgba(4, 120, 87, 0.15)" stroke-width="1.5" stroke-dasharray="4 2">
              <line x1="190" y1="320" x2="220" y2="240"></line>
              <line x1="190" y1="320" x2="280" y2="350"></line>
              <line x1="190" y1="320" x2="160" y2="340"></line>
              <line x1="190" y1="320" x2="130" y2="290"></line>
              <line x1="220" y1="240" x2="170" y2="200"></line>
              <line x1="220" y1="240" x2="300" y2="220"></line>
              <line x1="170" y1="200" x2="110" y2="140"></line>
              <line x1="110" y1="140" x2="45" y2="70"></line>
              <line x1="110" y1="140" x2="40" y2="160"></line>
              <line x1="40" y1="160" x2="20" y2="260"></line>
              <line x1="20" y1="260" x2="80" y2="330"></line>
              <line x1="170" y1="200" x2="170" y2="100"></line>
              <line x1="170" y1="100" x2="240" y2="100"></line>
              <line x1="170" y1="100" x2="290" y2="40"></line>
            </g>

            <!-- Menggambar Nodes Daerah Geometris -->
            ${daerahData.map(d => {
              const isActive = operator.level === 'Wilayah' || operator.daerah === d.name;
              const opacity = isActive ? 1 : 0.2;
              const fill = d.count > 10 ? 'var(--primary-glow)' : (d.count > 0 ? 'var(--primary-color)' : 'rgba(148, 163, 184, 0.1)');
              const stroke = isActive ? 'var(--primary-color)' : 'transparent';
              
              return `
                <g class="map-node" data-name="${d.name}" style="opacity: ${opacity}; cursor: ${isActive ? 'pointer' : 'default'}">
                  <circle cx="${d.x}" cy="${d.y}" r="${d.r}" fill="${fill}" stroke="${stroke}" stroke-width="2" class="node-circle"></circle>
                  <text x="${d.x}" y="${d.y + 4}" text-anchor="middle" font-size="10" font-weight="bold" fill="white" class="node-text">${d.count}</text>
                  <!-- Label daerah -->
                  <text x="${d.x}" y="${d.y - d.r - 5}" text-anchor="middle" font-size="9" fill="var(--text-secondary)" class="node-label">${d.name.replace("Kabupaten ", "").replace("Kota ", "")}</text>
                </g>
              `;
            }).join('')}
          </svg>
          <div class="map-tooltip" id="map-tooltip">Hover daerah untuk detail</div>
        </div>
      </div>

      <!-- Analitik Pelatihan & Status -->
      <div class="chart-box analytics-box glass-card">
        <div class="chart-header">
          <h3>Tingkat Pelatihan Kader</h3>
          <p>Jumlah kader berdasarkan jenjang pelatihan formal tertinggi</p>
        </div>
        
        <div class="donut-chart-container">
          <!-- SVG Donut Chart Kustom -->
          <div class="svg-donut-wrapper">
            <svg width="180" height="180" viewBox="0 0 42 42" class="donut">
              <circle class="donut-hole" cx="21" cy="21" r="15.91549430918954" fill="transparent"></circle>
              <circle class="donut-ring" cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="rgba(255,255,255,0.05)" stroke-width="3"></circle>
              
              <!-- Segment TM I, TM II, TM III, PF 1, PF 2 -->
              ${renderDonutSegments([tm1, tm2, tm3, pf1, pf2])}
            </svg>
            <div class="donut-center-text">
              <span class="donut-num">${tm1 + tm2 + tm3 + pf1 + pf2}</span>
              <span class="donut-lbl">Lulusan TM</span>
            </div>
          </div>
          
          <div class="chart-legend">
            <div class="legend-item"><span class="legend-dot tm1-dot"></span> TM I (Dasar) <strong class="val-r">${tm1}</strong></div>
            <div class="legend-item"><span class="legend-dot tm2-dot"></span> TM II (Madya) <strong class="val-r">${tm2}</strong></div>
            <div class="legend-item"><span class="legend-dot tm3-dot"></span> TM III (Lanjut) <strong class="val-r">${tm3}</strong></div>
            <div class="legend-item"><span class="legend-dot pf1-dot"></span> Pelatihan Fasilitator 1 <strong class="val-r">${pf1}</strong></div>
            <div class="legend-item"><span class="legend-dot pf2-dot"></span> Pelatihan Fasilitator 2 <strong class="val-r">${pf2}</strong></div>
          </div>
        </div>

        <hr class="chart-divider">

        <div class="chart-header" style="margin-top: 15px;">
          <h3>Status Kaderisasi</h3>
          <p>Persentase status aktivitas kader</p>
        </div>
        
        <div class="status-bars-container">
          ${renderProgressBar('Aktif', kaderAktif, totalKader, 'var(--primary-color)')}
          ${renderProgressBar('Alumni', kaderAlumni, totalKader, 'var(--accent-color)')}
          ${renderProgressBar('Tidak Aktif', totalKader - kaderAktif - kaderAlumni, totalKader, '#ef4444')}
        </div>
      </div>
    </div>

    <!-- Sesi Info Keterhubungan Tingkat -->
    <div class="info-banner glass-card animate-slide-up">
      <div class="banner-icon">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
      </div>
      <div class="banner-content">
        <h4>Arsitektur Database Terkoneksi (Ranting ➔ Cabang ➔ Daerah ➔ Wilayah)</h4>
        <p>Sistem database ini dirancang terhubung secara vertikal. Ketika operator tingkat **Pimpinan Ranting** melakukan input kader, data tersebut secara otomatis tersambung ke **Pimpinan Cabang** di wilayah kecamatannya, **Pimpinan Daerah** di kabupaten/kotanya, hingga dapat dimonitor langsung oleh **Pimpinan Wilayah** Lampung secara waktu nyata (Real-Time).</p>
      </div>
    </div>
  `;

  // Daftarkan Event Listener untuk interaktivitas Peta
  initMapEvents(daerahData, operator);
}

// Fungsi untuk menggambar segment lingkaran donut SVG
function renderDonutSegments(vals) {
  const total = vals.reduce((a, b) => a + b, 0);
  if (total === 0) return '';
  
  let currentOffset = 0;
  const colors = [
    '#f59e0b', // TM I (Amber)
    '#059669', // TM II (Emerald dark)
    '#3b82f6', // TM III (Blue)
    '#8b5cf6', // Pelatihan Fasilitator 1 (Violet)
    '#ec4899'  // Pelatihan Fasilitator 2 (Pink)
  ];
  const classes = ['donut-tm1', 'donut-tm2', 'donut-tm3', 'donut-pf1', 'donut-pf2'];
  
  return vals.map((v, i) => {
    if (v === 0) return '';
    const pct = (v / total) * 100;
    const strokeDash = `${pct} ${100 - pct}`;
    const strokeDashoffset = 100 - currentOffset + 25; // Mulai dari atas (+25)
    currentOffset += pct;
    
    return `
      <circle class="donut-segment ${classes[i]}" cx="21" cy="21" r="15.91549430918954" 
              fill="transparent" stroke="${colors[i]}" stroke-width="3.5" 
              stroke-dasharray="${strokeDash}" stroke-dashoffset="${strokeDashoffset}"></circle>
    `;
  }).join('');
}

// Menggambar Progress Bar Kustom
function renderProgressBar(label, value, total, color) {
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
  return `
    <div class="progress-item">
      <div class="progress-labels">
        <span class="p-label">${label}</span>
        <span class="p-val">${value} orang (${percentage}%)</span>
      </div>
      <div class="progress-track">
        <div class="progress-bar" style="width: ${percentage}%; background-color: ${color}"></div>
      </div>
    </div>
  `;
}

// Daftarkan Interaksi Peta
function initMapEvents(daerahData, activeOperator) {
  const nodes = document.querySelectorAll('.map-node');
  const tooltip = document.getElementById('map-tooltip');
  
  nodes.forEach(node => {
    const name = node.getAttribute('data-name');
    const data = daerahData.find(d => d.name === name);
    
    // Hanya izinkan klik jika operator adalah Wilayah, atau operator Daerah yang bersangkutan
    const isClickable = activeOperator.level === 'Wilayah' || activeOperator.daerah === name;

    node.addEventListener('mouseenter', (e) => {
      node.querySelector('.node-circle').style.transform = 'scale(1.15)';
      node.querySelector('.node-circle').style.filter = 'drop-shadow(0 0 8px var(--primary-glow))';
      
      tooltip.innerText = `${name}: ${data.count} Kader`;
      tooltip.style.opacity = 1;
    });

    node.addEventListener('mouseleave', () => {
      node.querySelector('.node-circle').style.transform = 'scale(1)';
      node.querySelector('.node-circle').style.filter = 'none';
      tooltip.style.opacity = 0.7;
      tooltip.innerText = `Hover daerah untuk detail`;
    });

    if (isClickable) {
      node.addEventListener('click', () => {
        // Arahkan ke tab Database dengan filter daerah aktif
        const dbTabBtn = document.querySelector('[data-tab="database"]');
        if (dbTabBtn) {
          dbTabBtn.click();
          
          // Set dropdown filter daerah
          setTimeout(() => {
            const filterDaerah = document.getElementById('filter-daerah');
            if (filterDaerah) {
              filterDaerah.value = name;
              filterDaerah.dispatchEvent(new Event('change'));
            }
          }, 100);
        }
      });
    }
  });
}
