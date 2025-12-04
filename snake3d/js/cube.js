let scene, camera, renderer, cubeGroup;
let snakeMeshes = [];
let appleMesh;

function faceToWorld(face, i, j) {
  const data = FACE_DATA[face];
  const half = CONFIG.cubeSize / 2;
  const cellSize = CONFIG.cubeSize / CONFIG.gridSize;

  const li = -half + (i + 0.5) * cellSize;
  const lj = -half + (j + 0.5) * cellSize;

  const pos = new THREE.Vector3(
    data.normal[0] * (half + 0.35) + data.axisI[0] * li + data.axisJ[0] * lj,
    data.normal[1] * (half + 0.35) + data.axisI[1] * li + data.axisJ[1] * lj,
    data.normal[2] * (half + 0.35) + data.axisI[2] * li + data.axisJ[2] * lj
  );

  return pos;
}

function getWorldDirection(face, dir) {
  const data = FACE_DATA[face];
  if (dir === DIR.POS_I) return data.axisI;
  if (dir === DIR.NEG_I) return vectorNeg(data.axisI);
  if (dir === DIR.POS_J) return data.axisJ;
  return vectorNeg(data.axisJ);
}

function getSegmentOrientation(face, dir) {
  const data = FACE_DATA[face];
  const normal = new THREE.Vector3(...data.normal);
  const moveDir = new THREE.Vector3(...getWorldDirection(face, dir));

  const quaternion = new THREE.Quaternion();

  const up = normal;
  const forward = moveDir;
  const right = new THREE.Vector3().crossVectors(up, forward).normalize();

  if (right.lengthSq() < 0.001) {
    right.set(1, 0, 0);
  }

  const correctedForward = new THREE.Vector3().crossVectors(right, up).normalize();

  const matrix = new THREE.Matrix4();
  matrix.makeBasis(right, up, correctedForward);
  quaternion.setFromRotationMatrix(matrix);

  return quaternion;
}

function getFoodOrientation(face) {
  const data = FACE_DATA[face];
  const normal = new THREE.Vector3(...data.normal);
  const axisI = new THREE.Vector3(...data.axisI);

  const quaternion = new THREE.Quaternion();

  const up = normal;
  const forward = axisI;
  const right = new THREE.Vector3().crossVectors(up, forward).normalize();

  if (right.lengthSq() < 0.001) {
    right.set(1, 0, 0);
  }

  const correctedForward = new THREE.Vector3().crossVectors(right, up).normalize();

  const matrix = new THREE.Matrix4();
  matrix.makeBasis(right, up, correctedForward);
  quaternion.setFromRotationMatrix(matrix);

  return quaternion;
}

function worldToLocalDir(face, worldVec) {
  const data = FACE_DATA[face];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  const dotI = dot(worldVec, data.axisI);
  const dotJ = dot(worldVec, data.axisJ);

  if (Math.abs(dotI) >= Math.abs(dotJ)) {
    return dotI > 0 ? DIR.POS_I : DIR.NEG_I;
  } else {
    return dotJ > 0 ? DIR.POS_J : DIR.NEG_J;
  }
}

function computeTransition(face, i, j, dir) {
  const n = CONFIG.gridSize;
  const data = FACE_DATA[face];

  const worldDir = getWorldDirection(face, dir);

  const newFace = normalToFace(worldDir);
  if (newFace === undefined || newFace === null) {
    return { face, i, j, dir };
  }

  const newData = FACE_DATA[newFace];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  const u = ((i + 0.5) / n) * 2 - 1;
  const v = ((j + 0.5) / n) * 2 - 1;

  const worldX = data.normal[0] + data.axisI[0] * u + data.axisJ[0] * v;
  const worldY = data.normal[1] + data.axisI[1] * u + data.axisJ[1] * v;
  const worldZ = data.normal[2] + data.axisI[2] * u + data.axisJ[2] * v;
  const worldPos = [worldX, worldY, worldZ];

  const newU = dot(worldPos, newData.axisI);
  const newV = dot(worldPos, newData.axisJ);

  const newI = Math.round(((newU + 1) / 2) * n - 0.5);
  const newJ = Math.round(((newV + 1) / 2) * n - 0.5);

  const clampedI = Math.max(0, Math.min(n - 1, newI));
  const clampedJ = Math.max(0, Math.min(n - 1, newJ));

  const oldNormal = data.normal;
  const newDir = worldToLocalDir(newFace, vectorNeg(oldNormal));

  return { face: newFace, i: clampedI, j: clampedJ, dir: newDir };
}

