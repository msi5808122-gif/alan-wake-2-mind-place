import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { CabinetDrawerId } from '../types/mindplace';

export interface CabinetDrawerRef {
  drawerId: CabinetDrawerId;
  drawerNum: string;
  label: string;
  localY: number;
  group: THREE.Group;
  handleMat: THREE.MeshStandardMaterial;
}

export interface FurnitureRefs {
  fanRotor: THREE.Group;
  cabinetFanRotor: THREE.Group;
  deskLampLight: THREE.PointLight;
  sconceLights: THREE.PointLight[];
  filingCabinetGroup: THREE.Group;
  topCabinetDrawer: THREE.Group;
  cabinetDrawers: CabinetDrawerRef[];
  deskInteractiveGroup: THREE.Group;
}

export interface LodgeMaterials {
  wallMat: THREE.MeshStandardMaterial;
  darkWoodMat: THREE.MeshStandardMaterial;
  floorMat: THREE.MeshStandardMaterial;
  rugMat: THREE.MeshStandardMaterial;
  mapMat: THREE.MeshStandardMaterial;
  boxMat: THREE.MeshStandardMaterial;
  dossierPageMat: THREE.MeshStandardMaterial;
  corkMat: THREE.MeshStandardMaterial;
  blotterMat: THREE.MeshStandardMaterial;
  nameplateMat: THREE.MeshStandardMaterial;
  cabinetLabelMats: THREE.MeshStandardMaterial[];
}

// Reusable geometry pool so identical soft-beveled shapes share GPU buffers
const roundedGeoPool = new Map<string, RoundedBoxGeometry>();

function rbox(
  w: number,
  h: number,
  d: number,
  segments = 3,
  radius = 0.018
): RoundedBoxGeometry {
  const safeR = Math.min(radius, w * 0.45, h * 0.45, d * 0.45);
  const key = `${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}_${segments}_${safeR.toFixed(3)}`;
  let geo = roundedGeoPool.get(key);
  if (!geo) {
    geo = new RoundedBoxGeometry(w, h, d, segments, safeR);
    roundedGeoPool.set(key, geo);
  }
  return geo;
}

export function clearFurnitureGeoPool() {
  roundedGeoPool.clear();
}

