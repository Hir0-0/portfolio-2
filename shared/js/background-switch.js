/* ============================================
   BACKGROUND SWITCH - 2D / 3D Toggle
   ============================================ */

const BGSwitch = {
  init() {
    this.container = document.getElementById('bg-switch');
    if (!this.container) return;

    this.btn2d = this.container.querySelector('[data-mode="2d"]');
    this.btn3d = this.container.querySelector('[data-mode="3d"]');

    this.loadPreference();
    this.bindEvents();
  },

  loadPreference() {
    const mode = localStorage.getItem('bgMode') || '2d';
    this.setMode(mode);
  },

  bindEvents() {
    if (this.btn2d) {
      this.btn2d.addEventListener('click', () => this.setMode('2d'));
    }
    if (this.btn3d) {
      this.btn3d.addEventListener('click', () => this.setMode('3d'));
    }
  },

  setMode(mode) {
    localStorage.setItem('bgMode', mode);

    // Atualizar botões
    if (this.btn2d) this.btn2d.classList.toggle('active', mode === '2d');
    if (this.btn3d) this.btn3d.classList.toggle('active', mode === '3d');

    // Atualizar fundos
    if (mode === '2d') {
      if (window.BG3D) window.BG3D.stop();
      if (window.BG2D) window.BG2D.start();
    } else {
      if (window.BG2D) window.BG2D.stop();
      if (window.BG3D) window.BG3D.start();
    }
  }
};

window.BGSwitch = BGSwitch;

document.addEventListener('DOMContentLoaded', () => {
  BGSwitch.init();
});
