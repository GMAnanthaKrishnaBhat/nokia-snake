// 3x5 Retro Monochrome Pixel Font Definition
const RETRO_FONT = {
  'A': [0b111, 0b101, 0b111, 0b101, 0b101],
  'B': [0b110, 0b101, 0b110, 0b101, 0b110],
  'C': [0b111, 0b100, 0b100, 0b100, 0b111],
  'D': [0b110, 0b101, 0b101, 0b101, 0b110],
  'E': [0b111, 0b100, 0b110, 0b100, 0b111],
  'F': [0b111, 0b100, 0b110, 0b100, 0b100],
  'G': [0b111, 0b100, 0b101, 0b101, 0b111],
  'H': [0b101, 0b101, 0b111, 0b101, 0b101],
  'I': [0b111, 0b010, 0b010, 0b010, 0b111],
  'J': [0b001, 0b001, 0b001, 0b101, 0b111],
  'K': [0b101, 0b101, 0b110, 0b101, 0b101],
  'L': [0b100, 0b100, 0b100, 0b100, 0b111],
  'M': [0b101, 0b111, 0b101, 0b101, 0b101],
  'N': [0b101, 0b111, 0b111, 0b101, 0b101],
  'O': [0b111, 0b101, 0b101, 0b101, 0b111],
  'P': [0b111, 0b101, 0b111, 0b100, 0b100],
  'Q': [0b111, 0b101, 0b101, 0b111, 0b011],
  'R': [0b110, 0b101, 0b110, 0b101, 0b101],
  'S': [0b111, 0b100, 0b111, 0b001, 0b111],
  'T': [0b111, 0b010, 0b010, 0b010, 0b010],
  'U': [0b101, 0b101, 0b101, 0b101, 0b111],
  'V': [0b101, 0b101, 0b101, 0b101, 0b010],
  'W': [0b101, 0b101, 0b101, 0b111, 0b101],
  'X': [0b101, 0b101, 0b010, 0b101, 0b101],
  'Y': [0b101, 0b101, 0b010, 0b010, 0b010],
  'Z': [0b111, 0b001, 0b010, 0b100, 0b111],
  '0': [0b111, 0b101, 0b101, 0b101, 0b111],
  '1': [0b010, 0b110, 0b010, 0b010, 0b111],
  '2': [0b111, 0b001, 0b111, 0b100, 0b111],
  '3': [0b111, 0b001, 0b111, 0b001, 0b111],
  '4': [0b101, 0b101, 0b111, 0b001, 0b001],
  '5': [0b111, 0b100, 0b111, 0b001, 0b111],
  '6': [0b111, 0b100, 0b111, 0b101, 0b111],
  '7': [0b111, 0b001, 0b010, 0b100, 0b100],
  '8': [0b111, 0b101, 0b111, 0b101, 0b111],
  '9': [0b111, 0b001, 0b111, 0b001, 0b111],
  ':': [0b000, 0b010, 0b000, 0b010, 0b000],
  '!': [0b010, 0b010, 0b010, 0b000, 0b010],
  '-': [0b000, 0b000, 0b111, 0b000, 0b000],
  ' ': [0b000, 0b000, 0b000, 0b000, 0b000],
  '.': [0b000, 0b000, 0b000, 0b000, 0b010],
  '+': [0b000, 0b010, 0b111, 0b010, 0b000],
  '=': [0b000, 0b111, 0b000, 0b111, 0b000],
  '(': [0b011, 0b100, 0b100, 0b100, 0b011],
  ')': [0b110, 0b001, 0b001, 0b001, 0b110],
};