export function buildLodgeArchitecture(
  scene: THREE.Scene,
  mats: LodgeMaterials,
  isSoftwareGl: boolean
): FurnitureRefs {
  const castShadows = !isSoftwareGl;

  // Main Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 9.0), mats.floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = castShadows;
  scene.add(floor);

  // Soft-edged Vintage Lodge Area Rug under center table
  const rug = new THREE.Mesh(rbox(3.84, 0.018, 2.78, 3, 0.008), mats.rugMat);
  rug.position.set(0, 0.012, 0.55);
  rug.receiveShadow = castShadows;
  scene.add(rug);

  // Ceiling & Soft Beveled Beams
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 9.0), mats.darkWoodMat);
  ceiling.position.y = 3.72;
  ceiling.rotation.x = Math.PI / 2;
  scene.add(ceiling);

  const beamGeo = rbox(9.0, 0.22, 0.24, 2, 0.032);
  for (let bz = -2.0; bz <= 3.6; bz += 1.4) {
    const beam = new THREE.Mesh(beamGeo, mats.darkWoodMat);
    beam.position.set(0, 3.6, bz);
    scene.add(beam);
  }

  // Walls
  const wallGeo = new THREE.PlaneGeometry(9.0, 3.72);
  const backWall = new THREE.Mesh(wallGeo, mats.wallMat);
  backWall.position.set(0, 1.86, -2.42);
  backWall.receiveShadow = castShadows;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(wallGeo, mats.wallMat);
  leftWall.position.set(-4.2, 1.86, 1.4);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.receiveShadow = castShadows;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(wallGeo, mats.wallMat);
  rightWall.position.set(4.2, 1.86, 1.4);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.receiveShadow = castShadows;
  scene.add(rightWall);

  // Chamfered Alcove Framing Pillars
  const pillarGeo = rbox(0.28, 3.72, 0.28, 3, 0.042);
  [-3.25, 3.25].forEach((px) => {
    const pillar = new THREE.Mesh(pillarGeo, mats.darkWoodMat);
    pillar.position.set(px, 1.86, -0.85);
    scene.add(pillar);
  });

  // Soft Beveled Baseboard
  const backBase = new THREE.Mesh(rbox(8.5, 0.16, 0.05, 2, 0.015), mats.darkWoodMat);
  backBase.position.set(0, 0.08, -2.39);
  scene.add(backBase);

  // Back Wall Wide Case Board Frame (5.44m wide for evidence cards + large handwritten Task Pad)
  const boardGroup = new THREE.Group();
  boardGroup.position.set(0, 1.98, -2.35);

  const boardBack = new THREE.Mesh(rbox(5.44, 2.28, 0.045, 2, 0.012), mats.corkMat);
  boardBack.receiveShadow = castShadows;
  boardGroup.add(boardBack);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1a1009, roughness: 0.52 });
  const hTrimGeo = rbox(5.66, 0.11, 0.085, 3, 0.025);
  const vTrimGeo = rbox(0.11, 2.44, 0.085, 3, 0.025);
  const topTrim = new THREE.Mesh(hTrimGeo, frameMat);
  topTrim.position.y = 1.17;
  const botTrim = new THREE.Mesh(hTrimGeo, frameMat);
  botTrim.position.y = -1.17;
  const leftTrim = new THREE.Mesh(vTrimGeo, frameMat);
  leftTrim.position.x = -2.78;
  const rightTrim = new THREE.Mesh(vTrimGeo, frameMat);
  rightTrim.position.x = 2.78;
  boardGroup.add(topTrim, botTrim, leftTrim, rightTrim);
  scene.add(boardGroup);

  // Mounted Stag Skull & Antlers above Case Board
  const skullGroup = createMountedStagSkull();
  skullGroup.position.set(0, 3.22, -2.28);
  scene.add(skullGroup);

  // Two Flanking Brass Wall Sconces cleanly outside Case Board frame
  const sconceLights: THREE.PointLight[] = [];
  [-2.58, 2.58].forEach((sx) => {
    const { group, light } = createWallSconce();
    group.position.set(sx, 2.88, -2.34);
    scene.add(group);
    sconceLights.push(light);
  });

  // Ceiling Fan with Warm Glass Bowl
  const { fanGroup, rotorGroup } = createCeilingFan();
  fanGroup.position.set(0, 3.68, 0.35);
  scene.add(fanGroup);

  // Left Wall: Framed Bright Falls Map
  const mapFrame = new THREE.Group();
  mapFrame.position.set(-4.16, 2.02, -0.35);
  mapFrame.rotation.y = Math.PI / 2;
  const mapBacking = new THREE.Mesh(rbox(1.18, 1.54, 0.045, 3, 0.016), frameMat);
  const mapCanvas = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.42), mats.mapMat);
  mapCanvas.position.z = 0.026;
  mapFrame.add(mapBacking, mapCanvas);
  scene.add(mapFrame);

  // Interactive Steel Filing Cabinet + Spinning Retro Fan
  const { filingCabinetGroup, topCabinetDrawer, cabinetDrawers, cabinetFanRotor } =
    createFilingCabinet(mats.cabinetLabelMats, castShadows);
  filingCabinetGroup.position.set(-3.1, 0, -1.78);
  scene.add(filingCabinetGroup);

  // Softened Archive Cardboard Boxes ("312") on Left Corner
  const archiveBox1 = new THREE.Mesh(rbox(0.54, 0.38, 0.44, 3, 0.024), mats.boxMat);
  archiveBox1.position.set(-2.26, 0.19, -1.85);
  archiveBox1.rotation.y = 0.12;
  const archiveBox2 = new THREE.Mesh(rbox(0.46, 0.32, 0.4, 3, 0.022), mats.boxMat);
  archiveBox2.position.set(-2.28, 0.54, -1.84);
  archiveBox2.rotation.y = -0.08;
  scene.add(archiveBox1, archiveBox2);

  // Center Investigation Table & Smooth Tactile Props
  const { tableGroup, deskLampLight } = createInvestigationTable(
    mats.darkWoodMat,
    mats.dossierPageMat,
    mats.blotterMat,
    mats.nameplateMat,
    castShadows
  );
  tableGroup.position.set(0, 0, 0.58);
  scene.add(tableGroup);

  // Contoured Upholstered Wooden Chairs cleanly positioned outside tabletop & facing inward
  // Table bounds: X in [-1.22, 1.22], Z in [-0.04, 1.20]. Chair local +Z faces inward.
  const chairSpecs: Array<[number, number, number]> = [
    [-0.66, 1.50, Math.PI + 0.06],      // Front-left chair facing -Z inward toward desk
    [0.66, 1.52, Math.PI - 0.08],       // Front-right chair facing -Z inward toward desk
    [-1.54, 0.56, Math.PI / 2 - 0.05],  // Left-side chair facing +X inward toward desk
    [0.04, -0.34, -0.05],               // Back chair facing +Z inward toward desk
  ];
  const chairSeatGeo = rbox(0.46, 0.042, 0.44, 3, 0.016);
  const chairCushionGeo = rbox(0.40, 0.026, 0.38, 3, 0.012);
  const chairLegGeo = new THREE.CylinderGeometry(0.02, 0.015, 0.45, 12);
  const chairPostGeo = new THREE.CylinderGeometry(0.018, 0.016, 0.49, 12);
  const chairTopRailGeo = rbox(0.42, 0.082, 0.034, 3, 0.015);
  const chairMidRailGeo = rbox(0.40, 0.058, 0.028, 3, 0.012);
  const chairStretcherGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.35, 8);
  const chairCushionMat = new THREE.MeshStandardMaterial({ color: 0x3b2a20, roughness: 0.85 });

  chairSpecs.forEach(([cx, cz, rotY]) => {
    const chair = createWoodenChair(
      mats.darkWoodMat,
      chairCushionMat,
      chairSeatGeo,
      chairCushionGeo,
      chairLegGeo,
      chairPostGeo,
      chairTopRailGeo,
      chairMidRailGeo,
      chairStretcherGeo,
      castShadows
    );
    chair.position.set(cx, 0, cz);
    chair.rotation.y = rotY;
    scene.add(chair);
  });

  // Right Side: Plush Tufted Wingback Armchair & Mullioned Night Window
  const armchair = createWingbackArmchair(mats.darkWoodMat);
  armchair.position.set(2.92, 0, -1.52);
  armchair.rotation.y = -0.68;
  scene.add(armchair);

  const windowGroup = createLodgeWindow(mats.darkWoodMat);
  windowGroup.position.set(4.16, 1.98, -0.75);
  windowGroup.rotation.y = -Math.PI / 2;
  scene.add(windowGroup);

  return {
    fanRotor: rotorGroup,
    cabinetFanRotor,
    deskLampLight,
    sconceLights,
    filingCabinetGroup,
    topCabinetDrawer,
    cabinetDrawers,
    deskInteractiveGroup: tableGroup,
  };
}

