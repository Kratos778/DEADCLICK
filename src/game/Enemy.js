import * as THREE from 'three';

const MATERIALS = {
  scout: new THREE.MeshStandardMaterial({ color: 0x637b8a, metalness: 0.72, roughness: 0.3, emissive: 0x10232c }),
  striker: new THREE.MeshStandardMaterial({ color: 0x8d6847, metalness: 0.62, roughness: 0.38, emissive: 0x26150b }),
  sentinel: new THREE.MeshStandardMaterial({ color: 0x536b58, metalness: 0.8, roughness: 0.28, emissive: 0x142316 }),
  core: new THREE.MeshStandardMaterial({ color: 0xb8ff65, emissive: 0x6b9e2a, emissiveIntensity: 1.7 })
};

const TYPES = {
  scout: { hp: 2, speed: 2.8, range: 7.5, cooldown: 2.2, scale: 0.88 },
  striker: { hp: 3, speed: 1.65, range: 10, cooldown: 1.65, scale: 1 },
  sentinel: { hp: 5, speed: 0.8, range: 12, cooldown: 2.8, scale: 1.2 }
};

export class Enemy {
  constructor(scene, type, position, id) {
    this.scene = scene;
    this.type = TYPES[type] ? type : 'scout';
    this.config = TYPES[this.type];
    this.hp = this.config.hp;
    this.cooldown = 0.7 + id * 0.45;
    this.phase = id * 1.7;
    this.group = new THREE.Group();
    this.group.userData.enemy = this;
    this.group.position.set(position[0], 0, position[1]);
    this.group.scale.setScalar(this.config.scale);
    this.build();
    scene.add(this.group);
  }

  build() {
    const material = MATERIALS[this.type];
    const add = (geometry, mat, x, y, z) => {
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.group.add(mesh);
      return mesh;
    };
    add(new THREE.BoxGeometry(0.78, 0.92, 0.42), material, 0, 1.25, 0);
    add(new THREE.SphereGeometry(0.31, 12, 10), material, 0, 1.98, 0);
    add(new THREE.BoxGeometry(0.2, 0.72, 0.22), material, -0.55, 1.28, 0);
    add(new THREE.BoxGeometry(0.2, 0.72, 0.22), material, 0.55, 1.28, 0);
    add(new THREE.BoxGeometry(0.25, 0.78, 0.28), material, -0.22, 0.43, 0);
    add(new THREE.BoxGeometry(0.25, 0.78, 0.28), material, 0.22, 0.43, 0);
    add(new THREE.SphereGeometry(0.12, 10, 8), MATERIALS.core, 0, 1.55, -0.24);
    const ring = add(new THREE.TorusGeometry(0.48, 0.035, 6, 20), MATERIALS.core, 0, 2.45, 0);
    ring.rotation.x = Math.PI / 2;
    this.parts = this.group.children;
  }

  update(delta, playerPosition, onPulse) {
    const dx = playerPosition.x - this.group.position.x;
    const dz = playerPosition.z - this.group.position.z;
    const distance = Math.hypot(dx, dz) || 0.001;
    const direction = Math.atan2(dx, dz);
    this.group.rotation.y = direction;
    this.phase += delta * (this.config.speed > 2 ? 8 : 4);
    const bob = Math.sin(this.phase) * 0.035;
    this.group.position.y = bob;

    if (distance > this.config.range * 0.72) {
      const step = Math.min(this.config.speed * delta, distance - this.config.range * 0.72);
      this.group.position.x += (dx / distance) * step;
      this.group.position.z += (dz / distance) * step;
    } else if (distance < this.config.range * 0.48 && this.type === 'scout') {
      this.group.position.x -= (dx / distance) * this.config.speed * delta * 0.45;
      this.group.position.z -= (dz / distance) * this.config.speed * delta * 0.45;
    }

    this.cooldown -= delta;
    if (distance <= this.config.range && this.cooldown <= 0) {
      this.cooldown = this.config.cooldown;
      onPulse?.(this.group.position.clone(), playerPosition.clone());
    }
  }

  damage(amount = 1) {
    this.hp -= amount;
    this.group.scale.multiplyScalar(0.97);
    return this.hp <= 0;
  }

  dispose() {
    this.scene.remove(this.group);
  }
}
