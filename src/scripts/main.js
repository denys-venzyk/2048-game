'use strict';

const { gsap } = require('gsap');
const Game = require('../modules/Game.class');

const game = new Game();

const DURATION = 0.2;
const EASE = 'power2.out';

const scoreEl = document.querySelector('.game-score');
const startButton = document.querySelector('.button.start');
const winMessage = document.querySelector('.message-win');
const loseMessage = document.querySelector('.message-lose');
const startMessage = document.querySelector('.message-start');
const gameField = document.querySelector('.game-field');
const SWIPE_THRESHOLD = 30;
let touchStartX = 0;
let touchStartY = 0;

let hasMoved = false;
let prevState = Array.from({ length: 4 }, () => Array(4).fill(0));
let prevScore = 0;

function setButtonToRestart() {
  startButton.textContent = 'Restart';
  startButton.classList.remove('start');
  startButton.classList.add('restart');
}

const CELL_BASE_CLASS = 'field-cell';

function computeMoves(before, after, direction) {
  const moves = Array.from({ length: 4 }, () => Array(4).fill(null));

  if (!direction) {
    return moves;
  }

  const isHorizontal = direction === 'left' || direction === 'right';
  const isReverse = direction === 'right' || direction === 'down';

  for (let line = 0; line < 4; line++) {
    const sources = [];
    const targets = [];

    for (let i = 0; i < 4; i++) {
      const idx = isReverse ? 3 - i : i;
      const r = isHorizontal ? line : idx;
      const c = isHorizontal ? idx : line;

      if (before[r][c] !== 0) {
        sources.push({
          r, c, value: before[r][c],
        });
      }

      if (after[r][c] !== 0) {
        targets.push({
          r, c, value: after[r][c],
        });
      }
    }

    let sIdx = 0;

    for (let tIdx = 0; tIdx < targets.length; tIdx++) {
      const target = targets[tIdx];

      if (sIdx >= sources.length) {
        break;
      }

      const first = sources[sIdx];

      if (first.value === target.value) {
        moves[target.r][target.c] = {
          fromR: first.r,
          fromC: first.c,
          merged: false,
        };
        sIdx += 1;
      } else if (
        sIdx + 1 < sources.length
        && first.value + sources[sIdx + 1].value === target.value
      ) {
        const second = sources[sIdx + 1];

        moves[target.r][target.c] = {
          fromR: second.r,
          fromC: second.c,
          merged: true,
        };
        sIdx += 2;
      }
    }
  }

  return moves;
}

function toggleMessageWithAnimation(element, shouldShow) {
  const isCurrentlyHidden = element.classList.contains('hidden');

  element.classList.toggle('hidden', !shouldShow);

  if (shouldShow && isCurrentlyHidden) {
    gsap.fromTo(
      element,
      {
        opacity: 0, y: 10,
      },
      {
        opacity: 1, y: 0, duration: DURATION, ease: EASE, overwrite: true,
      },
    );
  }
}

function render(direction = null) {
  const state = game.getState();
  const currentScore = game.getScore();
  const fieldRows = document.querySelectorAll('.field-row');
  const moves = computeMoves(prevState, state, direction);

  state.forEach((row, rowIndex) => {
    row.forEach((value, colIndex) => {
      const cell = fieldRows[rowIndex].children[colIndex];
      const move = moves[rowIndex][colIndex];

      gsap.killTweensOf(cell);
      gsap.set(cell, { clearProps: 'x,y,scale,opacity,zIndex' });

      cell.className = CELL_BASE_CLASS;
      cell.textContent = '';

      if (value !== 0) {
        cell.classList.add(`${CELL_BASE_CLASS}--${value}`);
        cell.textContent = value;

        if (!move) {
          gsap.fromTo(
            cell,
            {
              scale: 0.35, opacity: 0,
            },
            {
              scale: 1, opacity: 1, duration: DURATION, ease: EASE,
            },
          );
        } else {
          const originCell = fieldRows[move.fromR].children[move.fromC];
          const dx = originCell.offsetLeft - cell.offsetLeft;
          const dy = originCell.offsetTop - cell.offsetTop;

          if (dx !== 0 || dy !== 0) {
            gsap.fromTo(
              cell,
              {
                x: dx, y: dy, zIndex: move.merged ? 3 : 2,
              },
              {
                x: 0,
                y: 0,
                duration: DURATION,
                ease: EASE,
                onComplete: () => {
                  if (move.merged) {
                    gsap.fromTo(
                      cell,
                      { scale: 1 },
                      {
                        scale: 1.18,
                        duration: DURATION / 2,
                        yoyo: true,
                        repeat: 1,
                        ease: EASE,
                      },
                    );
                  }
                  gsap.set(cell, { clearProps: 'zIndex' });
                },
              },
            );
          } else if (move.merged) {
            gsap.fromTo(
              cell,
              { scale: 1 },
              {
                scale: 1.18,
                duration: DURATION / 2,
                yoyo: true,
                repeat: 1,
                ease: EASE,
              },
            );
          }
        }
      }
    });
  });

  scoreEl.textContent = currentScore;

  if (currentScore > prevScore) {
    gsap.fromTo(
      scoreEl,
      { scale: 1 },
      {
        scale: 1.2,
        duration: DURATION / 2,
        yoyo: true,
        repeat: 1,
        ease: EASE,
        overwrite: true,
      },
    );
  }

  prevState = state.map((row) => [...row]);
  prevScore = currentScore;

  const gameStatus = game.getStatus();

  toggleMessageWithAnimation(winMessage, gameStatus === 'win');
  toggleMessageWithAnimation(loseMessage, gameStatus === 'lose');
}

function handleMove(moveF, direction) {
  if (game.getStatus() === 'idle') {
    return;
  }

  const stateBefore = JSON.stringify(game.getState());

  moveF();

  const moved = stateBefore !== JSON.stringify(game.getState());

  if (moved && !hasMoved) {
    hasMoved = true;
    setButtonToRestart();
  }

  if (moved) {
    render(direction);
  }
}

document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowLeft':
      e.preventDefault();
      handleMove(() => game.moveLeft(), 'left');
      break;

    case 'ArrowRight':
      e.preventDefault();
      handleMove(() => game.moveRight(), 'right');
      break;

    case 'ArrowUp':
      e.preventDefault();
      handleMove(() => game.moveUp(), 'up');
      break;

    case 'ArrowDown':
      e.preventDefault();
      handleMove(() => game.moveDown(), 'down');
      break;

    default:
      break;
  }
});

startButton.addEventListener('click', () => {
  prevState = Array.from({ length: 4 }, () => Array(4).fill(0));
  prevScore = 0;

  if (game.getStatus() === 'idle') {
    game.start();
  } else {
    game.restart();
    game.start();
  }

  startMessage.classList.add('hidden');
  loseMessage.classList.add('hidden');
  winMessage.classList.add('hidden');

  hasMoved = true;
  setButtonToRestart();

  render();
});

gameField.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length !== 1) {
      return;
    }

    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  },
  { passive: true },
);

gameField.addEventListener(
  'touchmove',
  (e) => {
    e.preventDefault();
  },
  { passive: false },
);

gameField.addEventListener('touchend', (e) => {
  if (e.changedTouches.length !== 1) {
    return;
  }

  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;

  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD) {
    return;
  }

  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 0) {
      handleMove(() => game.moveRight(), 'right');
    } else {
      handleMove(() => game.moveLeft(), 'left');
    }
  } else if (dy > 0) {
    handleMove(() => game.moveDown(), 'down');
  } else {
    handleMove(() => game.moveUp(), 'up');
  }
});
