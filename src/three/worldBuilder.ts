import * as THREE from 'three';
import { getWorldById } from '../data/worlds';
import { CollectibleSpec, MissionSpec, TileType, WorldId } from '../types/game';

export const TILE_SIZE = 1.65;

export function gridToWorld(
  gx: number,
  gz: number,
  cols: number,
  rows: number,
  out = new THREE.Vector3()
): THREE.Vector3 {
  const offsetX = ((cols - 1) * TILE_SIZE) / 2;
  const offsetZ = ((rows - 1) * TILE_SIZE) / 2;
  out.set(gx * TILE_SIZE - offsetX, 0, gz * TILE_SIZE - offsetZ);
  return out;
}

export function createTileTexture(baseHex: string, accentHex: string, pattern: 'checker' | 'stone' | 'circuit' | 'stars', maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle rounded inner bevel highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 236);

  if (pattern === 'checker') {
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(28, 28, 86, 86);
    ctx.fillRect(142, 142, 86, 86);
    ctx.globalAlpha = 1;
  } else if (pattern === 'stone') {
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.25;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.roundRect(24 + (i % 3) * 74, 30 + Math.floor(i / 3) * 104, 60, 82, 14);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'circuit') {
    ctx.strokeStyle = accentHex;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(40, 128);
    ctx.lineTo(96, 128);
    ctx.lineTo(128, 96);
    ctx.lineTo(216, 96);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(96, 128, 9, 0, Math.PI * 2);
    ctx.arc(168, 168, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (pattern === 'stars') {
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.35;
    const pts = [
      [50, 60, 4],
      [190, 50, 3],
      [120, 130, 5],
      [70, 200, 3],
      [205, 195, 4],
    ];
    for (const [px, py, r] of pts) {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createStarShape(): THREE.Shape {
  const shape = new THREE.Shape();
  const spikes = 5;
  const outer = 0.34;
  const inner = 0.16;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

const STAR_GEOMETRY = new THREE.ExtrudeGeometry(createStarShape(), {
  depth: 0.12,
  bevelEnabled: true,
  bevelThickness: 0.04,
  bevelSize: 0.03,
  bevelSegments: 2,
});
STAR_GEOMETRY.center();

export function buildCollectibleMesh(spec: CollectibleSpec): THREE.Group {
  const group = new THREE.Group();

  if (spec.kind === 'star') {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      metalness: 0.55,
      roughness: 0.22,
    });
    const star = new THREE.Mesh(STAR_GEOMETRY, mat);
    star.position.y = 0.62;
    star.castShadow = true;
    group.add(star);

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.38, 20),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.05;
    group.add(halo);
  } else if (spec.kind === 'gem') {
    const col = spec.color ? new THREE.Color(spec.color) : new THREE.Color(0x38bdf8);
    const mat = new THREE.MeshPhysicalMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.25,
      roughness: 0.12,
      metalness: 0.18,
      clearcoat: 1.0,
    });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), mat);
    gem.scale.set(0.85, 1.3, 0.85);
    gem.position.y = 0.64;
    gem.castShadow = true;
    group.add(gem);
  } else if (spec.kind === 'treasure') {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.22 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.48), woodMat);
    base.position.y = 0.22;
    base.castShadow = true;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.68, 12, 1, false, 0, Math.PI), woodMat);
    lid.rotation.z = Math.PI / 2;
    lid.rotation.y = Math.PI / 2;
    lid.position.y = 0.4;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.08, 0.52), goldMat);
    band.position.y = 0.38;
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.08), goldMat);
    lock.position.set(0, 0.34, 0.26);
    group.add(base, lid, band, lock);
  } else if (spec.kind === 'apple') {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.28, metalness: 0.05 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), redMat);
    fruit.scale.set(1, 0.92, 1);
    fruit.position.y = 0.52;
    fruit.castShadow = true;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.14, 6), stemMat);
    stem.position.y = 0.78;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), leafMat);
    leaf.scale.set(1.4, 0.3, 0.7);
    leaf.position.set(0.08, 0.8, 0);
    leaf.rotation.z = 0.3;
    group.add(fruit, stem, leaf);
  } else {
    // Key
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xb45309,
      emissiveIntensity: 0.3,
      metalness: 0.85,
      roughness: 0.2,
    });
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.045, 8, 16), goldMat);
    bow.position.set(0, 0.75, 0);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.38, 8), goldMat);
    shaft.position.set(0, 0.44, 0);
    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.05), goldMat);
    tooth1.position.set(0.07, 0.32, 0);
    const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.05), goldMat);
    tooth2.position.set(0.06, 0.42, 0);
    group.add(bow, shaft, tooth1, tooth2);
  }

  return group;
}

