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

    const furMat = matStd(0xffffff, 0.03, 0.52, 0xfffdf8, 0.08);
    const creamMat = matStd(0xfff9ee, 0.03, 0.58, 0xfaf3e3, 0.08);
    const maneMat = matStd(0xfaf5eb, 0.05, 0.62, 0xf3ead8, 0.09);
    const maneShadeMat = matStd(0xeee5d2, 0.04, 0.68, 0xe8dec9, 0.06);
    const innerEarMat = matStd(0xf2a7b5, 0.05, 0.65);
    const noseMat = matStd(0x7c3b3e, 0.25, 0.32);
    const darkMat = matStd(0x1f1a17, 0.25, 0.35);
    const suitMat = matStd(0xffffff, 0.06, 0.34, 0xfffdf6, 0.12);
    const trimMat = matStd(0xfacc15, 0.45, 0.22, 0xd97706, 0.32);
    const shirtMat = matStd(0xffffff, 0.02, 0.42, 0xffffff, 0.1);
    const tieMat = matStd(0xf59e0b, 0.38, 0.24, 0xb45309, 0.26);
    const pocketMat = matStd(0xef4444, 0.08, 0.45, 0xb91c1c, 0.14);
    const shoeMat = matStd(0x171717, 0.55, 0.24);
    const whiskerMat = matStd(0xe2e8f0, 0.15, 0.35, 0xffffff, 0.1);

    parts.suitMat = suitMat;
    parts.trimMat = trimMat;
    parts.tieMat = tieMat;
    parts.pocketMat = pocketMat;

    // --- Smooth Sculpted Legs (pivoted at hip) ---
    function makeLeg(x) {
      const hip = new THREE.Group();
      hip.position.set(x, 0.92, 0);

      // Hip socket cap
      const hipCap = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), suitMat);
      hip.add(hipCap);

      // Tapered tailored thigh
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.142, 0.42, 16), suitMat);
      thigh.position.y = -0.21;
      thigh.castShadow = true;
      hip.add(thigh);

      // Knee rounding
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.138, 12, 10), suitMat);
      knee.position.y = -0.42;
      hip.add(knee);

      // Tapered calf / trouser leg
      const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.122, 0.36, 16), suitMat);
      calf.position.y = -0.6;
      calf.castShadow = true;
      hip.add(calf);

      // Gold tuxedo side stripe
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.74, 8), trimMat);
      stripe.position.set(x > 0 ? 0.142 : -0.142, -0.39, 0);
      hip.add(stripe);

      // Cuff rim
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.124, 0.016, 8, 16), trimMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.76;
      hip.add(cuff);

      // Sculpted luxury loafer shoe
      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(0, -0.84, 0.06);
      const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.12, 0.12, 14), shoeMat);
      heel.position.set(0, 0, -0.04);
      heel.castShadow = true;
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.122, 14, 10), shoeMat);
      toe.scale.set(0.96, 0.62, 1.55);
      toe.position.set(0, -0.015, 0.11);
      toe.castShadow = true;
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.38), matStd(0x451a03, 0.2, 0.5));
      sole.position.set(0, -0.065, 0.07);
      const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 6, 12), trimMat);
      buckle.scale.set(1.3, 0.6, 1);
      buckle.rotation.x = Math.PI / 2.6;
      buckle.position.set(0, 0.055, 0.09);
      shoeGroup.add(heel, toe, sole, buckle);
      hip.add(shoeGroup);

      return hip;
    }
    parts.leftLeg = makeLeg(-0.19);
    parts.rightLeg = makeLeg(0.19);
    root.add(parts.leftLeg, parts.rightLeg);

    // --- Smooth Sculpted Torso / Royal Tailored Blazer ---
    const torso = new THREE.Group();
    torso.position.y = 1.44;
    parts.torso = torso;
    root.add(torso);

    // Broad muscular chest tapering to tailored waist
    const upperBody = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.72, 22), suitMat);
    upperBody.scale.set(1.06, 1, 0.66);
    upperBody.position.y = 0.09;
    upperBody.castShadow = true;
    torso.add(upperBody);

    // Rounded shoulders & upper chest dome
    const chestDome = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 14), suitMat);
    chestDome.scale.set(1.05, 0.48, 0.64);
    chestDome.position.set(0, 0.42, 0);
    chestDome.castShadow = true;
    torso.add(chestDome);

    // Tailored blazer jacket skirt & hips
    const waistSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.36, 20), suitMat);
    waistSkirt.scale.set(1.04, 1, 0.68);
    waistSkirt.position.y = -0.36;
    waistSkirt.castShadow = true;
    torso.add(waistSkirt);

    // Gold belt rim
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 8, 24), trimMat);
    belt.scale.set(1.02, 0.68, 1);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = -0.2;
    torso.add(belt);

    // Neck cylinder
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.28, 16), furMat);
    neck.position.set(0, 0.56, 0.01);
    torso.add(neck);

    // Crisp V-front dress shirt
    const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.08, 0.6, 14), shirtMat);
    shirt.scale.set(0.95, 1, 0.45);
    shirt.position.set(0, 0.2, 0.23);
    torso.add(shirt);

    // Sculpted curved gold lapels
    [-1, 1].forEach((side) => {
      const lapel = new THREE.Mesh(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.065, 0.52, 6, 10) : new THREE.CylinderGeometry(0.065, 0.052, 0.58, 12), trimMat);
      lapel.scale.set(1.1, 1, 0.48);
      lapel.position.set(side * 0.175, 0.22, 0.245);
      lapel.rotation.z = side * 0.29;
      lapel.rotation.x = -0.14;
      torso.add(lapel);
    });

    // Sculpted 3D Royal Bow Tie
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 0.45, 0.265);
    const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), tieMat);
    bowKnot.scale.set(0.95, 0.85, 0.8);
    const bowWingL = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.14, 12), tieMat);
    bowWingL.rotation.z = -Math.PI / 2;
    bowWingL.scale.set(0.95, 1, 0.55);
    bowWingL.position.x = -0.078;
    const bowWingR = bowWingL.clone();
    bowWingR.rotation.z = Math.PI / 2;
    bowWingR.position.x = 0.078;
    bowGroup.add(bowKnot, bowWingL, bowWingR);
    torso.add(bowGroup);

    // Draped Cuban Gold Chain & Lion Medallion
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.028, 10, 24, Math.PI), trimMat);
    chain.position.set(0, 0.36, 0.255);
    chain.rotation.z = Math.PI;
    chain.rotation.x = -0.18;
    torso.add(chain);
    const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.032, 18), trimMat);
    medallion.rotation.x = Math.PI / 2;
    medallion.position.set(0, 0.14, 0.305);
    const medGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), pocketMat);
    medGem.position.set(0, 0.14, 0.326);
    torso.add(medallion, medGem);

    // Pocket square & rounded gold buttons
    const pocket = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.11, 4), pocketMat);
    pocket.position.set(0.24, 0.2, 0.255);
    pocket.rotation.z = -0.25;
    torso.add(pocket);
    const btn1 = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), trimMat);
    btn1.scale.set(1, 1, 0.5);
    btn1.position.set(0, -0.08, 0.255);
    const btn2 = btn1.clone();
    btn2.position.set(0, -0.25, 0.235);
    torso.add(btn1, btn2);

    // --- Curved Smooth Lion Tail (TubeGeometry along spline!) ---
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, -0.34, -0.22);
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.14, -0.24),
      new THREE.Vector3(0.04, -0.34, -0.44),
      new THREE.Vector3(0.12, -0.18, -0.58)
    ]);
    const tailTube = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 14, 0.036, 8, false), furMat);
    tailTube.castShadow = true;
    tailPivot.add(tailTube);
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.092, 12, 10), maneMat);
    tuft.scale.set(0.85, 1.35, 0.85);
    tuft.position.set(0.12, -0.15, -0.61);
    tuft.rotation.x = 0.5;
    tailPivot.add(tuft);
    parts.tail = tailPivot;
    torso.add(tailPivot);

    // --- Smooth Articulated Arms (pivoted at shoulder) ---
    function makeArm(x, isRight) {
      const sh = new THREE.Group();
      sh.position.set(x, 0.34, 0);

      // Smooth Shoulder deltoid cap blended with sleeve
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.144, 14, 12), suitMat);
      cap.position.y = 0.01;
      cap.castShadow = true;
      sh.add(cap);

      // Upper arm sleeve
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.122, 0.34, 14), suitMat);
      upper.position.y = -0.17;
      upper.castShadow = true;
      sh.add(upper);

      // Elbow joint
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10), suitMat);
      elbow.position.y = -0.34;
      sh.add(elbow);

      // Forearm sleeve
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.106, 0.28, 14), suitMat);
      forearm.position.y = -0.49;
      forearm.castShadow = true;
      sh.add(forearm);

      // Gold wristwatch / blazer cuff
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.02, 8, 16), trimMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.62;
      sh.add(cuff);

      // Rounded Lion Paw hand with thumb & gold ring
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.112, 14, 12), furMat);
      paw.scale.set(0.95, 1.12, 0.9);
      paw.position.set(0, -0.73, 0.02);
      sh.add(paw);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 6, 10), trimMat);
      ring.position.set(x > 0 ? 0.04 : -0.04, -0.77, 0.09);
      sh.add(ring);

      if (isRight) {
        const wAnchor = new THREE.Group();
        wAnchor.position.set(0.03, -0.74, 0.26);
        sh.add(wAnchor);
        parts.weaponAnchor = wAnchor;
      }
      return sh;
    }
    parts.leftArm = makeArm(-0.56, false);
    parts.rightArm = makeArm(0.56, true);
    torso.add(parts.leftArm, parts.rightArm);

    // --- Majestic Sculpted 3D White Lion Head ---
    const head = new THREE.Group();
    head.position.set(0, 0.88, 0.04);
    parts.head = head;
    torso.add(head);

    // Lush Organic Radial Mane (smooth layered fluffy locks — never spiky!)
    const maneCore = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), maneMat);
    maneCore.scale.set(1.08, 1.06, 0.84);
    maneCore.position.set(0, 0.02, -0.14);
    maneCore.castShadow = true;
    head.add(maneCore);

    const ringCount = 14;
    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * Math.PI * 2;
      const lock = new THREE.Mesh(
        new THREE.SphereGeometry(0.19 + (i % 2) * 0.035, 12, 10),
        i % 2 === 0 ? maneMat : maneShadeMat
      );
      lock.scale.set(0.92, 1.32, 0.82);
      const r = 0.34;
      lock.position.set(Math.sin(a) * r * 1.04, Math.cos(a) * r * 1.06 + 0.01, -0.09 + Math.cos(a) * 0.03);
      lock.rotation.z = -a;
      lock.castShadow = true;
      head.add(lock);
    }
    // Back fuller mane locks
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.2;
      const lock = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), i % 2 === 0 ? maneMat : maneShadeMat);
      lock.scale.set(0.85, 1.25, 0.85);
      lock.position.set(Math.sin(a) * 0.28, Math.cos(a) * 0.3 - 0.02, -0.26);
      lock.rotation.z = -a;
      head.add(lock);
    }
    // Royal chin beard tuft
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 12), maneMat);
    beard.position.set(0, -0.32, 0.14);
    beard.rotation.x = Math.PI - 0.22;
    head.add(beard);

    // Smooth sculpted cranium & face
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.305, 20, 16), furMat);
    cranium.scale.set(0.96, 1.02, 0.98);
    cranium.position.set(0, 0.03, 0.06);
    cranium.castShadow = true;
    head.add(cranium);

    // Sculpted cheekbones
    [-0.17, 0.17].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), furMat);
      cheek.position.set(cx, -0.02, 0.21);
      head.add(cheek);
    });

    // Rounded Lion Ears with inner pink shell
    [-0.24, 0.24].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), furMat);
      ear.scale.set(0.9, 1.05, 0.55);
      ear.position.set(ex, 0.29, 0.05);
      ear.rotation.z = ex > 0 ? -0.35 : 0.35;
      head.add(ear);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), innerEarMat);
      inner.scale.set(0.9, 1.0, 0.45);
      inner.position.set(ex, 0.285, 0.095);
      inner.rotation.z = ex > 0 ? -0.35 : 0.35;
      head.add(inner);
    });

    // Rounded Cream Snout & Puffy Whisker Pads
    const bridge = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), creamMat);
    bridge.scale.set(0.85, 0.72, 1.35);
    bridge.position.set(0, -0.02, 0.29);
    head.add(bridge);
    [-0.088, 0.088].forEach((px) => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.098, 12, 10), shirtMat);
      pad.scale.set(1.05, 0.85, 0.92);
      pad.position.set(px, -0.095, 0.325);
      head.add(pad);
    });
    // Lower jaw & confident chin
    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), creamMat);
    jaw.scale.set(1.1, 0.65, 1.15);
    jaw.position.set(0, -0.175, 0.29);
    head.add(jaw);

    // Sculpted lion nose with sheen
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), noseMat);
    nose.scale.set(1.22, 0.76, 0.88);
    nose.position.set(0, -0.025, 0.405);
    head.add(nose);

    // Confident smirk
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 6, 14, Math.PI), darkMat);
    mouth.rotation.x = Math.PI - 0.15;
    mouth.position.set(0, -0.125, 0.382);
    head.add(mouth);

    // Crisp 3D whiskers (3 per side!)
    [-1, 1].forEach((side) => {
      [-0.06, -0.095, -0.13].forEach((wy, idx) => {
        const whisk = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.003, 0.22, 6), whiskerMat);
        whisk.rotation.z = Math.PI / 2 + side * (0.14 - idx * 0.12);
        whisk.position.set(side * 0.2, wy, 0.355);
        head.add(whisk);
      });
    });

    // Expressive Glossy Amber-Gold Eyes & Confident Eyebrows
    [-0.118, 0.118].forEach((ex, i) => {
      const side = i === 0 ? -1 : 1;
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), matStd(0xfffbeb, 0.1, 0.2));
      sclera.position.set(ex, 0.092, 0.302);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), matStd(0xd97706, 0.3, 0.15, 0xb45309, 0.25));
      iris.position.set(ex, 0.092, 0.342);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), matStd(0x09090b, 0.5, 0.1));
      pupil.position.set(ex, 0.092, 0.365);
      const gleam = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), matStd(0xffffff, 0, 0.1, 0xffffff, 1));
      gleam.position.set(ex + 0.014, 0.108, 0.376);
      const brow = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.13, 8), maneShadeMat);
      brow.rotation.z = Math.PI / 2 - side * 0.18;
      brow.position.set(ex, 0.172, 0.312);
      head.add(sclera, iris, pupil, gleam, brow);
    });

    // --- Sleek Curved 3D Switchable Eyewear ---
    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, 0.092, 0.345);
    head.add(glassesGroup);

    function makeSpecs(frameColor, lensColor, emissive = 0x000000, metal = 0.55, opacity = 0.72) {
      const g = new THREE.Group();
      const fMat = matStd(frameColor, metal, 0.18, emissive, 0.24);
      const lMat = new THREE.MeshStandardMaterial({
        color: lensColor, metalness: 0.5, roughness: 0.08, transparent: true, opacity, emissive, emissiveIntensity: 0.25
      });
      [-0.128, 0.128].forEach((lx) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.013, 8, 22), fMat);
        rim.scale.set(1.12, 0.88, 1);
        rim.position.set(lx, 0, 0.018);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.088, 20), lMat);
        lens.scale.set(1.12, 0.88, 1);
        lens.position.set(lx, 0, 0.019);
        g.add(rim, lens);
      });
      // Aviator double nose bridge
      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 8), fMat);
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(0, 0.068, 0.022);
      const noseBridge = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.01, 6, 12, Math.PI), fMat);
      noseBridge.position.set(0, 0.005, 0.022);
      g.add(topBar, noseBridge);
      // Curved side temples
      [-0.232, 0.232].forEach((sx) => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.009, 0.28, 8), fMat);
        arm.rotation.x = Math.PI / 2;
        arm.position.set(sx, 0.032, -0.11);
        g.add(arm);
      });
      return g;
    }
    const specsMap = {
      gold_aviators: makeSpecs(0xfacc15, 0xb45309, 0x92400e, 0.55, 0.66),
      black_shades: makeSpecs(0x111827, 0x09090b, 0x000000, 0.35, 0.88),
      diamond_specs: makeSpecs(0xe0f2fe, 0x38bdf8, 0x0ea5e9, 0.55, 0.62)
    };
    Object.values(specsMap).forEach((m) => glassesGroup.add(m));

    // --- Ornate Sculpted 3D Headwear ---
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.34, 0.05);
    head.add(hatGroup);

    function makeCrown(color, gemColor, emissive) {
      const g = new THREE.Group();
      const m = matStd(color, 0.45, 0.2, emissive, 0.3);
      const gemMat = matStd(gemColor, 0.55, 0.08, gemColor, 0.5);
      const velvet = matStd(gemColor === 0x38bdf8 ? 0x0c4a6e : 0x7f1d1d, 0.1, 0.85);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.215, 0.13, 24), m);
      base.position.y = 0.06;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 8, 24), m);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.005;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), velvet);
      cap.position.y = 0.08;
      g.add(base, rim, cap);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.2, 8), m);
        spike.position.set(Math.sin(a) * 0.2, 0.21, Math.cos(a) * 0.2);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), m);
        orb.position.set(Math.sin(a) * 0.2, 0.315, Math.cos(a) * 0.2);
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), gemMat);
        gem.position.set(Math.sin(a) * 0.232, 0.072, Math.cos(a) * 0.232);
        g.add(spike, orb, gem);
      }
      const crossOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), gemMat);
      crossOrb.position.set(0, 0.31, 0);
      g.add(crossOrb);
      return g;
    }

    function makeCap(color, badgeColor) {
      const g = new THREE.Group();
      const cMat = matStd(color, 0.12, 0.48);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.285, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), cMat);
      dome.position.y = -0.01;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.03, 18, 1, false, -Math.PI * 0.45, Math.PI * 0.9), cMat);
      brim.position.set(0, 0.01, 0.2);
      brim.rotation.x = 0.12;
      const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 12), matStd(badgeColor, 0.48, 0.2, badgeColor, 0.28));
      badge.rotation.x = Math.PI / 2 - 0.3;
      badge.position.set(0, 0.13, 0.26);
      const topBtn = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), matStd(badgeColor, 0.48, 0.2));
      topBtn.position.set(0, 0.275, 0);
      g.add(dome, brim, badge, topBtn);
      return g;
    }

    const hatsMap = {
      gold_crown: makeCrown(0xfacc15, 0xef4444, 0xd97706),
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
      const wMat = matStd(colorHex, 0.45, 0.2, colorHex, 0.26);
      const accent = matStd(0x1f2937, 0.35, 0.35);
      const glow = matStd(0xfffbeb, 0.3, 0.1, colorHex, 0.9);
      if (type === 'gold_blaster') {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.075, 0.56, 12), wMat);
        body.rotation.x = Math.PI / 2;
        body.position.z = 0.22;
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 0.22, 10), accent);
        grip.position.set(0, -0.1, 0.02);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 10), glow);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.02, 0.52);
        g.add(body, grip, barrel);
      } else if (type === 'diamond_beam') {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.72, 12), wMat);
        body.rotation.x = Math.PI / 2;
        body.position.z = 0.28;
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 0), glow);
        core.position.set(0, 0.03, 0.48);
        const fin = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 14), accent);
        fin.position.set(0, 0.02, 0.24);
        g.add(body, core, fin);
      } else if (type === 'royal_bazooka') {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 1.05, 14), wMat);
        tube.rotation.x = Math.PI / 2;
        tube.position.set(0, 0.08, 0.26);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 16), accent);
        rim.position.set(0, 0.08, 0.78);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 12), glow);
        tip.rotation.x = Math.PI / 2;
        tip.position.set(0, 0.08, 0.84);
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
    truck: { name: 'Royal Truck', maxSpeed: 42, accel: 26, turn: 2.0, type: 'truck', seatY: 2.15, halfW: 1.48, halfL: 4.15, nitroColor: 0xfacc15, hasCockpit: true },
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
    } else if (type === 'truck') {
      const ivoryMat = matStd(0xfffdf6, 0.35, 0.24, 0xfaf3e3, 0.08);
      const chromeMat = matStd(0xe2e8f0, 0.72, 0.16);
      const leatherMat = matStd(0x231c16, 0.15, 0.65);
      const dashAccent = matStd(0x7c2d12, 0.25, 0.5);
      const redTrim = matStd(0xdc2626, 0.25, 0.35, 0x991b1b, 0.15);
      const furMat = matStd(0xffffff, 0.04, 0.5, 0xfffdf8, 0.08);

      // Undercarriage chassis frame & side fuel tanks
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.44, 8.2), blackMat);
      frame.position.set(0, 0.76, -0.1);
      frame.castShadow = true;
      tilt.add(frame);
      [-1.32, 1.32].forEach((tx) => {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.8, 12), chromeMat);
        tank.rotation.x = Math.PI / 2;
        tank.position.set(tx, 0.78, 0.55);
        tilt.add(tank);
        const step = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 1.45), goldMat);
        step.position.set(tx, 0.64, 1.45);
        tilt.add(step);
      });

      // Tall Royal Hood & Gold Grille (visible right over the dashboard in Steering View!)
      const hood = new THREE.Mesh(new THREE.BoxGeometry(2.48, 1.18, 2.3), ivoryMat);
      hood.position.set(0, 1.56, 2.75);
      hood.castShadow = true;
      tilt.add(hood);
      const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 2.32), goldMat);
      hoodStripe.position.set(0, 2.16, 2.75);
      tilt.add(hoodStripe);
      // Hood lion crest ornament!
      const hoodCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), goldMat);
      hoodCrest.position.set(0, 2.28, 3.72);
      tilt.add(hoodCrest);

      // Bold Gold Vertical Radiator Grille & Heavy Bullbar Bumper
      const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.98, 0.14), goldMat);
      grilleFrame.position.set(0, 1.52, 3.92);
      tilt.add(grilleFrame);
      for (let gx = -0.64; gx <= 0.65; gx += 0.255) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.84, 0.18), blackMat);
        bar.position.set(gx, 1.52, 3.94);
        tilt.add(bar);
      }
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.42, 0.42), goldMat);
      bumper.position.set(0, 0.86, 4.02);
      tilt.add(bumper);
      const bullbar = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.06, 8, 16, Math.PI), chromeMat);
      bullbar.position.set(0, 0.98, 4.18);
      tilt.add(bullbar);

      // Tall Royal Truck Cab (hollow upper windshield for real interior steering view!)
      const cabLower = new THREE.Mesh(new THREE.BoxGeometry(2.74, 1.15, 2.25), ivoryMat);
      cabLower.position.set(0, 1.55, 0.82);
      cabLower.castShadow = true;
      tilt.add(cabLower);
      const cabGoldBand = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.2, 2.28), goldMat);
      cabGoldBand.position.set(0, 1.72, 0.82);
      const cabRedBand = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.09, 2.29), redTrim);
      cabRedBand.position.set(0, 1.56, 0.82);
      tilt.add(cabGoldBand, cabRedBand);

      // Cab back wall & roof & sleek corner A-pillars
      const cabBack = new THREE.Mesh(new THREE.BoxGeometry(2.74, 1.38, 0.22), ivoryMat);
      cabBack.position.set(0, 2.75, -0.2);
      tilt.add(cabBack);
      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.22, 2.48), ivoryMat);
      cabRoof.position.set(0, 3.48, 0.86);
      cabRoof.castShadow = true;
      tilt.add(cabRoof);
      const roofVisor = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.16, 0.42), goldMat);
      roofVisor.position.set(0, 3.42, 2.02);
      roofVisor.rotation.x = 0.22;
      tilt.add(roofVisor);
      // Glowing roof marker lamps
      [-0.95, -0.45, 0, 0.45, 0.95].forEach((mx) => {
        const marker = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 8, 8),
          matStd(0xfef08a, 0.2, 0.1, 0xf59e0b, 1.8)
        );
        marker.position.set(mx, 3.6, 1.9);
        tilt.add(marker);
      });
      // Windshield A-pillars
      [-1.3, 1.3].forEach((px) => {
        const pillarF = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.38, 0.14), goldMat);
        pillarF.position.set(px, 2.76, 1.88);
        pillarF.rotation.x = -0.06;
        tilt.add(pillarF);
        // Side mirror arm + mirror housing
        const mArm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.56, 8), chromeMat);
        mArm.rotation.z = Math.PI / 2;
        mArm.position.set(px + (px > 0 ? 0.28 : -0.28), 2.78, 1.85);
        const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.24), blackMat);
        mirror.position.set(px + (px > 0 ? 0.54 : -0.54), 2.78, 1.85);
        const mirrorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.08), goldMat);
        mirrorTrim.position.set(px + (px > 0 ? 0.54 : -0.54), 2.78, 1.96);
        tilt.add(mArm, mirror, mirrorTrim);
      });

      // Exterior tinted windshield (hidden in Steering View so road ahead is 100% crystal clear!)
      const extWindshield = new THREE.Mesh(
        new THREE.PlaneGeometry(2.5, 1.24),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.1, transparent: true, opacity: 0.52, side: THREE.DoubleSide })
      );
      extWindshield.position.set(0, 2.76, 1.91);
      tilt.add(extWindshield);
      meta.extWindshield = extWindshield;

      // Side windows
      [-1.36, 1.36].forEach((sx) => {
        const sw = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.15), glassMat);
        sw.rotation.y = Math.PI / 2;
        sw.position.set(sx, 2.76, 0.85);
        tilt.add(sw);
      });

      // Twin tall vertical gold/chrome exhaust stacks behind cab!
      [-1.44, 1.44].forEach((ex) => {
        const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 3.1, 10), chromeMat);
        stack.position.set(ex, 2.45, -0.45);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.28, 10), goldMat);
        cap.position.set(ex, 4.02, -0.48);
        cap.rotation.x = -0.3;
        tilt.add(stack, cap);
      });

      // Flatbed Cargo Deck + Gold Side Rails + Luxury Gold & Diamond Cargo!
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.28, 4.4), new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 }));
      deck.position.set(0, 1.12, -2.5);
      deck.receiveShadow = true;
      tilt.add(deck);
      [-1.34, 1.34].forEach((rx) => {
        const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 4.36), ivoryMat);
        sideWall.position.set(rx, 1.56, -2.5);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 4.42), goldMat);
        rail.position.set(rx, 1.94, -2.5);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 4.42), redTrim);
        stripe.position.set(rx, 1.48, -2.5);
        tilt.add(sideWall, rail, stripe);
      });
      const tailGate = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.78, 0.14), ivoryMat);
      tailGate.position.set(0, 1.56, -4.68);
      const tailTrim = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 0.18), goldMat);
      tailTrim.position.set(0, 1.94, -4.68);
      tilt.add(tailGate, tailTrim);

      // Gold Bullion & Diamond Cargo Crates tied on the flatbed!
      const crate1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.2), goldMat);
      crate1.position.set(-0.55, 1.72, -2.0);
      crate1.castShadow = true;
      const crate2 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 1.1), matStd(0x38bdf8, 0.5, 0.15, 0x0284c7, 0.35));
      crate2.position.set(0.58, 1.66, -2.25);
      const crate3 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.75, 1.1), goldMat);
      crate3.position.set(0.0, 1.64, -3.55);
      tilt.add(crate1, crate2, crate3);

      // 6 Heavy-Duty Gold-Rimmed Wheels (2 front + 4 tandem rear!)
      [
        [-1.36, 0.62, 2.9], [1.36, 0.62, 2.9],
        [-1.38, 0.62, -1.75], [1.38, 0.62, -1.75],
        [-1.38, 0.62, -3.2], [1.38, 0.62, -3.2]
      ].forEach(([x, y, z]) => {
        const w = createWheel(0.62, 0.44, 0xfacc15);
        w.position.set(x, y, z);
        group.add(w);
        wheels.push(w);
      });
      meta.lights = addCarLights(tilt, 0.92, 3.96, -4.74, 1.15);

      // --- REAL 3D INTERIOR STEERING WHEEL COCKPIT ---
      const cockpit = new THREE.Group();
      tilt.add(cockpit);
      meta.cockpitGroup = cockpit;

      // Dashboard cowling (lowered so the ivory hood & gold crest shine clearly!)
      const dash = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.44, 0.76), leatherMat);
      dash.position.set(0, 1.94, 1.56);
      const dashTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.8), dashAccent);
      dashTop.position.set(0, 2.18, 1.56);
      const dashTrim = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.055, 0.06), goldMat);
      dashTrim.position.set(0, 2.14, 1.18);
      cockpit.add(dash, dashTop, dashTrim);

      // Glowing Gauge Cluster CanvasTexture (Speedometer + RPM + SHERU logo)
      const gCanvas = document.createElement('canvas');
      gCanvas.width = 512;
      gCanvas.height = 160;
      const gCtx = gCanvas.getContext('2d');
      gCtx.fillStyle = '#0f172a';
      gCtx.fillRect(0, 0, 512, 160);
      gCtx.strokeStyle = '#facc15';
      gCtx.lineWidth = 6;
      gCtx.strokeRect(6, 6, 500, 148);
      [120, 392].forEach((cx, idx) => {
        gCtx.strokeStyle = '#facc15';
        gCtx.lineWidth = 6;
        gCtx.beginPath();
        gCtx.arc(cx, 84, 52, Math.PI * 0.75, Math.PI * 2.25);
        gCtx.stroke();
        gCtx.strokeStyle = idx === 0 ? '#38bdf8' : '#f97316';
        gCtx.lineWidth = 7;
        gCtx.beginPath();
        gCtx.arc(cx, 84, 42, Math.PI * 0.8, Math.PI * (idx === 0 ? 1.55 : 1.75));
        gCtx.stroke();
        gCtx.fillStyle = '#fef08a';
        gCtx.font = 'bold 20px system-ui, sans-serif';
        gCtx.textAlign = 'center';
        gCtx.fillText(idx === 0 ? 'KM/H' : 'RPM', cx, 114);
      });
      gCtx.fillStyle = '#facc15';
      gCtx.font = '900 28px system-ui, sans-serif';
      gCtx.fillText('SHERU', 256, 76);
      gCtx.fillStyle = '#e0f2fe';
      gCtx.font = '700 20px system-ui, sans-serif';
      gCtx.fillText('ROYAL V8', 256, 110);
      const gaugeTex = new THREE.CanvasTexture(gCanvas);
      const gaugePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.92, 0.28),
        new THREE.MeshBasicMaterial({ map: gaugeTex })
      );
      gaugePlane.position.set(0, 2.31, 1.24);
      gaugePlane.rotation.y = Math.PI;
      gaugePlane.rotation.x = 0.16;
      cockpit.add(gaugePlane);

      // Cute dangling mini gold crown ornament from top windshield!
      const charmCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6), goldMat);
      charmCord.position.set(0, 3.24, 1.76);
      const charmCrown = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 0), goldMat);
      charmCrown.position.set(0, 3.09, 1.76);
      cockpit.add(charmCord, charmCrown);

      // Steering Column + Animated Rotating 3D Steering Wheel!
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.56, 12), blackMat);
      col.rotation.x = Math.PI / 2 - 0.34;
      col.position.set(0, 1.94, 1.22);
      cockpit.add(col);

      const steeringWheel = new THREE.Group();
      steeringWheel.position.set(0, 2.02, 0.96);
      steeringWheel.rotation.x = -0.34;
      const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.038, 12, 28), leatherMat);
      const goldAccentTop = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.048, 10, 14, Math.PI * 0.2), goldMat);
      goldAccentTop.rotation.z = Math.PI * 0.4;
      const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.06, 16), goldMat);
      wheelHub.rotation.x = Math.PI / 2;
      const spokeL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.038), goldMat);
      spokeL.position.x = -0.16;
      const spokeR = spokeL.clone();
      spokeR.position.x = 0.16;
      const spokeD = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.28, 0.038), goldMat);
      spokeD.position.y = -0.16;
      steeringWheel.add(wheelRim, goldAccentTop, wheelHub, spokeL, spokeR, spokeD);

      // Sheru Bhai's white lion paws cleanly gripping outside rim!
      [-0.325, 0.325].forEach((px) => {
        const paw = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), furMat);
        paw.scale.set(0.95, 1.08, 0.9);
        paw.position.set(px, 0.04, -0.04);
        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12), goldMat);
        cuff.position.set(px * 1.1, -0.05, -0.14);
        cuff.rotation.x = Math.PI / 2.6;
        const armStub = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.076, 0.34, 10), ivoryMat);
        armStub.position.set(px * 1.22, -0.12, -0.26);
        armStub.rotation.x = Math.PI / 2.4;
        armStub.rotation.z = px > 0 ? 0.26 : -0.26;
        steeringWheel.add(paw, cuff, armStub);
      });

      cockpit.add(steeringWheel);
      meta.steeringWheel = steeringWheel;
      // Camera anchor framed to show full steering wheel, lion paws, SHERU ROYAL V8 gauges, hood & mirrors!
      meta.cockpitAnchor = new THREE.Vector3(0, 2.64, 0.08);
      meta.cockpitLook = new THREE.Vector3(0, 1.98, 4.9);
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
      flame.position.set(0, 0.5, type === 'bike' ? -1.95 : type === 'truck' ? -5.55 : -3.25);
      flame.visible = false;
      tilt.add(flame);
      meta.flame = flame;
    }

    meta.wheels = wheels;
    return { group, meta };
  }

  function createNPC(shirtColor = 0x10b981, pantsColor = 0x1e293b) {
    const g = new THREE.Group();
    const skin = matStd(0xd9a077, 0.04, 0.68);
    const shirt = matStd(shirtColor, 0.08, 0.56);
    const pants = matStd(pantsColor, 0.05, 0.72);
    const hair = matStd(0x1f1914, 0.1, 0.7);
    const lLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.64, 10), pants);
    lLeg.position.set(-0.13, 0.34, 0);
    const rLeg = lLeg.clone();
    rLeg.position.x = 0.13;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.68, 12), shirt);
    body.scale.set(1, 1, 0.68);
    body.position.y = 0.96;
    body.castShadow = true;
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 8), shirt);
    shoulder.scale.set(1.06, 0.45, 0.66);
    shoulder.position.y = 1.27;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skin);
    head.position.y = 1.56;
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.228, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.54), hair);
    hairCap.position.y = 1.58;
    g.add(lLeg, rLeg, body, shoulder, head, hairCap);
    return { group: g, lLeg, rLeg };
  }

  window.SheruModels = { createSheruBhai, createVehicle, createNPC, VEHICLE_SPECS };
})();
