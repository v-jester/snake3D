let audioCtx = null;
let musicGain = null;
let sfxGain = null;
let masterGain = null;
let isMuted = false;
let musicVolume = 0.3;
let sfxVolume = 0.5;
let currentMusic = null;

function initAudio() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  masterGain = audioCtx.createGain();
  masterGain.connect(audioCtx.destination);

  musicGain = audioCtx.createGain();
  musicGain.gain.value = musicVolume;
  musicGain.connect(masterGain);

  sfxGain = audioCtx.createGain();
  sfxGain.gain.value = sfxVolume;
  sfxGain.connect(masterGain);

  document.getElementById("musicVolume").addEventListener("input", (e) => {
    musicVolume = e.target.value / 100;
    if (musicGain) musicGain.gain.value = musicVolume;
  });

  document.getElementById("sfxVolume").addEventListener("input", (e) => {
    sfxVolume = e.target.value / 100;
    if (sfxGain) sfxGain.gain.value = sfxVolume;
  });

  document.getElementById("muteBtn").addEventListener("click", toggleMute);
}

function toggleMute() {
  isMuted = !isMuted;
  const btn = document.getElementById("muteBtn");
  if (isMuted) {
    masterGain.gain.value = 0;
    btn.textContent = "UNMUTE";
    btn.classList.add("muted");
  } else {
    masterGain.gain.value = 1;
    btn.textContent = "MUTE ALL";
    btn.classList.remove("muted");
  }
}

function playEatSound() {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.connect(gain);
  gain.connect(sfxGain);

  osc.type = "sine";
  osc.frequency.setValueAtTime(523.25, audioCtx.currentTime);
  osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.05);
  osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.1);

  gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);

  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.2);
}

function playTurnSound() {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.connect(gain);
  gain.connect(sfxGain);

  osc.type = "square";
  osc.frequency.setValueAtTime(200, audioCtx.currentTime);
  osc.frequency.linearRampToValueAtTime(300, audioCtx.currentTime + 0.05);

  gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);

  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.05);
}

function playTransitionSound() {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.connect(gain);
  gain.connect(sfxGain);

  osc.type = "triangle";
  osc.frequency.setValueAtTime(150, audioCtx.currentTime);
  osc.frequency.linearRampToValueAtTime(400, audioCtx.currentTime + 0.1);

  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);

  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.15);
}

function playGameOverSound() {
  if (!audioCtx) return;
  const notes = [392, 349.23, 311.13, 293.66];

  notes.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.connect(gain);
    gain.connect(sfxGain);

    osc.type = "sawtooth";
    osc.frequency.value = freq;

    const startTime = audioCtx.currentTime + i * 0.15;
    gain.gain.setValueAtTime(0.2, startTime);
    gain.gain.linearRampToValueAtTime(0.01, startTime + 0.2);

    osc.start(startTime);
    osc.stop(startTime + 0.2);
  });
}

function playNewRecordSound() {
  if (!audioCtx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];

  notes.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.connect(gain);
    gain.connect(sfxGain);

    osc.type = "sine";
    osc.frequency.value = freq;

    const startTime = audioCtx.currentTime + i * 0.1;
    gain.gain.setValueAtTime(0.25, startTime);
    gain.gain.linearRampToValueAtTime(0.01, startTime + 0.3);

    osc.start(startTime);
    osc.stop(startTime + 0.3);
  });
}

function playTeleportSound() {
  if (!audioCtx) return;

  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(sfxGain);

  osc1.type = "sine";
  osc2.type = "sawtooth";
  filter.type = "bandpass";
  filter.Q.value = 5;

  osc1.frequency.setValueAtTime(200, audioCtx.currentTime);
  osc1.frequency.linearRampToValueAtTime(800, audioCtx.currentTime + 0.15);
  osc1.frequency.linearRampToValueAtTime(300, audioCtx.currentTime + 0.3);

  osc2.frequency.setValueAtTime(150, audioCtx.currentTime);
  osc2.frequency.linearRampToValueAtTime(600, audioCtx.currentTime + 0.15);
  osc2.frequency.linearRampToValueAtTime(200, audioCtx.currentTime + 0.3);

  filter.frequency.setValueAtTime(400, audioCtx.currentTime);
  filter.frequency.linearRampToValueAtTime(1200, audioCtx.currentTime + 0.15);
  filter.frequency.linearRampToValueAtTime(400, audioCtx.currentTime + 0.3);

  gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);

  osc1.start(audioCtx.currentTime);
  osc2.start(audioCtx.currentTime);
  osc1.stop(audioCtx.currentTime + 0.35);
  osc2.stop(audioCtx.currentTime + 0.35);
}

