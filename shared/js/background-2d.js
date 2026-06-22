/* ============================================
   BACKGROUND 2D - Formas geométricas construtivistas
   ============================================ */

const BG2D = {
  canvas: null,
  ctx: null,
  width: 0,
  height: 0,
  mouseX: 0,
  mouseY: 0,
  shapes: [],
  isActive: false,
  animationId: null,

  init() {
    if (Utils.isMobile()) return; // Desativar em mobile

    this.canvas = document.getElementById('bg-canvas');
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.resize();
    this.createShapes();
    this.bindEvents();

    const mode = localStorage.getItem('bgMode') || '2d';
    if (mode === '2d') {
      this.start();
    }
  },

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
  },

  createShapes() {
    this.shapes = [];
    const count = Utils.isMobile() ? 15 : 30;

    for (let i = 0; i < count; i++) {
      this.shapes.push(this.createShape());
    }
  },

  createShape() {
    const types = ['circle', 'rect', 'line', 'triangle'];
    const type = types[Utils.randomInt(0, types.length - 1)];

    return {
      type,
      x: Utils.random(0, this.width),
      y: Utils.random(0, this.height),
      size: Utils.random(20, 100),
      speedX: Utils.random(-0.5, 0.5),
      speedY: Utils.random(-0.5, 0.5),
      rotation: Utils.random(0, Math.PI * 2),
      rotationSpeed: Utils.random(-0.01, 0.01),
      opacity: Utils.random(0.05, 0.2),
      color: this.getRandomColor(),
      lineWidth: Utils.random(1, 3)
    };
  },

  getRandomColor() {
    const colors = ['#54D930', '#04B2D9', '#05AFF2', '#F2A03D', '#F25430', '#F2E8D5'];
    return colors[Utils.randomInt(0, colors.length - 1)];
  },

  bindEvents() {
    window.addEventListener('resize', Utils.debounce(() => {
      this.resize();
      this.createShapes();
    }, 250));

    window.addEventListener('mousemove', Utils.throttle((e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    }, 16));
  },

  start() {
    if (this.isActive) return;
    this.isActive = true;
    this.animate();
  },

  stop() {
    this.isActive = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    this.ctx.clearRect(0, 0, this.width, this.height);
  },

  animate() {
    if (!this.isActive) return;

    this.ctx.clearRect(0, 0, this.width, this.height);

    // Fundo sutil
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    this.ctx.fillStyle = isDark ? '#111111' : '#F2E8D5';
    this.ctx.fillRect(0, 0, this.width, this.height);

    this.shapes.forEach(shape => {
      this.updateShape(shape);
      this.drawShape(shape);
    });

    this.animationId = requestAnimationFrame(() => this.animate());
  },

  updateShape(shape) {
    // Movimento base
    shape.x += shape.speedX;
    shape.y += shape.speedY;
    shape.rotation += shape.rotationSpeed;

    // Reação ao mouse
    const dx = this.mouseX - shape.x;
    const dy = this.mouseY - shape.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 200) {
      const force = (200 - dist) / 200;
      shape.x -= dx * force * 0.02;
      shape.y -= dy * force * 0.02;
    }

    // Wrap around
    if (shape.x < -100) shape.x = this.width + 100;
    if (shape.x > this.width + 100) shape.x = -100;
    if (shape.y < -100) shape.y = this.height + 100;
    if (shape.y > this.height + 100) shape.y = -100;
  },

  drawShape(shape) {
    this.ctx.save();
    this.ctx.translate(shape.x, shape.y);
    this.ctx.rotate(shape.rotation);
    this.ctx.globalAlpha = shape.opacity;
    this.ctx.strokeStyle = shape.color;
    this.ctx.fillStyle = shape.color;
    this.ctx.lineWidth = shape.lineWidth;

    switch (shape.type) {
      case 'circle':
        this.ctx.beginPath();
        this.ctx.arc(0, 0, shape.size / 2, 0, Math.PI * 2);
        this.ctx.stroke();
        break;

      case 'rect':
        this.ctx.strokeRect(-shape.size / 2, -shape.size / 2, shape.size, shape.size);
        break;

      case 'line':
        this.ctx.beginPath();
        this.ctx.moveTo(-shape.size / 2, 0);
        this.ctx.lineTo(shape.size / 2, 0);
        this.ctx.stroke();
        break;

      case 'triangle':
        this.ctx.beginPath();
        this.ctx.moveTo(0, -shape.size / 2);
        this.ctx.lineTo(-shape.size / 2, shape.size / 2);
        this.ctx.lineTo(shape.size / 2, shape.size / 2);
        this.ctx.closePath();
        this.ctx.stroke();
        break;
    }

    this.ctx.restore();
  }
};

window.BG2D = BG2D;
