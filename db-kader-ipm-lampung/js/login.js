import { loginUser } from './store.js';

export function renderLoginPage() {
  // Ganti seluruh body dengan halaman login fullscreen
  document.body.innerHTML = `
    <div class="login-page">
      <div class="login-bg-pattern"></div>
      
      <div class="login-card glass-card animate-fade-in">
        <div class="login-brand">
          <div class="login-logo-circle" style="background: transparent; box-shadow: none; border-radius: 0;">
            <img src="./logo-ipm.png" alt="Logo IPM" style="width: 100%; height: 100%; object-fit: contain;">
          </div>
          <h1>Database Kader IPM</h1>
          <p class="login-subtitle">Provinsi Lampung</p>
        </div>

        <form id="login-form" class="login-form" autocomplete="off">
          <div class="login-field">
            <label for="login-username">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Username
            </label>
            <input type="text" id="login-username" placeholder="Masukkan username..." required autofocus>
          </div>

          <div class="login-field">
            <label for="login-password">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              Password
            </label>
            <div class="password-input-wrapper">
              <input type="password" id="login-password" placeholder="Masukkan password..." required>
              <button type="button" class="toggle-password-btn" id="toggle-password" aria-label="Tampilkan password">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
            </div>
          </div>

          <div class="login-error-msg" id="login-error" style="display: none;">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            <span id="login-error-text">Username atau password salah.</span>
          </div>

          <button type="submit" class="btn btn-primary login-submit-btn shadow-glow" id="login-submit-btn">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
            Masuk ke Sistem
          </button>
        </form>

        <div class="login-footer">
          <p>Sistem Informasi Database Kader Terintegrasi</p>
          <p class="login-copy">PW IPM Lampung © 2026</p>
        </div>
      </div>

      <div class="login-info-floating animate-fade-in" style="animation-delay: 0.3s;">
        <div class="info-chip">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <span>Akun default: <strong>pw_lampung</strong> / <strong>pw2026</strong></span>
        </div>
      </div>
    </div>
  `;

  // Toggle password visibility
  const toggleBtn = document.getElementById('toggle-password');
  const passwordInput = document.getElementById('login-password');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const isPassword = passwordInput.type === 'password';
      passwordInput.type = isPassword ? 'text' : 'password';
      toggleBtn.innerHTML = isPassword
        ? `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    });
  }

  // Form submit handler
  const form = document.getElementById('login-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleLogin();
  });
}

function handleLogin() {
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const errorEl = document.getElementById('login-error');
  const errorText = document.getElementById('login-error-text');
  const submitBtn = document.getElementById('login-submit-btn');

  // Reset error
  errorEl.style.display = 'none';
  submitBtn.disabled = true;
  submitBtn.innerHTML = `
    <span class="login-spinner"></span>
    Memverifikasi...
  `;

  // Simulasikan delay untuk UX
  setTimeout(() => {
    try {
      loginUser(username, password);
      // Sukses — reload halaman untuk masuk ke dashboard
      window.location.reload();
    } catch (err) {
      errorText.textContent = err.message;
      errorEl.style.display = 'flex';
      errorEl.classList.remove('shake-anim');
      void errorEl.offsetWidth; // force reflow
      errorEl.classList.add('shake-anim');

      submitBtn.disabled = false;
      submitBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
        Masuk ke Sistem
      `;
    }
  }, 600);
}