class GameUI {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    
    // Virtual size is 84x48
    this.width = 84;
    this.height = 48;
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    // Menu animation states
    this.menuSnake = [
      { x: 12, y: 44 },
      { x: 11, y: 44 },
      { x: 10, y: 44 },
      { x: 9, y: 44 }
    ];
    this.menuSnakeDirection = 'RIGHT';
    this.menuTimer = 0;
  }

  clearScreen() {
    // Fill background with Nokia screen base color
    this.ctx.fillStyle = '#c2d0a7';
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  drawPixel(x, y, color = '#182212') {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, 1, 1);
  }

  drawChar(char, x, y, scale = 1) {
    const pattern = RETRO_FONT[char.toUpperCase()] || RETRO_FONT[' '];
    this.ctx.fillStyle = '#182212';
    
    for (let r = 0; r < 5; r++) {
      const row = pattern[r];
      for (let c = 0; c < 3; c++) {
        // Shift bits to get columns
        const bit = (row >> (2 - c)) & 1;
        if (bit) {
          if (scale === 1) {
            this.ctx.fillRect(x + c, y + r, 1, 1);
          } else {
            this.ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
          }
        }
      }
    }
  }

  drawText(text, x, y, scale = 1, spacing = 1) {
    let currentX = x;
    const charWidth = 3 * scale;
    const charSpacing = spacing * scale;

    for (let i = 0; i < text.length; i++) {
      this.drawChar(text[i], currentX, y, scale);
      currentX += charWidth + charSpacing;
    }
  }

  drawStatusBar(game) {
    // 1. Divider line
    this.ctx.fillStyle = '#182212';
    this.ctx.fillRect(0, 8, this.width, 1);

    // 2. Left side: Nokia Signal Bars (aesthetic)
    this.ctx.fillRect(2, 6, 1, 1);
    this.ctx.fillRect(4, 5, 1, 2);
    this.ctx.fillRect(6, 4, 1, 3);
    this.ctx.fillRect(8, 3, 1, 4);

    // 3. Right side: Nokia Battery Icon (aesthetic)
    this.ctx.strokeRect(74, 3, 7, 4);
    this.ctx.fillRect(81, 4, 1, 2);
    // Fill battery bars based on levels or static
    this.ctx.fillRect(75, 4, 1, 2);
    this.ctx.fillRect(77, 4, 1, 2);
    this.ctx.fillRect(79, 4, 1, 2);

    // 4. Center: Mute icon if muted, Pause icon if paused
    if (game.isMuted) {
      // Draw small speaker icon with an X
      this.ctx.fillRect(45, 3, 1, 3);
      this.ctx.fillRect(46, 2, 1, 5);
      this.ctx.fillRect(48, 3, 1, 1);
      this.ctx.fillRect(49, 4, 1, 1);
      this.ctx.fillRect(48, 5, 1, 1);
    }
    
    if (game.currentState === game.STATE_PAUSED) {
      // Draw double line (pause)
      this.ctx.fillRect(38, 3, 1, 3);
      this.ctx.fillRect(40, 3, 1, 3);
    }

    // 5. Score value (centered or right-aligned)
    const scoreStr = String(game.score);
    // 3px wide font + 1px spacing = 4px per character
    const scoreWidth = scoreStr.length * 4 - 1;
    const scoreX = Math.floor((this.width - scoreWidth) / 2);
    this.drawText(scoreStr, scoreX, 2);
  }

  drawPlayAreaBorder() {
    this.ctx.fillStyle = '#182212';
    // Draw outer boundary border
    this.ctx.strokeRect(0.5, 9.5, 83, 38);
  }

  drawSnake(game) {
    this.ctx.fillStyle = '#182212';
    
    game.snake.forEach((seg, index) => {
      // Cell coordinate conversion
      const drawX = 2 + seg.x * 4;
      const drawY = 11 + seg.y * 4;

      if (index === 0) {
        // Draw head: solid 4x4 block
        this.ctx.fillRect(drawX, drawY, 4, 4);
        
        // Draw eyes depending on movement direction
        this.ctx.fillStyle = '#c2d0a7'; // LCD background color for eyes
        if (game.direction === 'RIGHT' || game.direction === 'LEFT') {
          this.ctx.fillRect(drawX + (game.direction === 'RIGHT' ? 2 : 1), drawY + 1, 1, 1);
          this.ctx.fillRect(drawX + (game.direction === 'RIGHT' ? 2 : 1), drawY + 2, 1, 1);
        } else {
          this.ctx.fillRect(drawX + 1, drawY + (game.direction === 'DOWN' ? 2 : 1), 1, 1);
          this.ctx.fillRect(drawX + 2, drawY + (game.direction === 'DOWN' ? 2 : 1), 1, 1);
        }
        this.ctx.fillStyle = '#182212'; // reset fill style
      } else {
        // Draw body: 3x3 solid block within 4x4 grid space to create segments
        this.ctx.fillRect(drawX, drawY, 3, 3);
      }
    });
  }

  drawFood(game) {
    // Draw fly / bug food: 3x3 cross design
    const drawX = 2 + game.food.x * 4;
    const drawY = 11 + game.food.y * 4;

    this.ctx.fillStyle = '#182212';
    // Cross pattern
    this.ctx.fillRect(drawX + 1, drawY, 1, 1);     // top
    this.ctx.fillRect(drawX, drawY + 1, 3, 1);     // middle row
    this.ctx.fillRect(drawX + 1, drawY + 2, 1, 1);   // bottom
    
    // Add flashing pixel to make it eye-catching (alternates every 250ms)
    const blink = Math.floor(Date.now() / 250) % 2 === 0;
    if (blink) {
      // Draw white center dot
      this.ctx.fillStyle = '#c2d0a7';
      this.ctx.fillRect(drawX + 1, drawY + 1, 1, 1);
    }
  }

  renderMenu(game) {
    this.clearScreen();

    // 1. Nokia Title
    this.drawText("SNAKE", 23, 4, 2); // Center large text
    
    // 2. Play instructions
    this.drawText("PRESS 5 TO PLAY", 12, 18);
    this.drawText("HI-SCORE: " + game.highScore, 14, 26);

    // 3. Mini crawling menu snake animation
    this.updateMenuSnake();
    this.ctx.fillStyle = '#182212';
    this.menuSnake.forEach((seg) => {
      this.ctx.fillRect(seg.x, seg.y, 2, 2);
    });

    // 4. Instructions/Controls hints
    this.drawText("2=UP 8=DN 4=LT 6=RT", 4, 38);
  }

  updateMenuSnake() {
    this.menuTimer++;
    if (this.menuTimer % 8 !== 0) return; // move every 8 UI ticks

    const head = this.menuSnake[0];
    let newHead = { x: head.x, y: head.y };

    // Move in circular track at bottom of menu screen
    if (this.menuSnakeDirection === 'RIGHT') {
      newHead.x += 2;
      if (newHead.x >= 76) this.menuSnakeDirection = 'UP';
    } else if (this.menuSnakeDirection === 'UP') {
      newHead.y -= 2;
      if (newHead.y <= 32) this.menuSnakeDirection = 'LEFT';
    } else if (this.menuSnakeDirection === 'LEFT') {
      newHead.x -= 2;
      if (newHead.x <= 6) this.menuSnakeDirection = 'DOWN';
    } else if (this.menuSnakeDirection === 'DOWN') {
      newHead.y += 2;
      if (newHead.y >= 44) this.menuSnakeDirection = 'RIGHT';
    }

    this.menuSnake.unshift(newHead);
    this.menuSnake.pop();
  }

  renderPaused(game) {
    this.clearScreen();
    this.drawStatusBar(game);
    this.drawPlayAreaBorder();

    // Draw snake & food dimmed/static in background
    this.drawSnake(game);
    this.drawFood(game);

    // Pause Dialog Box
    this.ctx.fillStyle = '#c2d0a7';
    this.ctx.fillRect(16, 16, 52, 18);
    this.ctx.strokeStyle = '#182212';
    this.ctx.strokeRect(16, 16, 52, 18);

    this.drawText("PAUSED", 30, 19);
    this.drawText("5 TO RESUME", 20, 26);
  }

  renderGameOver(game) {
    this.clearScreen();

    // GAME OVER heading
    this.drawText("GAME OVER", 6, 8, 2);

    // Score display
    this.drawText("SCORE: " + game.score, 24, 20);
    
    // Check if new record
    if (game.score >= game.highScore && game.score > 0) {
      this.drawText("NEW RECORD!", 20, 27);
    } else {
      this.drawText("HI-SCORE: " + game.highScore, 18, 27);
    }

    this.drawText("PRESS 5 TO REPLAY", 8, 36);
    this.drawText("C KEY FOR MENU", 14, 42);
  }

  render(game) {
    switch (game.currentState) {
      case game.STATE_MENU:
        this.renderMenu(game);
        break;
      case game.STATE_PLAYING:
        this.clearScreen();
        this.drawStatusBar(game);
        this.drawPlayAreaBorder();
        this.drawSnake(game);
        this.drawFood(game);
        break;
      case game.STATE_PAUSED:
        this.renderPaused(game);
        break;
      case game.STATE_GAME_OVER:
        this.renderGameOver(game);
        break;
    }
  }
}

// Export as global/singleton
window.GameUI = GameUI;
