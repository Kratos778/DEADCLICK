export class Input {
  constructor(element) {
    this.element = element;
    this.keys = {};
    this.onKeyDown = (event) => {
      this.keys[event.code] = true;
      if (event.code === 'KeyR') this.onReload?.();
    };
    this.onKeyUp = (event) => { this.keys[event.code] = false; };
    this.onMouseMove = (event) => {
      if (document.pointerLockElement !== this.element) return;
      this.onLook?.(event.movementX, event.movementY);
    };
    this.onMouseDown = (event) => {
      if (event.button === 0) this.onShoot?.();
    };
    this.onContextMenu = (event) => event.preventDefault();

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    document.addEventListener('mousemove', this.onMouseMove);
    this.element.addEventListener('mousedown', this.onMouseDown);
    this.element.addEventListener('contextmenu', this.onContextMenu);
  }

  getMovement() {
    return {
      x: Number(!!this.keys.KeyD) - Number(!!this.keys.KeyA),
      y: Number(!!this.keys.KeyW) - Number(!!this.keys.KeyS)
    };
  }

  dispose() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    document.removeEventListener('mousemove', this.onMouseMove);
    this.element.removeEventListener('mousedown', this.onMouseDown);
    this.element.removeEventListener('contextmenu', this.onContextMenu);
  }
}
