import { initDatabase, getLoggedInUser, isLoggedIn, logoutUser } from './store.js';
import { renderLoginPage } from './login.js';
import { renderDashboard } from './dashboard.js';
import { renderCadreList } from './cadre-list.js';
import { renderCadreForm } from './cadre-form.js';
import { renderStructure } from './structure.js';
import { renderManageAccounts } from './manage-accounts.js';

// State Halaman Aktif (SPA)
let currentTab = 'dashboard';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Inisialisasi Database Lokal & Akun
  initDatabase();

  // 2. Cek Session Login
  if (!isLoggedIn()) {
    renderLoginPage();
    return;
  }

  // 3. User sudah login — tampilkan dashboard
  showDashboard();
});

function showDashboard() {
  const appWrapper = document.getElementById('app-wrapper');
  if (appWrapper) appWrapper.style.display = 'flex';

  // Setup header info user
  updateUserHeader();

  // Setup navigasi tab
  initTabNavigation();

  // Setup tema
  initThemeToggle();

  // Setup sidebar mobile
  initSidebarMobile();

  // Setup tombol logout
  initLogout();

  // Sembunyikan tab "Kelola Operator" jika PR
  const user = getLoggedInUser();
  if (user && user.level === 'Ranting') {
    const manageNav = document.getElementById('nav-manage-accounts');
    if (manageNav) manageNav.style.display = 'none';
  }

  // Render tab pertama
  renderCurrentTab();

  // Dengarkan perubahan database
  window.addEventListener('ipm_database_changed', () => {
    renderCurrentTab();
  });

  window.addEventListener('ipm_accounts_changed', () => {
    if (currentTab === 'manage-accounts') {
      renderCurrentTab();
    }
  });
}

function updateUserHeader() {
  const user = getLoggedInUser();
  if (!user) return;

  const nameEl = document.getElementById('session-user-name');
  const indicator = document.getElementById('active-operator-badge');
  const levelIndicator = document.getElementById('active-level-indicator');

  if (nameEl) {
    nameEl.textContent = user.name;
  }

  if (indicator) {
    indicator.innerText = user.name;
    indicator.style.borderColor = user.color;
    indicator.style.color = user.color;
  }

  if (levelIndicator) {
    const levelLabels = { 'Wilayah': 'PW', 'Daerah': 'PD', 'Cabang': 'PC', 'Ranting': 'PR' };
    levelIndicator.innerText = `${levelLabels[user.level] || ''} - ${user.level}`;
    levelIndicator.style.backgroundColor = `${user.color}15`;
    levelIndicator.style.color = user.color;
  }
}

// Mengelola perpidahan halaman SPA via Tab
function initTabNavigation() {
  const tabButtons = document.querySelectorAll('[data-tab]');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTab = btn.getAttribute('data-tab');
      renderCurrentTab();

      // Tutup sidebar jika dalam tampilan mobile drawer
      const sidebar = document.getElementById('app-sidebar');
      if (sidebar.classList.contains('mobile-open')) {
        sidebar.classList.remove('mobile-open');
      }
    });
  });
}

// Me-render tab yang aktif
function renderCurrentTab() {
  const mainArea = document.getElementById('main-content-area');
  if (!mainArea) return;

  mainArea.innerHTML = '<div class="loader-placeholder">Memuat data...</div>';

  setTimeout(() => {
    switch (currentTab) {
      case 'dashboard':
        renderDashboard(mainArea);
        break;
      case 'database':
        renderCadreList(mainArea);
        break;
      case 'form':
        renderCadreForm(mainArea);
        break;
      case 'structure':
        renderStructure(mainArea);
        break;
      case 'manage-accounts':
        renderManageAccounts(mainArea);
        break;
      case 'about':
        renderAboutPage(mainArea);
        break;
      default:
        mainArea.innerHTML = `<h2>Halaman tidak ditemukan</h2>`;
    }
  }, 100);
}

