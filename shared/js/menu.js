/* ============================================
   MENU - Navegação desktop e mobile
   ============================================ */

const Menu = {
  init() {
    this.mobileBtn = document.getElementById('mobile-menu-btn');
    this.mobileNav = document.getElementById('mobile-nav');
    this.header = document.querySelector('.site-header');

    this.bindEvents();
    this.highlightCurrentPage();
    this.handleScroll();
  },

  bindEvents() {
    if (this.mobileBtn) {
      this.mobileBtn.addEventListener('click', () => this.toggleMobile());
    }

    // Fechar menu ao clicar em link
    document.querySelectorAll('.mobile-nav .nav-link').forEach(link => {
      link.addEventListener('click', () => this.closeMobile());
    });

    // Fechar ao clicar fora
    document.addEventListener('click', (e) => {
      if (this.mobileNav?.classList.contains('open') && 
          !this.mobileNav.contains(e.target) && 
          !this.mobileBtn.contains(e.target)) {
        this.closeMobile();
      }
    });

    // Scroll handler
    window.addEventListener('scroll', Utils.throttle(() => this.handleScroll(), 100));
  },

  toggleMobile() {
    this.mobileNav.classList.toggle('open');
    this.mobileBtn.textContent = this.mobileNav.classList.contains('open') ? '✕' : '☰';
  },

  closeMobile() {
    this.mobileNav.classList.remove('open');
    this.mobileBtn.textContent = '☰';
  },

  highlightCurrentPage() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
      if (link.getAttribute('href') === currentPage) {
        link.classList.add('active');
      }
    });
  },

  handleScroll() {
    if (window.scrollY > 50) {
      this.header?.classList.add('scrolled');
    } else {
      this.header?.classList.remove('scrolled');
    }
  }
};

window.Menu = Menu;

document.addEventListener('DOMContentLoaded', () => {
  Menu.init();
});
