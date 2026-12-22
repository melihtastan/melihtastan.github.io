import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import './Scene3D.css';

type HardwareModelId = 'caretta' | 'esp32' | 'bmo';

interface HardwareSpecRow {
  label: string;
  value: string;
}

interface HardwareModelMeta {
  id: HardwareModelId;
  tabLabel: string;
  hudCode: string;
  title: string;
  badge: string;
  paused?: boolean;
  description: string;
  specs: [HardwareSpecRow, HardwareSpecRow, HardwareSpecRow, HardwareSpecRow];
  defaultYaw: number;
  defaultPitch: number;
}

const HARDWARE_MODELS: Record<HardwareModelId, HardwareModelMeta> = {
  caretta: {
    id: 'caretta',
    tabLabel: 'Caretta',
    hudCode: 'MODEL // CARETTA-ROVER',
    title: 'Otonom Caretta Robotu',
    badge: 'MCBÜ Mekatronik · Aktif',
    description:
      'Zorlu arazi engellerini ultrasonik tarama ve diferansiyel sürüş kinematiği ile aşan, modüler üst MCU platformuna sahip otonom kara robotu şasisi.',
    specs: [
      { label: 'MCU', value: 'ESP32 + Motor Sürücü Kontrolcüsü' },
      { label: 'Sensörler / Arayüz', value: 'HC-SR04 Çift Sonar · IMU · PWM' },
      { label: 'Yazılım', value: 'C++ / FreeRTOS · Otonom Kaçınma' },
      { label: 'Durum', value: 'Aktif Geliştirme (MCBÜ)' },
    ],
    defaultYaw: -0.62,
    defaultPitch: 0.34,
  },
  esp32: {
    id: 'esp32',
    tabLabel: 'ESP32-S3 PCB',
    hudCode: 'MODEL // ESP32-S3-DEV',
    title: 'ESP32-S3 Geliştirme Kartı',
    badge: 'Gömülü Sistemler · KiCad PCB',
    description:
      'Çift USB-C arayüzü, altın kaplama GPIO pin dizilimi, empedans kontrollü RF kalkanı ve durum telemetri LED’leri ile özel tasarım 4 katmanlı KiCad geliştirme kartı.',
    specs: [
      { label: 'MCU', value: 'ESP32-S3-WROOM-1 (Dual LX7)' },
      { label: 'Sensörler / Arayüz', value: '2× USB-C · I2C · SPI · 36× GPIO' },
      { label: 'Yazılım', value: 'ESP-IDF / PlatformIO · KiCad 8' },
      { label: 'Durum', value: 'Üretime Hazır Revizyon' },
    ],
    defaultYaw: -0.52,
    defaultPitch: 0.54,
  },
  bmo: {
    id: 'bmo',
    tabLabel: 'BMO_V2',
    hudCode: 'MODEL // BMO-V2-ASSIST',
    title: 'BMO_V2 Masaüstü Asistan',
    badge: 'ESP32-S3 + I2S + LM Studio · Askıda',
    paused: true,
    description:
      'Yerel ağda LM Studio API ile konuşan, I2S ses sentezleyicili ve animasyonlu piksel TFT yüze sahip retro-minimalist masaüstü yapay zekâ donanım arkadaşı.',
    specs: [
      { label: 'MCU', value: 'ESP32-S3 N16R8 (8MB PSRAM)' },
      { label: 'Sensörler / Arayüz', value: 'TFT LCD · I2S DAC/Mikrofon · D\u2011Pad' },
      { label: 'Yazılım', value: 'ESP-IDF · WebSocket · LM Studio' },
      { label: 'Durum', value: 'Askıda (V2 Prototip)' },
    ],
    defaultYaw: -0.42,
    defaultPitch: 0.22,
  },
};

