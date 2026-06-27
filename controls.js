class ControlsEngine {
  constructor() {
    this.inputQueue = [];
    this.actionPressed = false;
    this.pausePressed = false;
    this.mutePressed = false;
    this.resetPressed = false;
    
    // Swipe coordinates
    this.touchStartX = 0;
    this.touchStartY = 0;
    this.swipeThreshold = 35; // px

    this.onDirectionChange = null;
    this.onActionTrigger = null;
    this.onPauseTrigger = null;
    this.onMuteTrigger = null;
    this.onResetTrigger = null;

    this.init();
  }

  init() {
    // Keyboard listeners
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));

    // Mobile touch swipe gestures (on the screen display container)
    document.addEventListener('DOMContentLoaded', () => {
      const lcd = document.querySelector('.lcd-container');
      if (lcd) {
        lcd.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: true });
        lcd.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: true });
      }

      // Physical key clicks
      this.bindPhysicalButtons();
    });
  }

  handleKeyDown(e) {
    let handled = true;

    // Prevent scrolling with arrows/space
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
      case '8': // Nokia 3310 alternate
        this.addDirection('UP');
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
      case '2': // Nokia 3310 alternate
        this.addDirection('DOWN');
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
      case '4':
        this.addDirection('LEFT');
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
      case '6':
        this.addDirection('RIGHT');
        break;
      case 'Enter':
      case '5':
        this.triggerAction();
        break;
      case ' ':
      case 'p':
      case 'P':
        this.triggerPause();
        break;
      case 'm':
      case 'M':
      case '#':
        this.triggerMute();
        break;
      case 'Escape':
      case 'c':
      case 'C':
      case 'r':
      case 'R':
        this.triggerReset();
        break;
      default:
        handled = false;
    }

    if (handled && window.NokiaAudio) {
      window.NokiaAudio.playButtonPress();
    }
  }

  handleTouchStart(e) {
    this.touchStartX = e.touches[0].clientX;
    this.touchStartY = e.touches[0].clientY;
  }

  handleTouchEnd(e) {
    if (!e.changedTouches || e.changedTouches.length === 0) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;

    const diffX = touchEndX - this.touchStartX;
    const diffY = touchEndY - this.touchStartY;

    // Determine direction based on largest movement
    if (Math.max(Math.abs(diffX), Math.abs(diffY)) > this.swipeThreshold) {
      if (Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX > 0) {
          this.addDirection('RIGHT');
        } else {
          this.addDirection('LEFT');
        }
      } else {
        if (diffY > 0) {
          this.addDirection('DOWN');
        } else {
          this.addDirection('UP');
        }
      }
      if (window.NokiaAudio) {
        window.NokiaAudio.playButtonPress();
      }
    }
  }

  bindPhysicalButtons() {
    const bindClick = (selector, action) => {
      const btn = document.querySelector(selector);
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          if (window.NokiaAudio) {
            window.NokiaAudio.playButtonPress();
          }
          action();
        });
      }
    };

    // Softkeys & controls
    bindClick('.scroll-key', () => this.triggerAction()); // Central Scroll = Select
    bindClick('.scroll-arrow-up', () => this.addDirection('UP'));
    bindClick('.scroll-arrow-down', () => this.addDirection('DOWN'));
    bindClick('.softkey-left', () => this.triggerPause()); // Left Softkey = Pause/Resume
    bindClick('.softkey-right', () => this.triggerMute()); // Right Softkey = Mute
    bindClick('.c-button', () => this.triggerReset()); // C button = Clear / Restart

    // Numeric Keys
    bindClick('.num-key-1', () => {}); // Unused
    bindClick('.num-key-2', () => this.addDirection('UP')); // 2 = UP
    bindClick('.num-key-3', () => {}); // Unused
    bindClick('.num-key-4', () => this.addDirection('LEFT')); // 4 = LEFT
    bindClick('.num-key-5', () => this.triggerAction()); // 5 = Action/Select
    bindClick('.num-key-6', () => this.addDirection('RIGHT')); // 6 = RIGHT
    bindClick('.num-key-7', () => {}); // Unused
    bindClick('.num-key-8', () => this.addDirection('DOWN')); // 8 = DOWN
    bindClick('.num-key-9', () => {}); // Unused
    bindClick('.num-key-star', () => this.triggerReset()); // * = Reset
    bindClick('.num-key-0', () => {}); // Unused
    bindClick('.num-key-hash', () => this.triggerMute()); // # = Mute
  }

  addDirection(dir) {
    // Only buffer if it's different from the last buffered input
    const last = this.inputQueue[this.inputQueue.length - 1];
    if (last !== dir) {
      // Limit queue length to prevent backlog of inputs
      if (this.inputQueue.length < 3) {
        this.inputQueue.push(dir);
      }
    }
    if (this.onDirectionChange) {
      this.onDirectionChange(dir);
    }
  }

  dequeueDirection(currentDir) {
    while (this.inputQueue.length > 0) {
      const nextDir = this.inputQueue.shift();
      // Prevent immediate reverse direction crashes
      if (
        (nextDir === 'UP' && currentDir !== 'DOWN') ||
        (nextDir === 'DOWN' && currentDir !== 'UP') ||
        (nextDir === 'LEFT' && currentDir !== 'RIGHT') ||
        (nextDir === 'RIGHT' && currentDir !== 'LEFT')
      ) {
        return nextDir;
      }
    }
    return null;
  }

  triggerAction() {
    this.actionPressed = true;
    if (this.onActionTrigger) this.onActionTrigger();
  }

  triggerPause() {
    this.pausePressed = true;
    if (this.onPauseTrigger) this.onPauseTrigger();
  }

  triggerMute() {
    this.mutePressed = true;
    if (this.onMuteTrigger) this.onMuteTrigger();
  }

  triggerReset() {
    this.resetPressed = true;
    if (this.onResetTrigger) this.onResetTrigger();
  }

  clearFlags() {
    this.actionPressed = false;
    this.pausePressed = false;
    this.mutePressed = false;
    this.resetPressed = false;
  }
}

// Export as global/singleton
const NokiaControls = new ControlsEngine();
window.NokiaControls = NokiaControls;
