import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type {
  AppLang,
  BoardPin,
  BoardTask,
  CabinetDrawerId,
  CameraView,
  CourseBook,
} from '../types/mindplace';
import {
  buildLodgeArchitecture,
  clearFurnitureGeoPool,
  type FurnitureRefs,
} from './furniture';
import { soundscape } from './soundscape';
import {
  clearTextureCache,
  createArchiveBoxTexture,
  createBookSpineTexture,
  createBrassNameplateTexture,
  createCabinetLabelTexture,
  createCorkBoardTexture,
  createDeskBlotterTexture,
  createDossierPageTexture,
  createEvidenceCardTexture,
  createRugTexture,
  createShelfPlaqueTexture,
  createTaskBoardTexture,
  createTopographicMapTexture,
  createVerticalCedarTexture,
  createWoodBumpTexture,
  createWoodPlankFloorTexture,
} from './textures';

export interface HoverInfo {
  kind: 'book' | 'pin' | 'cabinet' | 'tasks' | 'desk' | 'shelf' | 'drawer';
  title: string;
  subtitle: string;
}

export interface EngineCallbacks {
  onSelectBook: (book: CourseBook) => void;
  onSelectPin: (pin: BoardPin) => void;
  onSelectCabinet?: (drawerId?: CabinetDrawerId) => void;
  onSelectTasks?: () => void;
  onSelectDesk?: () => void;
  onSelectShelf?: (shelfIndex: number | null) => void;
  onSelectDrawer?: (drawerId: CabinetDrawerId | null) => void;
  onMovePin: (pinId: string, posX: number, posY: number) => void;
  onViewChanged?: (view: CameraView) => void;
  onHoverItem?: (info: HoverInfo | null) => void;
}