function playMineExplosionSound() {
  if (!audioCtx) return;

  const bufferSize = audioCtx.sampleRate * 0.5;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.1));
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1000, audioCtx.currentTime);
  filter.frequency.linearRampToValueAtTime(100, audioCtx.currentTime + 0.3);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(sfxGain);

  noise.start(audioCtx.currentTime);
  noise.stop(audioCtx.currentTime + 0.5);

  const boom = audioCtx.createOscillator();
  const boomGain = audioCtx.createGain();

  boom.connect(boomGain);
  boomGain.connect(sfxGain);

  boom.type = "sine";
  boom.frequency.setValueAtTime(80, audioCtx.currentTime);
  boom.frequency.linearRampToValueAtTime(30, audioCtx.currentTime + 0.3);

  boomGain.gain.setValueAtTime(0.5, audioCtx.currentTime);
  boomGain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);

  boom.start(audioCtx.currentTime);
  boom.stop(audioCtx.currentTime + 0.4);
}

function playTechiesSound() {
  if (!audioCtx) return;

  const notes = [300, 350, 300, 400, 350, 450];

  notes.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.connect(gain);
    gain.connect(sfxGain);

    osc.type = "square";
    osc.frequency.value = freq;

    const startTime = audioCtx.currentTime + i * 0.08;
    gain.gain.setValueAtTime(0.15, startTime);
    gain.gain.linearRampToValueAtTime(0.01, startTime + 0.1);

    osc.start(startTime);
    osc.stop(startTime + 0.1);
  });
}

function startMusic() {
  if (!audioCtx || currentMusic) return;

  currentMusic = { playing: true, beatIndex: 0 };

  const bassNotes = [130.81, 146.83, 164.81, 146.83];
  const bassPattern = [0, 0, 1, 1, 2, 2, 1, 1];
  const arpNotes = [261.63, 329.63, 392, 329.63];

  const bpm = 120;
  const beatInterval = 60000 / bpm / 2;

  function playBeat() {
    if (!currentMusic || !currentMusic.playing) return;

    const bassOsc = audioCtx.createOscillator();
    const bassGain = audioCtx.createGain();
    bassOsc.connect(bassGain);
    bassGain.connect(musicGain);

    bassOsc.type = "triangle";
    bassOsc.frequency.value = bassNotes[bassPattern[currentMusic.beatIndex % bassPattern.length]];

    bassGain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    bassGain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);

    bassOsc.start(audioCtx.currentTime);
    bassOsc.stop(audioCtx.currentTime + 0.2);

    if (currentMusic.beatIndex % 2 === 0) {
      const arpOsc = audioCtx.createOscillator();
      const arpGain = audioCtx.createGain();
      arpOsc.connect(arpGain);
      arpGain.connect(musicGain);

      arpOsc.type = "sine";
      arpOsc.frequency.value = arpNotes[(currentMusic.beatIndex / 2) % arpNotes.length];

      arpGain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      arpGain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);

      arpOsc.start(audioCtx.currentTime);
      arpOsc.stop(audioCtx.currentTime + 0.15);
    }

    if (currentMusic.beatIndex % 4 === 0) {
      const noise = audioCtx.createOscillator();
      const noiseGain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(musicGain);

      noise.type = "square";
      noise.frequency.value = 800 + Math.random() * 200;
      filter.type = "highpass";
      filter.frequency.value = 5000;

      noiseGain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      noiseGain.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);

      noise.start(audioCtx.currentTime);
      noise.stop(audioCtx.currentTime + 0.05);
    }

    currentMusic.beatIndex++;
    currentMusic.timeout = setTimeout(playBeat, beatInterval);
  }

  playBeat();
}

function stopMusic() {
  if (currentMusic) {
    currentMusic.playing = false;
    if (currentMusic.timeout) {
      clearTimeout(currentMusic.timeout);
    }
    currentMusic = null;
  }
}

function pauseMusic() {
  if (currentMusic) {
    currentMusic.playing = false;
    if (currentMusic.timeout) {
      clearTimeout(currentMusic.timeout);
    }
  }
}

function resumeMusic() {
  if (currentMusic && !currentMusic.playing) {
    currentMusic.playing = true;
    startMusic();
  } else if (!currentMusic) {
    startMusic();
  }
}

function playCasinoSound(type) {
  if (!audioCtx) return;

  if (type === 'spin') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(sfxGain);
    osc.type = "square";
    osc.frequency.setValueAtTime(100, audioCtx.currentTime);
    osc.frequency.linearRampToValueAtTime(400, audioCtx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.15);
  } else if (type === 'win') {
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.type = "sine";
      osc.frequency.value = freq;
      const startTime = audioCtx.currentTime + i * 0.1;
      gain.gain.setValueAtTime(0.3, startTime);
      gain.gain.linearRampToValueAtTime(0.01, startTime + 0.2);
      osc.start(startTime);
      osc.stop(startTime + 0.2);
    });
  } else if (type === 'jackpot') {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.type = "sine";
      osc.frequency.value = freq;
      const startTime = audioCtx.currentTime + i * 0.08;
      gain.gain.setValueAtTime(0.4, startTime);
      gain.gain.linearRampToValueAtTime(0.01, startTime + 0.3);
      osc.start(startTime);
      osc.stop(startTime + 0.3);
    });
  } else if (type === 'lose') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(sfxGain);
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(200, audioCtx.currentTime);
    osc.frequency.linearRampToValueAtTime(100, audioCtx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.3);
  }
}
