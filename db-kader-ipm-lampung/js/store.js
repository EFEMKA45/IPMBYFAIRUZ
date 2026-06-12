import { INITIAL_CADRES, DAERAH_LIST } from './mock-data.js';

// ============================================================================
// KEYS PENYIMPANAN LOCALSTORAGE
// ============================================================================
const STORAGE_KEY_CADRES = 'ipm_kader_db';
const STORAGE_KEY_ACCOUNTS = 'ipm_accounts';
const STORAGE_KEY_SESSION = 'ipm_session';

// ============================================================================
// AKUN DEFAULT (Super Admin PW)
// ============================================================================
const DEFAULT_ACCOUNTS = [
  {
    username: 'pw_lampung',
    password: 'pw2026',
    name: 'Admin PW IPM Lampung',
    level: 'Wilayah',
    daerah: '',
    cabang: '',
    ranting: '',
    color: '#10b981',
    createdBy: 'system'
  }
];

// ============================================================================
// INISIALISASI DATABASE & AKUN
// ============================================================================
export function initDatabase() {
  if (!localStorage.getItem(STORAGE_KEY_CADRES)) {
    localStorage.setItem(STORAGE_KEY_CADRES, JSON.stringify(INITIAL_CADRES));
  }
  if (!localStorage.getItem(STORAGE_KEY_ACCOUNTS)) {
    localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(DEFAULT_ACCOUNTS));
  }
}

// ============================================================================
// MANAJEMEN AKUN OPERATOR
// ============================================================================

// Ambil semua akun
export function getAccounts() {
  const data = localStorage.getItem(STORAGE_KEY_ACCOUNTS);
  return data ? JSON.parse(data) : DEFAULT_ACCOUNTS;
}

// ============================================================================
// HIERARKI DINAMIS — Dibangun dari akun operator yang terdaftar
// ============================================================================

// Membangun hierarki {daerah: {cabang: [ranting]}} secara otomatis
// dari data akun PC dan PR yang sudah dibuat
export function getDynamicHierarchy() {
  const accounts = getAccounts();
  const hierarchy = {};

  // Inisialisasi semua 15 daerah (tetap)
  DAERAH_LIST.forEach(d => {
    hierarchy[d] = {};
  });

  // Tambahkan cabang dari akun PC
  accounts.filter(a => a.level === 'Cabang').forEach(a => {
    if (hierarchy[a.daerah] && a.cabang) {
      if (!hierarchy[a.daerah][a.cabang]) {
        hierarchy[a.daerah][a.cabang] = [];
      }
    }
  });

  // Tambahkan ranting dari akun PR
  accounts.filter(a => a.level === 'Ranting').forEach(a => {
    if (hierarchy[a.daerah] && a.cabang && a.ranting) {
      // Pastikan cabangnya ada dulu
      if (!hierarchy[a.daerah][a.cabang]) {
        hierarchy[a.daerah][a.cabang] = [];
      }
      if (!hierarchy[a.daerah][a.cabang].includes(a.ranting)) {
        hierarchy[a.daerah][a.cabang].push(a.ranting);
      }
    }
  });

  return hierarchy;
}

// Ekspor daftar daerah statis
export { DAERAH_LIST };

// Simpan akun
function saveAccounts(accounts) {
  localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(accounts));
}

// Buat akun baru
export function createAccount({ username, password, name, level, daerah, cabang, ranting }) {
  const accounts = getAccounts();

  // Cek username unik
  if (accounts.find(a => a.username === username)) {
    throw new Error(`Username "${username}" sudah digunakan. Pilih username lain.`);
  }

  // Validasi field wajib
  if (!username || !password || !name || !level) {
    throw new Error('Semua field wajib harus diisi.');
  }

  if (username.length < 3) {
    throw new Error('Username minimal 3 karakter.');
  }

  if (password.length < 4) {
    throw new Error('Password minimal 4 karakter.');
  }

  // Tentukan warna berdasarkan level
  const colorMap = {
    'Wilayah': '#10b981',
    'Daerah': '#d97706',
    'Cabang': '#2563eb',
    'Ranting': '#7c3aed'
  };

  const loggedIn = getLoggedInUser();

  const newAccount = {
    username,
    password,
    name,
    level,
    daerah: daerah || '',
    cabang: cabang || '',
    ranting: ranting || '',
    color: colorMap[level] || '#10b981',
    createdBy: loggedIn ? loggedIn.username : 'system',
    createdAt: new Date().toISOString()
  };

  accounts.push(newAccount);
  saveAccounts(accounts);
  window.dispatchEvent(new CustomEvent('ipm_accounts_changed'));
  return newAccount;
}

