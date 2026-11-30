import * as THREE from 'three';
import { CharacterId, CodiAccessory, CodiChassisColor } from '../types/game';

export const CHASSIS_PALETTES: Record<
  CodiChassisColor,
  { main: number; accent: number; eye: number; label: string; hex: string }
> = {
  sky: { main: 0x38bdf8, accent: 0x0284c7, eye: 0x38f2ff, label: 'Sky Blue', hex: '#38BDF8' },
  emerald: { main: 0x10b981, accent: 0x047857, eye: 0x6ee7b7, label: 'Emerald', hex: '#10B981' },
  amber: { main: 0xf59e0b, accent: 0xd97706, eye: 0xfef08a, label: 'Sunny Gold', hex: '#F59E0B' },
  violet: { main: 0x8b5cf6, accent: 0x6d28d9, eye: 0xe9d5ff, label: 'Star Violet', hex: '#8B5CF6' },
  coral: { main: 0xf43f5e, accent: 0xe11d48, eye: 0xfda4af, label: 'Coral Pink', hex: '#F43F5E' },
};

export type CodiMood = 'idle' | 'happy' | 'excited' | 'thinking' | 'bump';

export interface AnimatedCharacter {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup?: THREE.Group;
  leftArm?: THREE.Object3D;
  rightArm?: THREE.Object3D;
  leftWing?: THREE.Object3D;
  rightWing?: THREE.Object3D;
  antenna?: THREE.Object3D;
  scannerCone?: THREE.Mesh;
  leftEye?: THREE.Mesh;
  rightEye?: THREE.Mesh;
  accessoryGroup?: THREE.Group;
  accentMaterials?: THREE.MeshStandardMaterial[];
  orbitRing?: THREE.Object3D;
  update: (time: number, dt: number, mood?: CodiMood) => void;
  setAccessory?: (acc: CodiAccessory) => void;
  setChassisColor?: (color: CodiChassisColor) => void;
}

function createContactShadow(radius = 0.56): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
  grad.addColorStop(0.65, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.025;
  return mesh;
}

function buildAccessoryMesh(accessory: CodiAccessory): THREE.Group {
  const g = new THREE.Group();
  if (accessory === 'none') return g;

  if (accessory === 'crown') {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      metalness: 0.78,
      roughness: 0.22,
    });
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0x9f1239,
      emissiveIntensity: 0.3,
      roughness: 0.18,
    });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.14, 16), goldMat);
    band.position.y = 0.07;
    g.add(band);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.16, 6), goldMat);
      spike.position.set(Math.cos(a) * 0.2, 0.2, Math.sin(a) * 0.2);
      g.add(spike);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.036), gemMat);
      gem.position.set(Math.cos(a) * 0.245, 0.08, Math.sin(a) * 0.245);
      g.add(gem);
    }
  } else if (accessory === 'wizard_hat') {
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.65, metalness: 0.05 });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.65 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.05, 20), hatMat);
    brim.position.y = 0.03;
    g.add(brim);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.56, 18), hatMat);
    cone.position.set(0, 0.31, -0.02);
    cone.rotation.x = -0.14;
    g.add(cone);
    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 10, 20), bandMat);
    ribbon.rotation.x = Math.PI / 2;
    ribbon.position.y = 0.09;
    g.add(ribbon);
  } else if (accessory === 'knight_plume') {
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.72, roughness: 0.24 });
    const plumeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 });
    const crestBase = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.34), steelMat);
    crestBase.position.y = 0.06;
    g.add(crestBase);
    for (let i = 0; i < 4; i++) {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.085 - i * 0.01, 12, 12), plumeMat);
      tuft.position.set(0, 0.16 + Math.sin(i * 0.6) * 0.04, 0.1 - i * 0.1);
      g.add(tuft);
    }
  } else if (accessory === 'space_helmet') {
    const domeMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.1,
      depthWrite: false,
    });
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.28 });
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 10, 24), ringMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = -0.22;
    g.add(collar);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.45, 22, 18), domeMat);
    dome.position.y = -0.14;
    dome.renderOrder = 10;
    g.add(dome);
  } else if (accessory === 'party_bow') {
    const bowMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 });
    const centerMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 });
    const leftLoop = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 12), bowMat);
    leftLoop.rotation.z = -Math.PI / 2;
    leftLoop.position.set(-0.14, 0.08, 0.04);
    g.add(leftLoop);
    const rightLoop = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 12), bowMat);
    rightLoop.rotation.z = Math.PI / 2;
    rightLoop.position.set(0.14, 0.08, 0.04);
    g.add(rightLoop);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), centerMat);
    knot.position.set(0, 0.08, 0.05);
    g.add(knot);
  }

  return g;
}

