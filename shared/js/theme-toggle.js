/* ============================================
   THEME TOGGLE - Claro / Escuro
   ============================================ */

const ThemeToggle = {
  init() {
    this.btn = document.getElementById('theme-toggle');
    this.loadPreference();
    this.bindEvents();
  },

  loadPreference() {
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    this.setTheme(theme);
  },

  bindEvents() {
    if (this.btn) {
      this.btn.addEventListener('click', () => this.toggle());
    }

    // Ouvir mudanças do sistema
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem('theme')) {
        this.setTheme(e.matches ? 'dark' : 'light');
      }
    });
  },

  toggle() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    this.setTheme(next);
  },

  setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);

    // Atualizar texto do botão
    if (this.btn) {
      this.btn.textContent = theme === 'dark' ? '[LIGHT]' : '[DARK]';
    }

    // Atualizar fundo 3D se ativo
    if (window.BG3D && window.BG3D.scene) {
      window.BG3D.scene.background = new THREE.Color(
        theme === 'dark' ? 0x111111 : 0xF2E8D5
      );
    }

    // Disparar evento
    document.dispatchEvent(new CustomEvent('themeChange', { detail: { theme } }));
  }
};

window.ThemeToggle = ThemeToggle;

document.addEventListener('DOMContentLoaded', () => {
  ThemeToggle.init();
});
