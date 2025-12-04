
let casinoChip = null;
let casinoChipMesh = null;
let casinoActive = false;
let casinoSpawnTimer = null;
let currentBet = 10;
let isSpinning = false;

const SLOT_SYMBOLS = ['🍎', '🍋', '🍒', '💎', '7️⃣'];
const SLOT_WEIGHTS = [30, 25, 20, 15, 10]; // Probability weights

function createCasinoChipMesh() {
  const group = new THREE.Group();
  const baseSize = CONFIG.cubeSize / CONFIG.gridSize;
  const scale = baseSize * 0.07 * PIXEL_ART_SCALE;

  const blackMat = new THREE.MeshPhongMaterial({
    color: 0x111111,
    emissive: 0x000000,
    flatShading: true
  });
  const darkMat = new THREE.MeshPhongMaterial({
    color: 0x222222,
    emissive: 0x080808,
    flatShading: true
  });
  const shineMat = new THREE.MeshPhongMaterial({
    color: 0x333333,
    emissive: 0x111111,
    flatShading: true
  });

  const pixelGeo = new THREE.BoxGeometry(scale, scale * 0.4, scale);

  const spadePixels = [
    { x: 0, z: 7, mat: blackMat },
    { x: -1, z: 6, mat: blackMat }, { x: 0, z: 6, mat: darkMat }, { x: 1, z: 6, mat: blackMat },
    { x: -2, z: 5, mat: blackMat }, { x: -1, z: 5, mat: darkMat }, { x: 0, z: 5, mat: shineMat }, { x: 1, z: 5, mat: darkMat }, { x: 2, z: 5, mat: blackMat },
    { x: -3, z: 4, mat: blackMat }, { x: -2, z: 4, mat: darkMat }, { x: -1, z: 4, mat: shineMat }, { x: 0, z: 4, mat: darkMat }, { x: 1, z: 4, mat: shineMat }, { x: 2, z: 4, mat: darkMat }, { x: 3, z: 4, mat: blackMat },
    { x: -4, z: 3, mat: blackMat }, { x: -3, z: 3, mat: darkMat }, { x: -2, z: 3, mat: darkMat }, { x: -1, z: 3, mat: shineMat }, { x: 0, z: 3, mat: darkMat }, { x: 1, z: 3, mat: shineMat }, { x: 2, z: 3, mat: darkMat }, { x: 3, z: 3, mat: darkMat }, { x: 4, z: 3, mat: blackMat },
    { x: -5, z: 2, mat: blackMat }, { x: -4, z: 2, mat: darkMat }, { x: -3, z: 2, mat: darkMat }, { x: -2, z: 2, mat: darkMat }, { x: -1, z: 2, mat: darkMat }, { x: 0, z: 2, mat: darkMat }, { x: 1, z: 2, mat: darkMat }, { x: 2, z: 2, mat: darkMat }, { x: 3, z: 2, mat: darkMat }, { x: 4, z: 2, mat: darkMat }, { x: 5, z: 2, mat: blackMat },
    { x: -5, z: 1, mat: blackMat }, { x: -4, z: 1, mat: darkMat }, { x: -3, z: 1, mat: darkMat }, { x: -2, z: 1, mat: blackMat }, { x: -1, z: 1, mat: blackMat }, { x: 0, z: 1, mat: darkMat }, { x: 1, z: 1, mat: blackMat }, { x: 2, z: 1, mat: blackMat }, { x: 3, z: 1, mat: darkMat }, { x: 4, z: 1, mat: darkMat }, { x: 5, z: 1, mat: blackMat },
    { x: -4, z: 0, mat: blackMat }, { x: -3, z: 0, mat: blackMat }, { x: -1, z: 0, mat: blackMat }, { x: 0, z: 0, mat: darkMat }, { x: 1, z: 0, mat: blackMat }, { x: 3, z: 0, mat: blackMat }, { x: 4, z: 0, mat: blackMat },
    { x: -1, z: -1, mat: blackMat }, { x: 0, z: -1, mat: darkMat }, { x: 1, z: -1, mat: blackMat },
    { x: -1, z: -2, mat: blackMat }, { x: 0, z: -2, mat: darkMat }, { x: 1, z: -2, mat: blackMat },
    { x: -2, z: -3, mat: blackMat }, { x: -1, z: -3, mat: darkMat }, { x: 0, z: -3, mat: darkMat }, { x: 1, z: -3, mat: darkMat }, { x: 2, z: -3, mat: blackMat },
    { x: -3, z: -4, mat: blackMat }, { x: -2, z: -4, mat: darkMat }, { x: -1, z: -4, mat: darkMat }, { x: 0, z: -4, mat: darkMat }, { x: 1, z: -4, mat: darkMat }, { x: 2, z: -4, mat: darkMat }, { x: 3, z: -4, mat: blackMat },
  ];

  spadePixels.forEach(p => {
    const pixel = new THREE.Mesh(pixelGeo, p.mat);
    pixel.position.set(p.x * scale, scale * 0.2, p.z * scale);
    group.add(pixel);
  });

  return group;
}

