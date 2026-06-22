/* ============================================
   BACKGROUND 3D - Three.js objetos flutuantes
   ============================================ */

const BG3D = {
  scene: null,
  camera: null,
  renderer: null,
  objects: [],
  mouseX: 0,
  mouseY: 0,
  targetMouseX: 0,
  targetMouseY: 0,
  isActive: false,
  animationId: null,

  async init() {
    if (Utils.isMobile()) return;
    if (typeof THREE === 'undefined') {
      // Carregar Three.js dinamicamente
      await this.loadThreeJS();
    }

    this.setupScene();
    this.createObjects();
    this.bindEvents();

    const mode = localStorage.getItem('bgMode') || '2d';
    if (mode === '3d') {
      this.start();
    }
  },

  loadThreeJS() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  },

  setupScene() {
    const container = document.getElementById('bg-3d-container');
    if (!container) {
      // Criar container se não existir
      const div = document.createElement('div');
      div.id = 'bg-3d-container';
      div.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:-1;pointer-events:none;';
      document.body.appendChild(div);
    }

    this.scene = new THREE.Scene();

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    this.scene.background = new THREE.Color(isDark ? 0x111111 : 0xF2E8D5);

    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.z = 30;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const containerEl = document.getElementById('bg-3d-container');
    containerEl.innerHTML = '';
    containerEl.appendChild(this.renderer.domElement);
  },

  createObjects() {
    const geometries = [
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.SphereGeometry(0.7, 16, 16),
      new THREE.ConeGeometry(0.7, 1.4, 16),
      new THREE.TorusGeometry(0.5, 0.2, 8, 20),
      new THREE.OctahedronGeometry(0.8)
    ];

    const colors = [0x54D930, 0x04B2D9, 0x05AFF2, 0xF2A03D, 0xF25430, 0xF2E8D5];

    for (let i = 0; i < 25; i++) {
      const geometry = geometries[Utils.randomInt(0, geometries.length - 1)];
      const material = new THREE.MeshBasicMaterial({
        color: colors[Utils.randomInt(0, colors.length - 1)],
        wireframe: true,
        transparent: true,
        opacity: 0.3
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.x = Utils.random(-20, 20);
      mesh.position.y = Utils.random(-15, 15);
      mesh.position.z = Utils.random(-10, 10);

      mesh.userData = {
        speedX: Utils.random(-0.01, 0.01),
        speedY: Utils.random(-0.01, 0.01),
        speedZ: Utils.random(-0.01, 0.01),
        originalPos: mesh.position.clone()
      };

      this.objects.push(mesh);
      this.scene.add(mesh);
    }
  },

  bindEvents() {
    window.addEventListener('resize', Utils.debounce(() => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    }, 250));

    window.addEventListener('mousemove', Utils.throttle((e) => {
      this.targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      this.targetMouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    }, 16));
  },

  start() {
    if (this.isActive) return;
    this.isActive = true;
    // Esconder canvas 2D
    const canvas2d = document.getElementById('bg-canvas');
    if (canvas2d) canvas2d.style.display = 'none';
    const container = document.getElementById('bg-3d-container');
    if (container) container.style.display = 'block';
    this.animate();
  },

  stop() {
    this.isActive = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    const container = document.getElementById('bg-3d-container');
    if (container) container.style.display = 'none';
    const canvas2d = document.getElementById('bg-canvas');
    if (canvas2d) canvas2d.style.display = 'block';
  },

  animate() {
    if (!this.isActive) return;

    // Suavizar movimento do mouse
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

    this.objects.forEach(obj => {
      obj.rotation.x += obj.userData.speedX;
      obj.rotation.y += obj.userData.speedY;
      obj.rotation.z += obj.userData.speedZ;

      // Reação ao mouse
      const dx = this.mouseX * 10 - obj.position.x;
      const dy = this.mouseY * 10 - obj.position.y;
      obj.position.x += dx * 0.01;
      obj.position.y += dy * 0.01;
    });

    this.camera.position.x = this.mouseX * 2;
    this.camera.position.y = this.mouseY * 2;
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);
    this.animationId = requestAnimationFrame(() => this.animate());
  }
};

window.BG3D = BG3D;