// Hapus akun
export function deleteAccount(username) {
  const accounts = getAccounts();
  const index = accounts.findIndex(a => a.username === username);

  if (index === -1) {
    throw new Error('Akun tidak ditemukan.');
  }

  // Tidak boleh hapus akun PW default
  if (username === 'pw_lampung') {
    throw new Error('Akun Super Admin PW tidak boleh dihapus.');
  }

  accounts.splice(index, 1);
  saveAccounts(accounts);
  window.dispatchEvent(new CustomEvent('ipm_accounts_changed'));
  return true;
}

// Dapatkan akun yang boleh dikelola oleh operator yang login
export function getManageableAccounts(operator) {
  const accounts = getAccounts();

  if (operator.level === 'Wilayah') {
    // PW ALL ACCESS: bisa lihat semua akun di bawahnya
    return accounts.filter(a => a.level !== 'Wilayah');
  } else if (operator.level === 'Daerah') {
    // PD melihat akun PC & PR di daerahnya
    return accounts.filter(a =>
      (a.level === 'Cabang' || a.level === 'Ranting') &&
      a.daerah === operator.daerah
    );
  } else if (operator.level === 'Cabang') {
    // PC melihat akun PR di cabangnya
    return accounts.filter(a =>
      a.level === 'Ranting' &&
      a.daerah === operator.daerah &&
      a.cabang === operator.cabang
    );
  }

  // PR tidak bisa kelola akun siapapun
  return [];
}

// Level yang bisa dibuat oleh operator
export function getCreatableLevels(operator) {
  if (operator.level === 'Wilayah') return ['Daerah', 'Cabang', 'Ranting'];
  if (operator.level === 'Daerah') return ['Cabang', 'Ranting'];
  if (operator.level === 'Cabang') return ['Ranting'];
  return [];
}

// ============================================================================
// AUTENTIKASI & SESSION
// ============================================================================

// Login user
export function loginUser(username, password) {
  const accounts = getAccounts();
  const account = accounts.find(a => a.username === username && a.password === password);

  if (!account) {
    throw new Error('Username atau password salah.');
  }

  // Simpan session (tanpa password)
  const session = {
    username: account.username,
    name: account.name,
    level: account.level,
    daerah: account.daerah,
    cabang: account.cabang,
    ranting: account.ranting,
    color: account.color,
    loginAt: new Date().toISOString()
  };

  localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(session));
  window.dispatchEvent(new CustomEvent('ipm_session_changed'));
  return session;
}

// Logout user
export function logoutUser() {
  localStorage.removeItem(STORAGE_KEY_SESSION);
  window.dispatchEvent(new CustomEvent('ipm_session_changed'));
}

// Ambil user yang sedang login
export function getLoggedInUser() {
  const data = localStorage.getItem(STORAGE_KEY_SESSION);
  if (!data) return null;
  return JSON.parse(data);
}

// Cek apakah user sudah login
export function isLoggedIn() {
  return !!localStorage.getItem(STORAGE_KEY_SESSION);
}

// Backward compatibility: getActiveOperator sekarang = getLoggedInUser
export function getActiveOperator() {
  return getLoggedInUser();
}

// ============================================================================
// MANAJEMEN DATA KADER (CRUD)
// ============================================================================

// Mengambil seluruh data kader dari local storage dan melakukan migrasi data lama jika diperlukan
export function getCadres() {
  initDatabase();
  let cadres = JSON.parse(localStorage.getItem(STORAGE_KEY_CADRES)) || [];
  
  // Migrasi data lama (LID/LIM) ke nama baru (Pelatihan Fasilitator 1/2)
  let needsSave = false;
  cadres = cadres.map(c => {
    if (c && c.training && Array.isArray(c.training)) {
      const newTraining = c.training.map(t => {
        const tLower = typeof t === 'string' ? t.toLowerCase().trim() : '';
        if (tLower === 'lid' || tLower === 'latihan instruktur dasar' || tLower === 'instruktur dasar' || tLower.includes('lid (') || tLower.includes('(instruktur dasar)')) {
          needsSave = true;
          return 'Pelatihan Fasilitator 1';
        }
        if (tLower === 'lim' || tLower === 'latihan instruktur madya' || tLower === 'instruktur madya' || tLower.includes('lim (') || tLower.includes('(instruktur madya)')) {
          needsSave = true;
          return 'Pelatihan Fasilitator 2';
        }
        return t;
      });
      // Menghilangkan duplikasi
      const uniqueTraining = [...new Set(newTraining)];
      if (uniqueTraining.length !== c.training.length || needsSave) {
        needsSave = true;
        return { ...c, training: uniqueTraining };
      }
    }
    return c;
  });

  if (needsSave) {
    localStorage.setItem(STORAGE_KEY_CADRES, JSON.stringify(cadres));
  }

  return cadres;
}

// Menyimpan data kader ke local storage
export function saveCadres(cadres) {
  localStorage.setItem(STORAGE_KEY_CADRES, JSON.stringify(cadres));
  window.dispatchEvent(new CustomEvent('ipm_database_changed'));
}