function createMountedStagSkull(): THREE.Group {
  const g = new THREE.Group();
  const plaqueMat = new THREE.MeshStandardMaterial({ color: 0x201109, roughness: 0.48 });
  const brassRimMat = new THREE.MeshStandardMaterial({
    color: 0xb88b42,
    metalness: 0.78,
    roughness: 0.3,
  });
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xe3d8c4, roughness: 0.68, metalness: 0.04 });
  const boneShadeMat = new THREE.MeshStandardMaterial({ color: 0xcabca4, roughness: 0.76 });
  const socketMat = new THREE.MeshStandardMaterial({ color: 0x110a06, roughness: 0.96 });
  const darkHornMat = new THREE.MeshStandardMaterial({ color: 0x5c412d, roughness: 0.56 });
  const ivoryTipMat = new THREE.MeshStandardMaterial({ color: 0xdccfb8, roughness: 0.44 });

  // Heraldic Beveled Shield Plaque
  const shield = new THREE.Shape();
  shield.moveTo(-0.17, 0.21);
  shield.lineTo(0.17, 0.21);
  shield.quadraticCurveTo(0.18, 0.03, 0.14, -0.09);
  shield.quadraticCurveTo(0.08, -0.18, 0, -0.22);
  shield.quadraticCurveTo(-0.08, -0.18, -0.14, -0.09);
  shield.quadraticCurveTo(-0.18, 0.03, -0.17, 0.21);

  const plaqueGeo = new THREE.ExtrudeGeometry(shield, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 3,
  });
  const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
  plaque.position.set(0, 0.04, -0.015);
  g.add(plaque);

  // Brass mounting boss at top of plaque
  const mountStud = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 12), brassRimMat);
  mountStud.rotation.x = Math.PI / 2;
  mountStud.position.set(0, 0.21, 0.022);
  g.add(mountStud);

  // Anatomical Stag Skull Root (angled forward cleanly toward viewer)
  const skull = new THREE.Group();
  skull.position.set(0, 0.07, 0.055);
  skull.rotation.x = 0.16;
  g.add(skull);

  // Cranium dome & frontal plate
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.102, 20, 16), boneMat);
  cranium.scale.set(0.84, 0.96, 1.08);
  cranium.position.set(0, 0.055, 0.02);
  skull.add(cranium);

  const forehead = new THREE.Mesh(rbox(0.132, 0.095, 0.075, 3, 0.028), boneMat);
  forehead.position.set(0, 0.02, 0.072);
  skull.add(forehead);

  // Symmetrical Eye Sockets (Orbits), Supraorbital Brow Arches & Cheekbones
  [-1, 1].forEach((side) => {
    const orbitRim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0095, 10, 18), boneMat);
    orbitRim.position.set(side * 0.074, 0.008, 0.088);
    orbitRim.rotation.y = side * 0.72;
    orbitRim.rotation.x = 0.15;
    skull.add(orbitRim);

    const orbitHollow = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), socketMat);
    orbitHollow.scale.set(0.95, 1.08, 0.75);
    orbitHollow.position.set(side * 0.071, 0.007, 0.082);
    skull.add(orbitHollow);

    const browRidge = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.068, 6, 10), boneMat);
    browRidge.position.set(side * 0.056, 0.054, 0.085);
    browRidge.rotation.z = side * 0.55;
    browRidge.rotation.y = side * -0.25;
    skull.add(browRidge);

    const cheekBone = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.082, 6, 10), boneShadeMat);
    cheekBone.position.set(side * 0.062, -0.055, 0.084);
    cheekBone.rotation.z = side * -0.28;
    cheekBone.rotation.x = 0.22;
    skull.add(cheekBone);
  });

  // Tapered Nasal Bridge / Muzzle + Dark Piriform Nasal Cavity
  const nasalBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.026, 0.21, 16), boneMat);
  nasalBridge.scale.set(0.92, 1.0, 0.8);
  nasalBridge.position.set(0, -0.105, 0.118);
  nasalBridge.rotation.x = -0.28;
  skull.add(nasalBridge);

  const nasalCavity = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.042, 6, 10), socketMat);
  nasalCavity.position.set(0, -0.168, 0.146);
  nasalCavity.rotation.x = -0.28;
  skull.add(nasalCavity);

  const snoutTip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), boneShadeMat);
  snoutTip.scale.set(1.0, 0.75, 1.1);
  snoutTip.position.set(0, -0.205, 0.148);
  skull.add(snoutTip);

  // Symmetrical Multi-Tine Branching Stag Antlers (Main Beam + 3 Pointed Tines per side)
  const addHornBranch = (pts: THREE.Vector3[], baseRadius: number, tipIvory = true) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, baseRadius, 8, false), darkHornMat);
    skull.add(tube);

    if (tipIvory && pts.length >= 2) {
      const endPt = pts[pts.length - 1];
      const prevPt = pts[pts.length - 2];
      const dir = new THREE.Vector3().subVectors(endPt, prevPt).normalize();
      const tipCone = new THREE.Mesh(
        new THREE.ConeGeometry(baseRadius * 0.96, 0.048, 8),
        ivoryTipMat
      );
      tipCone.position.copy(endPt).addScaledVector(dir, 0.018);
      tipCone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      skull.add(tipCone);
    }
  };

  [-1, 1].forEach((side) => {
    // Coronet burr ring at skull pedicle
    const burr = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.022, 12), boneShadeMat);
    burr.position.set(side * 0.048, 0.112, 0.032);
    burr.rotation.z = side * -0.42;
    skull.add(burr);

    // Sweeping Main Beam
    addHornBranch(
      [
        new THREE.Vector3(side * 0.05, 0.118, 0.032),
        new THREE.Vector3(side * 0.18, 0.165, 0.045),
        new THREE.Vector3(side * 0.35, 0.215, 0.085),
        new THREE.Vector3(side * 0.44, 0.295, 0.145),
        new THREE.Vector3(side * 0.37, 0.375, 0.195),
      ],
      0.017
    );

    // Tine 1: Brow Tine curving forward
    addHornBranch(
      [
        new THREE.Vector3(side * 0.11, 0.14, 0.038),
        new THREE.Vector3(side * 0.135, 0.175, 0.125),
        new THREE.Vector3(side * 0.115, 0.23, 0.185),
      ],
      0.011
    );

    // Tine 2: Mid Trez Tine
    addHornBranch(
      [
        new THREE.Vector3(side * 0.25, 0.185, 0.062),
        new THREE.Vector3(side * 0.27, 0.275, 0.12),
        new THREE.Vector3(side * 0.25, 0.345, 0.165),
      ],
      0.011
    );

    // Tine 3: Royal Crown Fork Tine
    addHornBranch(
      [
        new THREE.Vector3(side * 0.41, 0.26, 0.12),
        new THREE.Vector3(side * 0.485, 0.33, 0.12),
        new THREE.Vector3(side * 0.495, 0.395, 0.15),
      ],
      0.01
    );
  });

  return g;
}

