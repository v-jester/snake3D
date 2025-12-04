# Snake 3D - On the Surface of a Cube

3D змейка на поверхности куба с использованием Three.js.

## Структура проекта

```
game/
├── index.html          # Главный HTML файл
├── css/
│   ├── main.css        # Базовые стили, переменные, загрузка
│   ├── menu.css        # Стили меню, паузы, game over
│   ├── hud.css         # Интерфейс во время игры (счёт)
│   └── casino.css      # Стили слот-машины
└── js/
    ├── config.js       # Константы и конфигурация
    ├── audio.js        # Звуковая система
    ├── skins.js        # Скины змейки
    ├── cube.js         # Three.js сцена и куб
    ├── snake.js        # Логика змейки
    ├── teleport.js     # Порталы телепортации
    ├── mines.js        # Система мин (Techies)
    ├── casino.js       # Мини-игра казино
    └── game.js         # Главный игровой цикл
```

---

## Подробное описание файлов

### index.html

Главный файл. Содержит:
- Подключение CSS файлов
- HTML структура всех экранов (меню, пауза, game over, HUD)
- Подключение Three.js из CDN
- Подключение JS файлов в правильном порядке

**Порядок загрузки JS важен:**
```html
<script src="js/config.js"></script>    <!-- Сначала константы -->
<script src="js/audio.js"></script>     <!-- Звук (независим) -->
<script src="js/skins.js"></script>     <!-- Скины (независимы) -->
<script src="js/cube.js"></script>      <!-- Three.js сцена -->
<script src="js/snake.js"></script>     <!-- Логика змейки -->
<script src="js/teleport.js"></script>  <!-- Порталы -->
<script src="js/mines.js"></script>     <!-- Мины -->
<script src="js/casino.js"></script>    <!-- Казино -->
<script src="js/game.js"></script>      <!-- Главный цикл (последний!) -->
```

---

### js/config.js

**Назначение:** Все константы и настройки игры.

**Основные переменные:**

```javascript
const PIXEL_ART_SCALE = 1.4;  // Масштаб пиксель-арта

const CONFIG = {
  gridSize: 8,        // Размер сетки на каждой грани (8x8)
  cubeSize: 10,       // Размер куба в единицах Three.js
  stepInterval: 180,  // Интервал движения змейки (мс)
  initialLength: 3,   // Начальная длина змейки
};
```

**Система граней куба:**

```javascript
// 6 граней куба
const FACE = {
  POS_X: 0,  // Правая грань (+X)
  NEG_X: 1,  // Левая грань (-X)
  POS_Y: 2,  // Верхняя грань (+Y)
  NEG_Y: 3,  // Нижняя грань (-Y)
  POS_Z: 4,  // Передняя грань (+Z)
  NEG_Z: 5,  // Задняя грань (-Z)
};

// 4 направления движения на каждой грани
const DIR = {
  POS_I: 0,  // Вправо по локальной оси I
  NEG_I: 1,  // Влево по локальной оси I
  POS_J: 2,  // Вверх по локальной оси J
  NEG_J: 3,  // Вниз по локальной оси J
};
```

**FACE_DATA** - ключевая структура для работы с гранями:

```javascript
const FACE_DATA = {
  [FACE.POS_X]: {
    normal: [1, 0, 0],    // Нормаль грани (направление наружу)
    axisI: [0, 0, -1],    // Локальная ось I (горизонталь)
    axisJ: [0, 1, 0],     // Локальная ось J (вертикаль)
  },
  // ... для каждой грани
};
```

**Вспомогательные функции:**
- `vectorEqual(a, b)` - сравнение векторов
- `vectorNeg(v)` - инверсия вектора
- `vectorKey(v)` - вектор в строку для ключа
- `normalToFace(normal)` - получить грань по нормали
- `dirFromVector(vec, data)` - получить направление из мирового вектора

---

### js/cube.js

**Назначение:** Инициализация Three.js, создание 3D сцены и куба.

**Глобальные переменные:**
```javascript
let scene, camera, renderer, cubeGroup;  // Three.js объекты
let snakeMeshes = [];  // Массив 3D мешей сегментов змейки
let appleMesh;         // Меш яблока
```

**Основные функции:**

#### `initThreeJS()`
Создаёт Three.js сцену:
- Камера: `PerspectiveCamera` с углом 40°
- Рендерер: `WebGLRenderer` с antialiasing
- Освещение: ambient + directional + 2 point lights
- Звёздный фон: 800 случайных точек

#### `createCube()`
Создаёт визуальный куб:
- `BoxGeometry` с 6 материалами (цвет для каждой грани)
- Рёбра куба (зелёный контур)
- Сетка на каждой грани

