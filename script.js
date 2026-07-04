const elements = {
  board: document.querySelector(".board"),
  modal: document.querySelector(".modal"),
  startPanel: document.querySelector(".start-game"),
  gameOverPanel: document.querySelector(".game-over"),
  startButton: document.querySelector(".start-btn"),
  restartButton: document.querySelector(".restart-btn"),
  controlButtons: document.querySelectorAll(".control-btn"),
  highScore: document.querySelector("#high-score"),
  score: document.querySelector("#score"),
  time: document.querySelector("#time"),
};

const config = {
  rows: 20,
  speed: 160,
  pointsPerFood: 10,
  storageKey: "snake-high-score",
};

const state = {
  snake: [],
  food: null,
  direction: "right",
  nextDirection: "right",
  score: 0,
  highScore: Number(localStorage.getItem(config.storageKey)) || 0,
  elapsedSeconds: 0,
  gameIntervalId: null,
  timerIntervalId: null,
  isRunning: false,
};

let displayedScore = 0;
let displayedHighScore = 0;

const directionMoves = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const oppositeDirections = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

function formatScore(value) {
  return String(value).padStart(4, "0");
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function samePosition(first, second) {
  return first.x === second.x && first.y === second.y;
}

function getCellSize() {
  return elements.board.clientHeight / config.rows;
}

function updateGridSize() {
  const cellSize = getCellSize();
  state.cols = Math.max(
    config.rows,
    Math.floor(elements.board.clientWidth / cellSize),
  );
  elements.board.style.setProperty("--cell-size", `${cellSize}px`);
}

function getRandomPosition() {
  return {
    x: Math.floor(Math.random() * state.cols),
    y: Math.floor(Math.random() * config.rows),
  };
}

function isOnSnake(position) {
  return state.snake.some((segment) => samePosition(segment, position));
}

function createFood() {
  const totalCells = state.cols * config.rows;

  if (state.snake.length >= totalCells) {
    return null;
  }

  let nextFood = getRandomPosition();

  while (isOnSnake(nextFood)) {
    nextFood = getRandomPosition();
  }

  return nextFood;
}

function createPiece(className, position) {
  const cellSize = getCellSize();
  const piece = document.createElement("div");

  piece.className = className;
  piece.style.width = `${cellSize}px`;
  piece.style.height = `${cellSize}px`;
  piece.style.left = `${position.x * cellSize}px`;
  piece.style.top = `${position.y * cellSize}px`;

  return piece;
}

function createExplosion(position) {
  const cellSize = getCellSize();
  const centerX = position.x * cellSize + cellSize / 2;
  const centerY = position.y * cellSize + cellSize / 2;
  const particleCount = 8;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("div");
    particle.className = "food-particle";

    const size = Math.random() * 6 + 4;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;

    particle.style.left = `${centerX - size / 2}px`;
    particle.style.top = `${centerY - size / 2}px`;

    elements.board.parentElement.appendChild(particle);

    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 40 + 20;

    const targetX = centerX - size / 2 + Math.cos(angle) * distance;
    const targetY = centerY - size / 2 + Math.sin(angle) * distance;

    gsap.to(particle, {
      left: targetX,
      top: targetY,
      opacity: 0,
      scale: 0.2,
      duration: Math.random() * 0.3 + 0.3,
      ease: "power2.out",
      onComplete: () => {
        particle.remove();
      },
    });
  }
}

function renderStats() {
  elements.time.innerText = formatTime(state.elapsedSeconds);

  if (state.score !== displayedScore) {
    const tempObj = { val: displayedScore };
    displayedScore = state.score;

    gsap.to(tempObj, {
      val: state.score,
      duration: 0.45,
      ease: "power1.out",
      snap: { val: 1 },
      onUpdate: () => {
        elements.score.innerText = formatScore(tempObj.val);
      },
    });
  } else {
    elements.score.innerText = formatScore(state.score);
  }

  if (state.highScore !== displayedHighScore) {
    const tempObj = { val: displayedHighScore };
    displayedHighScore = state.highScore;

    gsap.to(tempObj, {
      val: state.highScore,
      duration: 0.45,
      ease: "power1.out",
      snap: { val: 1 },
      onUpdate: () => {
        elements.highScore.innerText = formatScore(tempObj.val);
      },
    });
  } else {
    elements.highScore.innerText = formatScore(state.highScore);
  }
}

function renderBoard() {
  elements.board.innerHTML = "";
  state.snake.forEach((segment, index) => {
    if (index === 0) {
      const className = `snake-segment snake-head snake-head-${state.direction}`;
      const headPiece = createPiece(className, segment);

      const leftEye = document.createElement("div");
      leftEye.className = "snake-eye eye-left";

      const rightEye = document.createElement("div");
      rightEye.className = "snake-eye eye-right";

      headPiece.appendChild(leftEye);
      headPiece.appendChild(rightEye);

      elements.board.appendChild(headPiece);
    } else {
      const className = "snake-segment";
      elements.board.appendChild(createPiece(className, segment));
    }
  });

  if (state.food) {
    elements.board.appendChild(createPiece("food", state.food));
  }
}

