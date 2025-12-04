let currentSkin = 'classic';

const SKINS = {
  classic: {
    headColor: 0x00ff00,
    headEmissive: 0x008800,
    bodyColor: 0x39ff14,
    bodyEmissive: 0x195f0a,
    headSize: 0.8,
    bodySize: 0.65,
    createHead: (size) => {
      const group = new THREE.Group();

      const headGeo = new THREE.BoxGeometry(size * 0.9, size * 0.7, size * 1.1);
      const headMat = new THREE.MeshPhongMaterial({
        color: 0x228b22,
        emissive: 0x114411,
        emissiveIntensity: 0.5,
        shininess: 60
      });
      const head = new THREE.Mesh(headGeo, headMat);
      group.add(head);

      const snoutGeo = new THREE.BoxGeometry(size * 0.6, size * 0.4, size * 0.4);
      const snout = new THREE.Mesh(snoutGeo, headMat);
      snout.position.set(0, -size * 0.1, size * 0.6);
      group.add(snout);

      const eyeWhiteGeo = new THREE.SphereGeometry(size * 0.15, 12, 12);
      const eyeWhiteMat = new THREE.MeshPhongMaterial({ color: 0xffffcc, emissive: 0x333300, emissiveIntensity: 0.3 });
      const eyePupilGeo = new THREE.SphereGeometry(size * 0.08, 8, 8);
      const eyePupilMat = new THREE.MeshPhongMaterial({ color: 0x000000 });

      [-1, 1].forEach(side => {
        const eyeWhite = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
        eyeWhite.position.set(side * size * 0.3, size * 0.2, size * 0.35);
        group.add(eyeWhite);

        const pupil = new THREE.Mesh(eyePupilGeo, eyePupilMat);
        pupil.position.set(side * size * 0.3, size * 0.2, size * 0.48);
        group.add(pupil);
      });

      const tongueGeo = new THREE.BoxGeometry(size * 0.05, size * 0.02, size * 0.3);
      const tongueMat = new THREE.MeshPhongMaterial({ color: 0xff3366, emissive: 0x660022 });
      const tongue = new THREE.Mesh(tongueGeo, tongueMat);
      tongue.position.set(0, -size * 0.15, size * 0.9);
      group.add(tongue);

      [-1, 1].forEach(side => {
        const fork = new THREE.Mesh(new THREE.BoxGeometry(size * 0.03, size * 0.02, size * 0.12), tongueMat);
        fork.position.set(side * size * 0.04, -size * 0.15, size * 1.05);
        fork.rotation.y = side * 0.3;
        group.add(fork);
      });

      return group;
    },
    createBody: (size, index) => {
      const group = new THREE.Group();

      const bodyGeo = new THREE.BoxGeometry(size * 0.75, size * 0.6, size * 0.9);
      const brightness = 1 - (index % 3) * 0.1;
      const bodyMat = new THREE.MeshPhongMaterial({
        color: new THREE.Color(0.14 * brightness, 0.55 * brightness, 0.14 * brightness),
        emissive: 0x0a350a,
        emissiveIntensity: 0.4,
        shininess: 50
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      group.add(body);

      if (index % 2 === 0) {
        const scaleGeo = new THREE.BoxGeometry(size * 0.2, size * 0.06, size * 0.15);
        const scaleMat = new THREE.MeshPhongMaterial({ color: 0x145214, emissive: 0x0a290a });
        const scale = new THREE.Mesh(scaleGeo, scaleMat);
        scale.position.set(0, size * 0.33, 0);
        group.add(scale);
      }

      const bellyGeo = new THREE.BoxGeometry(size * 0.5, size * 0.1, size * 0.7);
      const bellyMat = new THREE.MeshPhongMaterial({ color: 0x90ee90, emissive: 0x225522 });
      const belly = new THREE.Mesh(bellyGeo, bellyMat);
      belly.position.set(0, -size * 0.28, 0);
      group.add(belly);

      return group;
    },
    createFood: (size) => {
      const group = new THREE.Group();
      const pixelSize = size * 0.15;

      const redMat = new THREE.MeshPhongMaterial({ color: 0xff0000, emissive: 0x660000, emissiveIntensity: 0.6 });
      const darkRedMat = new THREE.MeshPhongMaterial({ color: 0xcc0000, emissive: 0x550000, emissiveIntensity: 0.5 });
      const greenMat = new THREE.MeshPhongMaterial({ color: 0x00aa00, emissive: 0x005500, emissiveIntensity: 0.5 });
      const brownMat = new THREE.MeshPhongMaterial({ color: 0x8b4513, emissive: 0x3d1f09, emissiveIntensity: 0.4 });
      const pixelGeo = new THREE.BoxGeometry(pixelSize, pixelSize, pixelSize);

      const applePixels = [
        { x: -1, y: -2, z: 0, mat: redMat }, { x: 0, y: -2, z: 0, mat: redMat }, { x: 1, y: -2, z: 0, mat: redMat },
        { x: -2, y: -1, z: 0, mat: redMat }, { x: -1, y: -1, z: 0, mat: darkRedMat }, { x: 0, y: -1, z: 0, mat: redMat },
        { x: 1, y: -1, z: 0, mat: redMat }, { x: 2, y: -1, z: 0, mat: redMat },
        { x: -2, y: 0, z: 0, mat: redMat }, { x: -1, y: 0, z: 0, mat: darkRedMat }, { x: 0, y: 0, z: 0, mat: redMat },
        { x: 1, y: 0, z: 0, mat: redMat }, { x: 2, y: 0, z: 0, mat: redMat },
        { x: -2, y: 1, z: 0, mat: redMat }, { x: -1, y: 1, z: 0, mat: redMat }, { x: 0, y: 1, z: 0, mat: redMat },
        { x: 1, y: 1, z: 0, mat: redMat }, { x: 2, y: 1, z: 0, mat: redMat },
        { x: -1, y: 2, z: 0, mat: redMat }, { x: 1, y: 2, z: 0, mat: redMat },
        { x: 0, y: 2, z: 0, mat: brownMat }, { x: 0, y: 3, z: 0, mat: brownMat },
        { x: 1, y: 3, z: 0, mat: greenMat }, { x: 2, y: 3, z: 0, mat: greenMat },
      ];

      applePixels.forEach(p => {
        const pixel = new THREE.Mesh(pixelGeo, p.mat);
        pixel.position.set(p.x * pixelSize, p.y * pixelSize, p.z * pixelSize);
        group.add(pixel);
      });

      return group;
    }
  },
  dragon: {
    headColor: 0xff4400,
    headEmissive: 0x881100,
    bodyColor: 0xff6600,
    bodyEmissive: 0x662200,
    headSize: 0.95,
    bodySize: 0.7,
    createHead: (size) => {
      const group = new THREE.Group();

      const skullGeo = new THREE.BoxGeometry(size * 1.0, size * 0.8, size * 1.3);
      const dragonMat = new THREE.MeshPhongMaterial({ color: 0xcc3300, emissive: 0x661100, emissiveIntensity: 0.6, shininess: 70 });
      const skull = new THREE.Mesh(skullGeo, dragonMat);
      group.add(skull);

      const snoutGeo = new THREE.BoxGeometry(size * 0.7, size * 0.5, size * 0.6);
      const snoutMat = new THREE.MeshPhongMaterial({ color: 0xaa2200, emissive: 0x551100, emissiveIntensity: 0.5 });
      const snout = new THREE.Mesh(snoutGeo, snoutMat);
      snout.position.set(0, -size * 0.15, size * 0.8);
      group.add(snout);

      const hornGeo = new THREE.ConeGeometry(size * 0.12, size * 0.7, 8);
      const hornMat = new THREE.MeshPhongMaterial({ color: 0x2a2a2a, emissive: 0x111111, shininess: 100 });
      [-1, 1].forEach(side => {
        const horn = new THREE.Mesh(hornGeo, hornMat);
        horn.position.set(side * size * 0.35, size * 0.55, -size * 0.2);
        horn.rotation.z = side * 0.4;
        horn.rotation.x = -0.3;
        group.add(horn);
      });

      const eyeGeo = new THREE.SphereGeometry(size * 0.14, 12, 12);
      const eyeMat = new THREE.MeshPhongMaterial({ color: 0xffcc00, emissive: 0xff8800, emissiveIntensity: 1.2 });
      [-1, 1].forEach(side => {
        const eye = new THREE.Mesh(eyeGeo, eyeMat);
        eye.position.set(side * size * 0.32, size * 0.15, size * 0.45);
        group.add(eye);
      });

      return group;
    },
    createBody: (size, index) => {
      const group = new THREE.Group();

      const hue = 0.05 + (index % 4) * 0.02;
      const bodyColor = new THREE.Color().setHSL(hue, 0.9, 0.4);

      const bodyGeo = new THREE.BoxGeometry(size * 0.85, size * 0.7, size * 0.95);
      const bodyMat = new THREE.MeshPhongMaterial({ color: bodyColor, emissive: 0x441100, emissiveIntensity: 0.4, shininess: 60 });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      group.add(body);

      const spikeCount = index % 2 === 0 ? 2 : 1;
      const spikeGeo = new THREE.ConeGeometry(size * 0.08, size * 0.35, 4);
      const spikeMat = new THREE.MeshPhongMaterial({ color: 0xff4400, emissive: 0x661100 });
      for (let i = 0; i < spikeCount; i++) {
        const spike = new THREE.Mesh(spikeGeo, spikeMat);
        spike.position.set(0, size * 0.5, size * (i * 0.3 - 0.15));
        group.add(spike);
      }

      return group;
    },
    createFood: (size) => {
      const group = new THREE.Group();
      const scale = size * 0.08 * PIXEL_ART_SCALE;

      const woolMat = new THREE.MeshPhongMaterial({ color: 0xe8e8e8, flatShading: true });
      const headMat = new THREE.MeshPhongMaterial({ color: 0x9e9e9e, flatShading: true });

      const bodyGeo = new THREE.BoxGeometry(scale * 6, scale * 4, scale * 5);
      const body = new THREE.Mesh(bodyGeo, woolMat);
      body.position.set(0, scale * 2, 0);
      group.add(body);

      const headGeo = new THREE.BoxGeometry(scale * 3, scale * 3, scale * 3);
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(0, scale * 2.5, scale * 4);
      group.add(head);

      group.position.y = scale * 0.5;
      return group;
    }
  },
  train: {
    headColor: 0x3366ff,
    headEmissive: 0x112266,
    bodyColor: 0x884422,
    bodyEmissive: 0x331100,
    headSize: 0.95,
    bodySize: 0.8,
    createHead: (size) => {
      const group = new THREE.Group();

      const boilerGeo = new THREE.CylinderGeometry(size * 0.4, size * 0.4, size * 1.0, 16);
      const boilerMat = new THREE.MeshPhongMaterial({ color: 0x1a1a1a, emissive: 0x0a0a0a, shininess: 90 });
      const boiler = new THREE.Mesh(boilerGeo, boilerMat);
      boiler.rotation.x = Math.PI / 2;
      boiler.position.set(0, size * 0.1, size * 0.1);
      group.add(boiler);

      const cabinGeo = new THREE.BoxGeometry(size * 0.9, size * 0.7, size * 0.5);
      const cabinMat = new THREE.MeshPhongMaterial({ color: 0xcc2222, emissive: 0x440a0a, shininess: 60 });
      const cabin = new THREE.Mesh(cabinGeo, cabinMat);
      cabin.position.set(0, size * 0.2, -size * 0.4);
      group.add(cabin);

      const chimneyGeo = new THREE.CylinderGeometry(size * 0.12, size * 0.18, size * 0.5, 12);
      const chimneyMat = new THREE.MeshPhongMaterial({ color: 0x222222, emissive: 0x111111 });
      const chimney = new THREE.Mesh(chimneyGeo, chimneyMat);
      chimney.position.set(0, size * 0.6, size * 0.35);
      group.add(chimney);

      const lightGeo = new THREE.CylinderGeometry(size * 0.12, size * 0.1, size * 0.15, 12);
      const lightMat = new THREE.MeshPhongMaterial({ color: 0xffff88, emissive: 0xffff44, emissiveIntensity: 1.5 });
      const light = new THREE.Mesh(lightGeo, lightMat);
      light.rotation.x = Math.PI / 2;
      light.position.set(0, size * 0.35, size * 0.65);
      group.add(light);

      return group;
    },
    createBody: (size, index) => {
      const group = new THREE.Group();

      const wagonTypes = [
        { color: 0x8b4513, type: 'freight' },
        { color: 0x2e8b57, type: 'passenger' },
        { color: 0x4a4a4a, type: 'coal' }
      ];
      const wagon = wagonTypes[index % wagonTypes.length];

      const bodyGeo = new THREE.BoxGeometry(size * 0.85, size * 0.5, size * 0.9);
      const bodyMat = new THREE.MeshPhongMaterial({
        color: wagon.color,
        emissive: new THREE.Color(wagon.color).multiplyScalar(0.2),
        shininess: 40
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = size * 0.05;
      group.add(body);

      const wheelGeo = new THREE.CylinderGeometry(size * 0.15, size * 0.15, size * 0.06, 12);
      const wheelMat = new THREE.MeshPhongMaterial({ color: 0x333333, emissive: 0x111111, shininess: 70 });

      [-1, 1].forEach(side => {
        [-0.25, 0.25].forEach(zOff => {
          const wheel = new THREE.Mesh(wheelGeo, wheelMat);
          wheel.position.set(side * size * 0.38, -size * 0.35, size * zOff);
          wheel.rotation.z = Math.PI / 2;
          group.add(wheel);
        });
      });

      return group;
    },
    createFood: (size) => {
      const group = new THREE.Group();

      const containerMat = new THREE.MeshPhongMaterial({ color: 0xdd4422, emissive: 0x551100, emissiveIntensity: 0.5, shininess: 50 });
      const goldMat = new THREE.MeshPhongMaterial({ color: 0xffd700, emissive: 0x886600, emissiveIntensity: 0.8, shininess: 100 });

      const containerGeo = new THREE.BoxGeometry(size * 0.7, size * 0.45, size * 0.5);
      const container = new THREE.Mesh(containerGeo, containerMat);
      container.position.y = size * 0.1;
      group.add(container);

      const barGeo = new THREE.BoxGeometry(size * 0.15, size * 0.08, size * 0.08);
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          const bar = new THREE.Mesh(barGeo, goldMat);
          bar.position.set((col - 1) * size * 0.18, size * 0.38 + row * size * 0.1, 0);
          group.add(bar);
        }
      }

      return group;
    }
  }
};

function setSkin(skinName) {
  if (SKINS[skinName]) {
    currentSkin = skinName;
    document.querySelectorAll('.skin-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.skin === skinName);
    });
    if (snake.length > 0) {
      rebuildSnakeMeshes();
    }
    if (apple && appleMesh) {
      rebuildFoodMesh();
    }
  }
}