#### `faceToWorld(face, i, j)`
**Ключевая функция!** Преобразует координаты ячейки в мировые координаты.

```javascript
// face - номер грани (0-5)
// i, j - координаты в сетке (0 до gridSize-1)
// Возвращает THREE.Vector3 - позиция в 3D пространстве
```

Логика:
1. Берёт данные грани из `FACE_DATA`
2. Вычисляет локальные координаты `li`, `lj` от -half до +half
3. Смещает точку по нормали грани + по осям I и J

#### `getSegmentOrientation(face, dir)`
Вычисляет кватернион поворота для сегмента змейки.

#### `computeTransition(face, i, j, dir)`
**Ключевая функция!** Вычисляет переход на другую грань куба.

Когда змейка выходит за край грани:
1. Определяет новую грань по направлению движения
2. Преобразует координаты в новую систему координат
3. Вычисляет новое направление движения

#### `getNextPosition(face, i, j, dir)`
Возвращает следующую позицию змейки. Если выходит за грань - вызывает `computeTransition`.

---

### js/snake.js

**Назначение:** Логика змейки - создание, движение, столкновения.

**Глобальные переменные:**
```javascript
let snake = [];              // Массив сегментов [{face, i, j, dir}, ...]
let snakeDir = DIR.POS_I;    // Текущее направление
let nextDir = DIR.POS_I;     // Следующее направление (буфер ввода)
let apple = { face, i, j };  // Позиция яблока
```

**Основные функции:**

#### `createSegmentMesh(isHead, index)`
Создаёт 3D меш сегмента. Использует текущий скин из `skins.js`.

#### `createSnake()`
Инициализирует змейку:
- Очищает старые меши
- Создаёт 3 сегмента на грани POS_Z
- Позиция: центр грани

#### `updateSnakeVisuals()`
Обновляет позиции и повороты всех мешей змейки.

#### `spawnApple()`
Спавнит яблоко в случайной свободной ячейке (до 1000 попыток).

#### `moveSnake()`
**Главная функция движения!**

Порядок действий:
1. `snakeDir = nextDir` - применить буферизованный ввод
2. `getNextPosition()` - вычислить следующую позицию
3. Проверка столкновения с собой → `gameOver()`
4. Проверка столкновения с миной → `gameOver()`
5. Проверка казино чипа → `openCasino()`
6. Проверка телепорта → телепортация
7. `snake.unshift(newHead)` - добавить новую голову
8. Если съели яблоко → `score++`, `spawnApple()`
9. Иначе → `snake.pop()` - удалить хвост
10. `updateSnakeVisuals()` - обновить графику

---

### js/audio.js

**Назначение:** Звуковая система на Web Audio API.

**Глобальные переменные:**
```javascript
let audioCtx = null;      // AudioContext
let musicGain = null;     // Громкость музыки
let sfxGain = null;       // Громкость эффектов
let masterGain = null;    // Общая громкость
let isMuted = false;      // Флаг мута
let musicVolume = 0.3;    // 0-1
let sfxVolume = 0.5;      // 0-1
let currentMusic = null;  // Объект текущей музыки
```

**Функции звуковых эффектов:**

| Функция | Описание | Как работает |
|---------|----------|--------------|
| `playEatSound()` | Поедание яблока | 3 ноты вверх (C-E-G) |
| `playTurnSound()` | Поворот | Короткий square wave |
| `playTransitionSound()` | Переход грани | Triangle wave sweep |
| `playGameOverSound()` | Конец игры | 4 ноты вниз (sawtooth) |
| `playNewRecordSound()` | Новый рекорд | 4 ноты вверх |
| `playTeleportSound()` | Телепорт | 2 осциллятора + фильтр |
| `playMineExplosionSound()` | Взрыв мины | Белый шум + низкий бас |
| `playTechiesSound()` | Предупреждение | 6 нот square wave |

**Музыка:**

`startMusic()` создаёт простой loop:
- Bass: triangle wave, ноты C-D-E-D
- Arp: sine wave, арпеджио
- Hi-hat: filtered square wave

Музыка генерируется в реальном времени через `setTimeout`.

---

### js/skins.js

**Назначение:** Система скинов змейки.

