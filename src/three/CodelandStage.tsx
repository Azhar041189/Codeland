import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { getWorldById } from '../data/worlds';
import { audioEngine } from '../engine/audio';
import {
  CodiAccessory,
  CodiChassisColor,
  Direction,
  ExecutionResult,
  ExecutionStep,
  MissionSpec,
  ScreenMode,
} from '../types/game';
import { AnimatedCharacter, buildCharacterById, buildCodi, CodiMood } from './characters';
import { buildMissionWorld, BuiltWorldScene, createParticleSystem, gridToWorld } from './worldBuilder';

// Pre-allocated math helpers outside the render loop (zero GC!)
const _vStart = new THREE.Vector3();
const _vEnd = new THREE.Vector3();
const _vCurr = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();

function dirToYaw(dir: Direction): number {
  // Local character faces +Z:
  // South(2) -> 0, East(1) -> +PI/2, North(0) -> PI, West(3) -> -PI/2
  switch (dir) {
    case 2:
      return 0;
    case 1:
      return Math.PI / 2;
    case 0:
      return Math.PI;
    case 3:
      return -Math.PI / 2;
  }
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export interface StageController {
  runExecution: (result: ExecutionResult) => void;
  resetActors: () => void;
  resetCamera: () => void;
}

interface CodelandStageProps {
  screen: ScreenMode;
  mission: MissionSpec;
  accessory: CodiAccessory;
  chassisColor: CodiChassisColor;
  controllerRef: React.MutableRefObject<StageController | null>;
  onStepBlock: (blockId: string | null, collectedCount: number) => void;
  onExecutionComplete: (result: ExecutionResult) => void;
}

export const CodelandStage: React.FC<CodelandStageProps> = ({
  screen,
  mission,
  accessory,
  chassisColor,
  controllerRef,
  onStepBlock,
  onExecutionComplete,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Store latest props & callbacks in refs so the Three.js loop stays isolated
  const propsRef = useRef({ screen, mission, accessory, chassisColor, onStepBlock, onExecutionComplete });
  propsRef.current = { screen, mission, accessory, chassisColor, onStepBlock, onExecutionComplete };

  // Mutable imperative scene handles for mission switching without recreating renderer
  const sceneHandlesRef = useRef<{
    rebuildWorld: (m: MissionSpec, scr: ScreenMode) => void;
    updateCodiLook: (col: CodiChassisColor, acc: CodiAccessory) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL cleanly from GPU renderer string
    const probeGl = document.createElement('canvas').getContext('webgl2');
    if (!probeGl) {
      setWebglFailed(true);
      return;
    }
    const dbgExt = probeGl.getExtension('WEBGL_debug_renderer_info');
    const gpuStr = String(probeGl.getParameter(dbgExt ? dbgExt.UNMASKED_RENDERER_WEBGL : probeGl.RENDERER));
    probeGl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuStr);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();

    // Studio environment reflections (RoomEnvironment via PMREM)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      44,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      140
    );
    camera.position.set(0, 8.2, 10.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 5.5;
    controls.maxDistance = 18.5;
    controls.maxPolarAngle = Math.PI / 2.25;
    controls.minPolarAngle = 0.28;

    let userInteracting = false;
    let cameraLerpActive = true;
    controls.addEventListener('start', () => {
      userInteracting = true;
      cameraLerpActive = false;
    });
    controls.addEventListener('end', () => {
      userInteracting = false;
    });

    // Warm/cool 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3f6212, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
    keyLight.position.set(10, 16, 10);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 42;
    const d = 11;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.52);
    rimLight.position.set(-10, 8, -10);
    scene.add(rimLight);

    // Pooled particle system
    const particles = createParticleSystem(56);
    scene.add(particles.group);

    // Dynamic world root + characters
    let activeWorld: BuiltWorldScene | null = null;
    let codi: AnimatedCharacter = buildCodi(propsRef.current.chassisColor, propsRef.current.accessory);
    scene.add(codi.root);

    let companions: AnimatedCharacter[] = [];
    const companionGroup = new THREE.Group();
    scene.add(companionGroup);

    // Playback state inside Three.js loop
    interface PlaybackState {
      active: boolean;
      result: ExecutionResult | null;
      stepIndex: number;
      stepElapsed: number;
      stepDuration: number;
      mood: CodiMood;
      soundPlayedForStep: boolean;
    }

    const playback: PlaybackState = {
      active: false,
      result: null,
      stepIndex: 0,
      stepElapsed: 0,
      stepDuration: 0.58,
      mood: 'idle',
      soundPlayedForStep: false,
    };

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const positionCodiAtStart = (m: MissionSpec, scr: ScreenMode) => {
      if (scr === 'title') {
        codi.root.position.set(0, 0, 0.4);
        codi.root.rotation.set(0, 0, 0);
        codi.root.scale.setScalar(1.22);
      } else {
        gridToWorld(m.start.x, m.start.z, m.gridCols, m.gridRows, _vStart);
        codi.root.position.copy(_vStart);
        codi.root.rotation.set(0, dirToYaw(m.startDir), 0);
        codi.root.scale.setScalar(1.0);
      }
      if (codi.scannerCone) codi.scannerCone.visible = false;
      playback.mood = 'idle';
    };

    const setCameraPreset = (m: MissionSpec, scr: ScreenMode) => {
      if (scr === 'title') {
        _camGoal.set(0, 4.6, 8.4);
        _targetGoal.set(0, 1.0, 0);
      } else {
        const span = Math.max(m.gridCols, m.gridRows);
        _camGoal.set(0, 5.2 + span * 0.72, 5.6 + span * 0.88);
        _targetGoal.set(0, -0.3, 0.4);
      }
      cameraLerpActive = true;
    };

    const rebuildWorld = (m: MissionSpec, scr: ScreenMode) => {
      playback.active = false;
      playback.result = null;

      if (activeWorld) {
        scene.remove(activeWorld.group);
        activeWorld.dispose();
        activeWorld = null;
      }

      // Clear previous companions
      while (companionGroup.children.length > 0) {
        companionGroup.remove(companionGroup.children[0]);
      }
      companions = [];

      const worldSpec = getWorldById(m.worldId);
      scene.background = new THREE.Color(worldSpec.skyHorizonHex);
      scene.fog = new THREE.FogExp2(new THREE.Color(worldSpec.fogHex), m.worldId === 'coding_galaxy' ? 0.022 : 0.028);

      hemiLight.color.set(worldSpec.skyTopHex);
      hemiLight.groundColor.set(worldSpec.groundAltHex);
      keyLight.intensity = m.worldId === 'coding_galaxy' ? 1.3 : 1.55;

      activeWorld = buildMissionWorld(m, maxAniso);
      scene.add(activeWorld.group);

      positionCodiAtStart(m, scr);

      if (scr === 'title') {
        // Place all 4 supporting heroes around Codi in a cheerful semicircle!
        const showcase: { id: 'pyra' | 'javo' | 'loopi' | 'logic'; x: number; z: number; rot: number }[] = [
          { id: 'pyra', x: -2.2, z: -0.4, rot: 0.4 },
          { id: 'javo', x: 2.2, z: -0.4, rot: -0.4 },
          { id: 'loopi', x: -1.35, z: -1.5, rot: 0.25 },
          { id: 'logic', x: 1.35, z: -1.5, rot: -0.25 },
        ];
        for (const item of showcase) {
          const ch = buildCharacterById(item.id);
          ch.root.position.set(item.x, 0, item.z);
          ch.root.rotation.y = item.rot;
          companionGroup.add(ch.root);
          companions.push(ch);
        }
      } else {
        // Place the mission's supporting guide character cheering beside the board!
        const guideId = m.guide === 'codi' ? 'logic' : m.guide;
        const guideChar = buildCharacterById(guideId);
        const sideX = (m.gridCols * 1.65) / 2 + 1.15;
        guideChar.root.position.set(-sideX, -0.05, -0.6);
        guideChar.root.rotation.y = Math.PI / 3;
        companionGroup.add(guideChar.root);
        companions.push(guideChar);
      }

      setCameraPreset(m, scr);
    };

    sceneHandlesRef.current = {
      rebuildWorld,
      updateCodiLook(col, acc) {
        codi.setChassisColor?.(col);
        codi.setAccessory?.(acc);
      },
    };

    // Wire imperative controller for Play / Reset
    controllerRef.current = {
      runExecution(result: ExecutionResult) {
        if (!activeWorld) return;
        // Restore collectibles visibility first
        activeWorld.collectibleMeshes.forEach((mesh) => {
          mesh.visible = true;
          mesh.scale.setScalar(1);
        });
        positionCodiAtStart(propsRef.current.mission, propsRef.current.screen);

        if (result.steps.length === 0) {
          propsRef.current.onStepBlock(null, 0);
          propsRef.current.onExecutionComplete(result);
          return;
        }

        playback.active = true;
        playback.result = result;
        playback.stepIndex = 0;
        playback.stepElapsed = 0;
        playback.soundPlayedForStep = false;
        playback.mood = 'happy';
        const firstStep = result.steps[0];
        playback.stepDuration = firstStep.type === 'dance' ? 1.05 : firstStep.type === 'sound' ? 0.8 : 0.56;
        propsRef.current.onStepBlock(firstStep.blockId, 0);
      },
      resetActors() {
        playback.active = false;
        playback.result = null;
        if (activeWorld) {
          activeWorld.collectibleMeshes.forEach((mesh) => {
            mesh.visible = true;
            mesh.scale.setScalar(1);
          });
        }
        positionCodiAtStart(propsRef.current.mission, propsRef.current.screen);
        propsRef.current.onStepBlock(null, 0);
      },
      resetCamera() {
        setCameraPreset(propsRef.current.mission, propsRef.current.screen);
      },
    };

    // Initial build
    rebuildWorld(propsRef.current.mission, propsRef.current.screen);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Resize listener
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Main loop (GPU via rAF; software WebGL via afterDraw fenceSync!)
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const triggerStepStartEffects = (step: ExecutionStep) => {
      const m = propsRef.current.mission;
      gridToWorld(step.toX, step.toZ, m.gridCols, m.gridRows, _vEnd);

      if (step.type === 'move') audioEngine.playStep();
      else if (step.type === 'turn') audioEngine.playTurn();
      else if (step.type === 'jump') audioEngine.playJump();
      else if (step.type === 'bump') {
        audioEngine.playBump();
        playback.mood = 'bump';
      } else if (step.type === 'sound') {
        audioEngine.playMusicBlock();
        particles.burst(codi.root.position, 0xec4899, 18);
      } else if (step.type === 'dance') {
        audioEngine.playDance();
        playback.mood = 'excited';
        particles.burst(codi.root.position, 0xfacc15, 16);
        particles.burst(codi.root.position, 0xd946ef, 14);
      } else if (step.type === 'scan') {
        audioEngine.playScan(Boolean(step.scanPassed));
        if (codi.scannerCone) {
          codi.scannerCone.visible = true;
          (codi.scannerCone.material as THREE.MeshBasicMaterial).color.setHex(
            step.scanPassed ? 0x22c55e : 0xf97316
          );
        }
      } else if (step.type === 'collect') {
        if (step.collectedId) {
          audioEngine.playCollect();
          particles.burst(_vEnd, 0xfacc15, 22);
        } else {
          audioEngine.playStep();
        }
      }
    };

    function tick() {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const curScreen = propsRef.current.screen;
      const curMission = propsRef.current.mission;

      // Animate world collectibles & scenery props
      if (activeWorld) {
        for (const item of activeWorld.animatedProps) {
          if (!item.obj.visible) continue;
          if (item.kind === 'spin') {
            item.obj.rotation.y = elapsed * item.speed + item.phase;
            item.obj.position.y = Math.sin(elapsed * 2.4 + item.phase) * 0.08;
          } else if (item.kind === 'bob') {
            item.obj.position.y = Math.sin(elapsed * item.speed + item.phase) * 0.06;
          }
        }
      }

      // Animate supporting companions
      for (const comp of companions) {
        comp.update(elapsed, dt, 'idle');
      }

      // Animate Codi step playback
      if (playback.active && playback.result) {
        const step = playback.result.steps[playback.stepIndex];
        if (step) {
          if (!playback.soundPlayedForStep) {
            playback.soundPlayedForStep = true;
            triggerStepStartEffects(step);
          }

          playback.stepElapsed += dt;
          const t = Math.min(1, playback.stepElapsed / playback.stepDuration);
          const smooth = t * t * (3 - 2 * t);

          gridToWorld(step.fromX, step.fromZ, curMission.gridCols, curMission.gridRows, _vStart);
          gridToWorld(step.toX, step.toZ, curMission.gridCols, curMission.gridRows, _vEnd);

          if (step.type === 'move') {
            _vCurr.lerpVectors(_vStart, _vEnd, smooth);
            const hop = Math.sin(t * Math.PI) * 0.16;
            codi.root.position.set(_vCurr.x, hop, _vCurr.z);
            codi.root.rotation.y = dirToYaw(step.toDir);
            codi.root.scale.set(1 + Math.sin(t * Math.PI) * 0.06, 1 - Math.sin(t * Math.PI) * 0.04, 1);
          } else if (step.type === 'turn') {
            codi.root.position.copy(_vStart);
            codi.root.rotation.y = lerpAngle(dirToYaw(step.fromDir), dirToYaw(step.toDir), smooth);
          } else if (step.type === 'jump') {
            _vCurr.lerpVectors(_vStart, _vEnd, smooth);
            const arcY = Math.sin(t * Math.PI) * 1.35;
            codi.root.position.set(_vCurr.x, arcY, _vCurr.z);
            codi.root.rotation.y = dirToYaw(step.toDir);
            const stretch = Math.sin(t * Math.PI) * 0.16;
            codi.root.scale.set(1 - stretch * 0.45, 1 + stretch, 1 - stretch * 0.45);
          } else if (step.type === 'bump') {
            // Friendly small forward nudge and recoil
            const dirYaw = dirToYaw(step.fromDir);
            const recoil = Math.sin(t * Math.PI) * 0.34;
            codi.root.position.set(
              _vStart.x + Math.sin(dirYaw) * recoil,
              0,
              _vStart.z + Math.cos(dirYaw) * recoil
            );
          } else if (step.type === 'dance') {
            codi.root.position.set(_vStart.x, Math.abs(Math.sin(t * Math.PI * 4)) * 0.45, _vStart.z);
            codi.root.rotation.y = dirToYaw(step.fromDir) + t * Math.PI * 4;
          } else if (step.type === 'sound') {
            codi.root.position.set(_vStart.x, Math.sin(t * Math.PI * 2) * 0.15, _vStart.z);
            codi.root.scale.setScalar(1 + Math.sin(t * Math.PI * 2) * 0.08);
          } else if (step.type === 'scan' || step.type === 'collect') {
            codi.root.position.copy(_vStart);
            codi.root.rotation.y = dirToYaw(step.toDir);
          }

          // Hide collectible partway through landing
          if (step.collectedId && t >= 0.65 && activeWorld) {
            const cMesh = activeWorld.collectibleMeshes.get(step.collectedId);
            if (cMesh && cMesh.visible) {
              cMesh.visible = false;
              audioEngine.playCollect();
              particles.burst(cMesh.position, 0xfacc15, 20);
              propsRef.current.onStepBlock(step.blockId, step.collectedCount);
            }
          }

          if (t >= 1) {
            codi.root.scale.setScalar(1);
            codi.root.position.copy(_vEnd);
            codi.root.rotation.y = dirToYaw(step.toDir);
            if (codi.scannerCone) codi.scannerCone.visible = false;

            playback.stepIndex += 1;
            playback.stepElapsed = 0;
            playback.soundPlayedForStep = false;

            if (playback.stepIndex >= playback.result.steps.length) {
              const finishedResult = playback.result;
              playback.active = false;
              playback.mood = finishedResult.success ? 'excited' : 'bump';
              if (finishedResult.success) {
                particles.burst(codi.root.position, 0xfacc15, 24);
                particles.burst(codi.root.position, 0x38bdf8, 18);
              }
              propsRef.current.onStepBlock(null, finishedResult.collectedIds.length);
              propsRef.current.onExecutionComplete(finishedResult);
            } else {
              const nextStep = playback.result.steps[playback.stepIndex];
              playback.stepDuration =
                nextStep.type === 'dance' ? 1.05 : nextStep.type === 'sound' ? 0.78 : 0.54;
              propsRef.current.onStepBlock(nextStep.blockId, nextStep.collectedCount);
            }
          }
        }
      }

      codi.update(elapsed, dt, curScreen === 'title' ? 'excited' : playback.mood);
      particles.update(dt);

      // Camera choreography: gentle showcase orbit on Title Screen; damped framing when playing
      if (curScreen === 'title' && !userInteracting) {
        const orbitAngle = elapsed * 0.22;
        const targetX = Math.sin(orbitAngle) * 7.8;
        const targetZ = Math.cos(orbitAngle) * 7.8;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 3.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 4.3, 3.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 3.2, dt);
        controls.target.set(0, 1.0, 0);
      } else if (cameraLerpActive && !userInteracting) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 4.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 4.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 4.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 4.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 4.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 4.5, dt);
        if (camera.position.distanceTo(_camGoal) < 0.08) {
          cameraLerpActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      if (activeWorld) activeWorld.dispose();
      envTex.dispose();
      renderer.dispose();
      sceneHandlesRef.current = null;
      controllerRef.current = null;
    };
  }, [controllerRef]);

  // Rebuild world smoothly when mission or screen changes (without recreating WebGLRenderer!)
  useEffect(() => {
    sceneHandlesRef.current?.rebuildWorld(mission, screen);
  }, [mission, screen]);

  // Update Codi's 3D hat & color immediately when changed
  useEffect(() => {
    sceneHandlesRef.current?.updateCodiLook(chassisColor, accessory);
  }, [chassisColor, accessory]);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-sky-400 via-emerald-300 to-emerald-500 text-slate-900 p-8 text-center">
        <div className="kid-card rounded-3xl p-8 max-w-md">
          <h2 className="text-2xl font-display font-bold mb-2">CODELAND 2D Mode</h2>
          <p className="text-slate-600 text-sm">
            WebGL 3D acceleration is not available on this device, so Codi is ready to play in simplified mode.
          </p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full block" />;
};
