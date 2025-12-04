
function createTeleportMesh(isEntry) {
  const group = new THREE.Group();
  const baseSize = CONFIG.cubeSize / CONFIG.gridSize;
  const r = baseSize * 0.4;

  const ringGeo = new THREE.TorusGeometry(r, r * 0.15, 16, 32);
  const ringMat = new THREE.MeshPhongMaterial({
    color: isEntry ? 0x00ffff : 0xff8800,
    emissive: isEntry ? 0x006666 : 0x663300,
    emissiveIntensity: 1.0,
    shininess: 100
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  group.add(ring);

  const innerGeo = new THREE.CircleGeometry(r * 0.7, 32);
  const innerMat = new THREE.MeshPhongMaterial({
    color: isEntry ? 0x00aaff : 0xffaa00,
    emissive: isEntry ? 0x0044aa : 0xaa4400,
    emissiveIntensity: 0.8,
    transparent: true,
    opacity: 0.7,
    side: THREE.DoubleSide
  });
  const inner = new THREE.Mesh(innerGeo, innerMat);
  group.add(inner);

  const particleGeo = new THREE.SphereGeometry(r * 0.08, 8, 8);
  const particleMat = new THREE.MeshPhongMaterial({
    color: isEntry ? 0x88ffff : 0xffcc44,
    emissive: isEntry ? 0x44aaaa : 0xaa6622,
    emissiveIntensity: 1.2
  });
  for (let i = 0; i < 6; i++) {
    const particle = new THREE.Mesh(particleGeo, particleMat);
    const angle = (i / 6) * Math.PI * 2;
    particle.position.set(
      Math.cos(angle) * r * 1.1,
      Math.sin(angle) * r * 1.1,
      0
    );
    particle.userData.orbitAngle = angle;
    particle.userData.orbitRadius = r * 1.1;
    group.add(particle);
  }

  group.userData.isEntry = isEntry;
  return group;
}

function spawnTeleports() {
  if (teleportEntryMesh) {
    cubeGroup.remove(teleportEntryMesh);
    teleportEntryMesh = null;
  }
  if (teleportExitMesh) {
    cubeGroup.remove(teleportExitMesh);
    teleportExitMesh = null;
  }

  const n = CONFIG.gridSize;

  for (let attempt = 0; attempt < 100; attempt++) {
    const face = Math.floor(Math.random() * 6);
    const i = Math.floor(Math.random() * n);
    const j = Math.floor(Math.random() * n);

    const occupied = snake.some(s => s.face === face && s.i === i && s.j === j) ||
                    (apple.face === face && apple.i === i && apple.j === j);

    if (!occupied) {
      teleportEntry = { face, i, j };
      break;
    }
  }

  for (let attempt = 0; attempt < 100; attempt++) {
    let face = Math.floor(Math.random() * 6);
    if (attempt < 50) {
      while (face === teleportEntry.face) {
        face = Math.floor(Math.random() * 6);
      }
    }
    const i = Math.floor(Math.random() * n);
    const j = Math.floor(Math.random() * n);

    const occupied = snake.some(s => s.face === face && s.i === i && s.j === j) ||
                    (apple.face === face && apple.i === i && apple.j === j) ||
                    (teleportEntry.face === face && teleportEntry.i === i && teleportEntry.j === j);

    if (!occupied) {
      teleportExit = { face, i, j };
      break;
    }
  }

  teleportEntryMesh = createTeleportMesh(true);
  teleportEntryMesh.position.copy(faceToWorld(teleportEntry.face, teleportEntry.i, teleportEntry.j));
  const entryData = FACE_DATA[teleportEntry.face];
  const entryNormal = new THREE.Vector3(...entryData.normal);
  teleportEntryMesh.lookAt(teleportEntryMesh.position.clone().add(entryNormal));
  cubeGroup.add(teleportEntryMesh);

  teleportExitMesh = createTeleportMesh(false);
  teleportExitMesh.position.copy(faceToWorld(teleportExit.face, teleportExit.i, teleportExit.j));
  const exitData = FACE_DATA[teleportExit.face];
  const exitNormal = new THREE.Vector3(...exitData.normal);
  teleportExitMesh.lookAt(teleportExitMesh.position.clone().add(exitNormal));
  cubeGroup.add(teleportExitMesh);

  teleportActive = true;
}

function removeTeleports() {
  if (teleportEntryMesh) {
    cubeGroup.remove(teleportEntryMesh);
    teleportEntryMesh = null;
  }
  if (teleportExitMesh) {
    cubeGroup.remove(teleportExitMesh);
    teleportExitMesh = null;
  }
  teleportEntry = null;
  teleportExit = null;
  teleportActive = false;
}

function scheduleTeleportRespawn() {
  const delay = 5000 + Math.random() * 5000;
  teleportRespawnTimer = setTimeout(() => {
    if (gameState === 'playing') {
      spawnTeleports();
    }
  }, delay);
}

function animateTeleports(time) {
  if (teleportEntryMesh && teleportActive) {
    teleportEntryMesh.children.forEach((child, idx) => {
      if (child.userData.orbitAngle !== undefined) {
        const angle = child.userData.orbitAngle + time * 0.003;
        const radius = child.userData.orbitRadius;
        child.position.x = Math.cos(angle) * radius;
        child.position.y = Math.sin(angle) * radius;
      }
    });
    if (teleportEntryMesh.children[1]) {
      teleportEntryMesh.children[1].rotation.z = time * 0.002;
    }
  }

  if (teleportExitMesh && teleportActive) {
    teleportExitMesh.children.forEach((child, idx) => {
      if (child.userData.orbitAngle !== undefined) {
        const angle = child.userData.orbitAngle - time * 0.003;
        const radius = child.userData.orbitRadius;
        child.position.x = Math.cos(angle) * radius;
        child.position.y = Math.sin(angle) * radius;
      }
    });
    if (teleportExitMesh.children[1]) {
      teleportExitMesh.children[1].rotation.z = -time * 0.002;
    }
  }
}
