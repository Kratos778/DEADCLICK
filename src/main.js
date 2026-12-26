import './style.css';
import './combat.css';
import { Game } from './game/Game.js';

const mount = document.querySelector('#game-canvas');
const startScreen = document.querySelector('#start-screen');
const startButton = document.querySelector('#start-button');
const gameUI = document.querySelector('#game-ui');
const scoreElement = document.querySelector('#score');
const toast = document.querySelector('#toast');
const ammoElement = document.querySelector('#ammo');
const weaponElement = document.querySelector('#weapon-name');
const aimElement = document.querySelector('#aim-state');

const game = new Game(mount, {
  onScore: (score) => { scoreElement.textContent = String(score).padStart(3, '0'); },
  onHealth: (health) => { document.querySelector('#health-value').textContent = String(health); },
  onWeapon: ({ name, ammo, reserve, aiming }) => {
    weaponElement.textContent = name;
    ammoElement.innerHTML = `${String(ammo).padStart(2, '0')} <small>/ ${String(reserve).padStart(3, '0')}</small>`;
    aimElement.textContent = aiming ? 'ADS' : 'HIP FIRE';
  },
  onToast: (message) => {
    toast.textContent = message;
    toast.classList.add('visible');
    window.clearTimeout(toast.hideTimer);
    toast.hideTimer = window.setTimeout(() => toast.classList.remove('visible'), 850);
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
