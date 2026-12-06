import * as THREE from 'three';

export interface FurnitureRefs {
  fanRotor: THREE.Group;
  deskLampLight: THREE.PointLight;
  sconceLights: THREE.PointLight[];
}

export function buildLodgeArchitecture(
  scene: THREE.Scene,
  wallMat: THREE.MeshStandardMaterial,
  darkWoodMat: THREE.MeshStandardMaterial,
  floorMat: THREE.MeshStandardMaterial,
  rugMat: THREE.MeshStandardMaterial,
  mapMat: THREE.MeshStandardMaterial,
  boxMat: THREE.MeshStandardMaterial,
  dossierPageMat: THREE.MeshStandardMaterial,
  isSoftwareGl: boolean
): FurnitureRefs {
  const castShadows = !isSoftwareGl;

  // Main Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 9.0), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = castShadows;
  scene.add(floor);

  // Vintage Lodge Area Rug under center table (offset y=0.02 to prevent Z-fighting)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.015, 2.6), rugMat);
  rug.position.set(0, 0.012, 0.55);
  rug.receiveShadow = castShadows;
  scene.add(rug);

  // Ceiling & Recessed Beams
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 9.0), darkWoodMat);
  ceiling.position.y = 3.72;
  ceiling.rotation.x = Math.PI / 2;
  scene.add(ceiling);

  for (let bz = -2.0; bz <= 3.6; bz += 1.4) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.22, 0.24), darkWoodMat);
    beam.position.set(0, 3.6, bz);
    scene.add(beam);
  }

  // Walls
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 3.72), wallMat);
  backWall.position.set(0, 1.86, -2.42);
  backWall.receiveShadow = castShadows;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 3.72), wallMat);
  leftWall.position.set(-4.2, 1.86, 1.4);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.receiveShadow = castShadows;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 3.72), wallMat);
  rightWall.position.set(4.2, 1.86, 1.4);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.receiveShadow = castShadows;
  scene.add(rightWall);

  // Alcove Framing Pillars (matches reference screenshot framing)
  [-3.25, 3.25].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.72, 0.28), darkWoodMat);
    pillar.position.set(px, 1.86, -0.85);
    scene.add(pillar);
  });

  // Baseboards
  const backBase = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.16, 0.05), darkWoodMat);
  backBase.position.set(0, 0.08, -2.39);
  scene.add(backBase);

  // Back Wall Case Board Frame & Dark Cork Surface
  const boardGroup = new THREE.Group();
  boardGroup.position.set(0, 1.98, -2.35);

  const boardBack = new THREE.Mesh(
    new THREE.BoxGeometry(4.64, 2.18, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.88 })
  );
  boardBack.receiveShadow = castShadows;
  boardGroup.add(boardBack);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x160d07, roughness: 0.55 });
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(4.84, 0.1, 0.08), frameMat);
  topTrim.position.y = 1.12;
  const botTrim = new THREE.Mesh(new THREE.BoxGeometry(4.84, 0.1, 0.08), frameMat);
  botTrim.position.y = -1.12;
  const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.34, 0.08), frameMat);
  leftTrim.position.x = -2.37;
  const rightTrim = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.34, 0.08), frameMat);
  rightTrim.position.x = 2.37;
  boardGroup.add(topTrim, botTrim, leftTrim, rightTrim);
  scene.add(boardGroup);

  // Mounted Stag Skull & Antlers above Case Board (8-part composite group)
  const skullGroup = createMountedStagSkull();
  skullGroup.position.set(0, 3.24, -2.28);
  scene.add(skullGroup);

  // Two Flanking Brass Wall Sconces positioned cleanly outside card zones
  const sconceLights: THREE.PointLight[] = [];
  [-2.04, 2.04].forEach((sx) => {
    const { group, light } = createWallSconce();
    group.position.set(sx, 2.74, -2.34);
    scene.add(group);
    sconceLights.push(light);
  });

  // Ceiling Fan with Warm Glass Bowl
  const { fanGroup, rotorGroup } = createCeilingFan();
  fanGroup.position.set(0, 3.68, 0.35);
  scene.add(fanGroup);

  // Left Wall: Framed Cauldron Lake Map + Filing Cabinet + Retro Fan + Boxes
  const mapFrame = new THREE.Group();
  mapFrame.position.set(-4.16, 2.02, -0.45);
  mapFrame.rotation.y = Math.PI / 2;
  const mapBacking = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.54, 0.04), frameMat);
  const mapCanvas = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.42), mapMat);
  mapCanvas.position.z = 0.025;
  mapFrame.add(mapBacking, mapCanvas);
  scene.add(mapFrame);

  const filingCabinet = createFilingCabinet();
  filingCabinet.position.set(-3.05, 0, -1.78);
  scene.add(filingCabinet);

  // Archive Cardboard Boxes on Left Corner
  const archiveBox1 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.38, 0.44), boxMat);
  archiveBox1.position.set(-2.22, 0.19, -1.85);
  archiveBox1.rotation.y = 0.12;
  const archiveBox2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.4), boxMat);
  archiveBox2.position.set(-2.24, 0.54, -1.84);
  archiveBox2.rotation.y = -0.08;
  scene.add(archiveBox1, archiveBox2);

  // Center Investigation Table & Props (Composite multi-part group)
  const { tableGroup, deskLampLight } = createInvestigationTable(
    darkWoodMat,
    dossierPageMat,
    castShadows
  );
  tableGroup.position.set(0, 0, 0.58);
  scene.add(tableGroup);

  // Wooden Chairs around Investigation Table
  const chairSpecs: Array<[number, number, number]> = [
    [-0.95, 1.32, 0.1],
    [0.85, 1.34, -0.14],
    [-1.48, 0.52, Math.PI / 2 + 0.08],
    [0.05, -0.26, Math.PI],
  ];
  chairSpecs.forEach(([cx, cz, rotY]) => {
    const chair = createWoodenChair(darkWoodMat, castShadows);
    chair.position.set(cx, 0, cz);
    chair.rotation.y = rotY;
    scene.add(chair);
  });

  // Right Side: Wingback Armchair & Mullioned Night Window
  const armchair = createWingbackArmchair(darkWoodMat);
  armchair.position.set(2.85, 0, -1.55);
  armchair.rotation.y = -0.68;
  scene.add(armchair);

  const windowGroup = createLodgeWindow(darkWoodMat);
  windowGroup.position.set(4.16, 1.98, -0.55);
  windowGroup.rotation.y = -Math.PI / 2;
  scene.add(windowGroup);

  return {
    fanRotor: rotorGroup,
    deskLampLight,
    sconceLights,
  };
}

