
function createMineMesh() {
  const group = new THREE.Group();
  const baseSize = CONFIG.cubeSize / CONFIG.gridSize;
  const pixelSize = baseSize * 0.065 * PIXEL_ART_SCALE;

  const commonMatProps = { flatShading: true };

  const darkRedMat = new THREE.MeshPhongMaterial({
    color: 0x8B0000,
    emissive: 0x440000,
    emissiveIntensity: 0.6,
    ...commonMatProps
  });
  const redMat = new THREE.MeshPhongMaterial({
    color: 0xcc0000,
    emissive: 0x660000,
    emissiveIntensity: 0.6,
    ...commonMatProps
  });
  const brightRedMat = new THREE.MeshPhongMaterial({
    color: 0xff3300,
    emissive: 0x880000,
    emissiveIntensity: 0.7,
    ...commonMatProps
  });
  const blackMat = new THREE.MeshPhongMaterial({
    color: 0x1a1a1a,
    emissive: 0x0a0a0a,
    ...commonMatProps
  });
  const grayMat = new THREE.MeshPhongMaterial({
    color: 0x555555,
    emissive: 0x333333,
    ...commonMatProps
  });
  const lightGrayMat = new THREE.MeshPhongMaterial({
    color: 0x777777,
    emissive: 0x444444,
    ...commonMatProps
  });
  const glowMat = new THREE.MeshPhongMaterial({
    color: 0xff0000,
    emissive: 0xff0000,
    emissiveIntensity: 1.2,
    ...commonMatProps
  });
  const yellowMat = new THREE.MeshPhongMaterial({
    color: 0xffcc00,
    emissive: 0x886600,
    emissiveIntensity: 0.6,
    ...commonMatProps
  });

  const pixelGeo = new THREE.BoxGeometry(pixelSize, pixelSize, pixelSize);
  const minePixels = [];

  const bodyRadius = 3.0;
  const innerGlowR = 0.7;
  const brightR = 1.6;
  const darkR = 2.4;

  for (let x = -3; x <= 3; x++) {
    for (let y = -3; y <= 3; y++) {
      for (let z = -3; z <= 3; z++) {
        const dist = Math.sqrt(x * x + y * y + z * z);
        if (dist <= bodyRadius) {
          let mat = redMat;
          if (dist < innerGlowR) mat = glowMat;
          else if (dist < brightR) mat = brightRedMat;
          else if (dist > darkR) mat = darkRedMat;

          const p = { x, y, z, mat };
          if (x === 0 && y === 0 && z === 0) p.name = 'glow';
          minePixels.push(p);
        }
      }
    }
  }

  const spikeDirections = [
    { dx: 1, dy: 0, dz: 0 },
    { dx: -1, dy: 0, dz: 0 },
    { dx: 0, dy: 1, dz: 0 },
    { dx: 0, dy: -1, dz: 0 },
    { dx: 0, dy: 0, dz: 1 },
    { dx: 0, dy: 0, dz: -1 },
  ];

  spikeDirections.forEach(dir => {
    minePixels.push({ x: dir.dx * 4, y: dir.dy * 4, z: dir.dz * 4, mat: grayMat });
    minePixels.push({ x: dir.dx * 5, y: dir.dy * 5, z: dir.dz * 5, mat: lightGrayMat });
    minePixels.push({ x: dir.dx * 6, y: dir.dy * 6, z: dir.dz * 6, mat: blackMat });
  });

  const diagonals = [
    { dx: 1, dy: 1, dz: 1 },
    { dx: -1, dy: 1, dz: 1 },
    { dx: 1, dy: -1, dz: 1 },
    { dx: -1, dy: -1, dz: 1 },
    { dx: 1, dy: 1, dz: -1 },
    { dx: -1, dy: 1, dz: -1 },
    { dx: 1, dy: -1, dz: -1 },
    { dx: -1, dy: -1, dz: -1 },
  ];

  diagonals.forEach(dir => {
    minePixels.push({ x: dir.dx * 3, y: dir.dy * 3, z: dir.dz * 3, mat: grayMat });
    minePixels.push({ x: dir.dx * 4, y: dir.dy * 4, z: dir.dz * 4, mat: blackMat });
  });

  minePixels.push({ x: 3, y: 1, z: 0, mat: yellowMat });
  minePixels.push({ x: 3, y: -1, z: 0, mat: yellowMat });
  minePixels.push({ x: -3, y: 1, z: 0, mat: yellowMat });
  minePixels.push({ x: -3, y: -1, z: 0, mat: yellowMat });
  minePixels.push({ x: 0, y: 1, z: 3, mat: yellowMat });
  minePixels.push({ x: 0, y: -1, z: 3, mat: yellowMat });
  minePixels.push({ x: 0, y: 1, z: -3, mat: yellowMat });
  minePixels.push({ x: 0, y: -1, z: -3, mat: yellowMat });

  minePixels.forEach(p => {
    const pixel = new THREE.Mesh(pixelGeo, p.mat);
    pixel.position.set(p.x * pixelSize, p.y * pixelSize, p.z * pixelSize);
    if (p.name) pixel.name = p.name;
    group.add(pixel);
  });

  return group;
}

