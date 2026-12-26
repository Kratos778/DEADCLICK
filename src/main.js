import './style.css';
import { Game } from './game/Game.js';

const mount = document.querySelector('#game-canvas');
const startScreen = document.querySelector('#start-screen');
const startButton = document.querySelector('#start-button');
const gameUI = document.querySelector('#game-ui');
const scoreElement = document.querySelector('#score');
const toast = document.querySelector('#toast');

const game = new Game(mount, {
  onScore: (score) => { scoreElement.textContent = String(score).padStart(3, '0'); },
  onToast: (message) => {
    toast.textContent = message;
    toast.classList.add('visible');
    window.setTimeout(() => toast.classList.remove('visible'), 850);
  }
});

startButton.addEventListener('click', async () => {
  startScreen.classList.add('dismissed');
  gameUI.classList.remove('hidden');
  await game.start();
});

document.addEventListener('keydown', (event) => {
  if (event.code === 'Escape' && game.isRunning) {
    startScreen.classList.remove('dismissed');
    gameUI.classList.add('hidden');
    game.pause();
  }
});

window.addEventListener('beforeunload', () => game.dispose());