function buildObstacleProp(worldId: WorldId): THREE.Group {
  const g = new THREE.Group();

  if (worldId === 'decision_desert') {
    // Friendly stylized desert cactus
    const cactusMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 });
    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 });
    const trunk = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.65, 8, 12), cactusMat);
    trunk.position.y = 0.54;
    trunk.castShadow = true;
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.28, 6, 10), cactusMat);
    armL.position.set(-0.28, 0.58, 0);
    armL.rotation.z = 0.4;
    const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.24, 6, 10), cactusMat);
    armR.position.set(0.28, 0.46, 0);
    armR.rotation.z = -0.4;
    const blossom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), flowerMat);
    blossom.position.y = 1.02;
    g.add(trunk, armL, armR, blossom);
  } else if (worldId === 'loop_mountain') {
    // Ice crystal cluster
    const iceMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.15,
      roughness: 0.14,
      metalness: 0.1,
      clearcoat: 1.0,
    });
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 6), iceMat);
    c1.position.set(0, 0.48, 0);
    c1.castShadow = true;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.66, 6), iceMat);
    c2.position.set(0.24, 0.32, 0.14);
    c2.rotation.z = -0.22;
    const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.56, 6), iceMat);
    c3.position.set(-0.22, 0.28, -0.1);
    c3.rotation.z = 0.24;
    g.add(c1, c2, c3);
  } else if (worldId === 'python_city') {
    // Sleek glowing tech bollard
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.3 });
    const glowMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.6,
      roughness: 0.2,
    });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.72, 12), baseMat);
    body.position.y = 0.36;
    body.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.055, 8, 20), glowMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.64;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), glowMat);
    cap.position.y = 0.72;
    g.add(body, ring, cap);
  } else if (worldId === 'java_castle') {
    // Castle stone battlement block
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    const bannerMat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.5 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.68, 0.84), stoneMat);
    base.position.y = 0.34;
    base.castShadow = true;
    const merlon1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.28), stoneMat);
    merlon1.position.set(-0.26, 0.78, -0.26);
    const merlon2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.28), stoneMat);
    merlon2.position.set(0.26, 0.78, 0.26);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.06), bannerMat);
    crest.position.set(0, 0.4, 0.44);
    g.add(base, merlon1, merlon2, crest);
  } else if (worldId === 'coding_galaxy') {
    // Glowing space asteroid
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.82, flatShading: true });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0xa855f7,
      emissiveIntensity: 0.55,
      roughness: 0.2,
    });
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), rockMat);
    rock.position.y = 0.44;
    rock.castShadow = true;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 5), crystalMat);
    spike.position.set(0.14, 0.78, 0.06);
    spike.rotation.z = -0.3;
    g.add(rock, spike);
  } else {
    // Forest / Island rounded mossy boulder + cute red mushroom
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.78, flatShading: true });
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 });
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.44, 1), rockMat);
    rock.scale.set(1.1, 0.82, 1.0);
    rock.position.y = 0.34;
    rock.castShadow = true;
    const moss = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), mossMat);
    moss.scale.set(1.1, 0.42, 1.0);
    moss.position.set(0.06, 0.58, 0);
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 0.2, 8),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 })
    );
    stem.position.set(-0.34, 0.1, 0.26);
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 })
    );
    cap.position.set(-0.34, 0.18, 0.26);
    g.add(rock, moss, stem, cap);
  }
  return g;
}

export interface BuiltWorldScene {
  group: THREE.Group;
  collectibleMeshes: Map<string, THREE.Group>;
  animatedProps: { obj: THREE.Object3D; speed: number; phase: number; kind: 'bob' | 'spin' | 'sway' }[];
  dispose: () => void;
}