function createMountedStagSkull(): THREE.Group {
  const g = new THREE.Group();
  const plaqueMat = new THREE.MeshStandardMaterial({ color: 0x1a0f08, roughness: 0.6 });
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xc2b39b, roughness: 0.84 });
  const darkHornMat = new THREE.MeshStandardMaterial({ color: 0x624834, roughness: 0.65 });

  const plaque = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.04, 12), plaqueMat);
  plaque.rotation.x = Math.PI / 2;
  g.add(plaque);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), boneMat);
  cranium.scale.set(0.85, 1.15, 0.95);
  cranium.position.set(0, 0.02, 0.08);
  g.add(cranium);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 10), boneMat);
  snout.rotation.x = Math.PI * 0.78;
  snout.position.set(0, -0.1, 0.14);
  g.add(snout);

  // Left & right branching antlers using TubeGeometry
  [-1, 1].forEach((side) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.06, 0.09, 0.07),
      new THREE.Vector3(side * 0.26, 0.2, 0.1),
      new THREE.Vector3(side * 0.44, 0.34, 0.07),
      new THREE.Vector3(side * 0.34, 0.46, 0.12),
    ]);
    const mainBeam = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.021, 7, false), darkHornMat);
    g.add(mainBeam);

    const tineA = new THREE.Mesh(new THREE.ConeGeometry(0.017, 0.16, 7), darkHornMat);
    tineA.position.set(side * 0.27, 0.31, 0.1);
    tineA.rotation.z = side * -0.45;
    const tineB = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.13, 7), darkHornMat);
    tineB.position.set(side * 0.42, 0.41, 0.09);
    tineB.rotation.z = side * -0.25;
    g.add(tineA, tineB);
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

  const backplate = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.025, 16), brassMat);
  backplate.rotation.x = Math.PI / 2;
  g.add(backplate);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.15, 10), brassMat);
  arm.rotation.x = Math.PI / 2;
  arm.position.set(0, 0.02, 0.075);
  g.add(arm);

  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.105, 0.15, 18, 1, true), shadeMat);
  shade.material.side = THREE.DoubleSide;
  shade.position.set(0, 0.07, 0.14);
  g.add(shade);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff3d4 })
  );
  bulb.position.set(0, 0.055, 0.14);
  g.add(bulb);

  const light = new THREE.PointLight(0xffa94d, 2.35, 5.2, 1.8);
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

  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.14, 18), brassMat);
  motor.position.y = -0.4;
  fanGroup.add(motor);

  const lightBowl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), glassMat);
  lightBowl.rotation.x = Math.PI;
  lightBowl.position.y = -0.47;
  fanGroup.add(lightBowl);

  const rotorGroup = new THREE.Group();
  rotorGroup.position.y = -0.39;
  for (let i = 0; i < 4; i++) {
    const bladeWrap = new THREE.Group();
    bladeWrap.rotation.y = (i * Math.PI) / 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.015, 0.14), bladeMat);
    blade.position.x = 0.48;
    blade.rotation.x = 0.14;
    bladeWrap.add(blade);
    rotorGroup.add(bladeWrap);
  }
  fanGroup.add(rotorGroup);

  return { fanGroup, rotorGroup };
}