const MODEL_ORDER: HardwareModelId[] = ['caretta', 'esp32', 'bmo'];

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function createEsp32ShieldTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Brushed metallic base
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#9a90b5');
    grad.addColorStop(0.5, '#c4bcd6');
    grad.addColorStop(1, '#7e7499');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle brushed grain lines
    ctx.strokeStyle = 'rgba(20, 16, 34, 0.06)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 512; y += 4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Inner engraved border
    ctx.strokeStyle = '#241e36';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, 464, 464);

    // Laser-etched typography
    ctx.fillStyle = '#181326';
    ctx.font = '700 62px ui-monospace, Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ESP32-S3', 256, 200);

    ctx.font = '600 28px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillStyle = '#2b2340';
    ctx.fillText('WROOM-1 · N16R8', 256, 266);

    ctx.font = '500 20px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillStyle = '#3e335c';
    ctx.fillText('2.4GHz Wi-Fi + BLE 5.0', 256, 326);

    // Corner orientation dot
    ctx.fillStyle = '#7c5cff';
    ctx.beginPath();
    ctx.arc(64, 64, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawBmoScreen(ctx: CanvasRenderingContext2D, blinking: boolean, pulsePhase: number): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  // Deep crisp OLED/TFT emerald-obsidian glow backdrop
  const bg = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.72);
  bg.addColorStop(0, '#132a2e');
  bg.addColorStop(1, '#091418');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Scanline texture
  ctx.fillStyle = 'rgba(52, 211, 153, 0.04)';
  for (let y = 0; y < h; y += 6) {
    ctx.fillRect(0, y, w, 2);
  }

  // Micro telemetry top header
  ctx.fillStyle = 'rgba(167, 139, 250, 0.75)';
  ctx.font = '600 18px ui-monospace, Menlo, Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('LM STUDIO · I2S', 28, 36);

  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.arc(w - 36, 30, 6, 0, Math.PI * 2);
  ctx.fill();

  // Pixel eyes
  ctx.fillStyle = '#6ee7b7';
  const eyeY = 148;
  const leftEyeX = 152;
  const rightEyeX = w - 152;

  if (blinking) {
    ctx.fillRect(leftEyeX - 24, eyeY - 3, 48, 7);
    ctx.fillRect(rightEyeX - 24, eyeY - 3, 48, 7);
  } else {
    // Crisp rounded pixel eyes with subtle sparkle
    ctx.fillRect(leftEyeX - 18, eyeY - 22, 36, 44);
    ctx.fillRect(rightEyeX - 18, eyeY - 22, 36, 44);
    ctx.fillStyle = '#ecfdf5';
    ctx.fillRect(leftEyeX - 10, eyeY - 14, 10, 10);
    ctx.fillRect(rightEyeX - 10, eyeY - 14, 10, 10);
  }

  // Pixel smile
  ctx.fillStyle = '#6ee7b7';
  const smileY = 226 + Math.round(Math.sin(pulsePhase) * 1.5);
  ctx.fillRect(w / 2 - 42, smileY - 8, 12, 12);
  ctx.fillRect(w / 2 + 30, smileY - 8, 12, 12);
  ctx.fillRect(w / 2 - 30, smileY + 4, 60, 12);

  // Subtle screen bezel border
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.24)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);
}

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

