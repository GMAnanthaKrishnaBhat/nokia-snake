class SnakeGame {
  constructor() {
    this.STATE_MENU = 'MENU';
    this.STATE_PLAYING = 'PLAYING';
    this.STATE_PAUSED = 'PAUSED';
    this.STATE_GAME_OVER = 'GAME_OVER';

    this.currentState = this.STATE_MENU;

    // Grid details (play area inside borders)
    this.gridWidth = 20;
    this.gridHeight = 9;
    this.cellSize = 4; // px

    this.snake = [];
    this.direction = 'RIGHT';
    this.food = { x: 0, y: 0 };
    this.score = 0;
    this.highScore = 0;
    this.level = 1;
    this.isMuted = false;

    // Speed config (ms per tick)
    this.baseSpeed = 220;
    this.currentSpeed = this.baseSpeed;
    this.speedStep = 12; // decrease by 12ms per speed level
    this.minSpeed = 60;

    // Game loop timing
    this.lastTickTime = 0;

    this.init();
  }

  init() {
    this.loadHighScore();
    
    // Bind controls callbacks
    if (window.NokiaControls) {
      window.NokiaControls.onActionTrigger = () => this.handleActionInput();
      window.NokiaControls.onPauseTrigger = () => this.handlePauseInput();
      window.NokiaControls.onMuteTrigger = () => this.handleMuteInput();
      window.NokiaControls.onResetTrigger = () => this.handleResetInput();
    }
  }

  loadHighScore() {
    try {
      const stored = localStorage.getItem('nokia_snake_highscore');
      this.highScore = stored ? parseInt(stored, 10) : 0;
    } catch (e) {
      this.highScore = 0;
    }
  }

  saveHighScore() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      try {
        localStorage.setItem('nokia_snake_highscore', this.highScore);
      } catch (e) {
        console.error("Could not save high score to local storage");
      }
    }
  }

  resetGame() {
    this.snake = [
      { x: 5, y: 4 },
      { x: 4, y: 4 },
      { x: 3, y: 4 }
    ];
    this.direction = 'RIGHT';
    this.score = 0;
    this.level = 1;
    this.currentSpeed = this.baseSpeed;
    if (window.NokiaControls) {
      window.NokiaControls.inputQueue = [];
    }
    this.spawnFood();
  }

  spawnFood() {
    let attempts = 0;
    while (attempts < 100) {
      const rx = Math.floor(Math.random() * this.gridWidth);
      const ry = Math.floor(Math.random() * this.gridHeight);

      // Check if food coordinates overlap with snake body
      const onSnake = this.snake.some(segment => segment.x === rx && segment.y === ry);
      if (!onSnake) {
        this.food = { x: rx, y: ry };
        return;
      }
      attempts++;
    }
    // Fallback placement (first empty space found)
    for (let x = 0; x < this.gridWidth; x++) {
      for (let y = 0; y < this.gridHeight; y++) {
        if (!this.snake.some(seg => seg.x === x && seg.y === y)) {
          this.food = { x, y };
          return;
        }
      }
    }
  }

  handleActionInput() {
    switch (this.currentState) {
      case this.STATE_MENU:
        if (window.NokiaAudio) window.NokiaAudio.playStart();
        this.resetGame();
        this.currentState = this.STATE_PLAYING;
        break;
      case this.STATE_PAUSED:
        this.currentState = this.STATE_PLAYING;
        break;
      case this.STATE_GAME_OVER:
        if (window.NokiaAudio) window.NokiaAudio.playStart();
        this.resetGame();
        this.currentState = this.STATE_PLAYING;
        break;
      case this.STATE_PLAYING:
        // Action key pauses during play
        this.currentState = this.STATE_PAUSED;
        break;
    }
  }

  handlePauseInput() {
    if (this.currentState === this.STATE_PLAYING) {
      this.currentState = this.STATE_PAUSED;
    } else if (this.currentState === this.STATE_PAUSED) {
      this.currentState = this.STATE_PLAYING;
    }
  }

  handleMuteInput() {
    if (window.NokiaAudio) {
      this.isMuted = window.NokiaAudio.toggleMute();
    }
  }

  handleResetInput() {
    // Esc or Reset key exits to start menu from any state
    if (window.NokiaAudio) window.NokiaAudio.playButtonPress();
    this.currentState = this.STATE_MENU;
  }

  // Core Game logic tick
  tick() {
    if (this.currentState !== this.STATE_PLAYING) return;

    // Get next buffered direction if any
    const nextDir = window.NokiaControls.dequeueDirection(this.direction);
    if (nextDir) {
      this.direction = nextDir;
    }

    // Calculate new head position
    const head = this.snake[0];
    let newHead = { x: head.x, y: head.y };

    switch (this.direction) {
      case 'UP': newHead.y--; break;
      case 'DOWN': newHead.y++; break;
      case 'LEFT': newHead.x--; break;
      case 'RIGHT': newHead.x++; break;
    }

    // Check Wall Collisions (Nokia classic: crashing into wall is game over)
    if (
      newHead.x < 0 || 
      newHead.x >= this.gridWidth || 
      newHead.y < 0 || 
      newHead.y >= this.gridHeight
    ) {
      this.gameOver();
      return;
    }

    // Check Body Collisions
    const crashedIntoSelf = this.snake.some(segment => segment.x === newHead.x && segment.y === newHead.y);
    if (crashedIntoSelf) {
      this.gameOver();
      return;
    }

    // Add new head
    this.snake.unshift(newHead);

    // Check Food Collision
    if (newHead.x === this.food.x && newHead.y === this.food.y) {
      this.score += 10;
      if (window.NokiaAudio) {
        window.NokiaAudio.playEat();
      }
      this.spawnFood();
      this.updateSpeed();
    } else {
      // Remove tail
      this.snake.pop();
    }
  }

  updateSpeed() {
    // Increase level/speed every 5 food eaten (50 points)
    const newLevel = Math.floor(this.score / 50) + 1;
    if (newLevel !== this.level) {
      this.level = newLevel;
      // Recalculate speed (faster ticks)
      this.currentSpeed = Math.max(this.minSpeed, this.baseSpeed - (this.level - 1) * this.speedStep);
    }
  }

  gameOver() {
    this.currentState = this.STATE_GAME_OVER;
    this.saveHighScore();
    if (window.NokiaAudio) {
      window.NokiaAudio.playGameOver();
    }
  }

  update(timestamp) {
    if (!this.lastTickTime) this.lastTickTime = timestamp;

    const delta = timestamp - this.lastTickTime;
    
    if (delta >= this.currentSpeed) {
      this.tick();
      this.lastTickTime = timestamp;
    }
  }
}

// Export as global/singleton
const NokiaSnakeGame = new SnakeGame();
window.NokiaSnakeGame = NokiaSnakeGame;