function spawnCasinoChip() {
  if (casinoChipMesh) {
    cubeGroup.remove(casinoChipMesh);
    casinoChipMesh = null;
  }

  const n = CONFIG.gridSize;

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
      casinoChip = { face, i, j };
      casinoChipMesh = createCasinoChipMesh();
      casinoChipMesh.position.copy(faceToWorld(face, i, j));

      const orientation = getFoodOrientation(face);
      casinoChipMesh.quaternion.copy(orientation);

      cubeGroup.add(casinoChipMesh);
      casinoActive = true;
      break;
    }
  }
}

function removeCasinoChip() {
  if (casinoChipMesh) {
    cubeGroup.remove(casinoChipMesh);
    casinoChipMesh = null;
  }
  casinoChip = null;
  casinoActive = false;
}

function scheduleCasinoSpawn() {
  const delay = 10000 + Math.random() * 10000;
  casinoSpawnTimer = setTimeout(() => {
    if (gameState === 'playing' && !casinoActive) {
      spawnCasinoChip();
      setTimeout(() => {
        if (casinoActive && gameState === 'playing') {
          removeCasinoChip();
          scheduleCasinoSpawn();
        }
      }, 20000);
    } else if (gameState === 'playing') {
      scheduleCasinoSpawn();
    }
  }, delay);
}

function checkCasinoChipCollision(face, i, j) {
  return casinoChip && casinoChip.face === face && casinoChip.i === i && casinoChip.j === j;
}

function openCasino() {
  gameState = 'casino';
  removeCasinoChip();

  document.getElementById('casinoPoints').textContent = score;
  document.getElementById('betAmount').textContent = currentBet;
  document.getElementById('casinoSnakeLength').textContent = snake.length;
  document.getElementById('slotResult').classList.add('hidden');
  document.getElementById('casinoOverlay').classList.remove('hidden');

  updateBetButtons();
}

function closeCasino() {
  document.getElementById('casinoOverlay').classList.add('hidden');
  gameState = 'playing';
  lastStepTime = performance.now();

  scheduleCasinoSpawn();
}

function updateBetButtons() {
  const betDisplay = document.getElementById('betAmount');
  betDisplay.textContent = currentBet;

  const spinBtn = document.getElementById('spinBtn');
  spinBtn.disabled = currentBet > score || isSpinning;
}

function getRandomSymbol() {
  const totalWeight = SLOT_WEIGHTS.reduce((a, b) => a + b, 0);
  let random = Math.random() * totalWeight;

  for (let i = 0; i < SLOT_SYMBOLS.length; i++) {
    random -= SLOT_WEIGHTS[i];
    if (random <= 0) {
      return SLOT_SYMBOLS[i];
    }
  }
  return SLOT_SYMBOLS[0];
}