export function buildMissionWorld(
  mission: MissionSpec,
  maxAnisotropy: number
): BuiltWorldScene {
  const world = getWorldById(mission.worldId);
  const group = new THREE.Group();
  const collectibleMeshes = new Map<string, THREE.Group>();
  const animatedProps: BuiltWorldScene['animatedProps'] = [];
  const textures: THREE.Texture[] = [];

  const pattern =
    mission.worldId === 'python_city'
      ? 'circuit'
      : mission.worldId === 'java_castle'
      ? 'stone'
      : mission.worldId === 'coding_galaxy'
      ? 'stars'
      : 'checker';

  const texA = createTileTexture(world.groundHex, world.groundAltHex, pattern, maxAnisotropy);
  const texB = createTileTexture(world.groundAltHex, world.groundHex, pattern, maxAnisotropy);
  textures.push(texA, texB);

  const groundMatA = new THREE.MeshStandardMaterial({ map: texA, roughness: 0.72, metalness: 0.05 });
  const groundMatB = new THREE.MeshStandardMaterial({ map: texB, roughness: 0.72, metalness: 0.05 });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(world.waterHex),
    roughness: 0.15,
    metalness: 0.1,
    clearcoat: 0.85,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });

  const colorPadMats: Record<string, THREE.MeshStandardMaterial> = {
    color_red: new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.1 }),
    color_yellow: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.2,
      roughness: 0.3,
    }),
    color_blue: new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35, metalness: 0.1 }),
    color_green: new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x15803d,
      emissiveIntensity: 0.22,
      roughness: 0.32,
    }),
    sensor_gate: new THREE.MeshStandardMaterial({
      color: 0x14b8a6,
      emissive: 0x0f766e,
      emissiveIntensity: 0.32,
      roughness: 0.28,
    }),
    bounce: new THREE.MeshStandardMaterial({
      color: 0xd946ef,
      emissive: 0xa21caf,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    }),
  };

  // Large natural surrounding ground/sea extending seamlessly into horizon fog
  const outerMat = new THREE.MeshStandardMaterial({
    color: mission.worldId === 'sequence_island' || mission.worldId === 'coding_galaxy'
      ? new THREE.Color(world.waterHex)
      : new THREE.Color(world.groundAltHex).multiplyScalar(0.84),
    roughness: mission.worldId === 'sequence_island' ? 0.2 : 0.88,
    metalness: mission.worldId === 'sequence_island' ? 0.15 : 0.02,
  });
  const outerPlane = new THREE.Mesh(new THREE.CircleGeometry(68, 48), outerMat);
  outerPlane.rotation.x = -Math.PI / 2;
  outerPlane.position.y = -0.42;
  outerPlane.receiveShadow = true;
  group.add(outerPlane);

  // Island / platform pedestal beneath playable grid so it sits proud above surrounding terrain/water
  const boardW = mission.gridCols * TILE_SIZE + 0.9;
  const boardD = mission.gridRows * TILE_SIZE + 0.9;
  const pedestal = new THREE.Mesh(
    new THREE.BoxGeometry(boardW, 0.56, boardD),
    new THREE.MeshStandardMaterial({
      color: mission.worldId === 'java_castle' ? 0x64748b : mission.worldId === 'coding_galaxy' ? 0x312e81 : 0x78350f,
      roughness: 0.85,
    })
  );
  pedestal.position.y = -0.34;
  pedestal.receiveShadow = true;
  group.add(pedestal);

  const tileGeo = new THREE.BoxGeometry(TILE_SIZE - 0.08, 0.2, TILE_SIZE - 0.08);
  const pos = new THREE.Vector3();

  for (const tile of mission.tiles) {
    gridToWorld(tile.x, tile.z, mission.gridCols, mission.gridRows, pos);

    if (tile.type === 'water') {
      const wMesh = new THREE.Mesh(new THREE.BoxGeometry(TILE_SIZE - 0.04, 0.12, TILE_SIZE - 0.04), waterMat);
      wMesh.position.set(pos.x, -0.1, pos.z);
      wMesh.receiveShadow = true;
      group.add(wMesh);
    } else if (tile.type === 'bridge') {
      // Water below + raised wooden bridge planks
      const wMesh = new THREE.Mesh(new THREE.BoxGeometry(TILE_SIZE - 0.04, 0.1, TILE_SIZE - 0.04), waterMat);
      wMesh.position.set(pos.x, -0.12, pos.z);
      group.add(wMesh);

      const bridgeGroup = new THREE.Group();
      bridgeGroup.position.set(pos.x, 0, pos.z);
      for (let p = -2; p <= 2; p++) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, TILE_SIZE - 0.22), woodMat);
        plank.position.set(p * 0.3, -0.02, 0);
        plank.receiveShadow = true;
        plank.castShadow = true;
        bridgeGroup.add(plank);
      }
      const railN = new THREE.Mesh(new THREE.BoxGeometry(TILE_SIZE - 0.06, 0.1, 0.1), railMat);
      railN.position.set(0, 0.18, -(TILE_SIZE / 2 - 0.12));
      const railS = new THREE.Mesh(new THREE.BoxGeometry(TILE_SIZE - 0.06, 0.1, 0.1), railMat);
      railS.position.set(0, 0.18, TILE_SIZE / 2 - 0.12);
      bridgeGroup.add(railN, railS);
      group.add(bridgeGroup);
    } else {
      const isAlt = (tile.x + tile.z) % 2 === 0;
      const mat = colorPadMats[tile.type] || (isAlt ? groundMatA : groundMatB);
      const tMesh = new THREE.Mesh(tileGeo, mat);
      tMesh.position.set(pos.x, -0.1, pos.z);
      tMesh.receiveShadow = true;
      group.add(tMesh);

      if (tile.type === 'obstacle') {
        const prop = buildObstacleProp(mission.worldId);
        prop.position.set(pos.x, 0, pos.z);
        group.add(prop);
      } else if (tile.type === 'sensor_gate') {
        // Glowing sensor twin posts on tile edges
        const postMat = new THREE.MeshStandardMaterial({
          color: 0x2dd4bf,
          emissive: 0x0d9488,
          emissiveIntensity: 0.65,
          roughness: 0.25,
        });
        const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.55, 8), postMat);
        p1.position.set(pos.x, 0.27, pos.z - 0.68);
        const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.55, 8), postMat);
        p2.position.set(pos.x, 0.27, pos.z + 0.68);
        group.add(p1, p2);
      } else if (tile.type === 'bounce') {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.55, 0.07, 10, 24),
          new THREE.MeshStandardMaterial({
            color: 0xfef08a,
            emissive: 0xeab308,
            emissiveIntensity: 0.45,
            roughness: 0.2,
          })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.set(pos.x, 0.05, pos.z);
        group.add(ring);
      }
    }
  }

  // Goal beacon glow ring if mission has explicit goal
  if (mission.goal) {
    gridToWorld(mission.goal.x, mission.goal.z, mission.gridCols, mission.gridRows, pos);
    const goalRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.055, 10, 28),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.7,
        roughness: 0.2,
      })
    );
    goalRing.rotation.x = Math.PI / 2;
    goalRing.position.set(pos.x, 0.06, pos.z);
    group.add(goalRing);
    animatedProps.push({ obj: goalRing, speed: 2.2, phase: 0, kind: 'bob' });
  }

  // Collectibles
  mission.collectibles.forEach((c, idx) => {
    gridToWorld(c.x, c.z, mission.gridCols, mission.gridRows, pos);
    const mesh = buildCollectibleMesh(c);
    mesh.position.set(pos.x, 0, pos.z);
    group.add(mesh);
    collectibleMeshes.set(c.id, mesh);
    animatedProps.push({
      obj: mesh,
      speed: c.kind === 'treasure' ? 1.2 : 2.1,
      phase: idx * 0.9,
      kind: c.kind === 'treasure' ? 'bob' : 'spin',
    });
  });

  // Rich natural perimeter scenery (instanced multi-part groves, peaks, towers, planets!)
  addWorldScenery(group, mission.worldId, boardW, boardD, animatedProps);

  return {
    group,
    collectibleMeshes,
    animatedProps,
    dispose() {
      textures.forEach((t) => t.dispose());
    },
  };
}