// Render halaman Informasi / About
function renderAboutPage(container) {
  container.innerHTML = `
    <div class="about-page-container animate-fade-in" style="max-width: 800px; margin: 0 auto; padding-bottom: 40px;">
      <div class="about-header text-center" style="margin-bottom: 40px;">
        <div style="font-size: 50px; margin-bottom: 15px;">📊</div>
        <h2>Informasi Sistem Database Kader</h2>
        <p>Pedoman Penggunaan dan Penjelasan Teknis Aplikasi Pengaderan IPM Lampung</p>
      </div>

      <!-- Panduan Pimpinan -->
      <div class="glass-card section-card" style="margin-bottom: 25px;">
        <h4>1. Sistem Login Multi-Operator</h4>
        <p>Setiap tingkat pimpinan memiliki akun login tersendiri. Akun dibuat secara berjenjang oleh pimpinan di atasnya:</p>
        
        <div class="hierarchy-flow-diagram" style="margin: 20px 0; padding: 15px; background: rgba(255,255,255,0.02); border-radius: 8px;">
          <div class="flow-step" style="border-color: #10b981;">
            <strong>Pimpinan Wilayah (PW) — ALL ACCESS</strong>
            <span>Super Admin. Bisa melihat & mengelola SEMUA data. Membuat akun PD.</span>
          </div>
          <div class="flow-arrow">▼ membuat akun</div>
          <div class="flow-step">
            <strong>Pimpinan Daerah (PD)</strong>
            <span>Menginput kader di daerahnya. Membuat akun PC di bawahnya.</span>
          </div>
          <div class="flow-arrow">▼ membuat akun</div>
          <div class="flow-step">
            <strong>Pimpinan Cabang (PC)</strong>
            <span>Menginput kader di cabangnya. Membuat akun PR di bawahnya.</span>
          </div>
          <div class="flow-arrow">▼ membuat akun</div>
          <div class="flow-step">
            <strong>Pimpinan Ranting (PR)</strong>
            <span>Menginput kader di rantingnya saja. Tidak bisa membuat akun.</span>
          </div>
        </div>
      </div>

      <!-- Penjelasan Pelatihan -->
      <div class="glass-card section-card" style="margin-bottom: 25px;">
        <h4>2. Jenjang Pengaderan Formal IPM</h4>
        <p>IPM memiliki sistem pengaderan formal terstandarisasi yang dicatat dalam database ini:</p>
        
        <table class="info-table" style="width: 100%; border-collapse: collapse; margin-top: 15px;">
          <thead>
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.1); text-align: left;">
              <th style="padding: 10px;">Pelatihan</th>
              <th style="padding: 10px;">Deskripsi Singkat</th>
              <th style="padding: 10px;">Penyelenggara Utama</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
              <td style="padding: 10px;"><span class="training-badge tm-tmi">TM I</span></td>
              <td style="padding: 10px;">Taruna Melati I (Pengaderan tingkat dasar untuk anggota Ranting)</td>
              <td style="padding: 10px;">Pimpinan Cabang (PC)</td>
            </tr>
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
              <td style="padding: 10px;"><span class="training-badge tm-tmii">TM II</span></td>
              <td style="padding: 10px;">Taruna Melati II (Pengaderan tingkat menengah)</td>
              <td style="padding: 10px;">Pimpinan Daerah (PD)</td>
            </tr>
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
              <td style="padding: 10px;"><span class="training-badge tm-tmiii">TM III</span></td>
              <td style="padding: 10px;">Taruna Melati III (Pengaderan tingkat lanjut provinsi)</td>
              <td style="padding: 10px;">Pimpinan Wilayah (PW)</td>
            </tr>
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
              <td style="padding: 10px;"><span class="training-badge tm-pelatihanfasilitator1">Pelatihan Fasilitator 1</span></td>
              <td style="padding: 10px;">Pelatihan Fasilitator 1 (Membentuk instruktur TM I)</td>
              <td style="padding: 10px;">Pimpinan Daerah (PD)</td>
            </tr>
            <tr>
              <td style="padding: 10px;"><span class="training-badge tm-pelatihanfasilitator2">Pelatihan Fasilitator 2</span></td>
              <td style="padding: 10px;">Pelatihan Fasilitator 2 (Membentuk instruktur TM II)</td>
              <td style="padding: 10px;">Pimpinan Wilayah (PW)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Panduan Penyimpanan -->
      <div class="glass-card section-card">
        <h4>3. Teknologi & Keamanan Data</h4>
        <p>Aplikasi ini dibangun menggunakan arsitektur frontend murni modern:</p>
        <ul style="margin-top: 10px; padding-left: 20px; line-height: 1.8; color: var(--text-secondary);">
          <li><strong>Penyimpanan Lokal:</strong> Data disimpan menggunakan teknologi HTML5 <code style="color: var(--accent-color);">localStorage</code> di peramban Anda. Data tidak akan hilang saat halaman dimuat ulang.</li>
          <li><strong>Autentikasi Login:</strong> Setiap operator memiliki akun login dengan username & password sendiri. Session tersimpan hingga logout.</li>
          <li><strong>Hierarki Berjenjang:</strong> PW membuat akun PD → PD membuat akun PC → PC membuat akun PR.</li>
          <li><strong>PW ALL ACCESS:</strong> Pimpinan Wilayah memiliki akses penuh ke seluruh data dan fitur.</li>
        </ul>
      </div>
    </div>
  `;
}

// Mengelola Tema Gelap/Terang
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  if (!toggleBtn) return;

  const currentTheme = localStorage.getItem('ipm_theme') || 'dark';

  if (currentTheme === 'light') {
    document.body.classList.add('light-theme');
    updateThemeButtonIcon('light');
  } else {
    document.body.classList.remove('light-theme');
    updateThemeButtonIcon('dark');
  }

  toggleBtn.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('light-theme');
    const newTheme = isLight ? 'light' : 'dark';
    localStorage.setItem('ipm_theme', newTheme);
    updateThemeButtonIcon(newTheme);
  });
}

function updateThemeButtonIcon(theme) {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  if (!toggleBtn) return;

  if (theme === 'light') {
    toggleBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
    `;
  } else {
    toggleBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
    `;
  }
}

// Mengelola Sidebar Drawer di Mobile
function initSidebarMobile() {
  const sidebar = document.getElementById('app-sidebar');
  const toggleBtn = document.getElementById('mobile-sidebar-toggle');

  if (!toggleBtn || !sidebar) return;

  toggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('mobile-open');
  });

  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768) {
      if (!sidebar.contains(e.target) && e.target !== toggleBtn && !toggleBtn.contains(e.target)) {
        sidebar.classList.remove('mobile-open');
      }
    }
  });
}

// Mengelola Logout
function initLogout() {
  const logoutBtn = document.getElementById('logout-btn');
  if (!logoutBtn) return;

  logoutBtn.addEventListener('click', () => {
    if (confirm('Apakah Anda yakin ingin keluar dari sistem?')) {
      logoutUser();
      window.location.reload();
    }
  });
}