function createWallSconce(): { group: THREE.Group; light: THREE.PointLight } {
  const g = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xb88635, metalness: 0.85, roughness: 0.28 });
  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0xf7dca9,
    emissive: 0xffa640,
    emissiveIntensity: 1.2,
    roughness: 0.45,
  });

  const backplate = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.025, 18), brassMat);
  backplate.rotation.x = Math.PI / 2;
  g.add(backplate);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.15, 10), brassMat);
  arm.rotation.x = Math.PI / 2;
  arm.position.set(0, 0.02, 0.075);
  g.add(arm);

  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.108, 0.15, 20, 1, true), shadeMat);
  shade.material.side = THREE.DoubleSide;
  shade.position.set(0, 0.07, 0.14);
  g.add(shade);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff3d4 })
  );
  bulb.position.set(0, 0.055, 0.14);
  g.add(bulb);

  const light = new THREE.PointLight(0xffa94d, 2.35, 5.4, 1.75);
  light.position.set(0, -0.04, 0.24);
  g.add(light);

  return { group: g, light };
}

function createCeilingFan(): { fanGroup: THREE.Group; rotorGroup: THREE.Group } {
  const fanGroup = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0x2c221b, metalness: 0.6, roughness: 0.35 });
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x26150c, roughness: 0.55 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xfff0d1,
    emissive: 0xffb35c,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });

  const downrod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 12), brassMat);
  downrod.position.y = -0.18;
  fanGroup.add(downrod);

  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.14, 20), brassMat);
  motor.position.y = -0.4;
  fanGroup.add(motor);

  const lightBowl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), glassMat);
  lightBowl.rotation.x = Math.PI;
  lightBowl.position.y = -0.47;
  fanGroup.add(lightBowl);

  const bladeGeo = rbox(0.76, 0.016, 0.145, 2, 0.007);
  const rotorGroup = new THREE.Group();
  rotorGroup.position.y = -0.39;
  for (let i = 0; i < 4; i++) {
    const bladeWrap = new THREE.Group();
    bladeWrap.rotation.y = (i * Math.PI) / 2;
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.x = 0.48;
    blade.rotation.x = 0.14;
    bladeWrap.add(blade);
    rotorGroup.add(bladeWrap);
  }
  fanGroup.add(rotorGroup);

  return { fanGroup, rotorGroup };
}

