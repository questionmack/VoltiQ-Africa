// 1. Mobile Navigation Toggle
const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');
menuBtn.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? '✕' : '☰';
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.textContent = '☰';
}));

// 2. Scroll Reveal Observer
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
  }
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// 3. Interactive 3D Perspective Tilt on Hero Dashboard & Platform Cards
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reducedMotion) {
  const dashWrap = document.getElementById('dashTiltWrap');
  const dashCard = document.getElementById('heroDashboardCard');
  if (dashWrap && dashCard) {
    dashWrap.addEventListener('mousemove', (e) => {
      if (window.innerWidth <= 900) return;
      const rect = dashWrap.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      dashCard.style.transform = `perspective(1200px) rotateY(${(-4 + x * 9).toFixed(2)}deg) rotateX(${(1 - y * 8).toFixed(2)}deg) translateY(-4px)`;
    });
    dashWrap.addEventListener('mouseleave', () => {
      if (window.innerWidth <= 900) {
        dashCard.style.transform = 'none';
      } else {
        dashCard.style.transform = 'perspective(1200px) rotateY(-4deg) rotateX(1deg)';
      }
    });
  }

  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      if (window.innerWidth <= 900) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${(x * 6).toFixed(2)}deg) rotateX(${(-y * 6).toFixed(2)}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// 4. Three.js 3D Graphics: Hero 3D Substation & Feeder Topology + 3D Extruded Security Shield
window.addEventListener('load', () => {
  if (typeof THREE === 'undefined') return;

  // --- A. HERO 3D GRID TOPOLOGY & FEEDER TELEMETRY ---
  const heroCanvas = document.getElementById('hero3dCanvas');
  if (heroCanvas) {
    const heroSection = heroCanvas.parentElement;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, heroSection.clientWidth / heroSection.clientHeight, 0.1, 1000);
    camera.position.set(0, 7.5, 22);
    camera.lookAt(3.5, 0.5, 0);

    const renderer = new THREE.WebGLRenderer({ canvas: heroCanvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(heroSection.clientWidth, heroSection.clientHeight);

    const gridGroup = new THREE.Group();
    gridGroup.position.set(5.2, -1.2, -3.5);
    gridGroup.rotation.x = 0.28;
    gridGroup.rotation.y = -0.35;
    scene.add(gridGroup);

    // 3D Isometric Substation & Feeder Floor Lattice
    const latticeHelper = new THREE.GridHelper(26, 26, 0x2fd4ee, 0x123244);
    latticeHelper.material.transparent = true;
    latticeHelper.material.opacity = 0.26;
    gridGroup.add(latticeHelper);

    // 3D Feeder Nodes & Transmission Arcs
    const nodeCoords = [
      { pos: new THREE.Vector3(-5, 0.3, -4), color: 0x2fd4ee, size: 0.28 },
      { pos: new THREE.Vector3(-1, 0.3, -6), color: 0x2fd4ee, size: 0.24 },
      { pos: new THREE.Vector3(3, 0.3, -3), color: 0xf2792b, size: 0.34 },
      { pos: new THREE.Vector3(6, 0.3, 1), color: 0x2fd4ee, size: 0.28 },
      { pos: new THREE.Vector3(1, 0.3, 4), color: 0x2fcf86, size: 0.26 },
      { pos: new THREE.Vector3(-4, 0.3, 3), color: 0x2fd4ee, size: 0.24 },
      { pos: new THREE.Vector3(0, 0.3, 0), color: 0x2fd4ee, size: 0.36 }
    ];

    const nodeMeshes = [];
    const pulseRings = [];

    nodeCoords.forEach((n, idx) => {
      // Octahedron substation node
      const geo = new THREE.OctahedronGeometry(n.size, 0);
      const mat = new THREE.MeshBasicMaterial({ color: n.color, wireframe: idx % 2 === 1 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(n.pos);
      gridGroup.add(mesh);
      nodeMeshes.push(mesh);

      // Vertical telemetry bar pillar
      const barHeight = 0.8 + ((idx * 0.55) % 2.4);
      const barGeo = new THREE.BoxGeometry(0.14, barHeight, 0.14);
      const barMat = new THREE.MeshBasicMaterial({
        color: n.color,
        transparent: true,
        opacity: 0.35
      });
      const bar = new THREE.Mesh(barGeo, barMat);
      bar.position.set(n.pos.x, barHeight / 2, n.pos.z);
      gridGroup.add(bar);

      // Ground ring
      const ringGeo = new THREE.RingGeometry(n.size * 1.4, n.size * 1.75, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: n.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(n.pos.x, 0.03, n.pos.z);
      gridGroup.add(ring);
      pulseRings.push({ mesh: ring, baseScale: 1, phase: idx * 0.9 });
    });

    // Curved 3D Transmission Feeder Lines + Travelling Energy Pulses
    const connections = [
      [0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [2, 3], [0, 5], [1, 2]
    ];
    const packetList = [];

    connections.forEach(([aIdx, bIdx], cIdx) => {
      const start = nodeCoords[aIdx].pos;
      const end = nodeCoords[bIdx].pos;
      const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
      mid.y += 1.4 + (cIdx % 3) * 0.45;

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const pts = curve.getPoints(32);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const isFlagged = aIdx === 2 || bIdx === 2;
      const lineMat = new THREE.LineBasicMaterial({
        color: isFlagged ? 0xf2792b : 0x2fd4ee,
        transparent: true,
        opacity: 0.34
      });
      const line = new THREE.Line(lineGeo, lineMat);
      gridGroup.add(line);

      const pktGeo = new THREE.SphereGeometry(0.11, 10, 10);
      const pktMat = new THREE.MeshBasicMaterial({ color: isFlagged ? 0xffad70 : 0x7ef0ff });
      const pkt = new THREE.Mesh(pktGeo, pktMat);
      gridGroup.add(pkt);
      packetList.push({
        mesh: pkt,
        curve,
        progress: (cIdx * 0.17) % 1,
        speed: 0.0032 + (cIdx % 3) * 0.0009
      });
    });

    // Mouse-interactive camera orbit in Hero
    let isDraggingHero = false;
    let prevMouse = { x: 0, y: 0 };
    let targetRotY = -0.35;
    let targetRotX = 0.28;

    heroCanvas.addEventListener('mousedown', (e) => {
      isDraggingHero = true;
      prevMouse = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('mouseup', () => { isDraggingHero = false; });
    window.addEventListener('mousemove', (e) => {
      if (isDraggingHero) {
        const dx = e.clientX - prevMouse.x;
        const dy = e.clientY - prevMouse.y;
        targetRotY += dx * 0.005;
        targetRotX = Math.max(0.1, Math.min(0.65, targetRotX + dy * 0.004));
        prevMouse = { x: e.clientX, y: e.clientY };
      } else {
        const nx = (e.clientX / window.innerWidth - 0.5) * 0.18;
        const ny = (e.clientY / window.innerHeight - 0.5) * 0.1;
        targetRotY = -0.35 + nx;
        targetRotX = 0.28 + ny;
      }
    });

    const handleHeroResize = () => {
      if (!heroSection) return;
      const w = heroSection.clientWidth;
      const h = heroSection.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleHeroResize);

    let clock = 0;
    function animateHero3D() {
      requestAnimationFrame(animateHero3D);
      clock += 0.02;

      if (!reducedMotion) {
        gridGroup.rotation.y += (targetRotY - gridGroup.rotation.y) * 0.05;
        gridGroup.rotation.x += (targetRotX - gridGroup.rotation.x) * 0.05;

        nodeMeshes.forEach((m, idx) => {
          m.rotation.y += 0.015;
          m.position.y = 0.32 + Math.sin(clock + idx) * 0.08;
        });

        pulseRings.forEach((r) => {
          const s = 1 + ((Math.sin(clock * 1.4 + r.phase) + 1) * 0.28);
          r.mesh.scale.set(s, s, 1);
          r.mesh.material.opacity = 0.52 - (s - 1) * 0.55;
        });

        packetList.forEach((p) => {
          p.progress = (p.progress + p.speed) % 1;
          const pt = p.curve.getPointAt(p.progress);
          p.mesh.position.copy(pt);
        });
      }

      renderer.render(scene, camera);
    }
    animateHero3D();
  }

  // --- B. SECURITY SECTION 3D EXTRUDED HEX-SHIELD & ORBITING RINGS ---
  const shieldCanvas = document.getElementById('shield3dCanvas');
  if (shieldCanvas) {
    const sScene = new THREE.Scene();
    const sCamera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    sCamera.position.set(0, 0, 7.2);

    const sRenderer = new THREE.WebGLRenderer({ canvas: shieldCanvas, alpha: true, antialias: true });
    sRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    sRenderer.setSize(220, 220);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    sScene.add(ambientLight);
    const pointCyan = new THREE.PointLight(0x2fd4ee, 2.2, 20);
    pointCyan.position.set(4, 4, 6);
    sScene.add(pointCyan);
    const pointOrange = new THREE.PointLight(0xf2792b, 1.4, 20);
    pointOrange.position.set(-4, -3, 5);
    sScene.add(pointOrange);

    const shieldGroup = new THREE.Group();
    sScene.add(shieldGroup);

    // 3D Extruded Shield Shape matching the exact VoltIQ shield silhouette
    const shieldShape = new THREE.Shape();
    shieldShape.moveTo(0, 1.65);
    shieldShape.lineTo(1.25, 1.18);
    shieldShape.lineTo(1.25, 0.15);
    shieldShape.bezierCurveTo(1.25, -0.75, 0.72, -1.35, 0, -1.75);
    shieldShape.bezierCurveTo(-0.72, -1.35, -1.25, -0.75, -1.25, 0.15);
    shieldShape.lineTo(-1.25, 1.18);
    shieldShape.closePath();

    const extrudeSettings = {
      depth: 0.34,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08
    };
    const shieldGeo = new THREE.ExtrudeGeometry(shieldShape, extrudeSettings);
    shieldGeo.center();

    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0x0c2c3f,
      metalness: 0.65,
      roughness: 0.25,
      emissive: 0x072636,
      emissiveIntensity: 0.6
    });
    const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    shieldGroup.add(shieldMesh);

    // Glowing Wireframe Edges around the 3D Shield
    const edges = new THREE.EdgesGeometry(shieldGeo, 18);
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x2fd4ee });
    const wireShield = new THREE.LineSegments(edges, edgeMat);
    shieldGroup.add(wireShield);

    // 3D Checkmark inside the Shield
    const checkShape = new THREE.Shape();
    checkShape.moveTo(-0.55, -0.05);
    checkShape.lineTo(-0.18, -0.45);
    checkShape.lineTo(0.62, 0.42);
    checkShape.lineTo(0.45, 0.58);
    checkShape.lineTo(-0.18, -0.12);
    checkShape.lineTo(-0.39, 0.11);
    checkShape.closePath();

    const checkGeo = new THREE.ExtrudeGeometry(checkShape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 });
    checkGeo.center();
    const checkMat = new THREE.MeshStandardMaterial({
      color: 0x2fd4ee,
      emissive: 0x2fd4ee,
      emissiveIntensity: 0.45,
      metalness: 0.3,
      roughness: 0.2
    });
    const checkMesh = new THREE.Mesh(checkGeo, checkMat);
    checkMesh.position.z = 0.28;
    shieldGroup.add(checkMesh);

    // 3D Orbiting Gyroscopic Telemetry Ring
    const torusGeo = new THREE.TorusGeometry(2.15, 0.025, 12, 64);
    const torusMat = new THREE.MeshBasicMaterial({ color: 0xf2792b, transparent: true, opacity: 0.65 });
    const orbitRing = new THREE.Mesh(torusGeo, torusMat);
    orbitRing.rotation.x = 1.15;
    orbitRing.rotation.y = 0.35;
    sScene.add(orbitRing);

    let dragShield = false;
    let prevShieldMouse = { x: 0, y: 0 };
    shieldCanvas.addEventListener('mousedown', (e) => {
      dragShield = true;
      prevShieldMouse = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('mouseup', () => { dragShield = false; });
    window.addEventListener('mousemove', (e) => {
      if (!dragShield) return;
      shieldGroup.rotation.y += (e.clientX - prevShieldMouse.x) * 0.015;
      shieldGroup.rotation.x += (e.clientY - prevShieldMouse.y) * 0.015;
      prevShieldMouse = { x: e.clientX, y: e.clientY };
    });

    let sTime = 0;
    function animateShield3D() {
      requestAnimationFrame(animateShield3D);
      sTime += 0.02;
      if (!reducedMotion && !dragShield) {
        shieldGroup.rotation.y = Math.sin(sTime * 0.85) * 0.42;
        shieldGroup.rotation.x = Math.cos(sTime * 0.65) * 0.14;
        orbitRing.rotation.z += 0.012;
      }
      sRenderer.render(sScene, sCamera);
    }
    animateShield3D();
  }
});