export function buildCodi(
  chassisColor: CodiChassisColor = 'sky',
  accessory: CodiAccessory = 'none'
): AnimatedCharacter {
  const root = new THREE.Group();
  root.add(createContactShadow(0.54));

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const palette = CHASSIS_PALETTES[chassisColor];
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.26,
    metalness: 0.14,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: palette.main,
    roughness: 0.34,
    metalness: 0.28,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.4,
    metalness: 0.65,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.1,
    metalness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: palette.eye,
    emissive: palette.eye,
    emissiveIntensity: 1.35,
    roughness: 0.15,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.25,
    metalness: 0.72,
  });

  // Boots (grounded at y=0)
  const bootGeo = new THREE.CapsuleGeometry(0.12, 0.12, 8, 12);
  const leftBoot = new THREE.Mesh(bootGeo, accentMat);
  leftBoot.position.set(-0.17, 0.13, 0.02);
  leftBoot.rotation.x = Math.PI / 2;
  leftBoot.castShadow = true;
  bodyGroup.add(leftBoot);

  const rightBoot = new THREE.Mesh(bootGeo, accentMat);
  rightBoot.position.set(0.17, 0.13, 0.02);
  rightBoot.rotation.x = Math.PI / 2;
  rightBoot.castShadow = true;
  bodyGroup.add(rightBoot);

  // Rounded Torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.24, 10, 18), whiteMat);
  torso.position.y = 0.56;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Belly plate & star heart badge
  const bellyPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.28, 18), accentMat);
  bellyPlate.position.set(0, 0.54, 0.12);
  bellyPlate.scale.set(0.95, 1, 0.62);
  bodyGroup.add(bellyPlate);

  const heartBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.085), goldMat);
  heartBadge.position.set(0, 0.57, 0.29);
  heartBadge.scale.set(1, 1, 0.45);
  bodyGroup.add(heartBadge);

  // Backpack thruster
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.16), darkMetalMat);
  pack.position.set(0, 0.58, -0.28);
  pack.castShadow = true;
  bodyGroup.add(pack);

  // Articulated Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.37, 0.66, 0);
  const armTubeL = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 6, 10), whiteMat);
  armTubeL.position.y = -0.14;
  armTubeL.castShadow = true;
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 12), accentMat);
  handL.position.y = -0.3;
  leftArm.add(armTubeL, handL);
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.37, 0.66, 0);
  const armTubeR = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 6, 10), whiteMat);
  armTubeR.position.y = -0.14;
  armTubeR.castShadow = true;
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 12), accentMat);
  handR.position.y = -0.3;
  rightArm.add(armTubeR, handR);
  bodyGroup.add(rightArm);

  // Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.04, 0);
  bodyGroup.add(headGroup);

  const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.34, 22, 18), whiteMat);
  headShell.scale.set(1.12, 0.94, 1.0);
  headShell.castShadow = true;
  headGroup.add(headShell);

  // Ear muff accents
  const earGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16);
  const earL = new THREE.Mesh(earGeo, accentMat);
  earL.rotation.z = Math.PI / 2;
  earL.position.set(-0.39, 0.01, 0);
  const earR = new THREE.Mesh(earGeo, accentMat);
  earR.rotation.z = Math.PI / 2;
  earR.position.set(0.39, 0.01, 0);
  headGroup.add(earL, earR);

  // Glossy curved visor
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 16), visorMat);
  visor.scale.set(1.06, 0.72, 0.78);
  visor.position.set(0, 0.0, 0.14);
  headGroup.add(visor);

  // Large expressive glowing eyes (facing +Z locally; we orient Codi with rotation.y)
  const eyeGeo = new THREE.SphereGeometry(0.072, 14, 14);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.12, 0.03, 0.34);
  leftEye.scale.set(1, 1.15, 0.5);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.12, 0.03, 0.34);
  rightEye.scale.set(1, 1.15, 0.5);
  headGroup.add(leftEye, rightEye);

  // Friendly glowing smile
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 8, 14, Math.PI), eyeMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.055, 0.35);
  headGroup.add(smile);

  // Bobbing Antenna
  const antenna = new THREE.Group();
  antenna.position.set(0, 0.31, 0);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.22, 8), darkMetalMat);
  stem.position.y = 0.11;
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), goldMat);
  orb.position.y = 0.24;
  antenna.add(stem, orb);
  headGroup.add(antenna);

  // Scanner light beam (hidden unless running an IF condition scan!)
  const scanMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const scannerCone = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.5, 16, 1, true), scanMat);
  scannerCone.rotation.x = -Math.PI / 2;
  scannerCone.position.set(0, 0.0, 1.05);
  scannerCone.visible = false;
  headGroup.add(scannerCone);

  // Accessory mount
  const accessoryGroup = new THREE.Group();
  accessoryGroup.position.set(0, 0.3, 0);
  accessoryGroup.add(buildAccessoryMesh(accessory));
  headGroup.add(accessoryGroup);

  const accentMaterials = [accentMat];

  return {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    antenna,
    scannerCone,
    leftEye,
    rightEye,
    accessoryGroup,
    accentMaterials,
    setAccessory(acc: CodiAccessory) {
      while (accessoryGroup.children.length > 0) {
        accessoryGroup.remove(accessoryGroup.children[0]);
      }
      accessoryGroup.add(buildAccessoryMesh(acc));
      antenna.visible = acc === 'none' || acc === 'party_bow';
    },
    setChassisColor(col: CodiChassisColor) {
      const p = CHASSIS_PALETTES[col];
      accentMat.color.setHex(p.main);
      eyeMat.color.setHex(p.eye);
      eyeMat.emissive.setHex(p.eye);
    },
    update(time: number, _dt: number, mood: CodiMood = 'idle') {
      // Gentle breathing bob
      bodyGroup.position.y = Math.sin(time * 3.1) * 0.035;
      antenna.rotation.z = Math.sin(time * 4.2) * 0.14;

      // Occasional cute eye blink
      const blinkCycle = time % 4.2;
      const isBlink = blinkCycle > 4.02;
      const eyeScaleY = isBlink ? 0.15 : mood === 'excited' || mood === 'happy' ? 1.3 : 1.15;
      leftEye.scale.y = eyeScaleY;
      rightEye.scale.y = eyeScaleY;

      if (mood === 'excited') {
        leftArm.rotation.z = -2.4 + Math.sin(time * 12) * 0.35;
        rightArm.rotation.z = 2.4 - Math.sin(time * 12) * 0.35;
        headGroup.rotation.z = Math.sin(time * 8) * 0.14;
      } else if (mood === 'bump') {
        headGroup.rotation.z = Math.sin(time * 16) * 0.22;
        leftArm.rotation.z = -0.35;
        rightArm.rotation.z = 0.35;
      } else {
        leftArm.rotation.z = -0.22 + Math.sin(time * 2.5) * 0.08;
        rightArm.rotation.z = 0.22 - Math.sin(time * 2.5) * 0.08;
        headGroup.rotation.z = Math.sin(time * 1.4) * 0.045;
      }
    },
  };
}