function spawnMines() {
  removeMines();

  const n = CONFIG.gridSize;
  const numMines = 5 + Math.floor(Math.random() * 4); // 5-8 mines

  for (let m = 0; m < numMines; m++) {
    for (let attempt = 0; attempt < 100; attempt++) {
      const face = Math.floor(Math.random() * 6);
      const i = Math.floor(Math.random() * n);
      const j = Math.floor(Math.random() * n);

      const occupied = snake.some(s => s.face === face && s.i === i && s.j === j) ||
                      (apple.face === face && apple.i === i && apple.j === j) ||
                      (teleportEntry && teleportEntry.face === face && teleportEntry.i === i && teleportEntry.j === j) ||
                      (teleportExit && teleportExit.face === face && teleportExit.i === i && teleportExit.j === j) ||
                      mines.some(mine => mine.face === face && mine.i === i && mine.j === j);

      if (!occupied) {
        const mesh = createMineMesh();
        mesh.position.copy(faceToWorld(face, i, j));

        const orientation = getFoodOrientation(face);
        mesh.quaternion.copy(orientation);

        const data = FACE_DATA[face];
        const normal = new THREE.Vector3(...data.normal);

        const baseQuaternion = orientation.clone();

        cubeGroup.add(mesh);
        mines.push({ face, i, j, mesh, normal, baseQuaternion, rotationAngle: 0 });
        break;
      }
    }
  }

  minesActive = true;
}

function removeMines() {
  mines.forEach(mine => {
    if (mine.mesh) {
      cubeGroup.remove(mine.mesh);
    }
  });
  mines = [];
  minesActive = false;
}

function playTechiesVoice() {
  const audio = new Audio('https://static.wikia.nocookie.net/dota2_gamepedia/images/f/fd/Vo_techies_tech_settrap_01.mp3/revision/latest?cb=20201020205051');
  audio.volume = sfxVolume;
  if (!isMuted) {
    audio.play().catch(() => {});
  }
}

function showTechiesWarning(callback) {
  const warning = document.getElementById('techiesWarning');
  warning.classList.remove('hidden');
  playTechiesSound();
  playTechiesVoice();

  setTimeout(() => {
    warning.classList.add('hidden');
    if (callback) callback();
  }, 2000);
}

function scheduleTechiesEvent() {
  const delay = 10000 + Math.random() * 10000;
  techiesEventTimer = setTimeout(() => {
    if (gameState === 'playing' && !minesActive) {
      showTechiesWarning(() => {
        spawnMines();

        minesRemoveTimer = setTimeout(() => {
          removeMines();
          scheduleTechiesEvent();
        }, 10000 + Math.random() * 5000);
      });
    } else if (gameState === 'playing') {
      scheduleTechiesEvent();
    }
  }, delay);
}

function animateMines(time) {
  if (!minesActive) return;

  mines.forEach(mine => {
    if (mine.mesh && mine.normal && mine.baseQuaternion) {
      mine.rotationAngle += 0.012;

      const rotationQuat = new THREE.Quaternion();
      rotationQuat.setFromAxisAngle(mine.normal, mine.rotationAngle);

      mine.mesh.quaternion.copy(rotationQuat).multiply(mine.baseQuaternion);

      const glow = mine.mesh.children.find(c => c.name === 'glow');
      if (glow) {
        const pulse = 0.6 + Math.sin(time * 0.005) * 0.4;
        glow.material.emissiveIntensity = pulse;
      }
    }
  });
}

function checkMineCollision(face, i, j) {
  return mines.some(mine => mine.face === face && mine.i === i && mine.j === j);
}