function spinSlots() {
  if (isSpinning || currentBet > score) return;

  isSpinning = true;
  score -= currentBet;
  document.getElementById('casinoPoints').textContent = score;
  document.getElementById('currentScore').textContent = score;
  document.getElementById('slotResult').classList.add('hidden');
  document.getElementById('spinBtn').disabled = true;

  const reel1 = document.getElementById('reel1');
  const reel2 = document.getElementById('reel2');
  const reel3 = document.getElementById('reel3');

  reel1.classList.add('spinning');
  reel2.classList.add('spinning');
  reel3.classList.add('spinning');

  let spinCount = 0;
  const spinInterval = setInterval(() => {
    reel1.textContent = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
    reel2.textContent = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
    reel3.textContent = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
    spinCount++;
  }, 50);

  setTimeout(() => {
    reel1.classList.remove('spinning');
    reel1.textContent = getRandomSymbol();
  }, 1000);

  setTimeout(() => {
    reel2.classList.remove('spinning');
    reel2.textContent = getRandomSymbol();
  }, 1500);

  setTimeout(() => {
    clearInterval(spinInterval);
    reel3.classList.remove('spinning');
    reel3.textContent = getRandomSymbol();

    const result1 = reel1.textContent;
    const result2 = reel2.textContent;
    const result3 = reel3.textContent;

    calculateWinnings(result1, result2, result3);
  }, 2000);
}

function calculateWinnings(r1, r2, r3) {
  let multiplier = 0;
  let resultClass = 'lose';
  let resultText = 'TRY AGAIN!';

  if (r1 === r2 && r2 === r3) {
    switch(r1) {
      case '🍎': multiplier = 2; break;
      case '🍋': multiplier = 3; break;
      case '🍒': multiplier = 5; break;
      case '💎': multiplier = 10; break;
      case '7️⃣': multiplier = 20; break;
    }
    resultClass = multiplier >= 10 ? 'jackpot' : 'win';
    resultText = multiplier >= 10 ? 'JACKPOT!' : 'YOU WIN!';
  }
  else if (r1 === r2 || r2 === r3 || r1 === r3) {
    multiplier = 1;
    resultClass = 'win';
    resultText = 'PAIR!';
  }

  const winnings = currentBet * multiplier;
  score += winnings;

  let segmentsLost = 0;
  if (multiplier === 0 && snake.length > 3) {
    segmentsLost = Math.floor(currentBet / 10);
    const maxToLose = snake.length - 3; // Keep at least 3 segments
    segmentsLost = Math.min(segmentsLost, maxToLose);

    for (let i = 0; i < segmentsLost; i++) {
      const tailSeg = snake.pop();
      if (tailSeg && tailSeg.mesh) {
        scene.remove(tailSeg.mesh);
      }
    }
  }

  document.getElementById('casinoPoints').textContent = score;
  document.getElementById('currentScore').textContent = score;
  document.getElementById('casinoSnakeLength').textContent = snake.length;

  const resultDiv = document.getElementById('slotResult');
  resultDiv.className = 'slot-result ' + resultClass;
  document.getElementById('resultText').textContent = resultText;

  let amountText = winnings > 0 ? '+' + winnings : '-' + currentBet;
  if (segmentsLost > 0) {
    amountText += ' (-' + segmentsLost + ' 🐍)';
  }
  document.getElementById('resultAmount').textContent = amountText;
  resultDiv.classList.remove('hidden');

  isSpinning = false;
  updateBetButtons();

  if (winnings > 0) {
    playEatSound();
    if (multiplier >= 10) {
      playEatSound();
      playEatSound();
    }
  } else if (segmentsLost > 0) {
    playMineExplosionSound();
  }
}

function initCasinoControls() {
  document.getElementById('spinBtn').addEventListener('click', spinSlots);

  const lever = document.getElementById('slotLever');
  if (lever) {
    lever.addEventListener('click', () => {
      if (isSpinning || currentBet > score) return;

      lever.style.transition = 'transform 0.15s ease-out';
      lever.style.transform = 'rotate(45deg)';

      setTimeout(() => {
        lever.style.transition = 'transform 0.3s ease-in';
        lever.style.transform = 'rotate(-5deg)';

        setTimeout(() => {
          lever.style.transition = 'transform 0.1s ease-out';
          lever.style.transform = 'rotate(0deg)';
        }, 300);

        spinSlots();
      }, 150);
    });
  }

  document.getElementById('betUp').addEventListener('click', () => {
    if (currentBet < 100) {
      currentBet += 10;
      updateBetButtons();
    }
  });

  document.getElementById('betDown').addEventListener('click', () => {
    if (currentBet > 10) {
      currentBet -= 10;
      updateBetButtons();
    }
  });

  document.getElementById('casinoClose').addEventListener('click', closeCasino);
}

function animateCasinoChip(time) {
  if (!casinoChipMesh || !casinoActive) return;

  casinoChipMesh.rotation.y += 0.02;
}