// Mendapatkan data kader yang BOLEH dilihat oleh operator yang aktif
export function getVisibleCadres(operator) {
  const allCadres = getCadres();
  if (!operator) return [];

  if (operator.level === 'Wilayah') {
    return allCadres; // PW ALL ACCESS
  } else if (operator.level === 'Daerah') {
    return allCadres.filter(c => c.daerah === operator.daerah);
  } else if (operator.level === 'Cabang') {
    return allCadres.filter(c => c.daerah === operator.daerah && c.cabang === operator.cabang);
  } else if (operator.level === 'Ranting') {
    return allCadres.filter(c =>
      c.daerah === operator.daerah &&
      c.cabang === operator.cabang &&
      c.ranting === operator.ranting
    );
  }
  return [];
}

// Cek wewenang modifikasi — PW ALL ACCESS
export function canModify(operator, cadreDaerah, cadreCabang, cadreRanting) {
  if (!operator) return false;

  if (operator.level === 'Wilayah') {
    return true; // PW ALL ACCESS
  }

  if (operator.level === 'Daerah') {
    return operator.daerah === cadreDaerah;
  }

  if (operator.level === 'Cabang') {
    return operator.daerah === cadreDaerah && operator.cabang === cadreCabang;
  }

  if (operator.level === 'Ranting') {
    return operator.daerah === cadreDaerah && operator.cabang === cadreCabang && operator.ranting === cadreRanting;
  }

  return false;
}

// Cek wewenang edit kader
export function canModifyCadre(operator, cadre) {
  return canModify(operator, cadre.daerah, cadre.cabang, cadre.ranting);
}

// Menambah kader baru dengan NBA manual
export function addCadre(cadreData) {
  const operator = getLoggedInUser();

  if (!operator) {
    throw new Error("Anda harus login terlebih dahulu.");
  }

  if (!canModify(operator, cadreData.daerah, cadreData.cabang, cadreData.ranting)) {
    throw new Error("Anda tidak memiliki wewenang untuk menambahkan data pada tingkat kepemimpinan ini.");
  }

  const cadres = getCadres();
  
  const nba = cadreData.id ? cadreData.id.trim() : '';
  if (!nba) {
    throw new Error("Nomor Buku Anggota (NBA) wajib diisi.");
  }

  // Cek keunikan NBA (case-insensitive)
  if (cadres.some(c => c.id.toLowerCase() === nba.toLowerCase())) {
    throw new Error(`NBA "${nba}" sudah terdaftar di database. Gunakan nomor lain.`);
  }

  const newCadre = {
    ...cadreData,
    id: nba,
    dateJoined: cadreData.dateJoined || new Date().toISOString().split('T')[0]
  };

  cadres.push(newCadre);
  saveCadres(cadres);
  return newCadre;
}

// Mengedit data kader
export function updateCadre(cadreId, updatedData) {
  const operator = getLoggedInUser();
  if (!operator) throw new Error("Anda harus login terlebih dahulu.");

  const cadres = getCadres();
  const index = cadres.findIndex(c => c.id === cadreId);

  if (index === -1) {
    throw new Error("Kader tidak ditemukan.");
  }

  const originalCadre = cadres[index];

  if (!canModifyCadre(operator, originalCadre)) {
    throw new Error("Anda tidak memiliki wewenang untuk mengubah data kader ini.");
  }
  if (!canModify(operator, updatedData.daerah, updatedData.cabang, updatedData.ranting)) {
    throw new Error("Anda tidak memiliki wewenang untuk memindahkan kader ke tingkat kepemimpinan ini.");
  }

  const newNba = updatedData.id ? updatedData.id.trim() : '';
  if (!newNba) {
    throw new Error("Nomor Buku Anggota (NBA) wajib diisi.");
  }

  // Cek jika NBA diubah dan bertabrakan dengan kader lain
  if (newNba.toLowerCase() !== cadreId.toLowerCase()) {
    if (cadres.some((c, idx) => idx !== index && c.id.toLowerCase() === newNba.toLowerCase())) {
      throw new Error(`NBA "${newNba}" sudah terdaftar di database. Gunakan nomor lain.`);
    }
  }

  cadres[index] = {
    ...originalCadre,
    ...updatedData,
    id: newNba
  };

  saveCadres(cadres);
  return cadres[index];
}

// Menghapus data kader
export function deleteCadre(cadreId) {
  const operator = getLoggedInUser();
  if (!operator) throw new Error("Anda harus login terlebih dahulu.");

  const cadres = getCadres();
  const index = cadres.findIndex(c => c.id === cadreId);

  if (index === -1) {
    throw new Error("Kader tidak ditemukan.");
  }

  const cadre = cadres[index];

  if (!canModifyCadre(operator, cadre)) {
    throw new Error("Anda tidak memiliki wewenang untuk menghapus data kader ini.");
  }

  cadres.splice(index, 1);
  saveCadres(cadres);
  return true;
}