function createFilingCabinet(
  labelMats: THREE.MeshStandardMaterial[],
  castShadows: boolean
): {
  filingCabinetGroup: THREE.Group;
  topCabinetDrawer: THREE.Group;
  cabinetDrawers: CabinetDrawerRef[];
  cabinetFanRotor: THREE.Group;
} {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x626660, metalness: 0.42, roughness: 0.46 });
  const darkRecessMat = new THREE.MeshStandardMaterial({ color: 0x262825, roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xc2c4bb, metalness: 0.8, roughness: 0.25 });
  const brassLockMat = new THREE.MeshStandardMaterial({ color: 0xd4a345, metalness: 0.88, roughness: 0.22 });

  const body = new THREE.Mesh(rbox(0.6, 1.4, 0.68, 4, 0.032), steelMat);
  body.position.y = 0.7;
  body.castShadow = castShadows;
  body.receiveShadow = castShadows;
  g.add(body);

  let topCabinetDrawer = new THREE.Group();
  const cabinetDrawers: CabinetDrawerRef[] = [];
  const drawerBoxGeo = rbox(0.49, 0.26, 0.16, 2, 0.014);
  const faceGeo = rbox(0.53, 0.285, 0.036, 3, 0.014);
  const handleGeo = new THREE.CapsuleGeometry(0.011, 0.12, 6, 10);
  const labelFrameGeo = rbox(0.16, 0.062, 0.012, 2, 0.005);
  const labelFaceGeo = new THREE.PlaneGeometry(0.142, 0.048);

  const drawerSpecs: Array<{
    drawerId: CabinetDrawerId;
    drawerNum: string;
    label: string;
  }> = [
    { drawerId: 'classified', drawerNum: '04', label: '04 · CLASSIFIED' },
    { drawerId: 'configs', drawerNum: '03', label: '03 · CONFIGS' },
    { drawerId: 'topologies', drawerNum: '02', label: '02 · TOPOLOGIES' },
    { drawerId: 'credentials', drawerNum: '01', label: '01 · CREDENTIALS' },
  ];

  for (let i = 0; i < 4; i++) {
    const dy = 0.2 + i * 0.315;
    const spec = drawerSpecs[i];
    const drawerGroup = new THREE.Group();
    drawerGroup.position.set(0, dy, 0.33);
    drawerGroup.userData = {
      drawerId: spec.drawerId,
      drawerNum: spec.drawerNum,
      drawerLabel: spec.label,
      localY: dy,
    };

    const drawerBox = new THREE.Mesh(drawerBoxGeo, darkRecessMat);
    drawerBox.position.z = -0.07;
    const face = new THREE.Mesh(faceGeo, steelMat);
    const handleMat = new THREE.MeshStandardMaterial({
      color: 0xc2c4bb,
      metalness: 0.8,
      roughness: 0.25,
    });
    const handle = new THREE.Mesh(handleGeo, handleMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0, 0.025, 0.028);

    const labelFrame = new THREE.Mesh(labelFrameGeo, trimMat);
    labelFrame.position.set(0, 0.082, 0.018);

    const matIdx = Math.min(i, Math.max(0, labelMats.length - 1));
    const labelFace = new THREE.Mesh(labelFaceGeo, labelMats[matIdx]);
    labelFace.position.set(0, 0.082, 0.026);

    drawerGroup.add(drawerBox, face, handle, labelFrame, labelFace);

    if (i === 3) {
      const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.022, 14), brassLockMat);
      lock.rotation.x = Math.PI / 2;
      lock.position.set(0.19, 0.08, 0.018);
      drawerGroup.add(lock);
      topCabinetDrawer = drawerGroup;
    }

    cabinetDrawers.push({
      drawerId: spec.drawerId,
      drawerNum: spec.drawerNum,
      label: spec.label,
      localY: dy,
      group: drawerGroup,
      handleMat,
    });
    g.add(drawerGroup);
  }

  // Retro Oscillating Desk Fan on top of cabinet with smooth capsule blades
  const fanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 18), trimMat);
  fanBase.position.set(-0.04, 1.42, 0.05);
  const fanNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.16, 12), trimMat);
  fanNeck.position.set(-0.04, 1.51, 0.04);
  const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 10, 26), trimMat);
  fanRing.position.set(-0.04, 1.66, 0.08);
  fanRing.rotation.y = 0.35;

  const cabinetFanRotor = new THREE.Group();
  cabinetFanRotor.position.set(-0.04, 1.66, 0.08);
  cabinetFanRotor.rotation.y = 0.35;
  const fanHub = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), trimMat);
  cabinetFanRotor.add(fanHub);
  const fanBladeGeo = rbox(0.13, 0.046, 0.01, 2, 0.005);
  for (let b = 0; b < 3; b++) {
    const blade = new THREE.Mesh(fanBladeGeo, trimMat);
    const ang = (b * Math.PI * 2) / 3;
    blade.position.set(Math.cos(ang) * 0.075, Math.sin(ang) * 0.075, 0);
    blade.rotation.z = ang;
    blade.rotation.x = 0.35;
    cabinetFanRotor.add(blade);
  }
  g.add(fanBase, fanNeck, fanRing, cabinetFanRotor);

  return { filingCabinetGroup: g, topCabinetDrawer, cabinetDrawers, cabinetFanRotor };
}

