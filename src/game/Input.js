export class Input {
  constructor(element) {
    this.element = element;
    this.keys = {};
    this.isAiming = false;
    this.onKeyDown = (event) => {
      this.keys[event.code] = true;
      if (event.code === 'KeyR') this.onReload?.();
      if (event.code === 'Digit1') this.onWeaponSwitch?.(0);
      if (event.code === 'Digit2') this.onWeaponSwitch?.(1);
    };
    this.onKeyUp = (event) => { this.keys[event.code] = false; };
    this.onLook = (event) => {
      if (document.pointerLockElement !== this.element) return;
      this.onCameraMove?.(event.movementX, event.movementY);
    };
    this.onMouseDown = (event) => {
      if (event.button === 0) this.onShoot?.();
      if (event.button === 2) {
        this.isAiming = true;
        this.onAim?.(true);
      }
    };
    this.onMouseUp = (event) => {
      if (event.button === 2) {
        this.isAiming = false;
        this.onAim?.(false);
      }
    };
    this.onWheel = (event) => {
      event.preventDefault();
      this.onWeaponSwitch?.(event.deltaY > 0 ? 1 : 0);
    };
    this.onContextMenu = (event) => event.preventDefault();

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mouseup', this.onMouseUp);
    document.addEventListener('mousemove', this.onLook);
    this.element.addEventListener('mousedown', this.onMouseDown);
    this.element.addEventListener('wheel', this.onWheel, { passive: false });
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
    window.removeEventListener('mouseup', this.onMouseUp);
    document.removeEventListener('mousemove', this.onLook);
    this.element.removeEventListener('mousedown', this.onMouseDown);
    this.element.removeEventListener('wheel', this.onWheel);
    this.element.removeEventListener('contextmenu', this.onContextMenu);
  }
}
