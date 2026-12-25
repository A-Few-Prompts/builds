import * as THREE from 'three';
import { evaluateStressColor } from './materials.js';

function createSoftCloudTexture() {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  // Layered offset radial puffs for organic billowing concrete dust cloud
  const puffs = [
    [64, 64, 58, 0.55],
    [48, 56, 38, 0.35],
    [80, 62, 36, 0.32],
    [62, 46, 34, 0.30],
    [58, 78, 36, 0.28],
  ];
  for (const [cx, cy, r, a] of puffs) {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, `rgba(255,252,246,${a})`);
    g.addColorStop(0.5, `rgba(235,230,220,${a * 0.55})`);
    g.addColorStop(1, 'rgba(220,215,205,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSparkTexture() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,220,130,0.92)');
  g.addColorStop(0.6, 'rgba(255,120,30,0.45)');
  g.addColorStop(1, 'rgba(255,60,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * GPU-friendly particle effects & 3D structural load-path visualizer:
 *  - Volumetric billowing concrete/wood/glass dust clouds (custom soft-sprite points)
 *  - Hot metallic weld/impact sparks with bouncing gravity
 *  - Expanding explosive/impact shockwave rings & dynamic flash lights
 *  - Live 3D engineering load-path force-flow line network
 */
export class EffectsSystem {
  constructor(scene) {
    this.scene = scene;
    this.maxDust = 700;
    this.maxSparks = 450;
    this.dustList = [];
    this.sparkList = [];
    this.rings = [];
    this.flashes = [];
    this.activeParticleCount = 0;

    this._initDust();
    this._initSparks();
    this._initLoadPaths();
  }

  _initDust() {
    const tex = createSoftCloudTexture();
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(this.maxDust * 3);
    const colors = new Float32Array(this.maxDust * 3);
    const sizes = new Float32Array(this.maxDust);
    const alphas = new Float32Array(this.maxDust);

    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: tex },
        uScale: { value: 420.0 },
      },
      vertexShader: `
        attribute float aSize;
        attribute float aAlpha;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uScale;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(aSize * (uScale / max(1.0, -mvPosition.z)), 2.0, 220.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec4 texel = texture2D(uMap, gl_PointCoord);
          float a = texel.a * vAlpha;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vColor * texel.rgb, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      vertexColors: true,
    });

    this.dustGeom = geom;
    this.dustPoints = new THREE.Points(geom, mat);
    this.dustPoints.frustumCulled = false;
    this.dustPoints.renderOrder = 5;
    this.scene.add(this.dustPoints);
  }

  _initSparks() {
    const tex = createSparkTexture();
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(this.maxSparks * 3);
    const colors = new Float32Array(this.maxSparks * 3);
    const sizes = new Float32Array(this.maxSparks);
    const alphas = new Float32Array(this.maxSparks);

    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: tex },
        uScale: { value: 360.0 },
      },
      vertexShader: `
        attribute float aSize;
        attribute float aAlpha;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uScale;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(aSize * (uScale / max(1.0, -mvPosition.z)), 2.0, 48.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec4 texel = texture2D(uMap, gl_PointCoord);
          float a = texel.a * vAlpha;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vColor * texel.rgb * 1.35, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    this.sparkGeom = geom;
    this.sparkPoints = new THREE.Points(geom, mat);
    this.sparkPoints.frustumCulled = false;
    this.sparkPoints.renderOrder = 6;
    this.scene.add(this.sparkPoints);
  }

  _initLoadPaths() {
    const maxSegments = 1200;
    const geom = new THREE.BufferGeometry();
    const pos = new Float32Array(maxSegments * 2 * 3);
    const col = new Float32Array(maxSegments * 2 * 3);
    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geom.setDrawRange(0, 0);

    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    });

    this.loadPathMax = maxSegments;
    this.loadPathGeom = geom;
    this.loadPathLines = new THREE.LineSegments(geom, mat);
    this.loadPathLines.visible = false;
    this.loadPathLines.renderOrder = 10;
    this.scene.add(this.loadPathLines);
  }

  emitDust(pos, count = 16, opts = {}) {
    const color = new THREE.Color(opts.color !== undefined ? opts.color : 0xcbc4b8);
    const spread = opts.spread || 1.1;
    const speed = opts.speed || 2.8;
    const baseSize = opts.size || 2.0;
    const lifeBase = opts.life || 3.4;
    const opacity = opts.opacity || 0.48;

    for (let i = 0; i < count; i++) {
      if (this.dustList.length >= this.maxDust) {
        this.dustList.shift();
      }
      const ang = Math.random() * Math.PI * 2;
      const elev = (Math.random() - 0.15) * Math.PI * 0.5;
      const spd = speed * (0.35 + Math.random() * 0.85);
      const shade = 0.86 + Math.random() * 0.24;

      this.dustList.push({
        x: pos.x + (Math.random() - 0.5) * spread * 2,
        y: Math.max(0.15, pos.y + (Math.random() - 0.5) * spread),
        z: pos.z + (Math.random() - 0.5) * spread * 2,
        vx: Math.cos(ang) * Math.cos(elev) * spd,
        vy: Math.abs(Math.sin(elev)) * spd * 0.85 + 0.55,
        vz: Math.sin(ang) * Math.cos(elev) * spd,
        size: baseSize * (0.65 + Math.random() * 0.7),
        grow: 1.55 + Math.random() * 1.4,
        age: 0,
        life: lifeBase * (0.65 + Math.random() * 0.6),
        opacity,
        r: Math.min(1, color.r * shade),
        g: Math.min(1, color.g * shade),
        b: Math.min(1, color.b * shade),
      });
    }
  }

  emitSparks(pos, count = 22, opts = {}) {
    const speed = opts.speed || 8.5;
    const colorHex = opts.color !== undefined ? opts.color : 0xffb347;
    const baseColor = new THREE.Color(colorHex);
    const size = opts.size || 0.36;

    for (let i = 0; i < count; i++) {
      if (this.sparkList.length >= this.maxSparks) {
        this.sparkList.shift();
      }
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.25) * Math.PI;
      const spd = speed * (0.35 + Math.random() * 0.95);
      const hot = Math.random();

      this.sparkList.push({
        x: pos.x + (Math.random() - 0.5) * 0.4,
        y: pos.y + (Math.random() - 0.5) * 0.4,
        z: pos.z + (Math.random() - 0.5) * 0.4,
        vx: Math.cos(theta) * Math.cos(phi) * spd,
        vy: Math.sin(phi) * spd + 2.4,
        vz: Math.sin(theta) * Math.cos(phi) * spd,
        size: size * (0.6 + Math.random() * 0.9),
        age: 0,
        life: 0.42 + Math.random() * 0.65,
        r: Math.min(1, baseColor.r + hot * 0.25),
        g: Math.min(1, baseColor.g * (0.7 + hot * 0.35)),
        b: Math.min(1, baseColor.b * (0.5 + hot * 0.5)),
      });
    }
  }

  emitShockwave(pos, maxRadius = 6.5, color = 0xffa64d, withFlash = true) {
    const geo = new THREE.RingGeometry(0.65, 1.0, 32);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.position.y = Math.max(0.08, pos.y);
    this.scene.add(mesh);
    this.rings.push({ mesh, age: 0, life: 0.48, maxRadius });

    if (withFlash) {
      const light = new THREE.PointLight(0xffaa44, 65, 22, 1.6);
      light.position.copy(pos);
      this.scene.add(light);
      this.flashes.push({ light, age: 0, life: 0.24, baseIntensity: 65 });
    }
  }

  updateLoadPaths(loadPaths, visible) {
    this.loadPathLines.visible = visible && loadPaths && loadPaths.length > 0;
    if (!this.loadPathLines.visible) return;

    const posArr = this.loadPathGeom.attributes.position.array;
    const colArr = this.loadPathGeom.attributes.color.array;
    const cTmp = new THREE.Color();
    const count = Math.min(loadPaths.length, this.loadPathMax);

    for (let i = 0; i < count; i++) {
      const lp = loadPaths[i];
      const idx = i * 6;
      posArr[idx] = lp.a.x;
      posArr[idx + 1] = lp.a.y;
      posArr[idx + 2] = lp.a.z;
      posArr[idx + 3] = lp.b.x;
      posArr[idx + 4] = lp.b.y;
      posArr[idx + 5] = lp.b.z;

      evaluateStressColor(lp.stress, cTmp);
      const brightness = Math.min(1.4, 0.55 + lp.loadKN / 350.0);
      colArr[idx] = cTmp.r * brightness;
      colArr[idx + 1] = cTmp.g * brightness;
      colArr[idx + 2] = cTmp.b * brightness;
      colArr[idx + 3] = cTmp.r * brightness * 0.72;
      colArr[idx + 4] = cTmp.g * brightness * 0.72;
      colArr[idx + 5] = cTmp.b * brightness * 0.72;
    }

    this.loadPathGeom.setDrawRange(0, count * 2);
    this.loadPathGeom.attributes.position.needsUpdate = true;
    this.loadPathGeom.attributes.color.needsUpdate = true;
  }

  update(dt, gravity = 9.81) {
    // Update billowing dust
    const dPos = this.dustGeom.attributes.position.array;
    const dCol = this.dustGeom.attributes.color.array;
    const dSize = this.dustGeom.attributes.aSize.array;
    const dAlpha = this.dustGeom.attributes.aAlpha.array;

    const drag = Math.exp(-1.55 * dt);
    for (let i = this.dustList.length - 1; i >= 0; i--) {
      const p = this.dustList[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.dustList.splice(i, 1);
        continue;
      }
      p.vx *= drag;
      p.vz *= drag;
      p.vy = p.vy * drag + 0.25 * dt; // Gentle buoyant rise & dispersion
      p.x += p.vx * dt;
      p.y = Math.max(0.15, p.y + p.vy * dt);
      p.z += p.vz * dt;
      p.size += p.grow * dt;
    }

    for (let i = 0; i < this.dustList.length; i++) {
      const p = this.dustList[i];
      const t = p.age / p.life;
      const fadeIn = Math.min(1, t * 8.0);
      const fadeOut = (1 - t) * (1 - t);
      dPos[i * 3] = p.x;
      dPos[i * 3 + 1] = p.y;
      dPos[i * 3 + 2] = p.z;
      dCol[i * 3] = p.r;
      dCol[i * 3 + 1] = p.g;
      dCol[i * 3 + 2] = p.b;
      dSize[i] = p.size;
      dAlpha[i] = p.opacity * fadeIn * fadeOut;
    }
    this.dustGeom.setDrawRange(0, this.dustList.length);
    this.dustGeom.attributes.position.needsUpdate = true;
    this.dustGeom.attributes.color.needsUpdate = true;
    this.dustGeom.attributes.aSize.needsUpdate = true;
    this.dustGeom.attributes.aAlpha.needsUpdate = true;

    // Update metallic sparks & glass glints
    const sPos = this.sparkGeom.attributes.position.array;
    const sCol = this.sparkGeom.attributes.color.array;
    const sSize = this.sparkGeom.attributes.aSize.array;
    const sAlpha = this.sparkGeom.attributes.aAlpha.array;

    for (let i = this.sparkList.length - 1; i >= 0; i--) {
      const p = this.sparkList[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.sparkList.splice(i, 1);
        continue;
      }
      p.vy -= gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < 0.05) {
        p.y = 0.05;
        p.vy = -p.vy * 0.45;
        p.vx *= 0.72;
        p.vz *= 0.72;
      }
    }

    for (let i = 0; i < this.sparkList.length; i++) {
      const p = this.sparkList[i];
      const t = p.age / p.life;
      sPos[i * 3] = p.x;
      sPos[i * 3 + 1] = p.y;
      sPos[i * 3 + 2] = p.z;
      sCol[i * 3] = p.r;
      sCol[i * 3 + 1] = p.g;
      sCol[i * 3 + 2] = p.b;
      sSize[i] = p.size * (1 - t * 0.5);
      sAlpha[i] = 1 - t * t;
    }
    this.sparkGeom.setDrawRange(0, this.sparkList.length);
    this.sparkGeom.attributes.position.needsUpdate = true;
    this.sparkGeom.attributes.color.needsUpdate = true;
    this.sparkGeom.attributes.aSize.needsUpdate = true;
    this.sparkGeom.attributes.aAlpha.needsUpdate = true;

    // Shockwave rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.age += dt;
      if (r.age >= r.life) {
        this.scene.remove(r.mesh);
        r.mesh.geometry.dispose();
        r.mesh.material.dispose();
        this.rings.splice(i, 1);
        continue;
      }
      const t = r.age / r.life;
      const eased = 1 - Math.pow(1 - t, 3);
      const scale = 0.4 + eased * r.maxRadius;
      r.mesh.scale.set(scale, 1, scale);
      r.mesh.material.opacity = (1 - t) * 0.8;
    }

    // Dynamic blast flash lights
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.age += dt;
      if (f.age >= f.life) {
        this.scene.remove(f.light);
        this.flashes.splice(i, 1);
        continue;
      }
      const t = f.age / f.life;
      f.light.intensity = f.baseIntensity * Math.pow(1 - t, 2.2);
    }

    this.activeParticleCount = this.dustList.length + this.sparkList.length;
  }

  clear() {
    this.dustList.length = 0;
    this.sparkList.length = 0;
    this.dustGeom.setDrawRange(0, 0);
    this.sparkGeom.setDrawRange(0, 0);
    for (const r of this.rings) {
      this.scene.remove(r.mesh);
      r.mesh.geometry.dispose();
      r.mesh.material.dispose();
    }
    this.rings.length = 0;
    for (const f of this.flashes) {
      this.scene.remove(f.light);
    }
    this.flashes.length = 0;
  }
}
