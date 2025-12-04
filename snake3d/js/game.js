
let gameState = "menu";
let score = 0;
let bestScore = parseInt(localStorage.getItem("snake3d_best")) || 0;

let teleportEntry = null;
let teleportExit = null;
let teleportEntryMesh = null;
let teleportExitMesh = null;
let teleportActive = true;
let teleportRespawnTimer = null;
let teleportInUse = false;

let mines = [];
let minesActive = false;
let techiesEventTimer = null;
let minesRemoveTimer = null;

let lastStepTime = 0;

let cameraDistance = 25;
let cameraAngle = { theta: Math.PI / 4, phi: Math.PI / 6 };

let cameraTargetPos = new THREE.Vector3(0, 0, 30);
let currentCameraPos = new THREE.Vector3(0, 0, 30);
let currentLookAt = new THREE.Vector3(0, 0, 0);
let currentCameraUp = new THREE.Vector3(0, 1, 0);
let targetCameraUp = new THREE.Vector3(0, 1, 0);

function setupPauseControls() {
  const pauseMusicSlider = document.getElementById('pauseMusicVolume');
  const pauseSfxSlider = document.getElementById('pauseSfxVolume');
  const pauseMuteBtn = document.getElementById('pauseMuteBtn');

  if (pauseMusicSlider) {
    pauseMusicSlider.value = musicVolume * 100;
    pauseMusicSlider.addEventListener('input', (e) => {
      musicVolume = e.target.value / 100;
      if (musicGain) musicGain.gain.value = musicVolume;
      document.getElementById('musicVolume').value = e.target.value;
    });
  }

  if (pauseSfxSlider) {
    pauseSfxSlider.value = sfxVolume * 100;
    pauseSfxSlider.addEventListener('input', (e) => {
      sfxVolume = e.target.value / 100;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
      document.getElementById('sfxVolume').value = e.target.value;
    });
  }

  if (pauseMuteBtn) {
    pauseMuteBtn.addEventListener('click', () => {
      toggleMute();
      const mainBtn = document.getElementById('muteBtn');
      pauseMuteBtn.textContent = isMuted ? 'UNMUTE' : 'MUTE ALL';
      pauseMuteBtn.classList.toggle('muted', isMuted);
    });
  }

  document.querySelectorAll('.skin-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setSkin(btn.dataset.skin);
    });
  });
}

function handleKey(e) {
  if (
    (gameState === "menu" || gameState === "gameover") &&
    (e.code === "Space" || e.code === "Enter")
  ) {
    startGame();
    return;
  }

  if (e.code === "Escape") {
    if (gameState === "playing") {
      gameState = "paused";
      document.getElementById("pauseScreen").classList.remove("hidden");
      pauseMusic();
    } else if (gameState === "paused") {
      gameState = "playing";
      document.getElementById("pauseScreen").classList.add("hidden");
      lastStepTime = performance.now();
      resumeMusic();
    }
    return;
  }

  if (gameState !== "playing") return;

  let newDir = null;

  switch (e.code) {
    case "ArrowRight":
    case "KeyD":
      newDir = TURN_RIGHT[snakeDir];
      break;
    case "ArrowLeft":
    case "KeyA":
      newDir = TURN_LEFT[snakeDir];
      break;
    case "ArrowUp":
    case "KeyW":
      newDir = snakeDir;
      break;
    case "ArrowDown":
    case "KeyS":
      break;
  }

  if (newDir !== null && newDir !== OPPOSITE_DIR[snakeDir]) {
    if (newDir !== snakeDir) {
      playTurnSound();
    }
    nextDir = newDir;
  }
}

function updateCamera() {
  if (snake.length === 0) return;

  const head = snake[0];
  const faceData = FACE_DATA[head.face];
  const faceNormal = new THREE.Vector3(...faceData.normal);

  const distance = 28;

  cameraTargetPos.copy(faceNormal).multiplyScalar(distance);

  const moveDir = getWorldDirection(head.face, snakeDir);
  targetCameraUp.set(moveDir[0], moveDir[1], moveDir[2]);

  const smoothFactor = 0.04;

  currentCameraPos.x +=
    (cameraTargetPos.x - currentCameraPos.x) * smoothFactor;
  currentCameraPos.y +=
    (cameraTargetPos.y - currentCameraPos.y) * smoothFactor;
  currentCameraPos.z +=
    (cameraTargetPos.z - currentCameraPos.z) * smoothFactor;

  currentLookAt.x += (0 - currentLookAt.x) * smoothFactor;
  currentLookAt.y += (0 - currentLookAt.y) * smoothFactor;
  currentLookAt.z += (0 - currentLookAt.z) * smoothFactor;

  currentCameraUp.x +=
    (targetCameraUp.x - currentCameraUp.x) * smoothFactor;
  currentCameraUp.y +=
    (targetCameraUp.y - currentCameraUp.y) * smoothFactor;
  currentCameraUp.z +=
    (targetCameraUp.z - currentCameraUp.z) * smoothFactor;
  currentCameraUp.normalize();

  camera.position.copy(currentCameraPos);
  camera.up.copy(currentCameraUp);
  camera.lookAt(currentLookAt);
}