export function buildPyra(): AnimatedCharacter {
  const root = new THREE.Group();
  root.add(createContactShadow(0.5));
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const scaleMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.42, metalness: 0.1 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.55 });
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.3,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });

  // Feet
  const footGeo = new THREE.SphereGeometry(0.11, 12, 10);
  const fL = new THREE.Mesh(footGeo, scaleMat);
  fL.position.set(-0.17, 0.09, 0.06);
  const fR = new THREE.Mesh(footGeo, scaleMat);
  fR.position.set(0.17, 0.09, 0.06);
  bodyGroup.add(fL, fR);

  // Chubby dragon body & yellow belly
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), scaleMat);
  torso.scale.set(1, 1.15, 0.95);
  torso.position.y = 0.45;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), bellyMat);
  belly.scale.set(0.9, 1.05, 0.6);
  belly.position.set(0, 0.43, 0.18);
  bodyGroup.add(belly);

  // Curled tail
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.28, -0.25),
    new THREE.Vector3(0.08, 0.24, -0.52),
    new THREE.Vector3(0.24, 0.42, -0.62),
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.075, 8, false), scaleMat);
  bodyGroup.add(tail);

  // Head + friendly snout
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.92, 0.08);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 16), scaleMat);
  head.castShadow = true;
  headGroup.add(head);

  const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.12, 6, 10), scaleMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.03, 0.24);
  headGroup.add(snout);

  // Eyes
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), whiteMat);
  eyeL.position.set(-0.11, 0.06, 0.2);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), whiteMat);
  eyeR.position.set(0.11, 0.06, 0.2);
  const pL = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), pupilMat);
  pL.position.set(-0.11, 0.06, 0.26);
  const pR = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), pupilMat);
  pR.position.set(0.11, 0.06, 0.26);
  headGroup.add(eyeL, eyeR, pL, pR);

  // Cute golden horns
  const hornGeo = new THREE.ConeGeometry(0.055, 0.16, 8);
  const hL = new THREE.Mesh(hornGeo, bellyMat);
  hL.position.set(-0.12, 0.24, -0.02);
  hL.rotation.z = 0.25;
  const hR = new THREE.Mesh(hornGeo, bellyMat);
  hR.position.set(0.12, 0.24, -0.02);
  hR.rotation.z = -0.25;
  headGroup.add(hL, hR);

  // Fluttering Wings
  const wingGeo = new THREE.ConeGeometry(0.22, 0.44, 4);
  const leftWing = new THREE.Group();
  leftWing.position.set(-0.24, 0.58, -0.14);
  const wL = new THREE.Mesh(wingGeo, wingMat);
  wL.rotation.z = Math.PI / 2;
  wL.scale.set(0.3, 1, 1);
  wL.position.x = -0.18;
  leftWing.add(wL);
  bodyGroup.add(leftWing);

  const rightWing = new THREE.Group();
  rightWing.position.set(0.24, 0.58, -0.14);
  const wR = new THREE.Mesh(wingGeo, wingMat);
  wR.rotation.z = -Math.PI / 2;
  wR.scale.set(0.3, 1, 1);
  wR.position.x = 0.18;
  rightWing.add(wR);
  bodyGroup.add(rightWing);

  return {
    root,
    bodyGroup,
    headGroup,
    leftWing,
    rightWing,
    update(time: number) {
      bodyGroup.position.y = Math.sin(time * 3.4) * 0.08 + 0.06;
      leftWing.rotation.y = Math.sin(time * 9) * 0.45;
      rightWing.rotation.y = -Math.sin(time * 9) * 0.45;
      headGroup.rotation.y = Math.sin(time * 1.8) * 0.16;
    },
  };
}