function createFilingCabinet(): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x6c6e68, metalness: 0.38, roughness: 0.52 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xb6b8b0, metalness: 0.78, roughness: 0.28 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.38, 0.64), steelMat);
  body.position.y = 0.69;
  g.add(body);

  for (let i = 0; i < 4; i++) {
    const dy = 0.2 + i * 0.32;
    const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, 0.03), steelMat);
    drawer.position.set(0, dy, 0.32);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.025), trimMat);
    handle.position.set(0, dy + 0.02, 0.345);
    const label = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.045, 0.008),
      new THREE.MeshStandardMaterial({ color: 0xded5be, roughness: 0.85 })
    );
    label.position.set(0, dy + 0.07, 0.338);
    g.add(drawer, handle, label);
  }

  // Retro Oscillating Desk Fan on top of cabinet
  const fanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 16), trimMat);
  fanBase.position.set(-0.04, 1.4, 0.05);
  const fanNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.16, 10), trimMat);
  fanNeck.position.set(-0.04, 1.49, 0.04);
  const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 24), trimMat);
  fanRing.position.set(-0.04, 1.64, 0.08);
  fanRing.rotation.y = 0.35;
  const fanHub = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), trimMat);
  fanHub.position.set(-0.04, 1.64, 0.08);
  g.add(fanBase, fanNeck, fanRing, fanHub);

  return g;
}