function createInvestigationTable(
  woodMat: THREE.MeshStandardMaterial,
  dossierPageMat: THREE.MeshStandardMaterial,
  blotterMat: THREE.MeshStandardMaterial,
  nameplateMat: THREE.MeshStandardMaterial,
  castShadows: boolean
): { tableGroup: THREE.Group; deskLampLight: THREE.PointLight } {
  const g = new THREE.Group();
  const topMat = new THREE.MeshStandardMaterial({ color: 0x472d1c, roughness: 0.42 });

  // Soft Bullnose Rounded Walnut Tabletop
  const tableTop = new THREE.Mesh(rbox(2.44, 0.084, 1.24, 4, 0.036), topMat);
  tableTop.position.y = 0.78;
  tableTop.castShadow = castShadows;
  tableTop.receiveShadow = castShadows;
  g.add(tableTop);

  // Soft Beveled Apron
  const apron = new THREE.Mesh(rbox(2.14, 0.08, 0.96, 3, 0.024), woodMat);
  apron.position.y = 0.71;
  g.add(apron);

  // Smooth Lathe-Turned Legs
  const legPoints = [
    new THREE.Vector2(0.035, 0),
    new THREE.Vector2(0.048, 0.14),
    new THREE.Vector2(0.032, 0.34),
    new THREE.Vector2(0.055, 0.56),
    new THREE.Vector2(0.045, 0.74),
  ];
  const legGeo = new THREE.LatheGeometry(legPoints, 16);
  [
    [-1.02, -0.45],
    [1.02, -0.45],
    [-1.02, 0.45],
    [1.02, 0.45],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(lx, 0, lz);
    leg.castShadow = castShadows;
    g.add(leg);
  });

  // Rounded Leather Blotter
  const blotter = new THREE.Mesh(rbox(0.94, 0.009, 0.58, 2, 0.004), blotterMat);
  blotter.position.set(-0.02, 0.822, 0.12);
  g.add(blotter);

  // Emerald Green & Brass Banker's Lamp
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc8963e, metalness: 0.88, roughness: 0.22 });
  const greenShadeMat = new THREE.MeshStandardMaterial({
    color: 0x0b6b38,
    roughness: 0.18,
    emissive: 0x093d20,
    emissiveIntensity: 0.95,
  });

  const lampGroup = new THREE.Group();
  lampGroup.position.set(0.46, 0.822, -0.16);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.03, 20), brassMat);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.32, 12), brassMat);
  lampStem.position.y = 0.16;
  lampStem.rotation.z = -0.16;
  const lampNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.12, 10), brassMat);
  lampNeck.position.set(0.04, 0.33, 0);
  lampNeck.rotation.z = 0.45;
  const lampHood = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.24, 20, 1, false, 0, Math.PI),
    greenShadeMat
  );
  lampHood.rotation.x = Math.PI / 2;
  lampHood.rotation.z = Math.PI / 2;
  lampHood.position.set(0.08, 0.35, 0);
  const lampGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe4a8 })
  );
  lampGlow.position.set(0.08, 0.32, 0);
  lampGroup.add(lampBase, lampStem, lampNeck, lampHood, lampGlow);
  g.add(lampGroup);

  const deskLampLight = new THREE.PointLight(0xff9f3f, 2.55, 3.8, 1.5);
  deskLampLight.position.set(0.52, 1.12, -0.14);
  g.add(deskLampLight);

  // Soft-Edged Stacked Manila Folders
  const manilaColors = [0xc29e63, 0x9b7b48, 0xd0b782, 0x6b5135];
  const folderGeo = rbox(0.32, 0.019, 0.24, 2, 0.007);
  for (let i = 0; i < 6; i++) {
    const f = new THREE.Mesh(
      folderGeo,
      new THREE.MeshStandardMaterial({ color: manilaColors[i % manilaColors.length], roughness: 0.85 })
    );
    f.position.set(-0.68 + (i % 2) * 0.02, 0.832 + i * 0.02, -0.15);
    f.rotation.y = (i - 2.5) * 0.09;
    g.add(f);
  }

  // Open Dossier Pages
  const pageGeo = rbox(0.24, 0.011, 0.32, 2, 0.004);
  const openPageL = new THREE.Mesh(pageGeo, dossierPageMat);
  openPageL.position.set(-0.15, 0.83, 0.09);
  openPageL.rotation.y = 0.08;
  const openPageR = new THREE.Mesh(pageGeo, dossierPageMat);
  openPageR.position.set(0.11, 0.83, 0.1);
  openPageR.rotation.y = -0.05;
  g.add(openPageL, openPageR);

  // Brass Magnifying Glass
  const magRing = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.007, 10, 24), brassMat);
  magRing.rotation.x = Math.PI / 2;
  magRing.position.set(0.26, 0.834, 0.24);
  const magLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.044, 0.004, 20),
    new THREE.MeshStandardMaterial({ color: 0xbfe0f5, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.55 })
  );
  magLens.position.set(0.26, 0.834, 0.24);
  const magHandle = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.009, 0.1, 6, 10),
    new THREE.MeshStandardMaterial({ color: 0x26140c, roughness: 0.45 })
  );
  magHandle.rotation.z = Math.PI / 2;
  magHandle.rotation.y = -0.55;
  magHandle.position.set(0.34, 0.834, 0.29);
  g.add(magRing, magLens, magHandle);

  // Rounded Cassette Dictaphone
  const dictBody = new THREE.Mesh(
    rbox(0.17, 0.044, 0.24, 3, 0.016),
    new THREE.MeshStandardMaterial({ color: 0x1e2022, roughness: 0.5, metalness: 0.25 })
  );
  dictBody.position.set(-0.74, 0.842, 0.22);
  dictBody.rotation.y = 0.28;
  const tapeWindow = new THREE.Mesh(
    rbox(0.11, 0.009, 0.08, 2, 0.004),
    new THREE.MeshStandardMaterial({ color: 0x5d5a54, roughness: 0.25, metalness: 0.45 })
  );
  tapeWindow.position.set(-0.75, 0.864, 0.21);
  tapeWindow.rotation.y = 0.28;
  const recLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.006, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xff4520 })
  );
  recLed.position.set(-0.7, 0.866, 0.31);
  g.add(dictBody, tapeWindow, recLed);

  // Soft Beveled Brass Nameplate ("POUYA OSKUEAI")
  const plaqueBase = new THREE.Mesh(
    rbox(0.28, 0.068, 0.048, 3, 0.014),
    new THREE.MeshStandardMaterial({ color: 0x26160c, roughness: 0.45 })
  );
  plaqueBase.position.set(-0.36, 0.852, 0.43);
  plaqueBase.rotation.x = -0.25;
  const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.056), nameplateMat);
  plaqueFace.position.set(-0.36, 0.856, 0.456);
  plaqueFace.rotation.x = -0.25;
  g.add(plaqueBase, plaqueFace);

  // Soft Sculpted Office Telephone + Curved Capsule Handset
  const phoneMat = new THREE.MeshStandardMaterial({ color: 0xc8bca4, roughness: 0.38 });
  const dialMat = new THREE.MeshStandardMaterial({ color: 0x221d1a, roughness: 0.48 });
  const phoneBase = new THREE.Mesh(rbox(0.22, 0.068, 0.23, 3, 0.022), phoneMat);
  phoneBase.position.set(0.78, 0.852, 0.06);
  phoneBase.rotation.y = -0.35;
  const dialRing = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.015, 20), dialMat);
  dialRing.position.set(0.8, 0.89, 0.11);
  dialRing.rotation.x = 0.25;
  const handset = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.19, 8, 12), phoneMat);
  handset.rotation.x = Math.PI / 2;
  handset.rotation.z = 0.35;
  handset.position.set(0.74, 0.902, 0.05);
  g.add(phoneBase, dialRing, handset);

  // Smooth Ceramic Coffee Mugs
  const mugMat = new THREE.MeshStandardMaterial({ color: 0xd1c5b4, roughness: 0.35 });
  const coffeeMat = new THREE.MeshStandardMaterial({ color: 0x1d0f08, roughness: 0.2 });
  const mugGeo = new THREE.CylinderGeometry(0.042, 0.038, 0.095, 18);
  const coffeeGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.01, 16);
  [
    [0.36, 0.14],
    [0.5, 0.24],
  ].forEach(([mx, mz]) => {
    const mug = new THREE.Mesh(mugGeo, mugMat);
    mug.position.set(mx, 0.867, mz);
    const coffee = new THREE.Mesh(coffeeGeo, coffeeMat);
    coffee.position.set(mx, 0.912, mz);
    g.add(mug, coffee);
  });

  return { tableGroup: g, deskLampLight };
}

