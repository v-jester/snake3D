let snake = [];
let snakeDir = DIR.POS_I;
let nextDir = DIR.POS_I;
let apple = { face: FACE.POS_Z, i: 0, j: 0 };

function createSegmentMesh(isHead, index = 0) {
  const skin = SKINS[currentSkin];
  const baseSize = CONFIG.cubeSize / CONFIG.gridSize;
  const s = baseSize * (isHead ? skin.headSize : skin.bodySize);

  if (isHead && skin.createHead) {
    const mesh = skin.createHead(s);
    mesh.castShadow = true;
    return mesh;
  } else if (!isHead && skin.createBody) {
    const mesh = skin.createBody(s, index);
    mesh.castShadow = true;
    return mesh;
  }

  const geo = new THREE.BoxGeometry(s, s, s);
  const mat = new THREE.MeshPhongMaterial({
    color: isHead ? skin.headColor : skin.bodyColor,
    emissive: isHead ? skin.headEmissive : skin.bodyEmissive,
    emissiveIntensity: 0.7,
    shininess: 80,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

function createSnake() {
  snakeMeshes.forEach(m => cubeGroup.remove(m));
  snakeMeshes = [];
  snake = [];

  const mid = Math.floor(CONFIG.gridSize / 2);
  snakeDir = DIR.POS_I;
  nextDir = DIR.POS_I;

  for (let k = 0; k < CONFIG.initialLength; k++) {
    snake.push({ face: FACE.POS_Z, i: mid - k, j: mid, dir: snakeDir });
  }

  snake.forEach((seg, idx) => {
    const mesh = createSegmentMesh(idx === 0, idx);
    mesh.position.copy(faceToWorld(seg.face, seg.i, seg.j));
    const orientation = getSegmentOrientation(seg.face, seg.dir);
    mesh.quaternion.copy(orientation);
    cubeGroup.add(mesh);
    snakeMeshes.push(mesh);
  });
}

function updateSnakeVisuals() {
  while (snakeMeshes.length > snake.length) {
    cubeGroup.remove(snakeMeshes.pop());
  }
  while (snakeMeshes.length < snake.length) {
    const idx = snakeMeshes.length;
    const mesh = createSegmentMesh(idx === 0, idx);
    cubeGroup.add(mesh);
    snakeMeshes.push(mesh);
  }

  snake.forEach((seg, idx) => {
    const mesh = snakeMeshes[idx];
    mesh.position.copy(faceToWorld(seg.face, seg.i, seg.j));

    let segDir = seg.dir;
    if (idx > 0 && snake[idx - 1]) {
      const prev = snake[idx - 1];
      if (prev.face === seg.face) {
        const di = prev.i - seg.i;
        const dj = prev.j - seg.j;
        if (Math.abs(di) >= Math.abs(dj)) {
          segDir = di > 0 ? DIR.POS_I : DIR.NEG_I;
        } else {
          segDir = dj > 0 ? DIR.POS_J : DIR.NEG_J;
        }
      } else {
        segDir = seg.dir || snakeDir;
      }
    } else if (idx === 0) {
      segDir = snakeDir;
    }

    const orientation = getSegmentOrientation(seg.face, segDir);
    mesh.quaternion.copy(orientation);
  });
}

function rebuildSnakeMeshes() {
  snakeMeshes.forEach(mesh => cubeGroup.remove(mesh));
  snakeMeshes = [];

  snake.forEach((seg, idx) => {
    const mesh = createSegmentMesh(idx === 0, idx);
    mesh.position.copy(faceToWorld(seg.face, seg.i, seg.j));

    let segDir = seg.dir || snakeDir;
    if (idx > 0 && snake[idx - 1]) {
      const prev = snake[idx - 1];
      if (prev.face === seg.face) {
        const di = prev.i - seg.i;
        const dj = prev.j - seg.j;
        if (Math.abs(di) >= Math.abs(dj)) {
          segDir = di > 0 ? DIR.POS_I : DIR.NEG_I;
        } else {
          segDir = dj > 0 ? DIR.POS_J : DIR.NEG_J;
        }
      }
    } else if (idx === 0) {
      segDir = snakeDir;
    }

    const orientation = getSegmentOrientation(seg.face, segDir);
    mesh.quaternion.copy(orientation);

    cubeGroup.add(mesh);
    snakeMeshes.push(mesh);
  });
}

function spawnApple() {
  const n = CONFIG.gridSize;
  for (let attempt = 0; attempt < 1000; attempt++) {
    const face = Math.floor(Math.random() * 6);
    const i = Math.floor(Math.random() * n);
    const j = Math.floor(Math.random() * n);

    const occupied = snake.some(s => s.face === face && s.i === i && s.j === j);
    if (!occupied) {
      apple = { face, i, j };
      if (appleMesh) {
        appleMesh.position.copy(faceToWorld(face, i, j));
        const orientation = getFoodOrientation(face);
        appleMesh.quaternion.copy(orientation);
      }
      return;
    }
  }
}

function createApple() {
  if (appleMesh) cubeGroup.remove(appleMesh);

  spawnApple();

  const skin = SKINS[currentSkin];
  const baseSize = CONFIG.cubeSize / CONFIG.gridSize;

  if (skin && skin.createFood) {
    appleMesh = skin.createFood(baseSize);
    appleMesh.castShadow = true;
    appleMesh.position.copy(faceToWorld(apple.face, apple.i, apple.j));
    const orientation = getFoodOrientation(apple.face);
    appleMesh.quaternion.copy(orientation);
    cubeGroup.add(appleMesh);
  } else {
    const r = baseSize * 0.35;
    const geo = new THREE.SphereGeometry(r, 16, 16);
    const mat = new THREE.MeshPhongMaterial({
      color: 0xff1493,
      emissive: 0xaa0066,
      emissiveIntensity: 0.8,
      shininess: 100,
    });

    appleMesh = new THREE.Mesh(geo, mat);
    appleMesh.castShadow = true;
    appleMesh.position.copy(faceToWorld(apple.face, apple.i, apple.j));
    const orientation = getFoodOrientation(apple.face);
    appleMesh.quaternion.copy(orientation);
    cubeGroup.add(appleMesh);
  }
}

function rebuildFoodMesh() {
  if (appleMesh) {
    cubeGroup.remove(appleMesh);
  }

  const skin = SKINS[currentSkin];
  const baseSize = CONFIG.cubeSize / CONFIG.gridSize;

  if (skin && skin.createFood) {
    appleMesh = skin.createFood(baseSize);
  } else {
    const r = baseSize * 0.35;
    const geo = new THREE.SphereGeometry(r, 16, 16);
    const mat = new THREE.MeshPhongMaterial({
      color: 0xff1493,
      emissive: 0xaa0066,
      emissiveIntensity: 0.8,
      shininess: 100,
    });
    appleMesh = new THREE.Mesh(geo, mat);
  }

  appleMesh.castShadow = true;
  appleMesh.position.copy(faceToWorld(apple.face, apple.i, apple.j));
  const orientation = getFoodOrientation(apple.face);
  appleMesh.quaternion.copy(orientation);
  cubeGroup.add(appleMesh);
}

function moveSnake() {
  snakeDir = nextDir;

  const head = snake[0];
  const next = getNextPosition(head.face, head.i, head.j, snakeDir);

  snakeDir = next.dir;
  const oldFace = head.face;

  if (next.face !== oldFace) {
    playTransitionSound();
  }

  if (next.face !== oldFace && nextDir !== snakeDir) {
    const oldData = FACE_DATA[oldFace];
    let worldDir;
    if (nextDir === DIR.POS_I) worldDir = oldData.axisI;
    else if (nextDir === DIR.NEG_I) worldDir = vectorNeg(oldData.axisI);
    else if (nextDir === DIR.POS_J) worldDir = oldData.axisJ;
    else worldDir = vectorNeg(oldData.axisJ);

    const newData = FACE_DATA[next.face];
    const dot = worldDir[0] * newData.normal[0] + worldDir[1] * newData.normal[1] + worldDir[2] * newData.normal[2];

    if (Math.abs(dot) < 0.9) {
      try {
        nextDir = dirFromVector(worldDir, newData);
      } catch (e) {
        nextDir = snakeDir;
      }
    } else {
      nextDir = snakeDir;
    }
  }

  const hitSelf = snake.slice(0, -1).some(s => s.face === next.face && s.i === next.i && s.j === next.j);

  if (hitSelf) {
    gameOver();
    return;
  }

  if (minesActive && checkMineCollision(next.face, next.i, next.j)) {
    playMineExplosionSound();
    gameOver();
    return;
  }

  if (casinoActive && checkCasinoChipCollision(next.face, next.i, next.j)) {
    playEatSound();
    openCasino();
    return;
  }

  let finalFace = next.face;
  let finalI = next.i;
  let finalJ = next.j;
  let finalDir = snakeDir;
  let justTeleported = false;

  if (teleportActive && teleportEntry && teleportExit && !teleportInUse) {
    if (next.face === teleportEntry.face && next.i === teleportEntry.i && next.j === teleportEntry.j) {
      finalFace = teleportExit.face;
      finalI = teleportExit.i;
      finalJ = teleportExit.j;
      finalDir = snakeDir;

      playTeleportSound();
      teleportInUse = true;
      justTeleported = true;
    } else if (next.face === teleportExit.face && next.i === teleportExit.i && next.j === teleportExit.j) {
      finalFace = teleportEntry.face;
      finalI = teleportEntry.i;
      finalJ = teleportEntry.j;
      finalDir = snakeDir;

      playTeleportSound();
      teleportInUse = true;
      justTeleported = true;
    }
  }

  snake.unshift({ face: finalFace, i: finalI, j: finalJ, dir: finalDir });

  if (justTeleported) {
    snakeDir = finalDir;
    nextDir = finalDir;
  }

  if (apple.face === finalFace && apple.i === finalI && apple.j === finalJ) {
    score++;
    document.getElementById("currentScore").textContent = score;
    playEatSound();
    spawnApple();
  } else {
    snake.pop();
  }

  if (teleportInUse && teleportEntry && teleportExit) {
    const tailOnEntry = snake.some(seg => seg.face === teleportEntry.face && seg.i === teleportEntry.i && seg.j === teleportEntry.j);
    const tailOnExit = snake.some(seg => seg.face === teleportExit.face && seg.i === teleportExit.i && seg.j === teleportExit.j);

    if (!tailOnEntry && !tailOnExit) {
      removeTeleports();
      scheduleTeleportRespawn();
      teleportInUse = false;
    }
  }

  updateSnakeVisuals();
}
