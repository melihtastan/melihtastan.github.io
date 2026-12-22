import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import './Scene3D.css';

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.Line) {
      obj.geometry.dispose();
      const mat = obj.material;
      if (Array.isArray(mat)) {
        for (const m of mat) {
          m.dispose();
        }
      } else if (mat) {
        mat.dispose();
      }
    }
  });
}

function formatSignedAngle(deg: number): string {
  const rounded = Math.round(deg);
  const sign = rounded >= 0 ? '+' : '-';
  const abs = Math.abs(rounded).toString().padStart(2, '0');
  return `${sign}${abs}°`;
}

function formatYawAngle(deg: number): string {
  const wrapped = ((Math.round(deg) % 360) + 360) % 360;
  return `${wrapped.toString().padStart(3, '0')}°`;
}

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const testCanvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

export function HeroScene3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const readoutRef = useRef<HTMLSpanElement | null>(null);
  const wireframeRef = useRef<boolean>(false);

  const [wireframe, setWireframe] = useState<boolean>(false);
  const [webglFailed, setWebglFailed] = useState<boolean>(() => !isWebGLAvailable());

  useEffect(() => {
    wireframeRef.current = wireframe;
  }, [wireframe]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 6.2);
    camera.lookAt(0, 0, 0);

    // Studio CAD / Engineering Lighting
    const hemiLight = new THREE.HemisphereLight(0xc4bcd6, 0x0a0810, 0.6);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf2eff9, 1.85);
    keyLight.position.set(4.5, 5.5, 5.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7c5cff, 2.3);
    rimLight.position.set(-5.0, 2.5, -3.5);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight(0xd4a853, 0.85, 14);
    warmFill.position.set(3.2, -2.8, 3.0);
    scene.add(warmFill);

    const coreAccentLight = new THREE.PointLight(0x7c5cff, 0.75, 4.5);
    coreAccentLight.position.set(0, 0, 1.35);
    scene.add(coreAccentLight);

    // Materials
    const solidMaterials: THREE.MeshStandardMaterial[] = [];
    const makeMat = (params: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial => {
      const m = new THREE.MeshStandardMaterial(params);
      solidMaterials.push(m);
      return m;
    };

    const obsidianMat = makeMat({
      color: 0x1a1626,
      metalness: 0.62,
      roughness: 0.42,
    });
    const graphiteMat = makeMat({
      color: 0x241e36,
      metalness: 0.72,
      roughness: 0.34,
    });
    const titaniumMat = makeMat({
      color: 0x8e83a8,
      metalness: 0.85,
      roughness: 0.24,
    });
    const silverMat = makeMat({
      color: 0xc4bcd6,
      metalness: 0.9,
      roughness: 0.18,
    });
    const goldMat = makeMat({
      color: 0xd4a853,
      metalness: 0.92,
      roughness: 0.2,
    });
    const amethystMat = makeMat({
      color: 0x7c5cff,
      emissive: 0x7c5cff,
      emissiveIntensity: 1.4,
      metalness: 0.3,
      roughness: 0.2,
    });
    const ledMat = makeMat({
      color: 0x34d399,
      emissive: 0x34d399,
      emissiveIntensity: 1.8,
      metalness: 0.1,
      roughness: 0.15,
    });

    const tickMajorMat = makeMat({
      color: 0xc4bcd6,
      metalness: 0.6,
      roughness: 0.3,
    });
    const tickMedMat = makeMat({
      color: 0xa78bfa,
      emissive: 0x7c5cff,
      emissiveIntensity: 0.35,
      metalness: 0.4,
      roughness: 0.35,
    });
    const tickMinorMat = makeMat({
      color: 0x4b406b,
      metalness: 0.4,
      roughness: 0.5,
    });

    // Root interactive assembly
    const assembly = new THREE.Group();
    assembly.rotation.set(0.22, -0.58, 0);
    scene.add(assembly);

    // 1. Outer Precision Calibration Ring + Tick Marks
    const calibrationGroup = new THREE.Group();
    assembly.add(calibrationGroup);

    const calOuterRing = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.042, 16, 96), obsidianMat);
    calibrationGroup.add(calOuterRing);

    const calInnerBevel = new THREE.Mesh(new THREE.TorusGeometry(1.94, 0.016, 12, 96), titaniumMat);
    calibrationGroup.add(calInnerBevel);

    // 72 Radial Tick Marks (every 5 degrees)
    const minorTickGeo = new THREE.BoxGeometry(0.012, 0.065, 0.025);
    const medTickGeo = new THREE.BoxGeometry(0.018, 0.105, 0.032);
    const majorTickGeo = new THREE.BoxGeometry(0.026, 0.155, 0.045);

    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * Math.PI * 2;
      const isMajor = i % 9 === 0; // every 45 deg
      const isMed = !isMajor && i % 3 === 0; // every 15 deg

      const tickGeo = isMajor ? majorTickGeo : isMed ? medTickGeo : minorTickGeo;
      const tickMat = isMajor ? tickMajorMat : isMed ? tickMedMat : tickMinorMat;
      const radius = isMajor ? 1.85 : isMed ? 1.87 : 1.89;

      const tick = new THREE.Mesh(tickGeo, tickMat);
      tick.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      tick.rotation.z = angle - Math.PI / 2;
      calibrationGroup.add(tick);
    }

    // 4 Cardinal Mounting Lugs with Gold Hardware Pins
    const lugGeo = new THREE.BoxGeometry(0.22, 0.14, 0.15);
    const pinGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.18, 12);
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const lugGroup = new THREE.Group();
      lugGroup.position.set(Math.cos(angle) * 2.06, Math.sin(angle) * 2.06, 0);
      lugGroup.rotation.z = angle;

      const lug = new THREE.Mesh(lugGeo, graphiteMat);
      const pin = new THREE.Mesh(pinGeo, goldMat);
      pin.rotation.x = Math.PI / 2;
      lugGroup.add(lug, pin);
      calibrationGroup.add(lugGroup);
    }

    // 2. Outer Gimbal Ring (Tilted Yaw/Roll Axis)
    const outerGimbal = new THREE.Group();
    outerGimbal.rotation.set(0.32, 0.18, 0.12);
    assembly.add(outerGimbal);

    const outerGimbalRing = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.048, 18, 84), graphiteMat);
    outerGimbal.add(outerGimbalRing);

    const outerGimbalTrim = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.015, 10, 84), silverMat);
    outerGimbalTrim.position.z = 0.042;
    outerGimbal.add(outerGimbalTrim);

    // Servo Bearing Collars on X-axis (connecting outer to inner gimbal)
    const collarGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.18, 20);
    const axleGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.34, 16);
    for (const side of [-1, 1] as const) {
      const collar = new THREE.Mesh(collarGeo, titaniumMat);
      collar.rotation.z = Math.PI / 2;
      collar.position.set(side * 1.48, 0, 0);
      outerGimbal.add(collar);

      const axle = new THREE.Mesh(axleGeo, goldMat);
      axle.rotation.z = Math.PI / 2;
      axle.position.set(side * 1.38, 0, 0);
      outerGimbal.add(axle);
    }

    // 3. Inner Gimbal Ring (Pitch Axis)
    const innerGimbal = new THREE.Group();
    innerGimbal.rotation.set(-0.28, 0.24, 0);
    outerGimbal.add(innerGimbal);

    const innerGimbalRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.038, 16, 72), obsidianMat);
    innerGimbal.add(innerGimbalRing);

    const innerGimbalAccent = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.012, 10, 72), amethystMat);
    innerGimbalAccent.position.z = -0.034;
    innerGimbal.add(innerGimbalAccent);

    // Encoder Hubs on Y-axis (connecting inner gimbal to core)
    const hubGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.16, 18);
    const stemGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.34, 14);
    for (const side of [-1, 1] as const) {
      const hub = new THREE.Mesh(hubGeo, silverMat);
      hub.position.set(0, side * 1.12, 0);
      innerGimbal.add(hub);

      const stem = new THREE.Mesh(stemGeo, goldMat);
      stem.position.set(0, side * 0.96, 0);
      innerGimbal.add(stem);
    }

    // 4. Central Dark-Obsidian Octagonal Sensor / MCU Core
    const coreGroup = new THREE.Group();
    innerGimbal.add(coreGroup);

    const octBody = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.44, 8), obsidianMat);
    octBody.rotation.x = Math.PI / 2;
    octBody.rotation.y = Math.PI / 8;
    coreGroup.add(octBody);

    const frontBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.08, 8), graphiteMat);
    frontBezel.rotation.x = Math.PI / 2;
    frontBezel.rotation.y = Math.PI / 8;
    frontBezel.position.z = 0.24;
    coreGroup.add(frontBezel);

    const backPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.52, 0.07, 8), titaniumMat);
    backPlate.rotation.x = Math.PI / 2;
    backPlate.rotation.y = Math.PI / 8;
    backPlate.position.z = -0.24;
    coreGroup.add(backPlate);

    // 8 Perimeter Heatsink Ribs
    const ribGeo = new THREE.BoxGeometry(0.06, 0.11, 0.38);
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const rib = new THREE.Mesh(ribGeo, titaniumMat);
      rib.position.set(Math.cos(angle) * 0.64, Math.sin(angle) * 0.64, 0);
      rib.rotation.z = angle + Math.PI / 2;
      coreGroup.add(rib);
    }

    // Front Optical Sensor Housing & Amethyst Core Lens
    const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.12, 24), silverMat);
    lensBarrel.rotation.x = Math.PI / 2;
    lensBarrel.position.z = 0.29;
    coreGroup.add(lensBarrel);

    const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.022, 12, 32), obsidianMat);
    lensRing.position.z = 0.35;
    coreGroup.add(lensRing);

    const coreOptic = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 24), amethystMat);
    coreOptic.scale.set(1, 1, 0.55);
    coreOptic.position.z = 0.31;
    coreGroup.add(coreOptic);

    // Subtle Emerald Telemetry LED on front-top bezel
    const ledHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 14), titaniumMat);
    ledHousing.rotation.x = Math.PI / 2;
    ledHousing.position.set(0.32, 0.32, 0.28);
    coreGroup.add(ledHousing);

    const telemetryLed = new THREE.Mesh(new THREE.SphereGeometry(0.023, 12, 12), ledMat);
    telemetryLed.position.set(0.32, 0.32, 0.3);
    coreGroup.add(telemetryLed);

    // Gold Bus Pins on lower bezel edge
    const busPinGeo = new THREE.BoxGeometry(0.022, 0.05, 0.04);
    for (let i = -2; i <= 2; i++) {
      const busPin = new THREE.Mesh(busPinGeo, goldMat);
      busPin.position.set(i * 0.055, -0.42, 0.25);
      coreGroup.add(busPin);
    }

    // 5. Delicate Wireframe Orbital Vector Ring & Coordinate Hairlines
    const orbitalPoints: THREE.Vector3[] = [];
    const orbitRadius = 2.38;
    const segments = 96;
    for (let i = 0; i <= segments; i++) {
      const t = (i / segments) * Math.PI * 2;
      orbitalPoints.push(new THREE.Vector3(Math.cos(t) * orbitRadius, Math.sin(t) * orbitRadius, 0));
    }
    const orbitalGeo = new THREE.BufferGeometry().setFromPoints(orbitalPoints);
    const orbitalMat = new THREE.LineBasicMaterial({
      color: 0x7c5cff,
      transparent: true,
      opacity: 0.42,
    });
    const orbitalRing = new THREE.Line(orbitalGeo, orbitalMat);
    orbitalRing.rotation.set(Math.PI / 2.6, 0.35, 0);
    assembly.add(orbitalRing);

    const vectorCrossGeo = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.95, 0));
    const vectorCrossMat = new THREE.LineBasicMaterial({
      color: 0xa78bfa,
      transparent: true,
      opacity: 0.16,
    });
    const vectorCage = new THREE.LineSegments(vectorCrossGeo, vectorCrossMat);
    coreGroup.add(vectorCage);

    // Motion & Interaction State
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;
    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
    };
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let targetYaw = -0.58;
    let targetPitch = 0.22;
    let velYaw = 0;
    let velPitch = 0;
    let lastAppliedWireframe = false;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      velYaw = 0;
      velPitch = 0;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      const sensitivity = 0.0065;
      velYaw = dx * sensitivity;
      velPitch = dy * sensitivity;
      targetYaw += velYaw;
      targetPitch = THREE.MathUtils.clamp(targetPitch + velPitch, -1.25, 1.25);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 1);
      const h = Math.max(Math.floor(entry.contentRect.height), 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    // Visibility-aware Animation Loop via IntersectionObserver
    let isVisible = true;
    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      rafId = null;
      if (!isVisible) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // Sync wireframe mode without rebuilding scene
      const nextWireframe = wireframeRef.current;
      if (nextWireframe !== lastAppliedWireframe) {
        lastAppliedWireframe = nextWireframe;
        for (const mat of solidMaterials) {
          mat.wireframe = nextWireframe;
        }
      }

      if (!isDragging) {
        // Apply inertial damping
        targetYaw += velYaw;
        targetPitch = THREE.MathUtils.clamp(targetPitch + velPitch, -1.25, 1.25);
        velYaw *= 0.92;
        velPitch *= 0.92;

        // Resume gentle idle rotation when motion is allowed
        if (!prefersReducedMotion) {
          targetYaw += dt * 0.22;
        }
      }

      // Smoothly interpolate assembly orientation
      assembly.rotation.y += (targetYaw - assembly.rotation.y) * Math.min(1, dt * 10);
      assembly.rotation.x += (targetPitch - assembly.rotation.x) * Math.min(1, dt * 10);

      // Articulated internal kinematics
      if (!prefersReducedMotion) {
        outerGimbal.rotation.x = 0.32 + Math.sin(elapsed * 0.65) * 0.22;
        outerGimbal.rotation.y = 0.18 + Math.cos(elapsed * 0.45) * 0.18;
        innerGimbal.rotation.y = 0.24 + Math.sin(elapsed * 0.8) * 0.28;
        innerGimbal.rotation.z = Math.cos(elapsed * 0.55) * 0.14;
        orbitalRing.rotation.z += dt * 0.35;
        vectorCage.rotation.y -= dt * 0.3;

        // Subtle telemetry LED & core optic breathing
        ledMat.emissiveIntensity = 1.35 + Math.sin(elapsed * 3.2) * 0.55;
        amethystMat.emissiveIntensity = 1.25 + Math.sin(elapsed * 1.8) * 0.25;
      }

      // Update live pitch/yaw readout in bottom HUD
      if (readoutRef.current) {
        const pitchDeg = THREE.MathUtils.radToDeg(assembly.rotation.x);
        const yawDeg = THREE.MathUtils.radToDeg(assembly.rotation.y);
        readoutRef.current.textContent = `PITCH ${formatSignedAngle(pitchDeg)} · YAW ${formatYawAngle(yawDeg)}`;
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === null && isVisible) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    startLoop();

    return () => {
      stopLoop();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      disposeObject3D(scene);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="hero-3d-frame" ref={containerRef} aria-label="6-DOF Mekatronik Sensör Gimbal 3D Görünümü">
      <div className="scene-hud-top">
        <div className="scene-hud-pill">
          <span className="scene-hud-dot" aria-hidden="true" />
          <span>6-DOF KINEMATIC CORE</span>
        </div>
        <button
          type="button"
          className="scene-toggle-btn"
          aria-pressed={wireframe}
          onClick={() => setWireframe((prev) => !prev)}
        >
          {wireframe ? 'Solid' : 'Wireframe'}
        </button>
      </div>

      {webglFailed ? (
        <div className="scene-fallback" role="status">
          <span className="scene-fallback-badge">WebGL Devre Dışı</span>
          <h3 className="scene-fallback-title">6-DOF Kinematik Çekirdek Önizlemesi</h3>
          <p className="scene-fallback-text">
            Tarayıcınızda WebGL bağlamı başlatılamadı. Çift eksenli gimbal ve sekizgen sensör modülü
            için donanım hızlandırmayı etkinleştirebilirsiniz.
          </p>
        </div>
      ) : (
        <canvas ref={canvasRef} className="hero-3d-canvas" />
      )}

      <div className="scene-hud-bottom">
        <div className="scene-hud-pill">
          <span ref={readoutRef} className="scene-hud-readout">
            PITCH +13° · YAW 327°
          </span>
        </div>
        <div className="scene-hud-pill scene-hud-hint">
          <span>Sürükle · Döndür</span>
        </div>
      </div>
    </div>
  );
}