function createWoodenChair(
  woodMat: THREE.MeshStandardMaterial,
  cushionMat: THREE.MeshStandardMaterial,
  seatGeo: RoundedBoxGeometry,
  cushionGeo: RoundedBoxGeometry,
  legGeo: THREE.CylinderGeometry,
  postGeo: THREE.CylinderGeometry,
  topRailGeo: RoundedBoxGeometry,
  midRailGeo: RoundedBoxGeometry,
  stretcherGeo: THREE.CylinderGeometry,
  castShadows: boolean
): THREE.Group {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(seatGeo, woodMat);
  seat.position.y = 0.45;
  seat.castShadow = castShadows;
  seat.receiveShadow = castShadows;
  g.add(seat);

  const cushion = new THREE.Mesh(cushionGeo, cushionMat);
  cushion.position.set(0, 0.48, 0.01);
  g.add(cushion);

  [
    [-0.185, -0.175],
    [0.185, -0.175],
    [-0.185, 0.175],
    [0.185, 0.175],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(lx, 0.225, lz);
    leg.castShadow = castShadows;
    g.add(leg);
  });

  // Lower H-stretcher bars for sturdy craft joinery
  [-0.185, 0.185].forEach((sx) => {
    const sideBar = new THREE.Mesh(stretcherGeo, woodMat);
    sideBar.rotation.x = Math.PI / 2;
    sideBar.position.set(sx, 0.15, 0);
    g.add(sideBar);
  });
  const crossBar = new THREE.Mesh(stretcherGeo, woodMat);
  crossBar.rotation.z = Math.PI / 2;
  crossBar.position.set(0, 0.15, 0);
  g.add(crossBar);

  // Backrest posts & rails on -Z side (slight ergonomic slant backward away from seat)
  const backGroup = new THREE.Group();
  backGroup.position.set(0, 0.45, -0.185);
  backGroup.rotation.x = -0.06;
  [-0.185, 0.185].forEach((px) => {
    const post = new THREE.Mesh(postGeo, woodMat);
    post.position.set(px, 0.245, 0);
    post.castShadow = castShadows;
    backGroup.add(post);
  });

  const topRail = new THREE.Mesh(topRailGeo, woodMat);
  topRail.position.set(0, 0.45, 0);
  const midRail = new THREE.Mesh(midRailGeo, woodMat);
  midRail.position.set(0, 0.245, 0);
  backGroup.add(topRail, midRail);
  g.add(backGroup);

  return g;
}

