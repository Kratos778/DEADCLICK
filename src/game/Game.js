import * as THREE from 'three';
import { Input } from './Input.js';
import { Enemy } from './Enemy.js';

const WEAPONS = [
  { name: 'DC-9 PISTOL', magazine: 12, reserve: 60, damage: 1, interval: 280, reload: 1050, recoil: 0.012, spread: 0.0025, adsFov: 55 },
  { name: 'VX-45 RIFLE', magazine: 30, reserve: 120, damage: 1, interval: 105, reload: 1550, recoil: 0.006, spread: 0.004, adsFov: 48 }
];

export class Game {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x080d13);
    this.scene.fog = new THREE.Fog(0x080d13, 22, 75);
    this.camera = new THREE.PerspectiveCamera(76, 1, 0.1, 120);
    this.camera.position.set(0, 1.7, 8);
    this.baseFov = 76;
    this.yaw = 0;
    this.pitch = 0;
    this.recoilKick = 0;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.container.appendChild(this.renderer.domElement);

    this.input = new Input(this.renderer.domElement);
    this.input.onCameraMove = (dx, dy) => {
      const sensitivity = this.input.isAiming ? 0.00135 : 0.0022;
      this.yaw -= dx * sensitivity;
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sensitivity, -1.35, 1.35);
    };
    this.input.onShoot = () => this.shoot();
    this.input.onReload = () => this.reload();
    this.input.onAim = (active) => { this.isAiming = active; this.emitWeapon(); };
    this.input.onWeaponSwitch = (index) => this.switchWeapon(index);

    this.targets = [];
    this.enemies = [];
    this.pulses = [];
    this.health = 100;
    this.score = 0;
    this.weaponIndex = 0;
    this.weapon = { ...WEAPONS[0] };
    this.ammo = this.weapon.magazine;
    this.reserve = this.weapon.reserve;
    this.isReloading = false;
    this.isAiming = false;
    this.lastShot = 0;
    this.isRunning = false;
    this.raycaster = new THREE.Raycaster();
    this.clock = new THREE.Clock();
    this.buildArena();
    this.resize();
    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
    this.animate = this.animate.bind(this);
    this.frame = requestAnimationFrame(this.animate);
    this.emitWeapon();
  }

  buildArena() {
    this.scene.add(new THREE.HemisphereLight(0xb9d8e8, 0x111923, 1.5));
    const key = new THREE.DirectionalLight(0xd7e8f2, 2.2);
    key.position.set(-7, 13, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    this.scene.add(key);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshStandardMaterial({ color: 0x151d25, roughness: 0.88, metalness: 0.18 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    const grid = new THREE.GridHelper(100, 50, 0x354b58, 0x24343e);
    grid.position.y = 0.012;
    this.scene.add(grid);

    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x202c36, roughness: 0.72, metalness: 0.35 });
    const wallData = [[0,3,-22,44,6,1],[0,3,22,44,6,1],[-22,3,0,1,6,44],[22,3,0,1,6,44]];
    for (const [x,y,z,w,h,d] of wallData) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), wallMaterial);
      wall.position.set(x,y,z); wall.castShadow = true; wall.receiveShadow = true; this.scene.add(wall);
    }
    const accent = new THREE.MeshStandardMaterial({ color: 0xa8f04a, emissive: 0x355c12, emissiveIntensity: 1.2 });
    for (let i=-2;i<=2;i++) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.18,3.2,0.18), accent);
      pillar.position.set(i*8,1.6,-18); this.scene.add(pillar);
    }
    this.spawnTargets();
    this.spawnEnemies();
  }

  spawnTargets() {
    const positions = [[-8,2.3,-11],[-3,3.1,-15],[4,2.5,-13],[9,3.6,-17],[0,4.2,-20]];
    const coreMat = new THREE.MeshStandardMaterial({ color:0xb8ff65, emissive:0x6b9e2a, emissiveIntensity:1.8, metalness:0.45, roughness:0.25 });
    const ringMat = new THREE.MeshStandardMaterial({ color:0x718995, metalness:0.85, roughness:0.25 });
    positions.forEach((position,index) => {
      const group = new THREE.Group();
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.48,1),coreMat);
      core.castShadow = true; group.add(core);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.78,0.055,8,32),ringMat);
      ring.rotation.x = Math.PI/2.8; group.add(ring);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.62,0.035,8,32),ringMat);
      ring2.rotation.y = Math.PI/2; group.add(ring2);
      group.position.set(...position); group.userData.targetIndex=index; group.userData.baseY=position[1];
      this.scene.add(group); this.targets.push(group);
    });
  }

  spawnEnemies() {
    const roster = [
      ['scout', [-10, -10]],
      ['striker', [-5, -17]],
      ['scout', [6, -14]],
      ['sentinel', [12, -18]]
    ];
    roster.forEach(([type, position], index) => {
      this.enemies.push(new Enemy(this.scene, type, position, index));
    });
  }

  spawnPulse(from, to) {
    const material = new THREE.MeshBasicMaterial({ color: 0xff9d57 });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), material);
    mesh.position.copy(from);
    this.scene.add(mesh);
    const direction = to.clone().sub(from).normalize();
    this.pulses.push({ mesh, direction, life: 0.9 });
  }

  damagePlayer() {
    this.health = Math.max(0, this.health - 8);
    this.callbacks.onHealth?.(this.health);
    this.callbacks.onToast?.(this.health > 0 ? 'IMPACTO RECEBIDO' : 'SIMULAÇÃO TERMINADA');
    if (this.health === 0) this.pause();
  }

  emitWeapon() {
    this.callbacks.onWeapon?.({ name:this.weapon.name, ammo:this.ammo, reserve:this.reserve, aiming:this.isAiming });
  }

  switchWeapon(index) {
    if (this.isReloading || index === this.weaponIndex || !WEAPONS[index]) return;
    this.weaponIndex = index;
    this.weapon = { ...WEAPONS[index] };
    this.ammo = this.weapon.magazine;
    this.reserve = this.weapon.reserve;
    this.isAiming = false;
    this.emitWeapon();
    this.callbacks.onToast?.(this.weapon.name);
  }

  async start() {
    this.isRunning = true;
    this.clock.start();
    this.renderer.domElement.requestPointerLock?.();
  }

  pause() {
    this.isRunning = false;
    this.isAiming = false;
    if (document.pointerLockElement) document.exitPointerLock();
  }

  shoot() {
    const now = performance.now();
    if (!this.isRunning || this.isReloading || now - this.lastShot < this.weapon.interval) return;
    if (this.ammo <= 0) {
      this.callbacks.onToast?.(this.reserve > 0 ? 'RECARREGA · R' : 'SEM RESERVA');
      return;
    }
    this.lastShot = now;
    this.ammo--;
    this.recoilKick += this.weapon.recoil * (this.isAiming ? 0.55 : 1);
    this.pitch = THREE.MathUtils.clamp(this.pitch + this.weapon.recoil * (this.isAiming ? 0.55 : 1), -1.35, 1.35);
    this.raycaster.setFromCamera(new THREE.Vector2((Math.random()-0.5)*this.weapon.spread,(Math.random()-0.5)*this.weapon.spread),this.camera);
    const hitObjects = [...this.targets, ...this.enemies.map(enemy => enemy.group)];
    const hits = this.raycaster.intersectObjects(hitObjects,true);
    if (hits.length) {
      let object = hits[0].object;
      while (object.parent && !this.targets.includes(object) && !this.enemies.some(item => item.group === object)) object = object.parent;
      if (this.targets.includes(object)) {
        this.scene.remove(object);
        this.targets = this.targets.filter(target=>target!==object);
        this.score++; this.callbacks.onScore?.(this.score);
        this.callbacks.onToast?.('ALVO NEUTRALIZADO');
      } else {
        const enemy = this.enemies.find(item => item.group === object);
        if (enemy && enemy.damage(this.weapon.damage)) {
          enemy.dispose();
          this.enemies = this.enemies.filter(item => item !== enemy);
          this.score += 3;
          this.callbacks.onScore?.(this.score);
          this.callbacks.onToast?.('UNIDADE DESATIVADA +3');
        } else if (enemy) {
          this.callbacks.onToast?.('UNIDADE ATINGIDA');
        }
      }
    }
    this.emitWeapon();
    if (this.ammo === 0) this.callbacks.onToast?.('CARREGADOR VAZIO · R');
  }

  async reload() {
    if (this.isReloading || this.ammo === this.weapon.magazine || this.reserve <= 0) return;
    this.isReloading = true;
    this.callbacks.onToast?.('A RECARREGAR...');
    await new Promise(resolve=>window.setTimeout(resolve,this.weapon.reload));
    const needed = this.weapon.magazine-this.ammo;
    const loaded = Math.min(needed,this.reserve);
    this.ammo += loaded; this.reserve -= loaded;
    this.isReloading = false;
    this.emitWeapon();
    this.callbacks.onToast?.('RECARREGADO');
  }

  update(delta) {
    if (!this.isRunning) return;
    const move = this.input.getMovement();
    const speed = this.input.keys.ShiftLeft ? 8 : 5;
    const forward = new THREE.Vector3(-Math.sin(this.yaw),0,-Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw),0,-Math.sin(this.yaw));
    const direction = new THREE.Vector3().addScaledVector(forward,move.y).addScaledVector(right,move.x);
    if (direction.lengthSq()>0) direction.normalize();
    this.camera.position.addScaledVector(direction,speed*delta);
    this.camera.position.x = THREE.MathUtils.clamp(this.camera.position.x,-20,20);
    this.camera.position.z = THREE.MathUtils.clamp(this.camera.position.z,-20,20);
    this.camera.position.y = 1.7;
    const targetFov = this.isAiming ? this.weapon.adsFov : this.baseFov;
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov,targetFov,12,delta);
    this.camera.updateProjectionMatrix();
    this.recoilKick = THREE.MathUtils.damp(this.recoilKick,0,9,delta);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    for (const target of this.targets) {
      target.position.y = target.userData.baseY + Math.sin(performance.now()*0.0015+target.userData.targetIndex)*0.18;
      target.rotation.y += delta*0.65;
      target.rotation.x += delta*0.2;
    }
    const playerPosition = this.camera.position.clone();
    for (const enemy of this.enemies) {
      enemy.update(delta, playerPosition, (from, to) => this.spawnPulse(from, to));
    }
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const pulse = this.pulses[i];
      const step = Math.min(delta, pulse.life);
      pulse.mesh.position.addScaledVector(pulse.direction, 13 * step);
      pulse.life -= delta;
      if (pulse.life <= 0 || pulse.mesh.position.distanceTo(playerPosition) < 0.7) {
        if (pulse.mesh.position.distanceTo(playerPosition) < 0.7) this.damagePlayer();
        this.scene.remove(pulse.mesh);
        pulse.mesh.geometry.dispose();
        pulse.mesh.material.dispose();
        this.pulses.splice(i, 1);
      }
    }
  }

  animate() {
    this.frame = requestAnimationFrame(this.animate);
    const delta = Math.min(this.clock.getDelta(),0.05);
    this.update(delta);
    this.renderer.render(this.scene,this.camera);
  }

  resize() {
    const width=this.container.clientWidth||window.innerWidth;
    const height=this.container.clientHeight||window.innerHeight;
    this.camera.aspect=width/height; this.camera.updateProjectionMatrix();
    this.renderer.setSize(width,height,false);
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    window.removeEventListener('resize',this.onResize);
    this.input.dispose(); this.renderer.dispose();
  }
}