**Структура скина:**
```javascript
const SKINS = {
  classic: {
    name: "Classic",
    headColor: 0x39ff14,      // Цвет головы
    headEmissive: 0x115500,   // Свечение головы
    bodyColor: 0x00dd00,      // Цвет тела
    bodyEmissive: 0x004400,   // Свечение тела
    headSize: 0.85,           // Размер головы
    bodySize: 0.75,           // Размер тела
    createHead: function(s) { ... },  // Кастомный меш головы
    createBody: function(s, idx) { ... },  // Кастомный меш тела
    createFood: function(baseSize) { ... },  // Кастомный меш еды
  },
  dragon: { ... },
  train: { ... },
};
```

**Доступные скины:**
- **classic** - Неоновая зелёная змейка
- **dragon** - Красный дракон с шипами
- **train** - Поезд с вагонами

**Функция `setSkin(skinName)`:**
1. Обновляет `currentSkin`
2. Перестраивает меши змейки
3. Перестраивает меш еды
4. Обновляет UI кнопки

---

### js/teleport.js

**Назначение:** Система порталов телепортации.

**Глобальные переменные (в game.js):**
```javascript
let teleportEntry = null;      // {face, i, j} входа
let teleportExit = null;       // {face, i, j} выхода
let teleportEntryMesh = null;  // 3D меш входа
let teleportExitMesh = null;   // 3D меш выхода
let teleportActive = true;     // Активны ли порталы
let teleportInUse = false;     // Змейка сейчас в портале
```

**Функции:**

#### `createTeleportMesh(isEntry)`
Создаёт визуал портала:
- Torus (кольцо)
- Circle (внутренний диск)
- 6 вращающихся частиц

Цвета: вход - cyan, выход - orange.

#### `spawnTeleports()`
Спавнит 2 портала на разных гранях.

#### `animateTeleports(time)`
Анимирует вращение частиц и внутреннего диска.

**Логика телепортации (в snake.js → moveSnake):**
1. Змейка входит в портал entry → выходит из exit
2. Змейка входит в портал exit → выходит из entry
3. После телепортации `teleportInUse = true`
4. Когда хвост покидает порталы → удалить порталы, запланировать респавн

---

### js/mines.js

**Назначение:** Система мин (референс на Techies из Dota 2).

**Глобальные переменные (в game.js):**
```javascript
let mines = [];              // Массив мин [{face, i, j, mesh, ...}, ...]
let minesActive = false;     // Активны ли мины
let techiesEventTimer = null;  // Таймер появления
let minesRemoveTimer = null;   // Таймер удаления
```

**Функции:**

#### `createMineMesh()`
Создаёт 3D пиксель-арт мину:
- Сфера из вокселей (красная с градиентом)
- 6 шипов по осям
- 8 диагональных шипов
- Жёлтые полоски предупреждения
- Центральное свечение

#### `spawnMines()`
Спавнит 5-8 мин в случайных позициях.

#### `scheduleTechiesEvent()`
Планирует появление мин через 10-20 секунд:
1. Показать предупреждение (2 сек)
2. Спавнить мины
3. Через 10-15 сек удалить мины
4. Запланировать следующий ивент

#### `animateMines(time)`
- Вращение мин вокруг нормали грани
- Пульсация центрального свечения

#### `checkMineCollision(face, i, j)`
Проверяет столкновение с миной.

---

### js/casino.js

**Назначение:** Мини-игра слот-машина.

**Глобальные переменные:**
```javascript
let casinoChip = null;       // Позиция чипа {face, i, j}
let casinoChipMesh = null;   // 3D меш чипа
let casinoActive = false;    // Чип на поле
let casinoSpawnTimer = null; // Таймер спавна
let currentBet = 10;         // Текущая ставка
let isSpinning = false;      // Крутятся ли барабаны
```

**Символы и веса:**
```javascript
const SLOT_SYMBOLS = ['🍎', '🍋', '🍒', '💎', '7️⃣'];
const SLOT_WEIGHTS = [30, 25, 20, 15, 10];  // Вероятности
```

**Функции:**

#### `createCasinoChipMesh()`
Создаёт пиксель-арт покерную фишку с пикой.

#### `spawnCasinoChip()`
Спавнит чип через 10-20 сек, исчезает через 20 сек.

#### `openCasino()`
Открывает UI казино, ставит игру на паузу.

#### `spinSlots()`
1. Снять ставку со счёта
2. Анимация барабанов (2 сек)
3. Остановить барабаны по очереди
4. `calculateWinnings()`

#### `calculateWinnings(r1, r2, r3)`
| Комбинация | Множитель |
|------------|-----------|
| 🍎🍎🍎 | x2 |
| 🍋🍋🍋 | x3 |
| 🍒🍒🍒 | x5 |
| 💎💎💎 | x10 |
| 7️⃣7️⃣7️⃣ | x20 |
| Любая пара | x1 |
| Ничего | 0, отнять сегменты змейки |