export function buildJavo(): AnimatedCharacter {
  const root = new THREE.Group();
  root.add(createContactShadow(0.52));
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const armorMat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.3, metalness: 0.58 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.8 });
  const plumeMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.6 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x38f2ff, emissive: 0x38f2ff, emissiveIntensity: 1.3 });

  // Armored Boots
  const bootGeo = new THREE.BoxGeometry(0.18, 0.18, 0.24);
  const bL = new THREE.Mesh(bootGeo, silverMat);
  bL.position.set(-0.16, 0.09, 0.02);
  const bR = new THREE.Mesh(bootGeo, silverMat);
  bR.position.set(0.16, 0.09, 0.02);
  bodyGroup.add(bL, bR);

  // Chest Armor
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.52, 12), armorMat);
  chest.position.y = 0.46;
  chest.castShadow = true;
  bodyGroup.add(chest);

  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 18), goldMat);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = 0.68;
  bodyGroup.add(trim);

  // Helmet Head
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.98;
  bodyGroup.add(headGroup);

  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 16), silverMat);
  helm.castShadow = true;
  headGroup.add(helm);

  const visorBand = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.16, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.18 })
  );
  visorBand.position.set(0, 0.02, 0.18);
  headGroup.add(visorBand);

  const eL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), eyeMat);
  eL.position.set(-0.1, 0.02, 0.3);
  const eR = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), eyeMat);
  eR.position.set(0.1, 0.02, 0.3);
  headGroup.add(eL, eR);

  // Red Knight Plume
  const plume = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.22, 6, 10), plumeMat);
  plume.rotation.x = Math.PI / 2;
  plume.position.set(0, 0.33, -0.02);
  headGroup.add(plume);

  // Shield on Right Arm
  const rightArm = new THREE.Group();
  rightArm.position.set(0.38, 0.58, 0.06);
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.06, 6), goldMat);
  shield.rotation.x = Math.PI / 2;
  shield.position.set(0.04, -0.06, 0.1);
  rightArm.add(shield);
  bodyGroup.add(rightArm);

  return {
    root,
    bodyGroup,
    headGroup,
    rightArm,
    update(time: number) {
      bodyGroup.position.y = Math.sin(time * 2.4) * 0.03;
      rightArm.rotation.x = Math.sin(time * 2.2) * 0.14;
      headGroup.rotation.y = Math.sin(time * 1.3) * 0.18;
    },
  };
}