export function HardwareLab3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [activeModel, setActiveModel] = useState<HardwareModelId>('caretta');
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [webglFailed, setWebglFailed] = useState<boolean>(() => !isWebGLAvailable());

  const activeModelRef = useRef<HardwareModelId>('caretta');
  const wireframeRef = useRef<boolean>(false);
  const resetSignalRef = useRef<number>(0);

  useEffect(() => {
    activeModelRef.current = activeModel;
  }, [activeModel]);

  useEffect(() => {
    wireframeRef.current = wireframe;
  }, [wireframe]);

  const handleResetView = useCallback(() => {
    resetSignalRef.current += 1;
  }, []);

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
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.75, 5.5);
    camera.lookAt(0, 0, 0);

    // Studio CAD Lighting
    const hemiLight = new THREE.HemisphereLight(0xd5cef0, 0x0a0810, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf6f3ff, 1.9);
    keyLight.position.set(4.5, 6.0, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7c5cff, 2.1);
    rimLight.position.set(-4.8, 2.5, -4.0);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight(0xd4a853, 0.85, 16);
    warmFill.position.set(3.0, -1.8, 3.5);
    scene.add(warmFill);

    // CAD Reference Floor Stage
    const stageGroup = new THREE.Group();
    stageGroup.position.y = -1.18;
    scene.add(stageGroup);

    const gridHelper = new THREE.GridHelper(5.6, 14, 0x3e335c, 0x201933);
    const gridMat = gridHelper.material;
    if (Array.isArray(gridMat)) {
      for (const m of gridMat) {
        m.transparent = true;
        m.opacity = 0.45;
      }
    } else {
      gridMat.transparent = true;
      gridMat.opacity = 0.45;
    }
    stageGroup.add(gridHelper);

    const ringPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 72; i++) {
      const t = (i / 72) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(t) * 2.1, 0.005, Math.sin(t) * 2.1));
    }
    const stageRing = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(ringPts),
      new THREE.LineBasicMaterial({ color: 0x7c5cff, transparent: true, opacity: 0.32 }),
    );
    stageGroup.add(stageRing);

    // Shared Material Registry for Wireframe Toggle & Clean Disposal
    const toggleableMaterials: THREE.MeshStandardMaterial[] = [];
    const texturesToDispose: THREE.Texture[] = [];

    const makeMat = (params: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial => {
      const mat = new THREE.MeshStandardMaterial(params);
      toggleableMaterials.push(mat);
      return mat;
    };

    const obsidianMat = makeMat({ color: 0x1a1626, metalness: 0.58, roughness: 0.42 });
    const graphiteMat = makeMat({ color: 0x241e36, metalness: 0.7, roughness: 0.35 });
    const slateShellMat = makeMat({ color: 0x1d2832, metalness: 0.42, roughness: 0.48 });
    const pcbMat = makeMat({ color: 0x141022, metalness: 0.35, roughness: 0.52 });
    const titaniumMat = makeMat({ color: 0x8e83a8, metalness: 0.85, roughness: 0.25 });
    const silverMat = makeMat({ color: 0xc4bcd6, metalness: 0.9, roughness: 0.18 });
    const tireMat = makeMat({ color: 0x110e1a, metalness: 0.2, roughness: 0.82 });
    const goldMat = makeMat({ color: 0xd4a853, metalness: 0.92, roughness: 0.2 });
    const amethystMat = makeMat({
      color: 0x7c5cff,
      emissive: 0x7c5cff,
      emissiveIntensity: 1.35,
      metalness: 0.3,
      roughness: 0.2,
    });
    const sonarMat = makeMat({
      color: 0xa78bfa,
      emissive: 0x7c5cff,
      emissiveIntensity: 1.1,
      transparent: true,
      opacity: 0.65,
      roughness: 0.2,
    });
    const emeraldLedMat = makeMat({
      color: 0x34d399,
      emissive: 0x34d399,
      emissiveIntensity: 1.75,
      metalness: 0.1,
      roughness: 0.15,
    });

    // Turntable Root Group (Controlled by Drag & Auto-Rotate)
    const turntable = new THREE.Group();
    scene.add(turntable);

    // =========================================================================
    // MODEL 1: Otonom Caretta Robotu
    // =========================================================================
    const carettaGroup = new THREE.Group();
    turntable.add(carettaGroup);

    // Lower Rover Chassis Frame
    const lowerChassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.24, 2.25), obsidianMat);
    lowerChassis.position.y = -0.35;
    carettaGroup.add(lowerChassis);

    // Beveled Turtle/Rover Shell
    const shellShape = createRoundedRectShape(1.52, 2.02, 0.42);
    const shellGeo = new THREE.ExtrudeGeometry(shellShape, {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.11,
      bevelSize: 0.12,
      bevelSegments: 3,
    });
    shellGeo.rotateX(Math.PI / 2);
    const carettaShell = new THREE.Mesh(shellGeo, graphiteMat);
    carettaShell.position.y = 0.08;
    carettaGroup.add(carettaShell);

    // Amethyst Accent Spine Seam along Carapace
    const spineSeam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 1.88), amethystMat);
    spineSeam.position.y = 0.18;
    carettaGroup.add(spineSeam);

    // Top MCU Deck + Gold Pin Header + Telemetry Antenna
    const mcuDeck = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.96), pcbMat);
    mcuDeck.position.set(0, 0.23, -0.1);
    carettaGroup.add(mcuDeck);

    const deckFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.04, 1.02), titaniumMat);
    deckFrame.position.set(0, 0.2, -0.1);
    carettaGroup.add(deckFrame);

    const carettaLed = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), emeraldLedMat);
    carettaLed.position.set(0.28, 0.27, 0.24);
    carettaGroup.add(carettaLed);

    const antennaBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.08, 16), titaniumMat);
    antennaBase.position.set(-0.28, 0.28, -0.42);
    carettaGroup.add(antennaBase);

    const antennaMast = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.62, 12), obsidianMat);
    antennaMast.position.set(-0.28, 0.61, -0.42);
    carettaGroup.add(antennaMast);

    const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 12), goldMat);
    antennaTip.position.set(-0.28, 0.92, -0.42);
    carettaGroup.add(antennaTip);

    // Dual Ultrasonic Sensor "Eyes" (Front +Z)
    const sonarBracket = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.38, 0.16), titaniumMat);
    sonarBracket.position.set(0, 0.06, 1.14);
    carettaGroup.add(sonarBracket);

    const eyeCylinderGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.22, 24);
    const eyeCoreGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.24, 24);
    const sonarArcGeo = new THREE.TorusGeometry(0.22, 0.016, 10, 32, Math.PI * 1.15);

    const carettaSonarArcs: THREE.Mesh[] = [];
    for (const side of [-1, 1] as const) {
      const eyeHousing = new THREE.Mesh(eyeCylinderGeo, silverMat);
      eyeHousing.rotation.x = Math.PI / 2;
      eyeHousing.position.set(side * 0.31, 0.07, 1.24);
      carettaGroup.add(eyeHousing);

      const eyeInner = new THREE.Mesh(eyeCoreGeo, obsidianMat);
      eyeInner.rotation.x = Math.PI / 2;
      eyeInner.position.set(side * 0.31, 0.07, 1.25);
      carettaGroup.add(eyeInner);

      const sonarRing = new THREE.Mesh(sonarArcGeo, sonarMat);
      sonarRing.position.set(side * 0.31, 0.07, 1.41);
      sonarRing.rotation.z = side === -1 ? 0.9 : -2.2;
      carettaGroup.add(sonarRing);
      carettaSonarArcs.push(sonarRing);
    }

    // 4 Rugged Treaded Wheels
    const wheelPositions: Array<[number, number]> = [
      [-1.04, 0.72],
      [1.04, 0.72],
      [-1.04, -0.72],
      [1.04, -0.72],
    ];
    const tireGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 24);
    const hubGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.31, 16);
    const nutGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.34, 6);
    const treadGeo = new THREE.BoxGeometry(0.05, 0.04, 0.29);

    for (const [wx, wz] of wheelPositions) {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(wx, -0.42, wz);

      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.rotation.z = Math.PI / 2;
      wheelGroup.add(tire);

      const hub = new THREE.Mesh(hubGeo, titaniumMat);
      hub.rotation.z = Math.PI / 2;
      wheelGroup.add(hub);

      const nut = new THREE.Mesh(nutGeo, goldMat);
      nut.rotation.z = Math.PI / 2;
      wheelGroup.add(nut);

      for (let t = 0; t < 12; t++) {
        const ang = (t / 12) * Math.PI * 2;
        const cleat = new THREE.Mesh(treadGeo, graphiteMat);
        cleat.position.set(0, Math.cos(ang) * 0.38, Math.sin(ang) * 0.38);
        cleat.rotation.x = -ang;
        cleat.rotation.y = Math.PI / 2;
        wheelGroup.add(cleat);
      }

      // Suspension Strut
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.14), silverMat);
      strut.position.set(wx > 0 ? -0.18 : 0.18, 0.06, 0);
      wheelGroup.add(strut);

      carettaGroup.add(wheelGroup);
    }

    // =========================================================================
    // MODEL 2: ESP32-S3 Geliştirme Kartı
    // =========================================================================
    const esp32Group = new THREE.Group();
    turntable.add(esp32Group);

    // Beveled Dark-Obsidian PCB
    const pcbShape = createRoundedRectShape(1.56, 3.05, 0.08);
    const pcbGeo = new THREE.ExtrudeGeometry(pcbShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    pcbGeo.rotateX(Math.PI / 2);
    const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);
    pcbMesh.position.y = 0.04;
    esp32Group.add(pcbMesh);

    // 4 Corner Gold Mounting Pads
    const padGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.11, 18);
    const holeGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.12, 16);
    for (const [mx, mz] of [
      [-0.64, -1.38],
      [0.64, -1.38],
      [-0.64, 1.38],
      [0.64, 1.38],
    ] as const) {
      const pad = new THREE.Mesh(padGeo, goldMat);
      pad.position.set(mx, 0.005, mz);
      esp32Group.add(pad);

      const hole = new THREE.Mesh(holeGeo, obsidianMat);
      hole.position.set(mx, 0.006, mz);
      esp32Group.add(hole);
    }

    // RF Shield Module with Crisp CanvasTexture ESP32-S3 Label
    const shieldTex = createEsp32ShieldTexture();
    texturesToDispose.push(shieldTex);
    const shieldFaceMat = makeMat({
      map: shieldTex,
      metalness: 0.72,
      roughness: 0.26,
    });
    const shieldBody = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.15, 1.05), titaniumMat);
    shieldBody.position.set(0, 0.11, -0.58);
    esp32Group.add(shieldBody);

    const shieldTopLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.94), shieldFaceMat);
    shieldTopLabel.rotation.x = -Math.PI / 2;
    shieldTopLabel.position.set(0, 0.188, -0.58);
    esp32Group.add(shieldTopLabel);

    // PCB Meander Antenna Trace at Top Edge (-Z)
    const antTraceMat = goldMat;
    const antSubstrate = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.02, 0.34), graphiteMat);
    antSubstrate.position.set(0, 0.055, -1.28);
    esp32Group.add(antSubstrate);
    for (let i = -3; i <= 3; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.024, 0.24), antTraceMat);
      bar.position.set(i * 0.11, 0.06, -1.28);
      esp32Group.add(bar);
    }

    // Gold-Plated Pin Headers on Both Sides (2 x 18 pins)
    const pinBaseGeo = new THREE.BoxGeometry(0.11, 0.12, 2.32);
    const goldPinGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.36, 8);
    for (const side of [-1, 1] as const) {
      const pinBase = new THREE.Mesh(pinBaseGeo, obsidianMat);
      pinBase.position.set(side * 0.65, -0.07, 0.08);
      esp32Group.add(pinBase);

      for (let p = 0; p < 18; p++) {
        const pz = -1.0 + p * 0.126;
        const pin = new THREE.Mesh(goldPinGeo, goldMat);
        pin.position.set(side * 0.65, -0.1, pz);
        esp32Group.add(pin);

        const topSolder = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.02, 10), goldMat);
        topSolder.position.set(side * 0.65, 0.055, pz);
        esp32Group.add(topSolder);
      }
    }

    // Dual USB-C Metallic Ports (+Z edge)
    const usbcShellGeo = new THREE.BoxGeometry(0.4, 0.15, 0.34);
    const usbcCavityGeo = new THREE.BoxGeometry(0.32, 0.08, 0.06);
    for (const ux of [-0.28, 0.28] as const) {
      const portShell = new THREE.Mesh(usbcShellGeo, silverMat);
      portShell.position.set(ux, 0.11, 1.41);
      esp32Group.add(portShell);

      const portMouth = new THREE.Mesh(usbcCavityGeo, obsidianMat);
      portMouth.position.set(ux, 0.11, 1.56);
      esp32Group.add(portMouth);
    }

    // Copper Trace Accents & SMD Components
    const traceSpecs: Array<[number, number, number, number]> = [
      [-0.28, 0.56, 0.025, 0.9],
      [-0.18, 0.62, 0.025, 0.78],
      [0.24, 0.58, 0.025, 0.85],
      [0.34, 0.45, 0.025, 0.65],
    ];
    for (const [tx, tz, tw, tl] of traceSpecs) {
      const trace = new THREE.Mesh(new THREE.BoxGeometry(tw, 0.014, tl), goldMat);
      trace.position.set(tx, 0.052, tz);
      esp32Group.add(trace);
    }

    // Voltage Regulator & Tactile BOOT/RST Buttons
    const ldo = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.24), obsidianMat);
    ldo.position.set(0.02, 0.08, 0.26);
    esp32Group.add(ldo);

    for (const bx of [-0.36, 0.36] as const) {
      const btnBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.16), silverMat);
      btnBase.position.set(bx, 0.075, 0.96);
      esp32Group.add(btnBase);

      const btnCap = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.05, 14), titaniumMat);
      btnCap.position.set(bx, 0.115, 0.96);
      esp32Group.add(btnCap);
    }

    // Pulsing Emerald & Violet Status LEDs
    const espPowerLed = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.045), emeraldLedMat);
    espPowerLed.position.set(-0.34, 0.07, 0.56);
    esp32Group.add(espPowerLed);

    const espRgbLed = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.09), amethystMat);
    espRgbLed.position.set(0.02, 0.07, 0.68);
    esp32Group.add(espRgbLed);

    // =========================================================================
    // MODEL 3: BMO_V2 Masaüstü Asistan
    // =========================================================================
    const bmoGroup = new THREE.Group();
    turntable.add(bmoGroup);

    // Main Retro-Tech Obsidian-Slate Enclosure
    const bmoBodyShape = createRoundedRectShape(1.56, 2.04, 0.14);
    const bmoBodyGeo = new THREE.ExtrudeGeometry(bmoBodyShape, {
      depth: 1.04,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.07,
      bevelSegments: 3,
    });
    bmoBodyGeo.translate(0, 0, -0.52);
    const bmoBody = new THREE.Mesh(bmoBodyGeo, slateShellMat);
    bmoBody.position.y = 0.08;
    bmoGroup.add(bmoBody);

    // Recessed TFT Screen Frame
    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.86, 0.08), obsidianMat);
    screenFrame.position.set(0, 0.44, 0.57);
    bmoGroup.add(screenFrame);

    // Animated Pixel Face CanvasTexture
    const bmoCanvas = document.createElement('canvas');
    bmoCanvas.width = 512;
    bmoCanvas.height = 352;
    const bmoCtx = bmoCanvas.getContext('2d');
    if (bmoCtx) {
      drawBmoScreen(bmoCtx, false, 0);
    }
    const bmoScreenTex = new THREE.CanvasTexture(bmoCanvas);
    bmoScreenTex.colorSpace = THREE.SRGBColorSpace;
    bmoScreenTex.anisotropy = 4;
    texturesToDispose.push(bmoScreenTex);

    const bmoScreenMat = makeMat({
      map: bmoScreenTex,
      emissive: 0x34d399,
      emissiveMap: bmoScreenTex,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.1,
    });
    const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.74), bmoScreenMat);
    screenPlane.position.set(0, 0.44, 0.614);
    bmoGroup.add(screenPlane);

    // Cartridge / SD Slot Bar below screen
    const slotRecess = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.065, 0.06), obsidianMat);
    slotRecess.position.set(-0.22, -0.1, 0.575);
    bmoGroup.add(slotRecess);

    const slotLed = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), emeraldLedMat);
    slotLed.position.set(0.36, -0.1, 0.59);
    bmoGroup.add(slotLed);

    // Metallic D-Pad (Left)
    const dpadGroup = new THREE.Group();
    dpadGroup.position.set(-0.36, -0.46, 0.59);
    const dpadV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.09), silverMat);
    const dpadH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.09), silverMat);
    dpadGroup.add(dpadV, dpadH);
    bmoGroup.add(dpadGroup);

    // Tactile A / B Buttons (Right)
    const btnAGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.09, 20);
    const btnA = new THREE.Mesh(btnAGeo, amethystMat);
    btnA.rotation.x = Math.PI / 2;
    btnA.position.set(0.42, -0.38, 0.59);
    bmoGroup.add(btnA);

    const btnB = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.09, 20), goldMat);
    btnB.rotation.x = Math.PI / 2;
    btnB.position.set(0.2, -0.54, 0.59);
    bmoGroup.add(btnB);

    // Mini Action Pill Buttons
    for (const px of [-0.46, -0.22] as const) {
      const pill = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.06), titaniumMat);
      pill.position.set(px, -0.78, 0.585);
      bmoGroup.add(pill);
    }

    // Side Speaker Grilles (Left & Right)
    const grilleSlotGeo = new THREE.BoxGeometry(0.04, 0.05, 0.05);
    for (const side of [-1, 1] as const) {
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
          const dot = new THREE.Mesh(grilleSlotGeo, obsidianMat);
          dot.position.set(side * 0.85, 0.32 - row * 0.12, -0.14 + col * 0.14);
          bmoGroup.add(dot);
        }
      }
    }

    // Minimalist Base Stand & Rear USB-C Port
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.1, 0.92), obsidianMat);
    standBase.position.set(0, -1.08, -0.02);
    bmoGroup.add(standBase);

    const standRim = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.035, 0.96), titaniumMat);
    standRim.position.set(0, -1.02, -0.02);
    bmoGroup.add(standRim);

    const rearUsbc = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.08), silverMat);
    rearUsbc.position.set(0, -0.72, -0.59);
    bmoGroup.add(rearUsbc);

    // Map Model Groups & Initialize Visibility for Cross-Scale Transition
    const modelGroups: Record<HardwareModelId, THREE.Group> = {
      caretta: carettaGroup,
      esp32: esp32Group,
      bmo: bmoGroup,
    };

    let displayedModel: HardwareModelId = activeModelRef.current;
    let transitionPhase: 'idle' | 'out' | 'in' = 'idle';
    let transitionProgress = 1;

    for (const id of MODEL_ORDER) {
      const isCurrent = id === displayedModel;
      modelGroups[id].visible = isCurrent;
      modelGroups[id].scale.setScalar(isCurrent ? 1 : 0.001);
    }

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
    const initialMeta = HARDWARE_MODELS[displayedModel];
    let targetYaw = initialMeta.defaultYaw;
    let targetPitch = initialMeta.defaultPitch;
    let velYaw = 0;
    let velPitch = 0;
    turntable.rotation.set(targetPitch, targetYaw, 0);

    let lastResetSignal = resetSignalRef.current;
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

      const sensitivity = 0.0068;
      velYaw = dx * sensitivity;
      velPitch = dy * sensitivity;
      targetYaw += velYaw;
      targetPitch = THREE.MathUtils.clamp(targetPitch + velPitch, -1.15, 1.15);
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

    // ResizeObserver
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

    // IntersectionObserver + Animation Loop
    let isVisible = true;
    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastBmoBlinkState = false;
    let lastBmoDrawTime = 0;

    const tick = (now: number) => {
      rafId = null;
      if (!isVisible) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // Wireframe sync
      const nextWireframe = wireframeRef.current;
      if (nextWireframe !== lastAppliedWireframe) {
        lastAppliedWireframe = nextWireframe;
        for (const mat of toggleableMaterials) {
          mat.wireframe = nextWireframe;
        }
      }

      // Reset camera/orientation button handler
      if (resetSignalRef.current !== lastResetSignal) {
        lastResetSignal = resetSignalRef.current;
        const meta = HARDWARE_MODELS[activeModelRef.current];
        targetYaw = meta.defaultYaw;
        targetPitch = meta.defaultPitch;
        velYaw = 0;
        velPitch = 0;
      }

      // Smooth Cross-Scale Model Switch Transition
      const desiredModel = activeModelRef.current;
      if (desiredModel !== displayedModel && transitionPhase !== 'out') {
        transitionPhase = 'out';
        transitionProgress = 0;
      }

      if (transitionPhase === 'out') {
        transitionProgress = Math.min(1, transitionProgress + dt * 6.5);
        const s = Math.max(0.001, 1 - transitionProgress * transitionProgress);
        modelGroups[displayedModel].scale.setScalar(s);

        if (transitionProgress >= 1) {
          modelGroups[displayedModel].visible = false;
          displayedModel = desiredModel;
          modelGroups[displayedModel].visible = true;
          modelGroups[displayedModel].scale.setScalar(0.001);

          // Set nice viewing angle for incoming hardware
          const nextMeta = HARDWARE_MODELS[displayedModel];
          targetYaw = nextMeta.defaultYaw;
          targetPitch = nextMeta.defaultPitch;
          velYaw = 0;
          velPitch = 0;

          transitionPhase = 'in';
          transitionProgress = 0;
        }
      } else if (transitionPhase === 'in') {
        transitionProgress = Math.min(1, transitionProgress + dt * 5.2);
        const inv = 1 - transitionProgress;
        const eased = 1 - inv * inv * inv;
        modelGroups[displayedModel].scale.setScalar(Math.max(0.001, eased));

        if (transitionProgress >= 1) {
          modelGroups[displayedModel].scale.setScalar(1);
          transitionPhase = 'idle';
        }
      }

      // Turntable orientation & inertia
      if (!isDragging) {
        targetYaw += velYaw;
        targetPitch = THREE.MathUtils.clamp(targetPitch + velPitch, -1.15, 1.15);
        velYaw *= 0.92;
        velPitch *= 0.92;

        if (!prefersReducedMotion) {
          targetYaw += dt * 0.28;
        }
      }

      turntable.rotation.y += (targetYaw - turntable.rotation.y) * Math.min(1, dt * 10);
      turntable.rotation.x += (targetPitch - turntable.rotation.x) * Math.min(1, dt * 10);

      // Subtle living hardware telemetry (LEDs, sonar pulse, BMO blink)
      if (!prefersReducedMotion) {
        emeraldLedMat.emissiveIntensity = 1.35 + Math.sin(elapsed * 3.4) * 0.5;
        amethystMat.emissiveIntensity = 1.15 + Math.sin(elapsed * 2.1) * 0.25;

        if (displayedModel === 'caretta') {
          const sonarPulse = 0.45 + Math.abs(Math.sin(elapsed * 2.4)) * 0.45;
          sonarMat.opacity = sonarPulse;
          for (const arc of carettaSonarArcs) {
            const s = 0.96 + Math.sin(elapsed * 2.4) * 0.06;
            arc.scale.setScalar(s);
          }
        }

        if (displayedModel === 'bmo' && bmoCtx) {
          const cycle = elapsed % 3.8;
          const isBlinking = cycle > 3.62;
          if (isBlinking !== lastBmoBlinkState || elapsed - lastBmoDrawTime > 0.25) {
            lastBmoBlinkState = isBlinking;
            lastBmoDrawTime = elapsed;
            drawBmoScreen(bmoCtx, isBlinking, elapsed * 2.2);
            bmoScreenTex.needsUpdate = true;
          }
        }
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

      for (const tex of texturesToDispose) {
        tex.dispose();
      }
      disposeObject3D(scene);
      renderer.dispose();
    };
  }, []);

  const currentMeta = HARDWARE_MODELS[activeModel];

  return (
    <section id="lab3d" className="lab3d-section" aria-labelledby="lab3d-heading">
      <header className="lab3d-header">
        <span className="lab3d-kicker">02 / 3D DONANIM VİTRİNİ</span>
        <h2 id="lab3d-heading" className="lab3d-title">
          Donanım &amp; Maker 3D Laboratuvarı
        </h2>
        <p className="lab3d-subtitle">
          Robotik, KiCad PCB tasarımı ve gömülü yapay zekâ projelerinden ilham alan 3 prosedürel 3D
          modeli 360° döndürerek ve tel kafes görünümünde inceleyebilirsiniz.
        </p>
      </header>

      <div className="lab3d-grid">
        <div
          className="lab3d-viewport"
          ref={containerRef}
          aria-label={`${currentMeta.title} 3D İnceleme Alanı`}
        >
          <div className="scene-hud-top">
            <div className="scene-hud-pill">
              <span className="scene-hud-dot" aria-hidden="true" />
              <span>{currentMeta.hudCode}</span>
            </div>

            <div className="scene-hud-actions">
              <button
                type="button"
                className="scene-toggle-btn"
                aria-pressed={wireframe}
                onClick={() => setWireframe((prev) => !prev)}
              >
                {wireframe ? 'Solid' : 'Wireframe'}
              </button>
              <button type="button" className="scene-toggle-btn" onClick={handleResetView}>
                Sıfırla
              </button>
            </div>
          </div>

          {webglFailed ? (
            <div className="scene-fallback" role="status">
              <span className="scene-fallback-badge">WebGL Devre Dışı</span>
              <h3 className="scene-fallback-title">{currentMeta.title}</h3>
              <p className="scene-fallback-text">
                Tarayıcınızda WebGL bağlamı başlatılamadı. Sağ panelden donanım teknik özelliklerini
                incelemeye devam edebilirsiniz.
              </p>
            </div>
          ) : (
            <canvas ref={canvasRef} className="hero-3d-canvas" />
          )}

          <div className="scene-hud-bottom">
            <div className="scene-hud-pill scene-hud-hint">
              <span>Sürükle · 360° İncele</span>
            </div>
            <div className="scene-hud-pill">
              <span className="scene-hud-readout">{currentMeta.tabLabel.toUpperCase()}</span>
            </div>
          </div>
        </div>

        <aside className="lab3d-panel" aria-label="Donanım Model Seçimi ve Özellikleri">
          <div className="lab3d-tabs" role="tablist" aria-label="3D Donanım Modelleri">
            {MODEL_ORDER.map((id) => {
              const item = HARDWARE_MODELS[id];
              const selected = activeModel === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className="lab3d-tab"
                  onClick={() => setActiveModel(id)}
                >
                  {item.tabLabel}
                </button>
              );
            })}
          </div>

          <div className="lab3d-meta" role="tabpanel">
            <div className="lab3d-title-row">
              <h3 className="lab3d-model-title">{currentMeta.title}</h3>
              <span className="lab3d-status-badge">
                <span
                  className={
                    currentMeta.paused
                      ? 'lab3d-status-dot lab3d-status-dot--paused'
                      : 'lab3d-status-dot'
                  }
                  aria-hidden="true"
                />
                {currentMeta.badge}
              </span>
            </div>
            <p className="lab3d-description">{currentMeta.description}</p>
          </div>

          <dl className="lab3d-specs">
            {currentMeta.specs.map((row) => (
              <div key={row.label} className="lab3d-spec-row">
                <dt className="lab3d-spec-label">{row.label}</dt>
                <dd className="lab3d-spec-value" style={{ margin: 0 }}>
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </section>
  );
}
