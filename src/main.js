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

let game = null;
let starting = false;

function showStartupError(error) {
  console.error('[DEADCLICK] Falha ao iniciar:', error);
  let message = document.querySelector('#startup-error');
  if (!message) {
    message = document.createElement('p');
    message.id = 'startup-error';
    message.className = 'startup-error';
    startButton.insertAdjacentElement('afterend', message);
  }
  message.textContent = 'Não foi possível iniciar o 3D. Atualiza a página ou experimenta um navegador com WebGL ativo.';
  startButton.disabled = false;
  startButton.textContent = 'TENTAR NOVAMENTE';
  starting = false;
}

try {
  game = new Game(mount, {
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
} catch (error) {
  showStartupError(error);
}

startButton.addEventListener('click', async () => {
  if (starting) return;
  if (!game) {
    showStartupError(new Error('O motor 3D não foi inicializado.'));
    return;
  }

  starting = true;
  startButton.disabled = true;
  startButton.textContent = 'A INICIAR...';

  try {
    await game.start();
    startScreen.classList.add('dismissed');
    gameUI.classList.remove('hidden');
    starting = false;
    startButton.disabled = false;
    startButton.textContent = 'INICIAR PROTÓTIPO';
  } catch (error) {
    showStartupError(error);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.code === 'Escape' && game?.isRunning) {
    startScreen.classList.remove('dismissed');
    gameUI.classList.add('hidden');
    game.pause();
  }
});

window.addEventListener('beforeunload', () => game?.dispose());
