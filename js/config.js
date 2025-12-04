const PIXEL_ART_SCALE = 1.4;

const CONFIG = {
  gridSize: 8,
  cubeSize: 10,
  stepInterval: 180,
  initialLength: 3,
};

const FACE = {
  POS_X: 0,
  NEG_X: 1,
  POS_Y: 2,
  NEG_Y: 3,
  POS_Z: 4,
  NEG_Z: 5,
};

const DIR = {
  POS_I: 0,
  NEG_I: 1,
  POS_J: 2,
  NEG_J: 3,
};

const OPPOSITE_DIR = { 0: 1, 1: 0, 2: 3, 3: 2 };

const NORMAL_TO_FACE = {
  "1,0,0": FACE.POS_X,
  "-1,0,0": FACE.NEG_X,
  "0,1,0": FACE.POS_Y,
  "0,-1,0": FACE.NEG_Y,
  "0,0,1": FACE.POS_Z,
  "0,0,-1": FACE.NEG_Z,
};

const FACE_NAMES = {
  [FACE.POS_X]: "POS_X",
  [FACE.NEG_X]: "NEG_X",
  [FACE.POS_Y]: "POS_Y",
  [FACE.NEG_Y]: "NEG_Y",
  [FACE.POS_Z]: "POS_Z",
  [FACE.NEG_Z]: "NEG_Z",
};

const DIR_NAMES = {
  [DIR.POS_I]: "+i",
  [DIR.NEG_I]: "-i",
  [DIR.POS_J]: "+j",
  [DIR.NEG_J]: "-j",
};

const FACE_COLORS = {
  [FACE.POS_X]: 0xff4444,
  [FACE.NEG_X]: 0xff8800,
  [FACE.POS_Y]: 0x44ff44,
  [FACE.NEG_Y]: 0x8844ff,
  [FACE.POS_Z]: 0x4444ff,
  [FACE.NEG_Z]: 0xffff44,
};

const FACE_DATA = {
  [FACE.POS_X]: {
    normal: [1, 0, 0],
    axisI: [0, 0, -1],
    axisJ: [0, 1, 0],
  },
  [FACE.NEG_X]: {
    normal: [-1, 0, 0],
    axisI: [0, 0, 1],
    axisJ: [0, 1, 0],
  },
  [FACE.POS_Y]: {
    normal: [0, 1, 0],
    axisI: [1, 0, 0],
    axisJ: [0, 0, -1],
  },
  [FACE.NEG_Y]: {
    normal: [0, -1, 0],
    axisI: [1, 0, 0],
    axisJ: [0, 0, 1],
  },
  [FACE.POS_Z]: { normal: [0, 0, 1], axisI: [1, 0, 0], axisJ: [0, 1, 0] },
  [FACE.NEG_Z]: {
    normal: [0, 0, -1],
    axisI: [-1, 0, 0],
    axisJ: [0, 1, 0],
  },
};

const TURN_RIGHT = {
  [DIR.POS_I]: DIR.NEG_J,
  [DIR.NEG_I]: DIR.POS_J,
  [DIR.POS_J]: DIR.POS_I,
  [DIR.NEG_J]: DIR.NEG_I,
};

const TURN_LEFT = {
  [DIR.POS_I]: DIR.POS_J,
  [DIR.NEG_I]: DIR.NEG_J,
  [DIR.POS_J]: DIR.NEG_I,
  [DIR.NEG_J]: DIR.POS_I,
};

const vectorEqual = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
const vectorNeg = (v) => [-v[0], -v[1], -v[2]];
const vectorKey = (v) => `${v[0]},${v[1]},${v[2]}`;

function normalToFace(normal) {
  return NORMAL_TO_FACE[vectorKey(normal)];
}

function dirFromVector(vec, data) {
  if (vectorEqual(vec, data.axisI)) return DIR.POS_I;
  if (vectorEqual(vec, vectorNeg(data.axisI))) return DIR.NEG_I;
  if (vectorEqual(vec, data.axisJ)) return DIR.POS_J;
  if (vectorEqual(vec, vectorNeg(data.axisJ))) return DIR.NEG_J;
  throw new Error("Invalid direction mapping");
}