function createInvestigationTable(
  woodMat: THREE.MeshStandardMaterial,
  dossierPageMat: THREE.MeshStandardMaterial,
  castShadows: boolean
): { tableGroup: THREE.Group; deskLampLight: THREE.PointLight } {
  const g = new THREE.Group();
  const topMat = new THREE.MeshStandardMaterial({ color: 0x472d1c, roughness: 0.48 });

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.075, 1.15), topMat);
  tableTop.position.y = 0.78;
  tableTop.castShadow = castShadows;
  tableTop.receiveShadow = castShadows;
  g.add(tableTop);

  // Apron frame
  const apron = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.08, 0.94), woodMat);
  apron.position.y = 0.71;
  g.add(apron);

  // Turned Wooden Legs (LatheGeometry)
  const legPoints = [
    new THREE.Vector2(0.035, 0),
    new THREE.Vector2(0.048, 0.14),
    new THREE.Vector2(0.032, 0.34),
    new THREE.Vector2(0.055, 0.56),
    new THREE.Vector2(0.045, 0.74),
  ];
  const legGeo = new THREE.LatheGeometry(legPoints, 12);
  [
    [-1.0, -0.44],
    [1.0, -0.44],
    [-1.0, 0.44],
    [1.0, 0.44],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(lx, 0, lz);
    leg.castShadow = castShadows;
    g.add(leg);
  });

  // Emerald Green & Brass Banker's Lamp
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc8963e, metalness: 0.88, roughness: 0.22 });
  const greenShadeMat = new THREE.MeshStandardMaterial({
    color: 0x0b6b38,
    roughness: 0.18,
    emissive: 0x093d20,
    emissiveIntensity: 0.95,
  });

  const lampGroup = new THREE.Group();
  lampGroup.position.set(0.46, 0.82, -0.14);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.03, 18), brassMat);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.32, 10), brassMat);
  lampStem.position.y = 0.16;
  lampStem.rotation.z = -0.16;
  const lampNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.12, 8), brassMat);
  lampNeck.position.set(0.04, 0.33, 0);
  lampNeck.rotation.z = 0.45;
  const lampHood = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.24, 18, 1, false, 0, Math.PI),
    greenShadeMat
  );
  lampHood.rotation.x = Math.PI / 2;
  lampHood.rotation.z = Math.PI / 2;
  lampHood.position.set(0.08, 0.35, 0);
  const lampGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffe4a8 })
  );
  lampGlow.position.set(0.08, 0.32, 0);
  lampGroup.add(lampBase, lampStem, lampNeck, lampHood, lampGlow);
  g.add(lampGroup);

  const deskLampLight = new THREE.PointLight(0xff9f3f, 2.4, 3.4, 1.5);
  deskLampLight.position.set(0.52, 1.12, -0.12);
  g.add(deskLampLight);

  // Stacked Case Folders on Left of Table
  const manilaColors = [0xc29e63, 0x9b7b48, 0xd0b782, 0x6b5135];
  for (let i = 0; i < 6; i++) {
    const f = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.018, 0.24),
      new THREE.MeshStandardMaterial({ color: manilaColors[i % manilaColors.length], roughness: 0.85 })
    );
    f.position.set(-0.62 + (i % 2) * 0.02, 0.83 + i * 0.02, -0.14);
    f.rotation.y = (i - 2.5) * 0.09;
    g.add(f);
  }

  // Open Dossier Pages at Center with printed content texture
  const openPageL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.01, 0.32), dossierPageMat);
  openPageL.position.set(-0.14, 0.825, 0.08);
  openPageL.rotation.y = 0.08;
  const openPageR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.01, 0.32), dossierPageMat);
  openPageR.position.set(0.11, 0.825, 0.09);
  openPageR.rotation.y = -0.05;
  g.add(openPageL, openPageR);

  // Vintage Office Telephone on Right of Table (Ivory shell + charcoal dial/cord)
  const phoneMat = new THREE.MeshStandardMaterial({ color: 0xc8bca4, roughness: 0.42 });
  const dialMat = new THREE.MeshStandardMaterial({ color: 0x221d1a, roughness: 0.5 });
  const phoneBase = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.065, 0.22), phoneMat);
  phoneBase.position.set(0.76, 0.85, 0.06);
  phoneBase.rotation.y = -0.35;
  const dialRing = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.015, 16), dialMat);
  dialRing.position.set(0.78, 0.888, 0.11);
  dialRing.rotation.x = 0.25;
  const handset = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.036, 0.24), phoneMat);
  handset.position.set(0.72, 0.9, 0.05);
  handset.rotation.y = -0.35;
  g.add(phoneBase, dialRing, handset);

  // Coffee Mugs
  const mugMat = new THREE.MeshStandardMaterial({ color: 0xd1c5b4, roughness: 0.38 });
  [
    [0.34, 0.16],
    [0.48, 0.24],
  ].forEach(([mx, mz]) => {
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.095, 14), mugMat);
    mug.position.set(mx, 0.865, mz);
    const coffee = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.01, 12),
      new THREE.MeshStandardMaterial({ color: 0x1d0f08, roughness: 0.2 })
    );
    coffee.position.set(mx, 0.91, mz);
    g.add(mug, coffee);
  });

  return { tableGroup: g, deskLampLight };
}

function createWoodenChair(woodMat: THREE.MeshStandardMaterial, castShadows: boolean): THREE.Group {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.44), woodMat);
  seat.position.y = 0.46;
  seat.castShadow = castShadows;
  g.add(seat);

  [
    [-0.19, -0.18],
    [0.19, -0.18],
    [-0.19, 0.18],
    [0.19, 0.18],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.46, 8), woodMat);
    leg.position.set(lx, 0.23, lz);
    g.add(leg);
  });

  [-0.19, 0.19].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.5, 0.035), woodMat);
    post.position.set(px, 0.71, -0.19);
    g.add(post);
  });

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.03), woodMat);
  topRail.position.set(0, 0.92, -0.19);
  const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 0.025), woodMat);
  midRail.position.set(0, 0.72, -0.19);
  g.add(topRail, midRail);

  return g;
}

function createWingbackArmchair(woodMat: THREE.MeshStandardMaterial): THREE.Group {
  const g = new THREE.Group();
  const fabricMat = new THREE.MeshStandardMaterial({ color: 0x263a35, roughness: 0.88 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.72), fabricMat);
  seat.position.y = 0.34;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.74, 0.18), fabricMat);
  back.position.set(0, 0.76, -0.28);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.68), fabricMat);
  armL.position.set(-0.34, 0.5, -0.02);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.68), fabricMat);
  armR.position.set(0.34, 0.5, -0.02);
  g.add(seat, back, armL, armR);

  [
    [-0.3, -0.28],
    [0.3, -0.28],
    [-0.3, 0.28],
    [0.3, 0.28],
  ].forEach(([lx, lz]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.24, 8), woodMat);
    foot.position.set(lx, 0.12, lz);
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
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), woodMat);
    bar.position.set(x, y, 0.02);
    g.add(bar);
  });

  return g;
}
