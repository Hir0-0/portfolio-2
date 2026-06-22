/* ============================================
   LOADING SCREEN
   ============================================ */

const LoadingScreen = {
  duration: 2000,
  startTime: null,
  audio: null,
  isMuted: false,
  progress: 0,

  init() {
    this.screen = document.getElementById('loading-screen');
    if (!this.screen) return;

    this.progressBar = this.screen.querySelector('.progress-bar');
    this.percentText = this.screen.querySelector('.progress-percent');
    this.soundBtn = this.screen.querySelector('.sound-toggle');

    this.setupAudio();
    this.setupSoundToggle();
    this.startTime = performance.now();
    this.animate();
  },

  setupAudio() {
    // Criar som sintético de disquete (fallback se arquivo não existir)
    this.audio = new Audio();
    this.audio.src = 'shared/assets/diskette.mp3';
    this.audio.volume = 0.15;
    this.audio.loop = true;

    // Fallback: gerar som sintético
    this.audio.addEventListener('error', () => {
      this.generateSyntheticSound();
    });

    // Tentar tocar (usuário precisa interagir primeiro em alguns navegadores)
    const tryPlay = () => {
      if (!this.isMuted) {
        this.audio.play().catch(() => {
          // Aguardar interação do usuário
        });
      }
    };

    document.addEventListener('click', tryPlay, { once: true });
    tryPlay();
  },

  generateSyntheticSound() {
    // Gerar som de disquete sintético usando Web Audio API
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();

      const playTick = () => {
        if (this.isMuted || this.progress >= 100) return;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(800 + Math.random() * 400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.05);

        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.05);

        setTimeout(playTick, 100 + Math.random() * 200);
      };

      playTick();
    } catch (e) {
      console.log('Web Audio API não disponível');
    }
  },

  setupSoundToggle() {
    if (!this.soundBtn) return;

    this.soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.isMuted = !this.isMuted;

      if (this.isMuted) {
        this.audio.pause();
        this.soundBtn.textContent = '[SOM: OFF]';
        this.soundBtn.style.opacity = '0.5';
      } else {
        this.audio.play().catch(() => {});
        this.soundBtn.textContent = '[SOM: ON]';
        this.soundBtn.style.opacity = '1';
      }
    });
  },

  animate() {
    const elapsed = performance.now() - this.startTime;
    this.progress = Math.min((elapsed / this.duration) * 100, 100);

    if (this.progressBar) {
      this.progressBar.style.width = this.progress + '%';
    }
    if (this.percentText) {
      this.percentText.textContent = Math.floor(this.progress) + '%';
    }

    if (this.progress < 100) {
      requestAnimationFrame(() => this.animate());
    } else {
      setTimeout(() => this.hide(), 300);
    }
  },

  hide() {
    if (this.audio) {
      this.audio.pause();
    }

    this.screen.classList.add('hidden');

    // Disparar evento de carregamento completo
    document.dispatchEvent(new CustomEvent('loadingComplete'));

    // Inicializar fundo após loading
    setTimeout(() => {
      if (window.BG2D) window.BG2D.init();
      if (window.BG3D) window.BG3D.init();
    }, 100);
  }
};

// Inicializar quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
  LoadingScreen.init();
});