const VIEWS: Record<CameraView, { pos: THREE.Vector3; target: THREE.Vector3 }> = {
  room: {
    pos: new THREE.Vector3(0, 1.9, 3.35),
    target: new THREE.Vector3(0, 1.73, 1.25),
  },
  board: {
    pos: new THREE.Vector3(0.05, 1.98, 0.72),
    target: new THREE.Vector3(0.05, 1.96, -2.35),
  },
  bookshelf: {
    pos: new THREE.Vector3(0.22, 1.54, 0.92),
    target: new THREE.Vector3(3.55, 1.34, 0.35),
  },
  desk: {
    pos: new THREE.Vector3(0.0, 1.88, 2.02),
    target: new THREE.Vector3(0.0, 0.8, 0.64),
  },
  cabinet: {
    pos: new THREE.Vector3(-1.38, 1.48, -0.02),
    target: new THREE.Vector3(-3.1, 1.02, -1.78),
  },
};

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _intersectPt = new THREE.Vector3();
const _rotYAxis = new THREE.Vector3(0, 1, 0);

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class MindPlaceEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private maxAnisotropy: number;

  private furnitureRefs: FurnitureRefs;
  private shelfGroup: THREE.Group;
  private boardGroup: THREE.Group;
  private threadGroup: THREE.Group;
  private dustParticles: THREE.Points;

  private bookMeshes: THREE.Group[] = [];
  private shelfHitTargets: THREE.Object3D[] = [];
  private shelfPlankMats: THREE.MeshStandardMaterial[] = [];
  private cabinetDrawerGroups: THREE.Group[] = [];
  private cardMeshes: THREE.Mesh[] = [];
  private hoveredBook: THREE.Group | null = null;
  private hoveredShelfIndex: number | null = null;
  private focusedShelfIndex: number | null = null;
  private hoveredDrawerId: CabinetDrawerId | null = null;
  private focusedDrawerId: CabinetDrawerId | null = null;
  private hoveredCabinet = false;
  private lastHoverEmitKey = '';
  private highlightedPinIds = new Set<string>();
  private highlightedBookIds = new Set<string>();

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 2.31);
  private draggingPinMesh: THREE.Mesh | null = null;
  private dragOffset = new THREE.Vector3();
  private pointerDownPos = { x: 0, y: 0 };
  private didDrag = false;
  private lastHoverRaycast = 0;
  private lastThreadRebuild = 0;

  private targetCamPos = VIEWS.room.pos.clone();
  private targetLookAt = VIEWS.room.target.clone();
  private cameraTransitionActive = false;

  private pressedKeys = new Set<string>();
  private lastTickMs = 0;
  private elapsedSec = 0;
  private frameId = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver | null = null;

  private shelfLevels = [2.25, 1.56, 0.88, 0.2];
  private cachedPins: BoardPin[] = [];
  private cachedTasks: BoardTask[] = [];
  private lang: AppLang = 'en';

  // Enlarged handwritten Task Pad (backing mesh for raycast + high-res paper face)
  private taskBoardMesh: THREE.Mesh;
  private taskBoardFaceMesh: THREE.Mesh;
  private taskBoardCanvas: HTMLCanvasElement;

  // Fingerprints for granular zero-waste updates
  private lastBooksFingerprint = '';
  private lastBooksVisualKey = '';
  private lastPinsFingerprint = '';
  private lastTasksFingerprint = '';

  // Shared GPU geometries & materials (pooled across books, pins, and threads)
  private sharedPaperMat = new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.86 });
  private sharedRibMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    metalness: 0.82,
    roughness: 0.24,
  });
  private sharedBookCoverGeo = new RoundedBoxGeometry(0.29, 0.48, 0.125, 3, 0.014);
  private sharedBookPageGeo = new RoundedBoxGeometry(0.282, 0.456, 0.105, 2, 0.005);
  private sharedBookSpineFaceGeo = new THREE.PlaneGeometry(0.114, 0.464);
  private sharedBookRibGeo = new THREE.CapsuleGeometry(0.007, 0.104, 4, 8);

  private sharedCardBackingGeo = new RoundedBoxGeometry(0.37, 0.44, 0.01, 2, 0.005);
  private sharedCardBackingMat = new THREE.MeshStandardMaterial({ color: 0xddd1b8, roughness: 0.72 });
  private sharedCardHighlightMat = new THREE.MeshStandardMaterial({
    color: 0xffb347,
    emissive: 0x703b08,
    emissiveIntensity: 0.55,
    roughness: 0.55,
  });
  private sharedCardFaceGeo = new THREE.PlaneGeometry(0.354, 0.424);
  private sharedPinStemGeo = new THREE.CylinderGeometry(0.004, 0.003, 0.032, 8);
  private sharedPinHeadGeo = new THREE.SphereGeometry(0.016, 10, 10);
  private pinHeadMats = new Map<number, THREE.MeshStandardMaterial>();

  private stdThreadMat = new THREE.MeshStandardMaterial({
    color: 0xa81d1d,
    roughness: 0.6,
    emissive: 0x3a0606,
    emissiveIntensity: 0.4,
  });
  private highlightThreadMat = new THREE.MeshStandardMaterial({
    color: 0xff5e36,
    roughness: 0.4,
    emissive: 0xd9381e,
    emissiveIntensity: 0.9,
  });

  constructor(
    container: HTMLElement,
    callbacks: EngineCallbacks,
    initialData?: { books: CourseBook[]; pins: BoardPin[]; tasks?: BoardTask[]; lang?: AppLang }
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.lang = initialData?.lang ?? 'en';
    this.isSoftwareGl = detectSoftwareGl();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0705);
    this.scene.fog = new THREE.FogExp2(0x0a0705, 0.044);

    // Slightly wider natural FOV (52 deg) makes floor-to-ceiling inspection effortless
    this.camera = new THREE.PerspectiveCamera(52, width / height, 0.08, 45);
    this.camera.position.copy(VIEWS.room.pos);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.setSize(width, height);
    // Cap pixel ratio at 1.5 for crisp visuals + buttery-smooth high-FPS panning/zooming
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    container.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Free, smooth, responsive controls (full tilt up/down, fast zoom, full room panning)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.12;
    this.controls.minDistance = 0.22;
    this.controls.maxDistance = 8.6;
    this.controls.zoomSpeed = 1.65;
    this.controls.panSpeed = 1.45;
    this.controls.rotateSpeed = 1.0;
    this.controls.screenSpacePanning = true;
    this.controls.minPolarAngle = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.88;
    this.controls.target.copy(VIEWS.room.target);
    this.controls.addEventListener('start', () => {
      this.cameraTransitionActive = false;
    });

    // Warm/cool chiaroscuro lighting rig
    const hemi = new THREE.HemisphereLight(0x6389b4, 0x26160c, 0.9);
    this.scene.add(hemi);

    const warmKey = new THREE.DirectionalLight(0xffdfb8, 1.38);
    warmKey.position.set(1.2, 3.55, 2.6);
    warmKey.castShadow = !this.isSoftwareGl;
    warmKey.shadow.mapSize.set(1024, 1024);
    warmKey.shadow.bias = -0.0005;
    warmKey.shadow.normalBias = 0.02;
    warmKey.shadow.camera.left = -4.2;
    warmKey.shadow.camera.right = 4.2;
    warmKey.shadow.camera.top = 4.2;
    warmKey.shadow.camera.bottom = -4.2;
    warmKey.shadow.camera.near = 0.5;
    warmKey.shadow.camera.far = 12;
    this.scene.add(warmKey);

    const moonRim = new THREE.DirectionalLight(0x4b74a1, 0.72);
    moonRim.position.set(5.0, 2.8, -0.5);
    this.scene.add(moonRim);

    const wallTex = createVerticalCedarTexture(this.maxAnisotropy, false);
    wallTex.repeat.set(4, 1);
    const darkWoodTex = createVerticalCedarTexture(this.maxAnisotropy, true);
    darkWoodTex.repeat.set(3, 1);
    const bumpTex = createWoodBumpTexture(this.maxAnisotropy);
    bumpTex.repeat.set(4, 1);
    const floorTex = createWoodPlankFloorTexture(this.maxAnisotropy);
    floorTex.repeat.set(5, 5);

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: wallTex,
      bumpMap: bumpTex,
      bumpScale: 0.015,
      roughness: 0.72,
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: darkWoodTex,
      roughness: 0.62,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: floorTex,
      roughness: 0.5,
    });
    const rugMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createRugTexture(this.maxAnisotropy),
      roughness: 0.94,
    });
    const mapMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createTopographicMapTexture(this.maxAnisotropy),
      roughness: 0.65,
    });
    const boxMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createArchiveBoxTexture('312', this.maxAnisotropy),
      roughness: 0.9,
    });
    const dossierPageMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createDossierPageTexture(this.maxAnisotropy),
      roughness: 0.88,
    });
    const corkMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createCorkBoardTexture(this.maxAnisotropy),
      roughness: 0.9,
    });
    const blotterMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createDeskBlotterTexture(this.maxAnisotropy),
      roughness: 0.62,
    });
    const nameplateMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createBrassNameplateTexture('POUYA OSKUEAI', this.maxAnisotropy),
      metalness: 0.45,
      roughness: 0.35,
    });
    const cabinetLabelMats = [
      '04 · CLASSIFIED',
      '03 · CONFIGS',
      '02 · TOPOLOGIES',
      '01 · CREDENTIALS',
    ].map(
      (label) =>
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: createCabinetLabelTexture(label, this.maxAnisotropy),
          roughness: 0.78,
        })
    );

    this.furnitureRefs = buildLodgeArchitecture(
      this.scene,
      {
        wallMat,
        darkWoodMat,
        floorMat,
        rugMat,
        mapMat,
        boxMat,
        dossierPageMat,
        corkMat,
        blotterMat,
        nameplateMat,
        cabinetLabelMats,
      },
      this.isSoftwareGl
    );
    this.cabinetDrawerGroups = this.furnitureRefs.cabinetDrawers.map((d) => d.group);

    // Soft-Beveled Library Bookshelf on Right Wall
    this.shelfGroup = this.buildLibraryBookshelf();
    this.shelfGroup.position.set(3.55, 0, 0.35);
    this.shelfGroup.rotation.y = -0.12;
    this.scene.add(this.shelfGroup);

    // Case Board Pins & Threads
    this.boardGroup = new THREE.Group();
    this.scene.add(this.boardGroup);
    this.threadGroup = new THREE.Group();
    this.scene.add(this.threadGroup);

    // Large Handwritten Task Board Sheet on right side of the Case Board (0.94m x 1.24m)
    this.taskBoardCanvas = document.createElement('canvas');
    const taskPadBackingMat = new THREE.MeshStandardMaterial({ color: 0x3b2313, roughness: 0.68 });
    this.taskBoardMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.94, 1.24, 0.02, 3, 0.01),
      taskPadBackingMat
    );
    this.taskBoardMesh.position.set(2.18, 1.94, -2.302);
    this.taskBoardMesh.rotation.z = -0.015;
    this.taskBoardMesh.castShadow = !this.isSoftwareGl;

    const taskPadFaceMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createTaskBoardTexture(
        initialData?.tasks ?? [],
        this.lang,
        this.maxAnisotropy,
        this.taskBoardCanvas
      ),
      roughness: 0.92,
      envMapIntensity: 0.25,
    });
    this.taskBoardFaceMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.91, 1.21), taskPadFaceMat);
    this.taskBoardFaceMesh.position.z = 0.011;
    this.taskBoardMesh.add(this.taskBoardFaceMesh);
    this.scene.add(this.taskBoardMesh);

    // Subtle Dust Motes
    this.dustParticles = this.createDustMotes();
    this.scene.add(this.dustParticles);

    if (initialData) {
      this.setBooks(initialData.books);
      this.setPins(initialData.pins);
      this.setTasks(initialData.tasks ?? [], this.lang);
    }

    // Re-draw handwritten task pad once Google handwritten fonts finish loading
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (this.disposed) return;
        this.refreshTaskTexture();
      });
    }

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.tick();
  }

  private getPinHeadMaterial(color: number): THREE.MeshStandardMaterial {
    let mat = this.pinHeadMats.get(color);
    if (!mat) {
      mat = new THREE.MeshStandardMaterial({ color, roughness: 0.25, metalness: 0.55 });
      this.pinHeadMats.set(color, mat);
    }
    return mat;
  }

  private buildLibraryBookshelf(): THREE.Group {
    const shelf = new THREE.Group();
    const walnutMat = new THREE.MeshStandardMaterial({ color: 0x2a180e, roughness: 0.6 });
    const brassStripMat = new THREE.MeshStandardMaterial({
      color: 0xffc66e,
      emissive: 0xffa640,
      emissiveIntensity: 0.85,
      roughness: 0.3,
    });

    const sideGeo = new RoundedBoxGeometry(0.42, 2.98, 0.06, 3, 0.015);
    const sideL = new THREE.Mesh(sideGeo, walnutMat);
    sideL.position.set(0, 1.49, -0.82);
    const sideR = new THREE.Mesh(sideGeo, walnutMat);
    sideR.position.set(0, 1.49, 0.82);
    const backP = new THREE.Mesh(new RoundedBoxGeometry(0.04, 2.98, 1.66, 2, 0.01), walnutMat);
    backP.position.set(0.19, 1.49, 0);
    const crown = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.09, 1.74, 3, 0.022), walnutMat);
    crown.position.set(-0.02, 2.99, 0);
    const plinth = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.14, 1.7, 3, 0.024), walnutMat);
    plinth.position.set(-0.01, 0.07, 0);
    shelf.add(sideL, sideR, backP, crown, plinth);

    const shelfMeta: Array<{ y: number; label: string; faLabel: string }> = [
      { y: 2.25, label: 'NETWORKING & ROUTING', faLabel: 'شبکه و مسیریابی' },
      { y: 1.56, label: 'SYSTEMS & IDENTITY', faLabel: 'سیستم‌ها و هویت' },
      { y: 0.88, label: 'LINUX & SECURITY', faLabel: 'لینوکس و امنیت' },
      { y: 0.2, label: 'MISCELLANEOUS NOTES', faLabel: 'یادداشت‌های متفرقه' },
    ];

    const plankGeo = new RoundedBoxGeometry(0.42, 0.055, 1.64, 3, 0.014);
    const stripGeo = new RoundedBoxGeometry(0.02, 0.014, 1.5, 2, 0.005);
    const plaqueGeo = new THREE.PlaneGeometry(0.44, 0.052);
    const bayHitGeo = new THREE.PlaneGeometry(1.62, 0.64);
    const bayHitMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });

    this.shelfHitTargets = [];
    this.shelfPlankMats = [];

    shelfMeta.forEach(({ y, label, faLabel }, shelfIndex) => {
      const plankMat = new THREE.MeshStandardMaterial({ color: 0x2a180e, roughness: 0.6 });
      this.shelfPlankMats.push(plankMat);

      const plank = new THREE.Mesh(plankGeo, plankMat);
      plank.position.set(0, y, 0);
      plank.userData = { shelfIndex, shelfLabel: label, shelfFaLabel: faLabel };
      shelf.add(plank);
      this.shelfHitTargets.push(plank);

      // Invisible full-bay collider slightly behind books so clicking anywhere on a shelf focuses that tier
      const bayCollider = new THREE.Mesh(bayHitGeo, bayHitMat);
      bayCollider.rotation.y = -Math.PI / 2;
      bayCollider.position.set(0.08, y + 0.31, 0);
      bayCollider.userData = { shelfIndex, shelfLabel: label, shelfFaLabel: faLabel };
      shelf.add(bayCollider);
      this.shelfHitTargets.push(bayCollider);

      if (y > 0.5) {
        const strip = new THREE.Mesh(stripGeo, brassStripMat);
        strip.position.set(-0.14, y + 0.59, 0);
        shelf.add(strip);
      }

      const plaqueMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: createShelfPlaqueTexture(label, this.maxAnisotropy),
        roughness: 0.35,
        metalness: 0.3,
      });
      const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaque.rotation.y = -Math.PI / 2;
      plaque.position.set(-0.214, y, 0);
      plaque.userData = { shelfIndex, shelfLabel: label, shelfFaLabel: faLabel };
      shelf.add(plaque);
      this.shelfHitTargets.push(plaque);
    });

    // Soft-beveled filler books cleanly parked at far right (also click-focus their shelf)
    const fillerPalette = [0x3b2c23, 0x2c3430, 0x452d28, 0x2b2833];
    const fillerMats = fillerPalette.map(
      (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.74 })
    );
    const fillerGeos = [0.34, 0.38, 0.42].map(
      (h) => new RoundedBoxGeometry(0.25, h, 0.068, 2, 0.01)
    );
    shelfMeta.forEach(({ y: sy, label, faLabel }, sIdx) => {
      for (let k = 0; k < 3; k++) {
        const zSlot = 0.46 + k * 0.1;
        const sizeIdx = (k + sIdx) % 3;
        const h = [0.34, 0.38, 0.42][sizeIdx];
        const filler = new THREE.Mesh(fillerGeos[sizeIdx], fillerMats[(k + sIdx) % fillerMats.length]);
        filler.position.set(0.05, sy + h / 2 + 0.028, zSlot);
        filler.userData = { shelfIndex: sIdx, shelfLabel: label, shelfFaLabel: faLabel };
        shelf.add(filler);
        this.shelfHitTargets.push(filler);
      }
    });

    return shelf;
  }

  private createDustMotes(): THREE.Points {
    const count = 80;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 6.5;
      positions[i + 1] = 0.6 + Math.random() * 2.7;
      positions[i + 2] = (Math.random() - 0.5) * 5.2;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,228,176,0.9)');
    grad.addColorStop(0.5, 'rgba(255,198,125,0.3)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.PointsMaterial({
      size: 0.042,
      map: tex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.42,
    });
    return new THREE.Points(geo, mat);
  }

  private resolveShelfIndex(book: CourseBook, fallbackIdx: number): number {
    const cat = book.category.toUpperCase();
    if (cat.includes('MISC') || cat.includes('متفرقه') || book.courseCode === 'MISC') {
      return 3;
    }
    if (
      cat.includes('NETWORK') ||
      cat.includes('ROUT') ||
      cat.includes('شبکه') ||
      book.courseCode === 'CCNA' ||
      book.courseCode === 'MTCNA'
    ) {
      return 0;
    }
    if (cat.includes('IDENTITY') || cat.includes('SYSTEMS') || cat.includes('سیستم') || book.courseCode === 'MCSA') {
      return 1;
    }
    if (cat.includes('LINUX') || cat.includes('SECURITY') || cat.includes('لینوکس') || book.courseCode === 'LINUX+') {
      return 2;
    }
    return fallbackIdx % this.shelfLevels.length;
  }

  private refreshTaskTexture() {
    const mat = this.taskBoardFaceMesh.material as THREE.MeshStandardMaterial;
    const oldMap = mat.map;
    mat.map = createTaskBoardTexture(
      this.cachedTasks,
      this.lang,
      this.maxAnisotropy,
      this.taskBoardCanvas
    );
    mat.needsUpdate = true;
    oldMap?.dispose();
  }

  public setTasks(tasks: BoardTask[], lang?: AppLang) {
    const effectiveLang = lang ?? this.lang;
    const fp =
      `${effectiveLang}::` +
      tasks.map((t) => `${t.id}|${t.title}|${t.done ? 1 : 0}|${t.priority}|${t.courseCode}`).join(';');
    if (fp === this.lastTasksFingerprint) return;

    this.lastTasksFingerprint = fp;
    this.cachedTasks = tasks;
    this.lang = effectiveLang;
    this.refreshTaskTexture();
  }

  public setLanguage(lang: AppLang) {
    this.setTasks(this.cachedTasks, lang);
  }

  public setBooks(books: CourseBook[]) {
    const fullFp = books
      .map(
        (b) =>
          `${b.id}|${b.courseCode}|${b.title}|${b.category}|${b.color}|${b.chapters.length}|${b.chapters.map((c) => c.updatedAt).join(',')}`
      )
      .join(';');
    if (fullFp === this.lastBooksFingerprint) return;
    this.lastBooksFingerprint = fullFp;

    const visualFp = books
      .map((b) => `${b.id}|${b.courseCode}|${b.title}|${b.category}|${b.color}|${b.chapters.length}`)
      .join(';');

    // Fast path: if only chapter body text changed (visual shelf appearance identical), just refresh userData!
    if (visualFp === this.lastBooksVisualKey && this.bookMeshes.length === books.length) {
      books.forEach((b, idx) => {
        this.bookMeshes[idx].userData.bookData = b;
      });
      return;
    }
    this.lastBooksVisualKey = visualFp;

    for (const b of this.bookMeshes) {
      this.shelfGroup.remove(b);
    }
    this.bookMeshes = [];

    const slotCounters = [0, 0, 0, 0];

    books.forEach((book, idx) => {
      const shelfIdx = this.resolveShelfIndex(book, idx);
      const shelfY = this.shelfLevels[shelfIdx];
      const slotOnShelf = slotCounters[shelfIdx]++;

      const height = 0.48;
      const depth = 0.29;

      const bookGroup = new THREE.Group();
      const spineTex = createBookSpineTexture(
        book.title,
        book.courseCode,
        book.color,
        book.chapters.length,
        this.maxAnisotropy
      );
      const spineMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: spineTex,
        roughness: 0.42,
        metalness: 0.12,
      });
      const coverMat = new THREE.MeshStandardMaterial({
        color: book.color || '#1c3d5a',
        roughness: 0.58,
      });

      // Soft-rounded hardcover shell + slightly recessed cream paper block + crisp rounded spine plaque
      const coverBlock = new THREE.Mesh(this.sharedBookCoverGeo, coverMat);
      coverBlock.castShadow = !this.isSoftwareGl;
      bookGroup.add(coverBlock);

      const pageBlock = new THREE.Mesh(this.sharedBookPageGeo, this.sharedPaperMat);
      pageBlock.position.set(0.012, 0.002, 0);
      bookGroup.add(pageBlock);

      const spineFace = new THREE.Mesh(this.sharedBookSpineFaceGeo, spineMat);
      spineFace.rotation.y = -Math.PI / 2;
      spineFace.position.set(-depth / 2 - 0.001, 0, 0);
      bookGroup.add(spineFace);

      [-0.175, 0.175].forEach((ry) => {
        const rib = new THREE.Mesh(this.sharedBookRibGeo, this.sharedRibMat);
        rib.rotation.x = Math.PI / 2;
        rib.position.set(-depth / 2 - 0.003, ry, 0);
        bookGroup.add(rib);
      });

      const zPos = -0.56 + slotOnShelf * 0.18;
      const basePos = new THREE.Vector3(0.01, shelfY + height / 2 + 0.028, zPos);
      const pulledPos = basePos.clone().add(new THREE.Vector3(-0.095, 0, 0));

      bookGroup.position.copy(basePos);
      bookGroup.userData = {
        bookData: book,
        basePos,
        pulledPos,
        targetPos: basePos.clone(),
      };

      this.shelfGroup.add(bookGroup);
      this.bookMeshes.push(bookGroup);
    });
  }

  public setPins(pins: BoardPin[], forceHighlightRebuild = false) {
    const fp = pins
      .map(
        (p) =>
          `${p.id}|${p.title}|${p.subtitle ?? ''}|${p.courseCode}|${p.type}|${p.cardStyle}|${p.posX}|${p.posY}|${p.tilt ?? 0}|${p.tags.join(',')}|${p.links.map((l) => l.targetPinId).join(',')}`
      )
      .join(';');
    if (!forceHighlightRebuild && fp === this.lastPinsFingerprint) return;
    this.lastPinsFingerprint = fp;

    this.cachedPins = pins;
    while (this.boardGroup.children.length > 0) {
      this.boardGroup.remove(this.boardGroup.children[0]);
    }
    this.cardMeshes = [];

    pins.forEach((pinData) => {
      const isHighlighted = this.highlightedPinIds.has(pinData.id);

      const card = new THREE.Mesh(
        this.sharedCardBackingGeo,
        isHighlighted ? this.sharedCardHighlightMat : this.sharedCardBackingMat
      );
      card.position.set(pinData.posX, 1.98 + pinData.posY, -2.31);
      card.rotation.z = pinData.tilt ?? 0;
      card.userData = { pinData };

      const faceMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: createEvidenceCardTexture(pinData, isHighlighted, this.maxAnisotropy),
        roughness: 0.86,
        envMapIntensity: 0.32,
        emissive: isHighlighted ? new THREE.Color(0x522e08) : new THREE.Color(0x000000),
        emissiveIntensity: isHighlighted ? 0.45 : 0,
      });
      const faceMesh = new THREE.Mesh(this.sharedCardFaceGeo, faceMat);
      faceMesh.position.z = 0.0056;
      card.add(faceMesh);

      const pinHeadColor =
        pinData.type === 'key_insight'
          ? 0xd63031
          : pinData.type === 'question'
          ? 0xf1c40f
          : pinData.type === 'cross_link'
          ? 0xe67e22
          : 0x3b82f6;

      const pinMat = this.getPinHeadMaterial(pinHeadColor);
      const pinStem = new THREE.Mesh(this.sharedPinStemGeo, this.sharedRibMat);
      pinStem.rotation.x = Math.PI / 2;
      pinStem.position.set(0, 0.19, 0.016);
      const pinHead = new THREE.Mesh(this.sharedPinHeadGeo, pinMat);
      pinHead.position.set(0, 0.19, 0.032);
      card.add(pinStem, pinHead);

      this.boardGroup.add(card);
      this.cardMeshes.push(card);
    });

    this.rebuildRedThreads();
  }

  private rebuildRedThreads() {
    while (this.threadGroup.children.length > 0) {
      const obj = this.threadGroup.children[0] as THREE.Mesh;
      obj.geometry?.dispose();
      this.threadGroup.remove(obj);
    }

    const cardByPinId = new Map<string, THREE.Mesh>();
    for (const mesh of this.cardMeshes) {
      const pinData = mesh.userData.pinData as BoardPin;
      cardByPinId.set(pinData.id, mesh);
    }

    for (const pin of this.cachedPins) {
      const srcMesh = cardByPinId.get(pin.id);
      if (!srcMesh || !pin.links) continue;

      for (const link of pin.links) {
        const dstMesh = cardByPinId.get(link.targetPinId);
        if (!dstMesh) continue;

        const p1 = new THREE.Vector3(srcMesh.position.x, srcMesh.position.y + 0.19, -2.285);
        const p2 = new THREE.Vector3(dstMesh.position.x, dstMesh.position.y + 0.19, -2.285);
        const dist = p1.distanceTo(p2);
        const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
        mid.y -= Math.min(0.22, dist * 0.13);
        mid.z += 0.025;

        const curve = new THREE.CatmullRomCurve3([p1, mid, p2]);
        const tubeGeo = new THREE.TubeGeometry(curve, 12, 0.0052, 5, false);
        const isHot =
          this.highlightedPinIds.has(pin.id) || this.highlightedPinIds.has(link.targetPinId);
        const threadMesh = new THREE.Mesh(
          tubeGeo,
          isHot ? this.highlightThreadMat : this.stdThreadMat
        );
        this.threadGroup.add(threadMesh);
      }
    }
  }

  public setHighlights(pinIds: string[], bookIds: string[]) {
    const nextPinKey = [...pinIds].sort().join(',');
    const prevPinKey = Array.from(this.highlightedPinIds).sort().join(',');
    const nextBookKey = [...bookIds].sort().join(',');
    const prevBookKey = Array.from(this.highlightedBookIds).sort().join(',');

    if (nextPinKey === prevPinKey && nextBookKey === prevBookKey) return;

    this.highlightedPinIds = new Set(pinIds);
    this.highlightedBookIds = new Set(bookIds);
    if (nextPinKey !== prevPinKey) {
      this.setPins(this.cachedPins, true);
    }

    for (const bookMesh of this.bookMeshes) {
      const b = bookMesh.userData.bookData as CourseBook;
      const isLit = this.highlightedBookIds.has(b.id);
      bookMesh.userData.targetPos.copy(
        isLit ? bookMesh.userData.pulledPos : bookMesh.userData.basePos
      );
    }
  }

  public switchView(view: CameraView) {
    const preset = VIEWS[view];
    this.targetCamPos.copy(preset.pos);
    this.targetLookAt.copy(preset.target);
    this.cameraTransitionActive = true;
    this.focusedShelfIndex = null;
    this.focusedDrawerId = null;
    this.hoveredShelfIndex = null;
    this.hoveredDrawerId = null;
    this.hoveredCabinet = false;
    this.emitHover(null);
    this.callbacks.onSelectShelf?.(null);
    this.callbacks.onSelectDrawer?.(null);
    this.callbacks.onViewChanged?.(view);
  }

  public focusShelfByIndex(index: number) {
    const clampedIdx = Math.max(0, Math.min(this.shelfLevels.length - 1, index));
    const shelfY = this.shelfLevels[clampedIdx];
    // Shelf group faces -X rotated by -0.12 rad; align camera perpendicular in open walkway
    const rotY = this.shelfGroup.rotation.y;
    const nx = -Math.cos(rotY);
    const nz = Math.sin(rotY);
    const dist = 1.58;

    const targetY = clampedIdx === 3 ? 0.44 : shelfY + 0.24;
    const camY = clampedIdx === 3 ? 0.54 : targetY;

    this.targetLookAt.set(this.shelfGroup.position.x, targetY, this.shelfGroup.position.z);
    this.targetCamPos.set(
      this.shelfGroup.position.x + nx * dist,
      camY,
      this.shelfGroup.position.z + nz * dist
    );
    this.cameraTransitionActive = true;
    this.focusedShelfIndex = clampedIdx;
    this.focusedDrawerId = null;
    this.hoveredCabinet = false;
    this.emitHover(null);
    this.callbacks.onViewChanged?.('bookshelf');
    this.callbacks.onSelectShelf?.(clampedIdx);
    this.callbacks.onSelectDrawer?.(null);
  }

  public focusShelfLevel(level: 'top' | 'mid' | 'bottom' | 'all') {
    if (level === 'all') {
      this.switchView('bookshelf');
      return;
    }
    if (level === 'top') {
      this.focusShelfByIndex(0);
    } else if (level === 'mid') {
      this.focusShelfByIndex(1);
    } else {
      this.focusShelfByIndex(3);
    }
  }

  public focusCabinetDrawer(drawerId: CabinetDrawerId) {
    const drawer = this.furnitureRefs.cabinetDrawers.find((d) => d.drawerId === drawerId);
    if (!drawer) {
      this.switchView('cabinet');
      return;
    }
    // Position camera cleanly in front & slightly right of the left alcove pillar (-3.25, -0.85)
    this.targetLookAt.set(-3.1, drawer.localY, -1.42);
    this.targetCamPos.set(-2.54, Math.max(0.42, drawer.localY + 0.14), -0.5);
    this.cameraTransitionActive = true;
    this.focusedDrawerId = drawerId;
    this.focusedShelfIndex = null;
    this.hoveredShelfIndex = null;
    this.hoveredCabinet = true;
    this.emitHover(null);
    this.callbacks.onViewChanged?.('cabinet');
    this.callbacks.onSelectDrawer?.(drawerId);
    this.callbacks.onSelectShelf?.(null);
  }

  public elevateCamera(deltaY: number) {
    this.cameraTransitionActive = false;
    this.camera.position.y += deltaY;
    this.controls.target.y += deltaY;
    this.clampCameraInsideRoom();
  }

  public turnCameraHorizontal(angleRad: number) {
    this.cameraTransitionActive = false;
    _vec3A.subVectors(this.controls.target, this.camera.position);
    if (_vec3A.lengthSq() < 0.0001) {
      _vec3A.set(0, 0, -1);
    }
    _vec3A.applyAxisAngle(_rotYAxis, angleRad);
    this.controls.target.copy(this.camera.position).add(_vec3A);
    this.clampCameraInsideRoom();
  }

  public zoomByStep(direction: 'in' | 'out') {
    this.cameraTransitionActive = false;
    _fwd.subVectors(this.controls.target, this.camera.position);
    const dist = _fwd.length();
    if (dist < 0.01) return;
    _fwd.normalize();
    const step = direction === 'in' ? Math.min(0.65, dist - 0.25) : -Math.min(0.65, 8.2 - dist);
    this.camera.position.addScaledVector(_fwd, step);
    this.clampCameraInsideRoom();
  }

  public focusPin(pinId: string) {
    const pin = this.cachedPins.find((p) => p.id === pinId);
    if (!pin) {
      this.switchView('board');
      return;
    }
    this.targetLookAt.set(pin.posX, 1.98 + pin.posY, -2.32);
    this.targetCamPos.set(
      THREE.MathUtils.clamp(pin.posX * 0.65, -1.65, 1.65),
      THREE.MathUtils.clamp(1.98 + pin.posY, 1.15, 2.65),
      -0.45
    );
    this.cameraTransitionActive = true;
  }

  private emitHover(info: HoverInfo | null) {
    const key = info ? `${info.kind}:${info.title}:${info.subtitle}` : '';
    if (key === this.lastHoverEmitKey) return;
    this.lastHoverEmitKey = key;
    this.callbacks.onHoverItem?.(info);
  }

  private updatePointerNdc(e: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private onPointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    this.didDrag = false;
    this.updatePointerNdc(e);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const cardHits = this.raycaster.intersectObjects(this.cardMeshes, false);
    if (cardHits.length > 0) {
      const hitMesh = cardHits[0].object as THREE.Mesh;
      this.draggingPinMesh = hitMesh;
      this.controls.enabled = false;
      if (this.raycaster.ray.intersectPlane(this.dragPlane, _intersectPt)) {
        this.dragOffset.subVectors(hitMesh.position, _intersectPt);
      }
      this.renderer.domElement.style.cursor = 'grabbing';
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    this.updatePointerNdc(e);

    if (this.draggingPinMesh) {
      const distMoved = Math.hypot(
        e.clientX - this.pointerDownPos.x,
        e.clientY - this.pointerDownPos.y
      );
      if (distMoved > 4) this.didDrag = true;

      this.raycaster.setFromCamera(this.pointerNdc, this.camera);
      if (this.raycaster.ray.intersectPlane(this.dragPlane, _intersectPt)) {
        const nx = THREE.MathUtils.clamp(_intersectPt.x + this.dragOffset.x, -2.35, 1.5);
        const ny = THREE.MathUtils.clamp(_intersectPt.y + this.dragOffset.y, 1.1, 2.85);
        this.draggingPinMesh.position.set(nx, ny, -2.31);
        const now = performance.now();
        if (now - this.lastThreadRebuild > 28) {
          this.lastThreadRebuild = now;
          this.rebuildRedThreads();
        }
      }
      return;
    }

    const now = performance.now();
    if (now - this.lastHoverRaycast < 55) return;
    this.lastHoverRaycast = now;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const bookHits = this.raycaster.intersectObjects(this.bookMeshes, true);
    if (bookHits.length > 0) {
      let obj: THREE.Object3D | null = bookHits[0].object;
      while (obj && !obj.userData?.bookData) obj = obj.parent;
      if (obj && obj instanceof THREE.Group) {
        if (this.hoveredBook !== obj) {
          if (this.hoveredBook) {
            const oldBook = this.hoveredBook.userData.bookData as CourseBook;
            const keepOut = this.highlightedBookIds.has(oldBook.id);
            this.hoveredBook.userData.targetPos.copy(
              keepOut ? this.hoveredBook.userData.pulledPos : this.hoveredBook.userData.basePos
            );
          }
          this.hoveredBook = obj;
          this.hoveredBook.userData.targetPos.copy(this.hoveredBook.userData.pulledPos);
        }
        const b = obj.userData.bookData as CourseBook;
        this.hoveredShelfIndex = this.resolveShelfIndex(b, 0);
        this.hoveredDrawerId = null;
        this.hoveredCabinet = false;
        this.emitHover({
          kind: 'book',
          title: b.title,
          subtitle: `${b.courseCode} · ${b.category} · ${b.chapters.length} Notes`,
        });
        this.renderer.domElement.style.cursor = 'pointer';
        return;
      }
    } else if (this.hoveredBook) {
      const oldBook = this.hoveredBook.userData.bookData as CourseBook;
      const keepOut = this.highlightedBookIds.has(oldBook.id);
      this.hoveredBook.userData.targetPos.copy(
        keepOut ? this.hoveredBook.userData.pulledPos : this.hoveredBook.userData.basePos
      );
      this.hoveredBook = null;
    }

    const shelfHits = this.raycaster.intersectObjects(this.shelfHitTargets, false);
    if (shelfHits.length > 0) {
      const data = shelfHits[0].object.userData as {
        shelfIndex: number;
        shelfLabel: string;
        shelfFaLabel: string;
      };
      this.hoveredShelfIndex = data.shelfIndex;
      this.hoveredDrawerId = null;
      this.hoveredCabinet = false;
      this.emitHover({
        kind: 'shelf',
        title:
          this.lang === 'fa'
            ? `طبقه ${data.shelfIndex + 1} کتابخانه · ${data.shelfFaLabel}`
            : `Bookshelf Tier ${data.shelfIndex + 1} · ${data.shelfLabel}`,
        subtitle:
          this.lang === 'fa'
            ? 'کلیک برای رفتن مستقیم به این طبقه'
            : 'Click to move directly to this shelf',
      });
      this.renderer.domElement.style.cursor = 'pointer';
      return;
    }
    this.hoveredShelfIndex = null;

    const cardHits = this.raycaster.intersectObjects(this.cardMeshes, false);
    if (cardHits.length > 0) {
      const pin = cardHits[0].object.userData.pinData as BoardPin;
      this.hoveredDrawerId = null;
      this.hoveredCabinet = false;
      this.emitHover({
        kind: 'pin',
        title: pin.title,
        subtitle: `${pin.courseCode} · ${pin.cardStyle.replace('_', ' ').toUpperCase()} · Drag or Click`,
      });
      this.renderer.domElement.style.cursor = 'pointer';
      return;
    }

    const drawerHits = this.raycaster.intersectObjects(this.cabinetDrawerGroups, true);
    if (drawerHits.length > 0) {
      let obj: THREE.Object3D | null = drawerHits[0].object;
      while (obj && !obj.userData?.drawerId) obj = obj.parent;
      if (obj?.userData?.drawerId) {
        const drawerId = obj.userData.drawerId as CabinetDrawerId;
        const drawerLabel = obj.userData.drawerLabel as string;
        const isAlreadyFocused = this.focusedDrawerId === drawerId;
        this.hoveredDrawerId = drawerId;
        this.hoveredCabinet = true;
        this.emitHover({
          kind: 'drawer',
          title:
            this.lang === 'fa'
              ? `کشو ${drawerLabel}`
              : `Drawer ${drawerLabel}`,
          subtitle: isAlreadyFocused
            ? this.lang === 'fa'
              ? 'متمرکز شده — کلیک مجدد برای باز کردن پرونده‌های این کشو'
              : 'Focused — Click again to open files in this drawer'
            : this.lang === 'fa'
            ? 'کلیک برای رفتن مستقیم به این کشو'
            : 'Click to focus directly on this drawer',
        });
        this.renderer.domElement.style.cursor = 'pointer';
        return;
      }
    }
    this.hoveredDrawerId = null;

    const cabinetHits = this.raycaster.intersectObjects([this.furnitureRefs.filingCabinetGroup], true);
    if (cabinetHits.length > 0) {
      this.hoveredCabinet = true;
      this.emitHover({
        kind: 'cabinet',
        title: this.lang === 'fa' ? 'کمد پرونده‌های طبقه‌بندی‌شده' : 'Classified Filing Cabinet',
        subtitle:
          this.lang === 'fa'
            ? 'روی هر کشو کلیک کنید تا مستقیم به همان طبقه بروید'
            : 'Click any drawer to focus that tier, or click body to open archive',
      });
      this.renderer.domElement.style.cursor = 'pointer';
      return;
    }

    const taskPadHits = this.raycaster.intersectObjects([this.taskBoardMesh], false);
    if (taskPadHits.length > 0) {
      this.hoveredCabinet = false;
      const done = this.cachedTasks.filter((t) => t.done).length;
      this.emitHover({
        kind: 'tasks',
        title: this.lang === 'fa' ? 'برگه دست‌نوشته و تسک‌های آزاد بورد' : 'Handwritten Case Board Tasks',
        subtitle:
          this.lang === 'fa'
            ? `${done} از ${this.cachedTasks.length} انجام‌شده — کلیک برای نوشتن یا تیک زدن`
            : `${done}/${this.cachedTasks.length} Completed — Click sheet to write or check tasks`,
      });
      this.renderer.domElement.style.cursor = 'pointer';
      return;
    }

    const deskHits = this.raycaster.intersectObjects([this.furnitureRefs.deskInteractiveGroup], true);
    if (deskHits.length > 0) {
      this.hoveredCabinet = false;
      this.emitHover({
        kind: 'desk',
        title: this.lang === 'fa' ? 'میز پروفایل‌سازی کارآگاه و تایمر تمرکز' : 'Detective Profiling Desk & Focus Timer',
        subtitle:
          this.lang === 'fa'
            ? 'تحلیل عمیق سوژه‌ها مثل Alan Wake 2 — کلیک برای باز کردن'
            : 'Alan Wake 2 Subject Profiling & Focus Shift — Click to open',
      });
      this.renderer.domElement.style.cursor = 'pointer';
      return;
    }

    this.hoveredCabinet = false;
    this.hoveredShelfIndex = null;
    this.hoveredDrawerId = null;
    this.emitHover(null);
    this.renderer.domElement.style.cursor = 'grab';
  };

  private onPointerUp = (e: PointerEvent) => {
    if (this.draggingPinMesh) {
      const pinData = this.draggingPinMesh.userData.pinData as BoardPin;
      const movedX = Number(this.draggingPinMesh.position.x.toFixed(2));
      const movedY = Number((this.draggingPinMesh.position.y - 1.98).toFixed(2));
      this.draggingPinMesh = null;
      this.controls.enabled = true;
      this.renderer.domElement.style.cursor = 'grab';

      if (this.didDrag) {
        this.rebuildRedThreads();
        soundscape.playSfx('pin');
        this.callbacks.onMovePin(pinData.id, movedX, movedY);
        return;
      }
    }

    const clickDist = Math.hypot(
      e.clientX - this.pointerDownPos.x,
      e.clientY - this.pointerDownPos.y
    );
    if (clickDist > 6) return;

    this.updatePointerNdc(e);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const bookHits = this.raycaster.intersectObjects(this.bookMeshes, true);
    if (bookHits.length > 0) {
      let obj: THREE.Object3D | null = bookHits[0].object;
      while (obj && !obj.userData?.bookData) obj = obj.parent;
      if (obj?.userData?.bookData) {
        const book = obj.userData.bookData as CourseBook;
        this.focusShelfByIndex(this.resolveShelfIndex(book, 0));
        soundscape.playSfx('paper');
        this.callbacks.onSelectBook(book);
        return;
      }
    }

    const shelfHits = this.raycaster.intersectObjects(this.shelfHitTargets, false);
    if (shelfHits.length > 0) {
      const shelfIdx = shelfHits[0].object.userData.shelfIndex as number;
      soundscape.playSfx('paper');
      this.focusShelfByIndex(shelfIdx);
      return;
    }

    const cardHits = this.raycaster.intersectObjects(this.cardMeshes, false);
    if (cardHits.length > 0) {
      const pin = cardHits[0].object.userData.pinData as BoardPin;
      soundscape.playSfx('pin');
      this.callbacks.onSelectPin(pin);
      return;
    }

    const taskPadHits = this.raycaster.intersectObjects([this.taskBoardMesh], false);
    if (taskPadHits.length > 0) {
      soundscape.playSfx('pin');
      this.callbacks.onSelectTasks?.();
      return;
    }

    const drawerHits = this.raycaster.intersectObjects(this.cabinetDrawerGroups, true);
    if (drawerHits.length > 0) {
      let obj: THREE.Object3D | null = drawerHits[0].object;
      while (obj && !obj.userData?.drawerId) obj = obj.parent;
      if (obj?.userData?.drawerId) {
        const drawerId = obj.userData.drawerId as CabinetDrawerId;
        soundscape.playSfx('paper');
        if (this.focusedDrawerId === drawerId) {
          this.callbacks.onSelectCabinet?.(drawerId);
        } else {
          this.focusCabinetDrawer(drawerId);
        }
        return;
      }
    }

    const cabinetHits = this.raycaster.intersectObjects([this.furnitureRefs.filingCabinetGroup], true);
    if (cabinetHits.length > 0) {
      soundscape.playSfx('paper');
      this.callbacks.onSelectCabinet?.();
      return;
    }

    const deskHits = this.raycaster.intersectObjects([this.furnitureRefs.deskInteractiveGroup], true);
    if (deskHits.length > 0) {
      soundscape.playSfx('paper');
      this.callbacks.onSelectDesk?.();
    }
  };

  private onDoubleClick = (e: MouseEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    if (
      this.raycaster.intersectObjects(this.bookMeshes, true).length > 0 ||
      this.raycaster.intersectObjects(this.shelfHitTargets, false).length > 0 ||
      this.raycaster.intersectObjects(this.cabinetDrawerGroups, true).length > 0 ||
      this.raycaster.intersectObjects(this.cardMeshes, false).length > 0
    ) {
      return;
    }

    const hits = this.raycaster.intersectObjects(this.scene.children, true);
    if (hits.length > 0) {
      const pt = hits[0].point.clone();
      pt.x = THREE.MathUtils.clamp(pt.x, -3.9, 3.9);
      pt.y = THREE.MathUtils.clamp(pt.y, 0.15, 3.2);
      pt.z = THREE.MathUtils.clamp(pt.z, -2.3, 3.9);

      const dir = _vec3A.subVectors(this.camera.position, pt).normalize();
      const desiredDist = THREE.MathUtils.clamp(this.camera.position.distanceTo(pt) * 0.56, 0.85, 2.8);
      this.targetLookAt.copy(pt);
      this.targetCamPos.copy(pt).addScaledVector(dir, desiredDist);
      this.targetCamPos.x = THREE.MathUtils.clamp(this.targetCamPos.x, -3.9, 3.9);
      this.targetCamPos.y = THREE.MathUtils.clamp(this.targetCamPos.y, 0.25, 3.4);
      this.targetCamPos.z = THREE.MathUtils.clamp(this.targetCamPos.z, -2.1, 4.1);
      this.cameraTransitionActive = true;
    }
  };

  private onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key.toLowerCase();
    if (
      [
        'w',
        'a',
        's',
        'd',
        'q',
        'e',
        'r',
        'f',
        'c',
        'shift',
        'pageup',
        'pagedown',
        'arrowup',
        'arrowdown',
        'arrowleft',
        'arrowright',
        '=',
        '+',
        '-',
      ].includes(k)
    ) {
      this.pressedKeys.add(k);
      this.cameraTransitionActive = false;
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.pressedKeys.delete(e.key.toLowerCase());
  };

  private onResize = () => {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 240);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private bindEvents() {
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('dblclick', this.onDoubleClick);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.onResize());
      this.resizeObserver.observe(this.container);
    }
  }

  private clampCameraInsideRoom() {
    this.camera.position.x = THREE.MathUtils.clamp(this.camera.position.x, -3.95, 3.95);
    this.camera.position.y = THREE.MathUtils.clamp(this.camera.position.y, 0.18, 3.48);
    this.camera.position.z = THREE.MathUtils.clamp(this.camera.position.z, -2.2, 4.28);

    this.controls.target.x = THREE.MathUtils.clamp(this.controls.target.x, -7.5, 7.5);
    this.controls.target.y = THREE.MathUtils.clamp(this.controls.target.y, -1.5, 5.2);
    this.controls.target.z = THREE.MathUtils.clamp(this.controls.target.z, -7.5, 7.5);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 65);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 4);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 65);
      }
    };
    this.frameId = window.setTimeout(poll, 4);
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const delta = this.lastTickMs === 0 ? 0.016 : Math.min((now - this.lastTickMs) / 1000, 0.1);
    this.lastTickMs = now;
    this.elapsedSec += delta;
    const elapsed = this.elapsedSec;

    // Fast, smooth keyboard 3D flight/walk + vertical R/F elevator
    if (this.pressedKeys.size > 0) {
      const sprint = this.pressedKeys.has('shift') ? 1.7 : 1.0;
      const moveSpeed = 3.6 * sprint * delta;
      const elevSpeed = 2.6 * sprint * delta;

      this.camera.getWorldDirection(_fwd);
      _fwd.y = 0;
      if (_fwd.lengthSq() > 0.0001) _fwd.normalize();
      _right.crossVectors(_fwd, this.camera.up).normalize();

      if (this.pressedKeys.has('w') || this.pressedKeys.has('arrowup')) {
        this.camera.position.addScaledVector(_fwd, moveSpeed);
        this.controls.target.addScaledVector(_fwd, moveSpeed);
      }
      if (this.pressedKeys.has('s') || this.pressedKeys.has('arrowdown')) {
        this.camera.position.addScaledVector(_fwd, -moveSpeed);
        this.controls.target.addScaledVector(_fwd, -moveSpeed);
      }
      if (this.pressedKeys.has('a')) {
        this.camera.position.addScaledVector(_right, -moveSpeed);
        this.controls.target.addScaledVector(_right, -moveSpeed);
      }
      if (this.pressedKeys.has('d')) {
        this.camera.position.addScaledVector(_right, moveSpeed);
        this.controls.target.addScaledVector(_right, moveSpeed);
      }
      if (this.pressedKeys.has('arrowleft')) {
        this.turnCameraHorizontal(1.85 * delta);
      }
      if (this.pressedKeys.has('arrowright')) {
        this.turnCameraHorizontal(-1.85 * delta);
      }
      if (this.pressedKeys.has('r') || this.pressedKeys.has('pageup')) {
        this.camera.position.y += elevSpeed;
        this.controls.target.y += elevSpeed;
      }
      if (
        this.pressedKeys.has('f') ||
        this.pressedKeys.has('c') ||
        this.pressedKeys.has('pagedown')
      ) {
        this.camera.position.y -= elevSpeed;
        this.controls.target.y -= elevSpeed;
      }
      if (this.pressedKeys.has('q') || this.pressedKeys.has('=') || this.pressedKeys.has('+')) {
        this.zoomByStep('in');
      }
      if (this.pressedKeys.has('e') || this.pressedKeys.has('-')) {
        this.zoomByStep('out');
      }
    }

    // Gentle ceiling fan + retro cabinet fan spin & subtle warm tungsten flicker
    this.furnitureRefs.fanRotor.rotation.y += delta * 0.55;
    this.furnitureRefs.cabinetFanRotor.rotation.z += delta * 5.2;
    this.furnitureRefs.deskLampLight.intensity = 2.45 + Math.sin(elapsed * 5.2) * 0.06;
    for (let i = 0; i < this.furnitureRefs.sconceLights.length; i++) {
      this.furnitureRefs.sconceLights[i].intensity = 2.3 + Math.sin(elapsed * 3.1 + i) * 0.07;
    }

    // Animate each filing cabinet drawer smoothly (slide out + warm brass handle glow)
    const drawers = this.furnitureRefs.cabinetDrawers;
    for (let i = 0; i < drawers.length; i++) {
      const d = drawers[i];
      const isActive =
        this.hoveredDrawerId === d.drawerId ||
        this.focusedDrawerId === d.drawerId ||
        (this.hoveredCabinet && !this.hoveredDrawerId && !this.focusedDrawerId && d.drawerId === 'credentials');
      const targetZ = isActive ? 0.47 : 0.33;
      d.group.position.z = THREE.MathUtils.damp(d.group.position.z, targetZ, 11, delta);
      d.handleMat.emissive.setHex(isActive ? 0x9b6420 : 0x000000);
      d.handleMat.emissiveIntensity = isActive ? 0.65 : 0;
    }

    // Subtle warm plank illumination on hovered or focused bookshelf tier
    for (let i = 0; i < this.shelfPlankMats.length; i++) {
      const mat = this.shelfPlankMats[i];
      const isActiveShelf = this.hoveredShelfIndex === i || this.focusedShelfIndex === i;
      mat.emissive.setHex(isActiveShelf ? 0x4b280d : 0x000000);
      mat.emissiveIntensity = isActiveShelf ? 0.55 : 0;
    }

    this.dustParticles.rotation.y = elapsed * 0.015;

    for (let i = 0; i < this.bookMeshes.length; i++) {
      const bookMesh = this.bookMeshes[i];
      const target = bookMesh.userData.targetPos as THREE.Vector3;
      bookMesh.position.x = THREE.MathUtils.damp(bookMesh.position.x, target.x, 12, delta);
      bookMesh.position.y = THREE.MathUtils.damp(bookMesh.position.y, target.y, 12, delta);
      bookMesh.position.z = THREE.MathUtils.damp(bookMesh.position.z, target.z, 12, delta);
    }

    // Snappy exponential camera transition (faster glide across room & shelves)
    if (this.cameraTransitionActive) {
      const alpha = 1 - Math.exp(-8.5 * delta);
      _vec3A.copy(this.camera.position).lerp(this.targetCamPos, alpha);
      _vec3B.copy(this.controls.target).lerp(this.targetLookAt, alpha);
      this.camera.position.copy(_vec3A);
      this.controls.target.copy(_vec3B);

      if (
        this.camera.position.distanceTo(this.targetCamPos) < 0.025 &&
        this.controls.target.distanceTo(this.targetLookAt) < 0.025
      ) {
        this.camera.position.copy(this.targetCamPos);
        this.controls.target.copy(this.targetLookAt);
        this.cameraTransitionActive = false;
      }
    }

    this.controls.update();
    this.clampCameraInsideRoom();
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver?.disconnect();

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.onPointerDown);
    canvas.removeEventListener('dblclick', this.onDoubleClick);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);

    this.controls.dispose();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });
    clearTextureCache();
    clearFurnitureGeoPool();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