---

### js/game.js

**Назначение:** Главный игровой цикл, управление состоянием.

**Глобальные переменные:**
```javascript
let gameState = "menu";  // "menu" | "playing" | "paused" | "gameover" | "casino"
let score = 0;
let bestScore = parseInt(localStorage.getItem("snake3d_best")) || 0;
let lastStepTime = 0;    // Время последнего шага

// Камера
let cameraTargetPos, currentCameraPos;
let currentLookAt, currentCameraUp, targetCameraUp;
```

**Функции:**

#### `handleKey(e)`
Обработка клавиатуры:
- **Space/Enter** в меню → `startGame()`
- **Escape** → пауза/продолжить
- **WASD/Arrows** → изменить `nextDir`

Управление:
- **A/←** - поворот налево
- **D/→** - поворот направо
- **W/↑** - продолжить прямо
- **S/↓** - ничего (нельзя назад)

#### `updateCamera()`
Плавное следование камеры за змейкой:
1. Целевая позиция = нормаль грани * 28
2. Целевой up = направление движения
3. Интерполяция с `smoothFactor = 0.05`

#### `startGame()`
1. Инициализировать аудио
2. Сбросить счёт
3. Скрыть меню
4. Очистить таймеры
5. Пересоздать куб
6. Создать змейку, яблоко, телепорты
7. Запланировать мины и казино
8. Запустить музыку

#### `gameOver()`
1. Остановить музыку
2. Очистить все объекты
3. Проверить рекорд → сохранить в localStorage
4. Показать экран game over

#### `animate(time)`
Главный цикл (requestAnimationFrame):
1. Вращать яблоко
2. Анимировать телепорты
3. Анимировать мины
4. Анимировать казино чип
5. Если играем и прошёл `stepInterval` → `moveSnake()`
6. `updateCamera()`
7. `renderer.render()`

#### `init()`
Точка входа:
1. Показать best score
2. `initThreeJS()`
3. `createCube()`
4. `createSnake()`
5. `createApple()`
6. Навесить обработчики событий
7. Скрыть loading screen
8. Запустить `animate()`

---

## CSS файлы

### css/main.css
- CSS переменные (цвета неона)
- Базовый reset
- Стили canvas
- Loading screen

### css/menu.css
- Меню (gradient фон, кнопки)
- Game over screen
- Pause screen
- Sound settings
- Skin selector
- Techies warning animation

### css/hud.css
- Score panel (правый верхний угол)
- Game title

### css/casino.css
- Slot machine (pixel art стиль)
- Reels animation
- Lever animation
- Paytable

---

## Ключевые концепции

### 1. Система координат грани

Каждая грань имеет:
- **normal** - вектор наружу
- **axisI** - горизонтальная ось
- **axisJ** - вертикальная ось

Позиция ячейки (i, j) где i,j от 0 до gridSize-1.

### 2. Переход между гранями

Когда i или j выходят за пределы:
1. Определить направление выхода
2. Найти соседнюю грань
3. Преобразовать координаты
4. Определить новое направление

### 3. Буферизация ввода

`nextDir` хранит следующий поворот. Применяется в начале `moveSnake()`.
Это предотвращает:
- Разворот на 180°
- Потерю ввода между кадрами

### 4. Состояния игры

```
menu → playing → paused → playing
                       ↘ gameover → menu
     → playing → casino → playing
```

---

## Как добавить новый скин

1. В `skins.js` добавить объект:
```javascript
myNewSkin: {
  name: "My Skin",
  headColor: 0xffffff,
  bodyColor: 0xcccccc,
  // ... остальные поля
  createHead: function(s) {
    // Вернуть THREE.Group или THREE.Mesh
  },
}
```

2. В `index.html` добавить кнопку:
```html
<button class="skin-btn" data-skin="myNewSkin">MY SKIN</button>
```

---

## Как добавить новый ивент (типа мин)

1. Создать файл `js/myevent.js`
2. Добавить глобальные переменные в `game.js`
3. Создать функции:
   - `createMyEventMesh()` - визуал
   - `spawnMyEvent()` - спавн
   - `removeMyEvent()` - удаление
   - `scheduleMyEvent()` - планирование
   - `animateMyEvent(time)` - анимация
   - `checkMyEventCollision(face, i, j)` - проверка
4. Вызвать в `game.js`:
   - `scheduleMyEvent()` в `startGame()`
   - `removeMyEvent()` в `gameOver()`
   - `animateMyEvent(time)` в `animate()`
   - Проверку в `moveSnake()`
5. Подключить в `index.html` перед `game.js`