function createWingbackArmchair(woodMat: THREE.MeshStandardMaterial): THREE.Group {
  const g = new THREE.Group();
  const fabricMat = new THREE.MeshStandardMaterial({ color: 0x263a35, roughness: 0.88 });
  const cushionFabricMat = new THREE.MeshStandardMaterial({ color: 0x2f4741, roughness: 0.9 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0x70342b, roughness: 0.86 });

  // Soft Upholstered Base & Plush Seat Cushion
  const seatBase = new THREE.Mesh(rbox(0.78, 0.19, 0.74, 4, 0.065), fabricMat);
  seatBase.position.set(0, 0.28, 0);
  const plushSeat = new THREE.Mesh(rbox(0.56, 0.15, 0.62, 4, 0.058), cushionFabricMat);
  plushSeat.position.set(0, 0.43, 0.04);

  // Curved Plush Backrest & Wingback Ears
  const back = new THREE.Mesh(rbox(0.76, 0.78, 0.22, 4, 0.085), fabricMat);
  back.position.set(0, 0.76, -0.27);
  back.rotation.x = -0.09;

  const wingGeo = rbox(0.14, 0.42, 0.24, 4, 0.052);
  const wingL = new THREE.Mesh(wingGeo, fabricMat);
  wingL.position.set(-0.34, 0.88, -0.17);
  const wingR = new THREE.Mesh(wingGeo, fabricMat);
  wingR.position.set(0.34, 0.88, -0.17);

  // Rounded Armrests + Soft Rolled Top Pads
  const armBaseGeo = rbox(0.17, 0.34, 0.68, 4, 0.062);
  const armRollGeo = new THREE.CapsuleGeometry(0.082, 0.5, 8, 14);
  const armL = new THREE.Mesh(armBaseGeo, fabricMat);
  armL.position.set(-0.34, 0.46, 0.01);
  const armRollL = new THREE.Mesh(armRollGeo, cushionFabricMat);
  armRollL.rotation.x = Math.PI / 2;
  armRollL.position.set(-0.34, 0.61, 0.02);

  const armR = new THREE.Mesh(armBaseGeo, fabricMat);
  armR.position.set(0.34, 0.46, 0.01);
  const armRollR = new THREE.Mesh(armRollGeo, cushionFabricMat);
  armRollR.rotation.x = Math.PI / 2;
  armRollR.position.set(0.34, 0.61, 0.02);

  // Cozy Accent Cushion
  const pillow = new THREE.Mesh(rbox(0.34, 0.28, 0.12, 4, 0.048), pillowMat);
  pillow.position.set(-0.08, 0.62, -0.12);
  pillow.rotation.set(-0.24, 0.18, 0.1);

  g.add(seatBase, plushSeat, back, wingL, wingR, armL, armRollL, armR, armRollR, pillow);

  const footGeo = new THREE.CylinderGeometry(0.032, 0.02, 0.22, 12);
  [
    [-0.3, -0.28],
    [0.3, -0.28],
    [-0.3, 0.28],
    [0.3, 0.28],
  ].forEach(([lx, lz]) => {
    const foot = new THREE.Mesh(footGeo, woodMat);
    foot.position.set(lx, 0.11, lz);
    g.add(foot);
  });

  return g;
}

function createLodgeWindow(woodMat: THREE.MeshStandardMaterial): THREE.Group {
  const g = new THREE.Group();
  const nightGlassMat = new THREE.MeshStandardMaterial({
    color: 0x162b3d,
    emissive: 0x1e3c54,
    emissiveIntensity: 0.65,
    roughness: 0.2,
  });

  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 2.1), nightGlassMat);
  g.add(pane);

  const frameBars: Array<[number, number, number, number]> = [
    [0, 1.06, 1.44, 0.08],
    [0, -1.06, 1.44, 0.08],
    [-0.69, 0, 0.08, 2.2],
    [0.69, 0, 0.08, 2.2],
    [0, 0.15, 1.35, 0.04],
    [0, -0.45, 1.35, 0.04],
    [-0.22, 0, 0.04, 2.1],
    [0.22, 0, 0.04, 2.1],
  ];
  frameBars.forEach(([x, y, w, h]) => {
    const bar = new THREE.Mesh(rbox(w, h, 0.06, 2, 0.014), woodMat);
    bar.position.set(x, y, 0.02);
    g.add(bar);
  });

  return g;
}