function addWorldScenery(
  parent: THREE.Group,
  worldId: WorldId,
  boardW: number,
  boardD: number,
  animatedProps: BuiltWorldScene['animatedProps']
) {
  const safeRadius = Math.max(boardW, boardD) * 0.65 + 2.4;

  // Deterministic pseudo-random helper so each world looks artfully composed
  let seed = worldId.length * 1337 + 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const count = 28;
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  if (worldId === 'color_forest' || worldId === 'sequence_island') {
    // Instanced trunks + canopy clusters!
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 1.8, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    const leafGeo =
      worldId === 'sequence_island'
        ? new THREE.ConeGeometry(1.15, 0.85, 7)
        : new THREE.DodecahedronGeometry(0.95, 1);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
    const leaves = new THREE.InstancedMesh(leafGeo, leafMat, count);
    trunks.castShadow = true;
    leaves.castShadow = true;

    const palette =
      worldId === 'color_forest'
        ? [0x22c55e, 0x10b981, 0x84cc16, 0x34d399, 0xfbbf24]
        : [0x22c55e, 0x16a34a, 0x4ade80];

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.25;
      const dist = safeRadius + 1.2 + rand() * 11;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      const sc = 0.85 + rand() * 0.45;

      dummy.position.set(x, 0.45 * sc, z);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0, rand() * Math.PI * 2, worldId === 'sequence_island' ? (rand() - 0.5) * 0.2 : 0);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 1.55 * sc, z);
      dummy.scale.set(sc, sc * (worldId === 'sequence_island' ? 0.7 : 1.05), sc);
      dummy.updateMatrix();
      leaves.setMatrixAt(i, dummy.matrix);

      tint.setHex(palette[i % palette.length]);
      leaves.setColorAt(i, tint);
    }
    trunks.computeBoundingSphere();
    leaves.computeBoundingSphere();
    parent.add(trunks, leaves);
  } else if (worldId === 'loop_mountain') {
    const peakGeo = new THREE.ConeGeometry(2.2, 5.2, 6);
    const peakMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, flatShading: true });
    const capGeo = new THREE.ConeGeometry(0.95, 2.0, 6);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const peaks = new THREE.InstancedMesh(peakGeo, peakMat, count);
    const caps = new THREE.InstancedMesh(capGeo, capMat, count);
    const cols = [0x8b5cf6, 0x7c3aed, 0x6366f1, 0xa78bfa];

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.2;
      const dist = safeRadius + 2.5 + rand() * 12;
      const sc = 0.8 + rand() * 0.9;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;

      dummy.position.set(x, 2.1 * sc - 0.4, z);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0, rand() * Math.PI, 0);
      dummy.updateMatrix();
      peaks.setMatrixAt(i, dummy.matrix);
      tint.setHex(cols[i % cols.length]);
      peaks.setColorAt(i, tint);

      dummy.position.set(x, 3.8 * sc - 0.4, z);
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);
    }
    peaks.computeBoundingSphere();
    caps.computeBoundingSphere();
    parent.add(peaks, caps);
  } else if (worldId === 'decision_desert') {
    // Dunes + pyramids + desert boulders
    const pyrGeo = new THREE.ConeGeometry(2.4, 3.2, 4);
    const pyrMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, flatShading: true });
    const pyrs = new THREE.InstancedMesh(pyrGeo, pyrMat, 18);
    const sandCols = [0xf59e0b, 0xd97706, 0xfbbf24, 0xf97316];
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const dist = safeRadius + 3.5 + rand() * 11;
      const sc = 0.7 + rand() * 1.1;
      dummy.position.set(Math.cos(angle) * dist, 1.1 * sc - 0.4, Math.sin(angle) * dist);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0, Math.PI / 4 + rand() * 0.4, 0);
      dummy.updateMatrix();
      pyrs.setMatrixAt(i, dummy.matrix);
      tint.setHex(sandCols[i % sandCols.length]);
      pyrs.setColorAt(i, tint);
    }
    pyrs.computeBoundingSphere();
    parent.add(pyrs);
  } else if (worldId === 'python_city') {
    // Stylized sunlit emerald/cobalt garden-city towers
    const towerGeo = new THREE.BoxGeometry(1.5, 4.4, 1.5);
    const towerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32, metalness: 0.25 });
    const roofGeo = new THREE.SphereGeometry(0.85, 14, 10);
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.55 });
    const towers = new THREE.InstancedMesh(towerGeo, towerMat, 22);
    const roofs = new THREE.InstancedMesh(roofGeo, roofMat, 22);
    const cityCols = [0x0ea5e9, 0x10b981, 0x14b8a6, 0x38bdf8];

    for (let i = 0; i < 22; i++) {
      const angle = (i / 22) * Math.PI * 2;
      const dist = safeRadius + 3.0 + rand() * 10;
      const h = 0.7 + rand() * 1.25;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;

      dummy.position.set(x, 2.0 * h - 0.4, z);
      dummy.scale.set(1, h, 1);
      dummy.rotation.set(0, rand() * Math.PI, 0);
      dummy.updateMatrix();
      towers.setMatrixAt(i, dummy.matrix);
      tint.setHex(cityCols[i % cityCols.length]);
      towers.setColorAt(i, tint);

      dummy.position.set(x, 4.2 * h - 0.4, z);
      dummy.scale.set(0.95, 0.7, 0.95);
      dummy.updateMatrix();
      roofs.setMatrixAt(i, dummy.matrix);
    }
    towers.computeBoundingSphere();
    roofs.computeBoundingSphere();
    parent.add(towers, roofs);
  } else if (worldId === 'java_castle') {
    // Storybook castle towers with royal cones
    const turretGeo = new THREE.CylinderGeometry(1.05, 1.15, 4.2, 12);
    const turretMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 });
    const spireGeo = new THREE.ConeGeometry(1.3, 2.2, 12);
    const spireMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
    const turrets = new THREE.InstancedMesh(turretGeo, turretMat, 16);
    const spires = new THREE.InstancedMesh(spireGeo, spireMat, 16);
    const bannerCols = [0x4f46e5, 0x6366f1, 0xf43f5e, 0xf59e0b];

    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const dist = safeRadius + 3.2 + rand() * 9;
      const sc = 0.8 + rand() * 0.6;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;

      dummy.position.set(x, 1.7 * sc - 0.4, z);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      turrets.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 4.6 * sc - 0.4, z);
      dummy.updateMatrix();
      spires.setMatrixAt(i, dummy.matrix);
      tint.setHex(bannerCols[i % bannerCols.length]);
      spires.setColorAt(i, tint);
    }
    turrets.computeBoundingSphere();
    spires.computeBoundingSphere();
    parent.add(turrets, spires);
  } else {
    // Coding Galaxy: Floating starfield + ringed candy planets!
    const starGeo = new THREE.OctahedronGeometry(0.18, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const stars = new THREE.InstancedMesh(starGeo, starMat, 70);
    for (let i = 0; i < 70; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = safeRadius + 2 + rand() * 22;
      dummy.position.set(Math.cos(angle) * dist, 1.5 + rand() * 14, Math.sin(angle) * dist);
      const s = 0.4 + rand() * 1.1;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      stars.setMatrixAt(i, dummy.matrix);
    }
    stars.computeBoundingSphere();
    parent.add(stars);

    const planetColors = [0xec4899, 0x38bdf8, 0xf59e0b, 0x10b981];
    for (let i = 0; i < 4; i++) {
      const pGroup = new THREE.Group();
      const angle = (i / 4) * Math.PI * 2 + 0.4;
      pGroup.position.set(Math.cos(angle) * (safeRadius + 9), 4.2 + i * 1.1, Math.sin(angle) * (safeRadius + 9));
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(1.3 + i * 0.2, 20, 18),
        new THREE.MeshStandardMaterial({ color: planetColors[i], roughness: 0.45 })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.1 + i * 0.25, 0.14, 8, 28),
        new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.35 })
      );
      ring.rotation.x = Math.PI / 2.6;
      ring.rotation.y = 0.4;
      pGroup.add(sphere, ring);
      parent.add(pGroup);
      animatedProps.push({ obj: pGroup, speed: 0.5 + i * 0.15, phase: i, kind: 'spin' });
    }
  }
}