function getNextPosition(face, i, j, dir) {
  const n = CONFIG.gridSize;
  let ni = i, nj = j;

  if (dir === DIR.POS_I) ni++;
  else if (dir === DIR.NEG_I) ni--;
  else if (dir === DIR.POS_J) nj++;
  else if (dir === DIR.NEG_J) nj--;

  if (ni >= 0 && ni < n && nj >= 0 && nj < n) {
    return { face, i: ni, j: nj, dir };
  }

  return computeTransition(face, i, j, dir);
}

function initThreeJS() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030308);
  scene.fog = new THREE.Fog(0x030308, 40, 100);

  camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(28, 22, 28);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  document.body.insertBefore(renderer.domElement, document.body.firstChild);
  renderer.domElement.id = "gameCanvas";

  scene.add(new THREE.AmbientLight(0x404060, 0.6));

  const sun = new THREE.DirectionalLight(0xffffff, 0.8);
  sun.position.set(25, 35, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 2048;
  sun.shadow.mapSize.height = 2048;
  scene.add(sun);

  const greenLight = new THREE.PointLight(0x39ff14, 0.5, 60);
  greenLight.position.set(-15, 10, 15);
  scene.add(greenLight);

  const blueLight = new THREE.PointLight(0x00f5ff, 0.3, 60);
  blueLight.position.set(15, -10, -15);
  scene.add(blueLight);

  cubeGroup = new THREE.Group();
  scene.add(cubeGroup);

  const starsGeo = new THREE.BufferGeometry();
  const starPos = [];
  for (let i = 0; i < 800; i++) {
    starPos.push(
      (Math.random() - 0.5) * 200,
      (Math.random() - 0.5) * 200,
      (Math.random() - 0.5) * 200
    );
  }
  starsGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starsGeo, new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.25,
    transparent: true,
    opacity: 0.7,
  })));

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

function createCube() {
  const size = CONFIG.cubeSize;

  const geo = new THREE.BoxGeometry(size, size, size);

  const faceOrder = [FACE.POS_X, FACE.NEG_X, FACE.POS_Y, FACE.NEG_Y, FACE.POS_Z, FACE.NEG_Z];
  const mats = faceOrder.map(face => new THREE.MeshPhongMaterial({
    color: FACE_COLORS[face],
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide,
  }));
  const cube = new THREE.Mesh(geo, mats);
  cube.receiveShadow = true;
  cubeGroup.add(cube);

  cubeGroup.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({ color: 0x39ff14 })
  ));

  const gridMat = new THREE.LineBasicMaterial({
    color: 0x39ff14,
    transparent: true,
    opacity: 0.12,
  });
  const half = size / 2;
  const n = CONFIG.gridSize;
  const cell = size / n;

  Object.values(FACE).forEach(face => {
    const data = FACE_DATA[face];
    const normal = new THREE.Vector3(...data.normal);
    const axisI = new THREE.Vector3(...data.axisI);
    const axisJ = new THREE.Vector3(...data.axisJ);
    const offset = normal.clone().multiplyScalar(half + 0.02);

    for (let k = 0; k <= n; k++) {
      const t = -half + k * cell;

      const p1 = offset.clone().add(axisI.clone().multiplyScalar(-half)).add(axisJ.clone().multiplyScalar(t));
      const p2 = offset.clone().add(axisI.clone().multiplyScalar(half)).add(axisJ.clone().multiplyScalar(t));
      cubeGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p1, p2]), gridMat));

      const p3 = offset.clone().add(axisJ.clone().multiplyScalar(-half)).add(axisI.clone().multiplyScalar(t));
      const p4 = offset.clone().add(axisJ.clone().multiplyScalar(half)).add(axisI.clone().multiplyScalar(t));
      cubeGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p3, p4]), gridMat));
    }
  });
}

function rebuildCube() {
  while (cubeGroup.children.length > 0) {
    cubeGroup.remove(cubeGroup.children[0]);
  }
  createCube();
}