export function buildLoopi(): AnimatedCharacter {
  const root = new THREE.Group();
  root.add(createContactShadow(0.45));
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });

  const puff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 18), pinkMat);
  puff.position.y = 0.62;
  puff.castShadow = true;
  bodyGroup.add(puff);

  // Infinity loop ears
  const earGeo = new THREE.TorusGeometry(0.14, 0.045, 10, 20);
  const eL = new THREE.Mesh(earGeo, goldMat);
  eL.position.set(-0.22, 0.98, 0);
  eL.rotation.z = 0.3;
  const eR = new THREE.Mesh(earGeo, goldMat);
  eR.position.set(0.22, 0.98, 0);
  eR.rotation.z = -0.3;
  bodyGroup.add(eL, eR);

  // Big sparkly eyes
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), whiteMat);
  eyeL.position.set(-0.12, 0.67, 0.27);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), whiteMat);
  eyeR.position.set(0.12, 0.67, 0.27);
  const pL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), pupilMat);
  pL.position.set(-0.12, 0.67, 0.34);
  const pR = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), pupilMat);
  pR.position.set(0.12, 0.67, 0.34);
  bodyGroup.add(eyeL, eyeR, pL, pR);

  // Orbiting light ring
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.025, 8, 28), goldMat);
  orbitRing.rotation.x = Math.PI / 2.4;
  orbitRing.position.y = 0.62;
  bodyGroup.add(orbitRing);

  return {
    root,
    bodyGroup,
    orbitRing,
    update(time: number) {
      bodyGroup.position.y = Math.abs(Math.sin(time * 3.8)) * 0.22;
      orbitRing.rotation.z = time * 2.5;
      bodyGroup.rotation.y = Math.sin(time * 1.6) * 0.28;
    },
  };
}

export function buildLogic(): AnimatedCharacter {
  const root = new THREE.Group();
  root.add(createContactShadow(0.46));
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const featherMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.78, roughness: 0.25 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });

  // Owl round body
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.26, 10, 16), featherMat);
  torso.position.y = 0.48;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), creamMat);
  belly.scale.set(0.92, 1.05, 0.55);
  belly.position.set(0, 0.44, 0.17);
  bodyGroup.add(belly);

  // Ear tufts
  const tuftGeo = new THREE.ConeGeometry(0.08, 0.2, 6);
  const tL = new THREE.Mesh(tuftGeo, featherMat);
  tL.position.set(-0.2, 0.9, 0);
  tL.rotation.z = 0.35;
  const tR = new THREE.Mesh(tuftGeo, featherMat);
  tR.position.set(0.2, 0.9, 0);
  tR.rotation.z = -0.35;
  bodyGroup.add(tL, tR);

  // Big wise eyes + brass glasses
  const specGeo = new THREE.TorusGeometry(0.11, 0.018, 8, 20);
  const sL = new THREE.Mesh(specGeo, brassMat);
  sL.position.set(-0.12, 0.68, 0.28);
  const sR = new THREE.Mesh(specGeo, brassMat);
  sR.position.set(0.12, 0.68, 0.28);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.02), brassMat);
  bridge.position.set(0, 0.68, 0.28);
  bodyGroup.add(sL, sR, bridge);

  const eL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), whiteMat);
  eL.position.set(-0.12, 0.68, 0.24);
  const eR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), whiteMat);
  eR.position.set(0.12, 0.68, 0.24);
  const pL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), pupilMat);
  pL.position.set(-0.12, 0.68, 0.31);
  const pR = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), pupilMat);
  pR.position.set(0.12, 0.68, 0.31);
  bodyGroup.add(eL, eR, pL, pR);

  // Beak
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 6), brassMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.58, 0.33);
  bodyGroup.add(beak);

  // Folded wings
  const wingGeo = new THREE.SphereGeometry(0.18, 12, 12);
  const leftWing = new THREE.Mesh(wingGeo, featherMat);
  leftWing.scale.set(0.45, 1.25, 0.85);
  leftWing.position.set(-0.31, 0.45, 0);
  const rightWing = new THREE.Mesh(wingGeo, featherMat);
  rightWing.scale.set(0.45, 1.25, 0.85);
  rightWing.position.set(0.31, 0.45, 0);
  bodyGroup.add(leftWing, rightWing);

  return {
    root,
    bodyGroup,
    leftWing,
    rightWing,
    update(time: number) {
      bodyGroup.position.y = Math.sin(time * 2.2) * 0.03;
      bodyGroup.rotation.y = Math.sin(time * 1.1) * 0.25;
      leftWing.rotation.z = 0.08 + Math.sin(time * 2.6) * 0.06;
      rightWing.rotation.z = -0.08 - Math.sin(time * 2.6) * 0.06;
    },
  };
}

export function buildCharacterById(
  id: CharacterId,
  chassisColor: CodiChassisColor = 'sky',
  accessory: CodiAccessory = 'none'
): AnimatedCharacter {
  switch (id) {
    case 'codi':
      return buildCodi(chassisColor, accessory);
    case 'pyra':
      return buildPyra();
    case 'javo':
      return buildJavo();
    case 'loopi':
      return buildLoopi();
    case 'logic':
      return buildLogic();
  }
}
