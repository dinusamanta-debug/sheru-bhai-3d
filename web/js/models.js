/* Procedural 3D Models: Sheru Bhai (White Lion Boss), Luxury Vehicles, Aircraft & NPCs */
(function () {
  const matStd = (color, metalness = 0.2, roughness = 0.45, emissive = 0x000000, emissiveIntensity = 0) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive, emissiveIntensity });

  const SUIT_PALETTES = {
    royal_gold: { suit: 0xfbf8f1, trim: 0xeab308, shirt: 0xffffff, tie: 0xd97706, pocket: 0xdc2626 },
    crimson: { suit: 0x261217, trim: 0xf59e0b, shirt: 0xfff8eb, tie: 0xb91c1c, pocket: 0xfbbf24 },
    diamond: { suit: 0xf0f9ff, trim: 0x38bdf8, shirt: 0xffffff, tie: 0xeab308, pocket: 0x0284c7 }
  };

  function createSheruBhai() {
    const root = new THREE.Group();
    const parts = {};

    const furMat = matStd(0xffffff, 0.02, 0.55, 0xfffdf8, 0.08);
    const maneMat = matStd(0xfffaf0, 0.04, 0.62, 0xfaf5e8, 0.08);
    const innerEarMat = matStd(0xf4b6c2, 0.05, 0.65);
    const noseMat = matStd(0x8b4545, 0.15, 0.4);
    const darkMat = matStd(0x1e1b18, 0.2, 0.4);
    const suitMat = matStd(0xffffff, 0.05, 0.38, 0xfffdf5, 0.12);
    const trimMat = matStd(0xfacc15, 0.42, 0.24, 0xd97706, 0.32);
    const shirtMat = matStd(0xffffff, 0.02, 0.45, 0xffffff, 0.1);
    const tieMat = matStd(0xf59e0b, 0.35, 0.26, 0xb45309, 0.25);
    const pocketMat = matStd(0xef4444, 0.08, 0.48, 0xb91c1c, 0.12);
    const shoeMat = matStd(0x1f2937, 0.4, 0.3);

    parts.suitMat = suitMat;
    parts.trimMat = trimMat;
    parts.tieMat = tieMat;
    parts.pocketMat = pocketMat;

    // Legs (pivoted at hip)
    function makeLeg(x) {
      const hip = new THREE.Group();
      hip.position.set(x, 0.88, 0);
      const trouser = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.76, 0.3), suitMat);
      trouser.position.y = -0.38;
      trouser.castShadow = true;
      hip.add(trouser);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.74, 0.06), trimMat);
      stripe.position.set(x > 0 ? 0.145 : -0.145, -0.38, 0);
      hip.add(stripe);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.42), shoeMat);
      shoe.position.set(0, -0.8, 0.07);
      shoe.castShadow = true;
      hip.add(shoe);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.06), trimMat);
      buckle.position.set(0, -0.74, 0.19);
      hip.add(buckle);
      return hip;
    }
    parts.leftLeg = makeLeg(-0.2);
    parts.rightLeg = makeLeg(0.2);
    root.add(parts.leftLeg, parts.rightLeg);

    // Torso / Tailored white-and-gold blazer
    const torso = new THREE.Group();
    torso.position.y = 1.42;
    parts.torso = torso;
    root.add(torso);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.0, 0.48), suitMat);
    chest.castShadow = true;
    torso.add(chest);

    // White shirt V front
    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.08), shirtMat);
    shirt.position.set(0, 0.2, 0.22);
    torso.add(shirt);

    // Gold lapels
    const lapelGeo = new THREE.BoxGeometry(0.16, 0.62, 0.09);
    const lapelL = new THREE.Mesh(lapelGeo, trimMat);
    lapelL.position.set(-0.21, 0.18, 0.225);
    lapelL.rotation.z = -0.24;
    const lapelR = new THREE.Mesh(lapelGeo, trimMat);
    lapelR.position.set(0.21, 0.18, 0.225);
    lapelR.rotation.z = 0.24;
    torso.add(lapelL, lapelR);

    // Gold bow tie
    const bowCenter = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.1), tieMat);
    bowCenter.position.set(0, 0.42, 0.26);
    const bowL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.07), tieMat);
    bowL.position.set(-0.085, 0.42, 0.255);
    bowL.rotation.z = 0.18;
    const bowR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.07), tieMat);
    bowR.position.set(0.085, 0.42, 0.255);
    bowR.rotation.z = -0.18;
    torso.add(bowCenter, bowL, bowR);

    // Gold chain necklace
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 8, 18, Math.PI), trimMat);
    chain.position.set(0, 0.34, 0.26);
    chain.rotation.z = Math.PI;
    torso.add(chain);
    const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 12), trimMat);
    medallion.rotation.x = Math.PI / 2;
    medallion.position.set(0, 0.11, 0.27);
    torso.add(medallion);

    // Pocket square & gold buttons
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.06), pocketMat);
    pocket.position.set(0.25, 0.16, 0.235);
    torso.add(pocket);
    const btn1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 8), trimMat);
    btn1.rotation.x = Math.PI / 2;
    btn1.position.set(0, -0.16, 0.245);
    const btn2 = btn1.clone();
    btn2.position.y = -0.32;
    torso.add(btn1, btn2);

    // Tail (white lion tail with gold-tinted tuft!)
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, -0.36, -0.25);
    const tailRod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.72, 6), furMat);
    tailRod.position.set(0, -0.22, -0.22);
    tailRod.rotation.x = 0.85;
    tailPivot.add(tailRod);
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), maneMat);
    tuft.position.set(0, -0.46, -0.48);
    tailPivot.add(tuft);
    parts.tail = tailPivot;
    torso.add(tailPivot);

    // Arms (pivoted at shoulder)
    function makeArm(x, isRight) {
      const sh = new THREE.Group();
      sh.position.set(x, 0.36, 0);
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.26), suitMat);
      sleeve.position.y = -0.28;
      sleeve.castShadow = true;
      sh.add(sleeve);
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 0.27), trimMat);
      cuff.position.y = -0.6;
      sh.add(cuff);
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), furMat);
      paw.position.set(0, -0.71, 0.02);
      sh.add(paw);
      if (isRight) {
        const wAnchor = new THREE.Group();
        wAnchor.position.set(0.02, -0.7, 0.14);
        sh.add(wAnchor);
        parts.weaponAnchor = wAnchor;
      }
      return sh;
    }
    parts.leftArm = makeArm(-0.56, false);
    parts.rightArm = makeArm(0.56, true);
    torso.add(parts.leftArm, parts.rightArm);

    // Royal White Lion Head
    const head = new THREE.Group();
    head.position.set(0, 0.86, 0.04);
    parts.head = head;
    torso.add(head);

    // Lush layered white mane
    const manePositions = [
      [0, 0.06, -0.14, 0.48],
      [-0.28, 0.12, -0.05, 0.32],
      [0.28, 0.12, -0.05, 0.32],
      [-0.26, -0.18, -0.04, 0.28],
      [0.26, -0.18, -0.04, 0.28],
      [0, 0.32, -0.04, 0.34],
      [0, -0.28, 0.02, 0.26],
      [-0.18, 0.3, -0.06, 0.26],
      [0.18, 0.3, -0.06, 0.26],
      [0, -0.04, -0.24, 0.38]
    ];
    manePositions.forEach(([x, y, z, r]) => {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), maneMat);
      puff.position.set(x, y, z);
      puff.scale.set(1.05, 1.0, 0.82);
      puff.castShadow = true;
      head.add(puff);
    });

    // Head base
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.5, 0.46), furMat);
    face.position.set(0, 0.02, 0.06);
    face.castShadow = true;
    head.add(face);

    // Ears
    [-0.24, 0.24].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), furMat);
      ear.position.set(ex, 0.28, 0.02);
      head.add(ear);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), innerEarMat);
      inner.position.set(ex, 0.28, 0.09);
      head.add(inner);
    });

    // Snout & nose & beard tuft
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.19, 0.22), shirtMat);
    snout.position.set(0, -0.08, 0.3);
    head.add(snout);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.08), noseMat);
    nose.position.set(0, -0.02, 0.4);
    head.add(nose);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.05), darkMat);
    mouth.position.set(0, -0.14, 0.39);
    head.add(mouth);

    // Eyes (visible behind tinted specs or when switching)
    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), matStd(0x1f2937, 0.4, 0.2));
      eye.position.set(ex, 0.08, 0.29);
      head.add(eye);
      const gleam = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), matStd(0xffffff, 0, 0.2, 0xffffff, 0.8));
      gleam.position.set(ex + 0.015, 0.095, 0.33);
      head.add(gleam);
    });

    // --- Switchable Eyewear ---
    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, 0.09, 0.33);
    head.add(glassesGroup);

    function makeSpecs(frameColor, lensColor, emissive = 0x000000, metal = 0.9, opacity = 0.86) {
      const g = new THREE.Group();
      const fMat = matStd(frameColor, metal, 0.18, emissive, 0.18);
      const lMat = new THREE.MeshStandardMaterial({
        color: lensColor, metalness: 0.7, roughness: 0.1, transparent: true, opacity, emissive, emissiveIntensity: 0.22
      });
      [-0.135, 0.135].forEach((lx) => {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.04), fMat);
        frame.position.x = lx;
        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.05), lMat);
        lens.position.set(lx, 0, 0.004);
        g.add(frame, lens);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.04), fMat);
      bridge.position.y = 0.02;
      g.add(bridge);
      // Side temples
      [-0.25, 0.25].forEach((sx) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.3), fMat);
        arm.position.set(sx, 0.02, -0.14);
        g.add(arm);
      });
      return g;
    }
    const specsMap = {
      gold_aviators: makeSpecs(0xfacc15, 0x92400e, 0x6b3a00, 0.95, 0.74),
      black_shades: makeSpecs(0x111827, 0x030712, 0x000000, 0.6, 0.92),
      diamond_specs: makeSpecs(0xe0f2fe, 0x38bdf8, 0x0ea5e9, 0.98, 0.68)
    };
    Object.values(specsMap).forEach((m) => glassesGroup.add(m));

    // --- Switchable Headwear ---
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.34, 0.02);
    head.add(hatGroup);

    function makeCrown(color, gemColor, emissive) {
      const g = new THREE.Group();
      const m = matStd(color, 0.95, 0.18, emissive, 0.22);
      const gemMat = matStd(gemColor, 0.85, 0.08, gemColor, 0.45);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.15, 12), m);
      base.position.y = 0.07;
      g.add(base);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 4), m);
        spike.position.set(Math.sin(a) * 0.2, 0.21, Math.cos(a) * 0.2);
        g.add(spike);
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), gemMat);
        gem.position.set(Math.sin(a) * 0.23, 0.08, Math.cos(a) * 0.23);
        g.add(gem);
      }
      return g;
    }

    function makeCap(color, badgeColor) {
      const g = new THREE.Group();
      const cMat = matStd(color, 0.12, 0.55);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), cMat);
      dome.position.y = 0.02;
      g.add(dome);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.26), cMat);
      brim.position.set(0, 0.04, 0.28);
      brim.rotation.x = 0.1;
      g.add(brim);
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.04), matStd(badgeColor, 0.9, 0.2, badgeColor, 0.2));
      badge.position.set(0, 0.16, 0.26);
      g.add(badge);
      return g;
    }

    const hatsMap = {
      gold_crown: makeCrown(0xfacc15, 0xef4444, 0x713f12),
      diamond_crown: makeCrown(0xe0f2fe, 0x38bdf8, 0x0284c7),
      black_cap: makeCap(0x111827, 0xfacc15),
      white_cap: makeCap(0xf8fafc, 0xeab308)
    };
    Object.values(hatsMap).forEach((m) => hatGroup.add(m));

    // --- Weapons ---
    let currentWeaponMesh = null;
    function setWeapon(type, colorHex) {
      if (currentWeaponMesh) {
        parts.weaponAnchor.remove(currentWeaponMesh);
        currentWeaponMesh = null;
      }
      if (!type || type === 'none') return;
      const g = new THREE.Group();
      const wMat = matStd(colorHex, 0.85, 0.2, colorHex, 0.18);
      const accent = matStd(0x111827, 0.4, 0.4);
      const glow = matStd(0xfffbeb, 0.3, 0.1, colorHex, 0.9);
      if (type === 'gold_blaster') {
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.56), wMat);
        body.position.z = 0.2;
        const grip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.12), accent);
        grip.position.set(0, -0.1, 0.02);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 8), glow);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.02, 0.5);
        g.add(body, grip, barrel);
      } else if (type === 'diamond_beam') {
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.72), wMat);
        body.position.z = 0.28;
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), glow);
        core.position.set(0, 0.03, 0.48);
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.36), accent);
        fin.position.set(0, 0.08, 0.24);
        g.add(body, core, fin);
      } else if (type === 'royal_bazooka') {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 1.05, 10), wMat);
        tube.rotation.x = Math.PI / 2;
        tube.position.set(0, 0.08, 0.26);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 6, 12), accent);
        rim.position.set(0, 0.08, 0.78);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 8), glow);
        tip.rotation.x = Math.PI / 2;
        tip.position.set(0, 0.08, 0.82);
        g.add(tube, rim, tip);
      }
      currentWeaponMesh = g;
      parts.weaponAnchor.add(g);
    }

    function applyStyle(style) {
      const pal = SUIT_PALETTES[style.suit] || SUIT_PALETTES.royal_gold;
      suitMat.color.setHex(pal.suit);
      trimMat.color.setHex(pal.trim);
      shirtMat.color.setHex(pal.shirt);
      tieMat.color.setHex(pal.tie);
      pocketMat.color.setHex(pal.pocket);
      Object.entries(specsMap).forEach(([k, m]) => { m.visible = k === style.specs; });
      Object.entries(hatsMap).forEach(([k, m]) => { m.visible = k === style.hat; });
      setWeapon(style.weapon, style.weaponColor);
    }

    applyStyle({
      suit: 'royal_gold',
      specs: 'gold_aviators',
      hat: 'gold_crown',
      weapon: 'gold_blaster',
      weaponColor: 0xfacc15
    });

    return { root, parts, applyStyle, setWeapon };
  }

  function createWheel(radius, width, rimColor = 0xfacc15) {
    const g = new THREE.Group();
    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, width, 16),
      matStd(0x18181b, 0.1, 0.88)
    );
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    g.add(tire);
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width + 0.03, 10),
      matStd(rimColor, 0.92, 0.18)
    );
    rim.rotation.z = Math.PI / 2;
    g.add(rim);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(width + 0.05, radius * 1.1, radius * 0.16), matStd(rimColor, 0.95, 0.18));
    g.add(spoke);
    return g;
  }

  function addCarLights(group, halfW, frontZ, rearZ, y) {
    const hlMat = matStd(0xfffbeb, 0.2, 0.1, 0xfef08a, 1.3);
    const tlMat = matStd(0xef4444, 0.2, 0.2, 0xdc2626, 1.1);
    const headlights = [];
    [-halfW, halfW].forEach((x) => {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.09), hlMat);
      h.position.set(x, y, frontZ);
      group.add(h);
      headlights.push(h);
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.09), tlMat);
      t.position.set(x, y, rearZ);
      group.add(t);
    });
    return { headlights, hlMat, tlMat };
  }

  const VEHICLE_SPECS = {
    hypercar: { name: 'Lion Hypercar', maxSpeed: 56, accel: 34, turn: 2.5, type: 'car', seatY: 0.72, halfW: 1.15, halfL: 2.55, nitroColor: 0xfacc15 },
    diamond_car: { name: 'Diamond Supercar', maxSpeed: 62, accel: 38, turn: 2.65, type: 'car', seatY: 0.7, halfW: 1.15, halfL: 2.5, nitroColor: 0x38bdf8 },
    suv: { name: 'Royal SUV', maxSpeed: 40, accel: 25, turn: 2.1, type: 'car', seatY: 1.1, halfW: 1.25, halfL: 2.65, nitroColor: 0xf97316 },
    formula: { name: 'Formula Gold', maxSpeed: 68, accel: 46, turn: 2.95, type: 'car', seatY: 0.52, halfW: 1.1, halfL: 2.6, nitroColor: 0xfef08a },
    bike: { name: 'Superbike', maxSpeed: 54, accel: 40, turn: 3.1, type: 'bike', seatY: 0.95, halfW: 0.6, halfL: 1.5, nitroColor: 0xf43f5e },
    heli: { name: 'Royal Helicopter', maxSpeed: 46, accel: 28, turn: 2.1, type: 'heli', seatY: 1.2, halfW: 1.8, halfL: 3.8, nitroColor: 0xfacc15 },
    jet: { name: 'Sheru Jet', maxSpeed: 88, accel: 44, turn: 2.2, type: 'jet', seatY: 1.1, halfW: 2.6, halfL: 4.5, nitroColor: 0x38bdf8 },
    police: { name: 'Police Cruiser', maxSpeed: 42, accel: 26, turn: 2.2, type: 'car', seatY: 0.85, halfW: 1.1, halfL: 2.45, nitroColor: 0x3b82f6 }
  };

  function createVehicle(type, customColor = null) {
    const group = new THREE.Group();
    const wheels = [];
    const meta = { rotors: [], lightbar: null, flame: null, bodyTilt: null, lights: null, spec: VEHICLE_SPECS[type] || VEHICLE_SPECS.hypercar };

    const tilt = new THREE.Group();
    group.add(tilt);
    meta.bodyTilt = tilt;

    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.55, roughness: 0.12, transparent: true, opacity: 0.82 });
    const goldMat = matStd(0xfacc15, 0.42, 0.22, 0xd97706, 0.3);
    const blackMat = matStd(0x1f2937, 0.35, 0.35);

    if (type === 'hypercar' || type === 'diamond_car') {
      const isDiamond = type === 'diamond_car';
      const primary = isDiamond ? matStd(0xf0f9ff, 0.88, 0.1, 0x0284c7, 0.15) : matStd(0xfafaf9, 0.68, 0.18);
      const accent = isDiamond ? matStd(0x38bdf8, 0.95, 0.08, 0x0ea5e9, 0.45) : goldMat;

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.6, 4.9), primary);
      chassis.position.y = 0.62;
      chassis.castShadow = true;
      tilt.add(chassis);

      // Center racing stripe
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.63, 4.92), isDiamond ? accent : blackMat);
      stripe.position.y = 0.62;
      tilt.add(stripe);
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.64, 4.94), goldMat);
      pin.position.y = 0.62;
      tilt.add(pin);

      // Cabin
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.52, 2.2), glassMat);
      cabin.position.set(0, 1.12, -0.15);
      cabin.castShadow = true;
      tilt.add(cabin);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 1.5), accent);
      roof.position.set(0, 1.4, -0.2);
      tilt.add(roof);

      // Front splitter & Rear GT Wing
      const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.1, 0.55), accent);
      splitter.position.set(0, 0.34, 2.42);
      tilt.add(splitter);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.08, 0.52), accent);
      wing.position.set(0, 1.32, -2.28);
      tilt.add(wing);
      [-0.7, 0.7].forEach((sx) => {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.2), blackMat);
        strut.position.set(sx, 1.05, -2.25);
        tilt.add(strut);
      });

      [[-1.12, 0.4, 1.48], [1.12, 0.4, 1.48], [-1.12, 0.4, -1.48], [1.12, 0.4, -1.48]].forEach(([x, y, z]) => {
        const w = createWheel(0.42, 0.36, isDiamond ? 0x38bdf8 : 0xfacc15);
        w.position.set(x, y, z);
        group.add(w);
        wheels.push(w);
      });
      meta.lights = addCarLights(tilt, 0.78, 2.46, -2.46, 0.64);
    } else if (type === 'suv') {
      const bodyMat = matStd(0x18181b, 0.72, 0.22);
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.34, 1.1, 4.9), bodyMat);
      body.position.y = 1.02;
      body.castShadow = true;
      tilt.add(body);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.92, 3.3), bodyMat);
      cab.position.set(0, 1.98, -0.45);
      cab.castShadow = true;
      tilt.add(cab);
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.62, 2.9), glassMat);
      win.position.set(0, 1.98, -0.42);
      tilt.add(win);
      // Gold grille & trim strips
      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.52, 0.14), goldMat);
      grille.position.set(0, 1.05, 2.45);
      tilt.add(grille);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.12, 4.92), goldMat);
      trim.position.y = 0.78;
      tilt.add(trim);
      const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.24, 14), goldMat);
      spare.rotation.x = Math.PI / 2;
      spare.position.set(0, 1.48, -2.55);
      tilt.add(spare);
      [[-1.22, 0.54, 1.56], [1.22, 0.54, 1.56], [-1.22, 0.54, -1.56], [1.22, 0.54, -1.56]].forEach(([x, y, z]) => {
        const w = createWheel(0.54, 0.42, 0xfacc15);
        w.position.set(x, y, z);
        group.add(w);
        wheels.push(w);
      });
      meta.lights = addCarLights(tilt, 0.88, 2.46, -2.46, 1.06);
    } else if (type === 'formula') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.48, 4.8), goldMat);
      body.position.set(0, 0.48, 0.05);
      body.castShadow = true;
      tilt.add(body);
      const sidePods = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 2.2), matStd(0x111827, 0.6, 0.25));
      sidePods.position.set(0, 0.42, -0.3);
      tilt.add(sidePods);
      const fWing = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 0.52), goldMat);
      fWing.position.set(0, 0.24, 2.45);
      const rWing = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.58), goldMat);
      rWing.position.set(0, 1.06, -2.25);
      const rFin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.8), matStd(0xffffff, 0.5, 0.2));
      rFin.position.set(0, 0.86, -1.7);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 14, Math.PI), blackMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.set(0, 0.84, 0.2);
      tilt.add(fWing, rWing, rFin, halo);
      [[-1.12, 0.42, 1.65], [1.12, 0.42, 1.65], [-1.16, 0.46, -1.6], [1.16, 0.46, -1.6]].forEach(([x, y, z], i) => {
        const w = createWheel(i < 2 ? 0.42 : 0.46, i < 2 ? 0.38 : 0.5, 0xfffbeb);
        w.position.set(x, y, z);
        group.add(w);
        wheels.push(w);
      });
      meta.lights = addCarLights(tilt, 0.4, 2.45, -2.4, 0.52);
    } else if (type === 'bike') {
      const paint = matStd(0xdc2626, 0.75, 0.2);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 2.15), paint);
      frame.position.set(0, 0.8, 0);
      frame.castShadow = true;
      tilt.add(frame);
      const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.52, 0.88), goldMat);
      fairing.position.set(0, 1.04, 0.68);
      fairing.rotation.x = 0.25;
      tilt.add(fairing);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.9), blackMat);
      seat.position.set(0, 1.12, -0.35);
      tilt.add(seat);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 0.08), goldMat);
      bar.position.set(0, 1.32, 0.72);
      tilt.add(bar);
      [[0, 0.44, 1.02], [0, 0.44, -1.02]].forEach(([x, y, z]) => {
        const w = createWheel(0.44, 0.24, 0xfacc15);
        w.position.set(x, y, z);
        tilt.add(w);
        wheels.push(w);
      });
      meta.lights = addCarLights(tilt, 0.1, 1.15, -1.12, 1.02);
    } else if (type === 'heli') {
      const bodyMat = matStd(0xfafaf9, 0.55, 0.22);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.55, 3.8), bodyMat);
      cabin.position.set(0, 1.45, 0.4);
      cabin.castShadow = true;
      tilt.add(cabin);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(1.08, 12, 10), glassMat);
      nose.scale.set(1.0, 0.72, 1.0);
      nose.position.set(0, 1.38, 2.0);
      tilt.add(nose);
      const goldBand = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.26, 3.86), goldMat);
      goldBand.position.set(0, 1.1, 0.4);
      tilt.add(goldBand);
      const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.52, 4.4), bodyMat);
      tailBoom.position.set(0, 1.68, -3.2);
      tilt.add(tailBoom);
      const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.45, 0.85), goldMat);
      tailFin.position.set(0, 2.1, -5.2);
      tilt.add(tailFin);
      // Skids
      [-1.05, 1.05].forEach((sx) => {
        const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.8, 8), blackMat);
        skid.rotation.x = Math.PI / 2;
        skid.position.set(sx, 0.14, 0.4);
        tilt.add(skid);
        const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.65, 0.1), blackMat);
        leg1.position.set(sx, 0.46, 1.1);
        const leg2 = leg1.clone();
        leg2.position.z = -0.5;
        tilt.add(leg1, leg2);
      });
      // Main rotor
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.65, 8), goldMat);
      mast.position.set(0, 2.52, 0.25);
      tilt.add(mast);
      const rotor = new THREE.Group();
      rotor.position.set(0, 2.86, 0.25);
      const blade1 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.06, 0.36), blackMat);
      const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 9.6), blackMat);
      const tip1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.07, 0.38), goldMat);
      tip1.position.x = 4.5;
      const tip2 = tip1.clone();
      tip2.position.x = -4.5;
      rotor.add(blade1, blade2, tip1, tip2);
      tilt.add(rotor);
      meta.rotors.push({ obj: rotor, axis: 'y', speed: 18 });
      // Tail rotor
      const tRotor = new THREE.Group();
      tRotor.position.set(0.18, 2.38, -5.3);
      tRotor.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.16), goldMat));
      tilt.add(tRotor);
      meta.rotors.push({ obj: tRotor, axis: 'x', speed: 24 });
    } else if (type === 'jet') {
      const bodyMat = matStd(0xfafaf9, 0.72, 0.16);
      const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.78, 6.8, 12), bodyMat);
      fuse.rotation.x = Math.PI / 2;
      fuse.position.set(0, 1.15, 0);
      fuse.castShadow = true;
      tilt.add(fuse);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.8, 12), goldMat);
      nose.rotation.x = Math.PI / 2;
      nose.position.set(0, 1.15, 4.8);
      tilt.add(nose);
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), glassMat);
      canopy.scale.set(0.9, 0.65, 2.1);
      canopy.position.set(0, 1.68, 1.6);
      tilt.add(canopy);
      const wings = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 2.4), bodyMat);
      wings.position.set(0, 1.05, -0.4);
      tilt.add(wings);
      const wGold = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.14, 0.42), goldMat);
      wGold.position.set(0, 1.06, -1.25);
      tilt.add(wGold);
      [-1.0, 1.0].forEach((tx) => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.65, 1.5), goldMat);
        fin.position.set(tx, 1.8, -2.55);
        fin.rotation.z = tx > 0 ? -0.25 : 0.25;
        tilt.add(fin);
      });
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 0.9, 10), blackMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(0, 1.15, -3.7);
      tilt.add(nozzle);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.46, 3.4, 10),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 })
      );
      flame.rotation.x = -Math.PI / 2;
      flame.position.set(0, 1.15, -5.6);
      tilt.add(flame);
      meta.flame = flame;
    } else if (type === 'police') {
      const whiteMat = matStd(0xf8fafc, 0.5, 0.28);
      const navyMat = matStd(0x1e3a8a, 0.55, 0.26);
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.72, 4.7), navyMat);
      chassis.position.y = 0.72;
      chassis.castShadow = true;
      tilt.add(chassis);
      const doorBand = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.6, 2.0), whiteMat);
      doorBand.position.y = 0.74;
      tilt.add(doorBand);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.62, 2.3), whiteMat);
      cab.position.set(0, 1.38, -0.1);
      tilt.add(cab);
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.44, 1.96), glassMat);
      win.position.set(0, 1.38, -0.1);
      tilt.add(win);
      // Lightbar
      const barGroup = new THREE.Group();
      barGroup.position.set(0, 1.78, 0.05);
      const rMat = matStd(0xef4444, 0.2, 0.2, 0xef4444, 1.8);
      const bMat = matStd(0x3b82f6, 0.2, 0.2, 0x3b82f6, 1.8);
      const rL = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.18, 0.26), rMat);
      rL.position.x = -0.34;
      const bL = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.18, 0.26), bMat);
      bL.position.x = 0.34;
      barGroup.add(rL, bL);
      tilt.add(barGroup);
      meta.lightbar = { rMat, bMat };
      [[-1.08, 0.38, 1.44], [1.08, 0.38, 1.44], [-1.08, 0.38, -1.44], [1.08, 0.38, -1.44]].forEach(([x, y, z]) => {
        const w = createWheel(0.38, 0.32, 0xcbd5e1);
        w.position.set(x, y, z);
        group.add(w);
        wheels.push(w);
      });
      meta.lights = addCarLights(tilt, 0.72, 2.36, -2.36, 0.72);
    } else {
      // NPC colorful city car
      const paintHex = customColor || 0xef4444;
      const pMat = matStd(paintHex, 0.5, 0.32);
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.68, 4.3), pMat);
      chassis.position.y = 0.68;
      chassis.castShadow = true;
      tilt.add(chassis);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.58, 2.1), pMat);
      cab.position.set(0, 1.28, -0.1);
      tilt.add(cab);
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.4, 1.75), glassMat);
      win.position.set(0, 1.28, -0.1);
      tilt.add(win);
      [[-1.02, 0.36, 1.32], [1.02, 0.36, 1.32], [-1.02, 0.36, -1.32], [1.02, 0.36, -1.32]].forEach(([x, y, z]) => {
        const w = createWheel(0.36, 0.28, 0xe2e8f0);
        w.position.set(x, y, z);
        group.add(w);
        wheels.push(w);
      });
      meta.lights = addCarLights(tilt, 0.66, 2.16, -2.16, 0.68);
    }

    // Nitro exhaust glow cone for land vehicles
    if (type !== 'heli' && type !== 'jet' && type !== 'npc' && type !== 'police') {
      const fCol = meta.spec.nitroColor || 0xfacc15;
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 1.8, 8),
        new THREE.MeshBasicMaterial({ color: fCol, transparent: true, opacity: 0.85 })
      );
      flame.rotation.x = -Math.PI / 2;
      flame.position.set(0, 0.5, type === 'bike' ? -1.95 : -3.25);
      flame.visible = false;
      tilt.add(flame);
      meta.flame = flame;
    }

    meta.wheels = wheels;
    return { group, meta };
  }

  function createNPC(shirtColor = 0x10b981, pantsColor = 0x1e293b) {
    const g = new THREE.Group();
    const skin = matStd(0xd9a077, 0.05, 0.72);
    const shirt = matStd(shirtColor, 0.08, 0.6);
    const pants = matStd(pantsColor, 0.05, 0.75);
    const lLeg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.65, 0.22), pants);
    lLeg.position.set(-0.14, 0.33, 0);
    const rLeg = lLeg.clone();
    rLeg.position.x = 0.14;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.32), shirt);
    body.position.y = 0.96;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), skin);
    head.position.y = 1.54;
    g.add(lLeg, rLeg, body, head);
    return { group: g, lLeg, rLeg };
  }

  window.SheruModels = { createSheruBhai, createVehicle, createNPC, VEHICLE_SPECS };
})();