function renderGame() {
  renderStats();
  renderBoard();
}

function getNextHead() {
  const currentHead = state.snake[0];
  const move = directionMoves[state.direction];

  return {
    x: currentHead.x + move.x,
    y: currentHead.y + move.y,
  };
}

function isWallCollision(position) {
  return (
    position.x < 0 ||
    position.x >= state.cols ||
    position.y < 0 ||
    position.y >= config.rows
  );
}

function isSnakeCollision(position, willEatFood) {
  const bodyToCheck = willEatFood ? state.snake : state.snake.slice(0, -1);

  return bodyToCheck.some((segment) => samePosition(segment, position));
}

function updateHighScore() {
  if (state.score <= state.highScore) {
    return;
  }

  state.highScore = state.score;
  localStorage.setItem(config.storageKey, String(state.highScore));
}

function moveSnake() {
  state.direction = state.nextDirection;

  const nextHead = getNextHead();
  const willEatFood = state.food && samePosition(nextHead, state.food);

  if (isWallCollision(nextHead) || isSnakeCollision(nextHead, willEatFood)) {
    endGame();
    return;
  }

  state.snake.unshift(nextHead);

  if (willEatFood) {
    createExplosion(state.food);
    state.score += config.pointsPerFood;
    updateHighScore();
    state.food = createFood();
    gsap.fromTo(
      elements.score.parentElement,
      { scale: 1.15 },
      { scale: 1, duration: 0.35, ease: "back.out(2)" }
    );
  } else {
    state.snake.pop();
  }

  renderGame();
}

function resetState() {
  updateGridSize();
  const startX = Math.floor(state.cols / 2);
  const startY = Math.floor(config.rows / 2);

  state.snake = [
    { x: startX, y: startY },
    { x: startX - 1, y: startY },
    { x: startX - 2, y: startY },
  ];
  state.direction = "right";
  state.nextDirection = "right";
  state.score = 0;
  state.elapsedSeconds = 0;
  state.isRunning = true;
  state.food = createFood();
  displayedScore = 0;
  displayedHighScore = state.highScore;
}

function startIntervals() {
  clearInterval(state.gameIntervalId);
  clearInterval(state.timerIntervalId);

  state.gameIntervalId = setInterval(moveSnake, config.speed);
  state.timerIntervalId = setInterval(() => {
    state.elapsedSeconds += 1;
    renderStats();
  }, 1000);
}

function stopIntervals() {
  clearInterval(state.gameIntervalId);
  clearInterval(state.timerIntervalId);
  state.gameIntervalId = null;
  state.timerIntervalId = null;
}

function showStartPanel() {
  elements.startPanel.classList.remove("hidden");
  elements.gameOverPanel.classList.add("hidden");
  elements.modal.classList.remove("hidden");
  gsap.set(elements.modal, { opacity: 1 });
}

function hideModal() {
  gsap.to(elements.modal, {
    opacity: 0,
    duration: 0.25,
    onComplete: () => {
      elements.modal.classList.add("hidden");
    },
  });
}

function showGameOverPanel() {
  elements.startPanel.classList.add("hidden");
  elements.gameOverPanel.classList.remove("hidden");
  elements.modal.classList.remove("hidden");

  gsap.fromTo(elements.modal, { opacity: 0 }, { opacity: 1, duration: 0.25 });
  gsap.fromTo(
    elements.gameOverPanel,
    { scale: 0.92 },
    { scale: 1, duration: 0.25, ease: "back.out(1.7)" },
  );
}

function startGame() {
  stopIntervals();
  resetState();
  renderGame();
  hideModal();
  startIntervals();
}

function endGame() {
  state.isRunning = false;
  stopIntervals();
  showGameOverPanel();
}

function changeDirection(newDirection) {
  if (!state.isRunning || !directionMoves[newDirection]) {
    return;
  }

  if (oppositeDirections[newDirection] === state.direction) {
    return;
  }

  state.nextDirection = newDirection;
}

function handleKeyboardInput(event) {
  const keyDirections = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
  };

  const newDirection = keyDirections[event.key];

  if (!newDirection) {
    return;
  }

  event.preventDefault();
  changeDirection(newDirection);
}

function handleControlInput(event) {
  event.preventDefault();
  changeDirection(event.currentTarget.dataset.direction);
}

function bindEvents() {
  elements.startButton.addEventListener("click", startGame);
  elements.restartButton.addEventListener("click", startGame);
  elements.controlButtons.forEach((button) => {
    button.addEventListener("pointerdown", handleControlInput);
  });

  addEventListener("keydown", handleKeyboardInput);
  addEventListener("resize", renderBoard);
}

function init() {
  renderStats();
  showStartPanel();
  bindEvents();
}

init();