export interface ParticleSystem {
  group: THREE.Group;
  burst: (pos: THREE.Vector3, colorHex: number, count?: number) => void;
  update: (dt: number) => void;
}

interface ParticleState {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

export function createParticleSystem(poolSize = 48): ParticleSystem {
  const group = new THREE.Group();
  const geo = new THREE.OctahedronGeometry(0.11, 0);
  const particles: ParticleState[] = [];

  for (let i = 0; i < poolSize; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    group.add(mesh);
    particles.push({
      mesh,
      vel: new THREE.Vector3(),
      life: 0,
      maxLife: 0.8,
    });
  }

  let cursor = 0;

  return {
    group,
    burst(pos: THREE.Vector3, colorHex: number, count = 16) {
      for (let i = 0; i < count; i++) {
        const p = particles[cursor];
        cursor = (cursor + 1) % particles.length;
        p.mesh.visible = true;
        p.mesh.position.set(pos.x, pos.y + 0.65, pos.z);
        p.mesh.scale.setScalar(1);
        (p.mesh.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = 1;

        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const speed = 1.6 + Math.random() * 2.2;
        p.vel.set(Math.cos(angle) * speed, 2.8 + Math.random() * 2.2, Math.sin(angle) * speed);
        p.life = 0.001;
        p.maxLife = 0.65 + Math.random() * 0.35;
      }
    },
    update(dt: number) {
      for (const p of particles) {
        if (p.life <= 0) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.life = 0;
          p.mesh.visible = false;
          continue;
        }
        p.vel.y -= 7.5 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += dt * 6;
        p.mesh.rotation.y += dt * 8;
        const t = 1 - p.life / p.maxLife;
        p.mesh.scale.setScalar(Math.max(0.05, t));
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = t;
      }
    },
  };
}