function startGame() {
  if (!audioCtx) {
    initAudio();
  }

  gameState = "playing";
  score = 0;
  document.getElementById("currentScore").textContent = "0";
  document.getElementById("menuScreen").classList.add("hidden");
  document.getElementById("gameoverScreen").classList.add("hidden");

  if (teleportRespawnTimer) {
    clearTimeout(teleportRespawnTimer);
    teleportRespawnTimer = null;
  }
  teleportInUse = false;

  removeMines();
  if (techiesEventTimer) {
    clearTimeout(techiesEventTimer);
    techiesEventTimer = null;
  }
  if (minesRemoveTimer) {
    clearTimeout(minesRemoveTimer);
    minesRemoveTimer = null;
  }
  document.getElementById('techiesWarning').classList.add('hidden');

  removeCasinoChip();
  if (casinoSpawnTimer) {
    clearTimeout(casinoSpawnTimer);
    casinoSpawnTimer = null;
  }
  document.getElementById('casinoOverlay').classList.add('hidden');

  rebuildCube();

  createSnake();
  createApple();
  spawnTeleports();
  scheduleTechiesEvent();
  scheduleCasinoSpawn();
  lastStepTime = performance.now();

  stopMusic();
  startMusic();
}

function gameOver() {
  gameState = "gameover";
  stopMusic();
  playGameOverSound();

  removeTeleports();
  if (teleportRespawnTimer) {
    clearTimeout(teleportRespawnTimer);
    teleportRespawnTimer = null;
  }

  removeMines();
  if (techiesEventTimer) {
    clearTimeout(techiesEventTimer);
    techiesEventTimer = null;
  }
  if (minesRemoveTimer) {
    clearTimeout(minesRemoveTimer);
    minesRemoveTimer = null;
  }
  document.getElementById('techiesWarning').classList.add('hidden');

  removeCasinoChip();
  if (casinoSpawnTimer) {
    clearTimeout(casinoSpawnTimer);
    casinoSpawnTimer = null;
  }
  document.getElementById('casinoOverlay').classList.add('hidden');

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("snake3d_best", bestScore);
    document.getElementById("bestScore").textContent = bestScore;
    document.getElementById("newRecord").classList.remove("hidden");
    setTimeout(playNewRecordSound, 700);
  } else {
    document.getElementById("newRecord").classList.add("hidden");
  }

  document.getElementById("finalScore").textContent = score;
  document.getElementById("bestScoreEnd").textContent = bestScore;
  document.getElementById("gameoverScreen").classList.remove("hidden");
}

function animate(time = 0) {
  requestAnimationFrame(animate);

  if (appleMesh) appleMesh.rotation.y += 0.03;

  animateTeleports(time);

  animateMines(time);
  animateCasinoChip(time);

  if (
    gameState === "playing" &&
    time - lastStepTime >= CONFIG.stepInterval
  ) {
    moveSnake();
    lastStepTime = time;
  }

  if (gameState === "playing" || gameState === "paused") {
    updateCamera();
  }

  renderer.render(scene, camera);
}

function init() {
  document.getElementById("bestScore").textContent = bestScore;
  document.getElementById("bestScoreEnd").textContent = bestScore;

  initThreeJS();
  createCube();
  createSnake();
  createApple();

  document
    .getElementById("startBtn")
    .addEventListener("click", startGame);
  document
    .getElementById("restartBtn")
    .addEventListener("click", startGame);
  document.addEventListener("keydown", handleKey);
  setupPauseControls();
  initCasinoControls();

  document.getElementById("gridSizeSlider").addEventListener("input", (e) => {
    const newSize = parseInt(e.target.value);
    document.getElementById("gridSizeValue").textContent = newSize;
    document.getElementById("gridSizeValue2").textContent = newSize;
    CONFIG.gridSize = newSize;
  });

  setTimeout(
    () =>
      document.getElementById("loadingScreen").classList.add("hidden"),
    300
  );
  animate();
}

init();
