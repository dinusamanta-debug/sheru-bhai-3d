/* Procedural 3D Models: Sheru Bhai (White Lion Boss), Luxury Vehicles, Aircraft & NPCs */
(function () {
  const matStd = (color, metalness = 0.2, roughness = 0.45, emissive = 0x000000, emissiveIntensity = 0) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive, emissiveIntensity });

  const SUIT_PALETTES = {
    original: { blazerTint: 0xffffff, usePrint: true, pants: 0x7e7b70, shirt: 0x161618, chain: 0xd4d4d8 },
    royal_gold: { blazerTint: 0xfbf8f1, usePrint: false, pants: 0xf8f4ea, shirt: 0x1e1b18, chain: 0xfacc15 },
    crimson: { blazerTint: 0x6b1d2b, usePrint: false, pants: 0x1f191a, shirt: 0x161618, chain: 0xf59e0b },
    diamond: { blazerTint: 0xe0f2fe, usePrint: false, pants: 0x334155, shirt: 0x0f172a, chain: 0x38bdf8 }
  };

  function makeDataTex(dataUrl, repeatX = 1, repeatY = 1) {
    const img = new Image();
    const tex = new THREE.Texture(img);
    tex.wrapS = repeatX > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.encoding = THREE.sRGBEncoding || THREE.LinearSRGBColorSpace;
    img.onload = () => { tex.needsUpdate = true; };
    img.src = dataUrl;
    if (img.complete && img.naturalWidth > 0) tex.needsUpdate = true;
    return tex;
  }

  // Shared soft radial contact drop-shadow texture so characters & vehicles feel firmly grounded
  let _shadowTex = null;
  function getShadowTex() {
    if (_shadowTex) return _shadowTex;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    g.addColorStop(0, 'rgba(0,0,0,0.52)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    _shadowTex = new THREE.CanvasTexture(c);
    return _shadowTex;
  }

  function makeShadowBlob(radiusX, radiusZ, opacity = 0.52) {
    const mat = new THREE.MeshBasicMaterial({
      map: getShadowTex(),
      transparent: true,
      opacity,
      depthWrite: false
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.03;
    return m;
  }

  function createSheruBhai() {
    const root = new THREE.Group();
    const parts = {};
    const tx = window.BOY_TEXTURES || {};
    root.add(makeShadowBlob(0.72, 0.62, 0.52));

    const faceTex = tx.face ? makeDataTex(tx.face, 1, 1) : null;
    const shirtTex = tx.shirt ? makeDataTex(tx.shirt, 1, 1) : null;
    const blazerTex = tx.blazer ? makeDataTex(tx.blazer, 1.5, 1.5) : null;
    const blazerArmTex = tx.blazer ? makeDataTex(tx.blazer, 1, 1) : null;

    // Warm light-olive skin tone matched smoothly with portrait face texture
    const skinMat = matStd(0xe8a074, 0.01, 0.56, 0xffe4d0, 0.08);
    const earInnerMat = matStd(0xcf8058, 0.02, 0.65);
    const hairMat = matStd(0x1b1614, 0.14, 0.52);
    const hairHiMat = matStd(0x2d231e, 0.18, 0.48);

    const blazerMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: blazerTex,
      metalness: 0.04,
      roughness: 0.62,
      emissive: 0xf4f1ea,
      emissiveIntensity: 0.05
    });
    const blazerArmMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: blazerArmTex,
      metalness: 0.04,
      roughness: 0.62,
      emissive: 0xf4f1ea,
      emissiveIntensity: 0.05
    });
    const cuffInnerMat = matStd(0xebe7df, 0.02, 0.72);
    const shirtBaseMat = matStd(0x161618, 0.03, 0.72);
    const shirtGraphicMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: shirtTex,
      metalness: 0.02,
      roughness: 0.68
    });
    const chainMat = matStd(0xd4d4d8, 0.72, 0.22, 0xa1a1aa, 0.16);
    const beltMat = matStd(0x1b1918, 0.25, 0.45);
    const buckleMat = matStd(0x52525b, 0.7, 0.25);
    const pantsMat = matStd(0x7e7b70, 0.08, 0.62);
    const shoeMat = matStd(0x4f2e1c, 0.25, 0.36);
    const soleMat = matStd(0x1c1917, 0.1, 0.78);

    parts.suitMat = blazerMat;
    parts.trimMat = chainMat;
    parts.tieMat = chainMat;
    parts.pocketMat = shoeMat;

    // --- Smooth Tapered Olive-Grey Chinos & Dark Brown Shoes ---
    function makeLeg(x) {
      const hip = new THREE.Group();
      hip.position.set(x, 0.88, 0);

      const hipCap = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), pantsMat);
      hip.add(hipCap);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.122, 0.4, 16), pantsMat);
      thigh.position.y = -0.2;
      thigh.castShadow = true;
      hip.add(thigh);

      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10), pantsMat);
      knee.position.y = -0.4;
      hip.add(knee);

      const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.102, 0.36, 16), pantsMat);
      calf.position.y = -0.58;
      calf.castShadow = true;
      hip.add(calf);

      // Subtle hem cuff
      const hem = new THREE.Mesh(new THREE.TorusGeometry(0.103, 0.012, 8, 16), pantsMat);
      hem.rotation.x = Math.PI / 2;
      hem.position.y = -0.75;
      hip.add(hem);

      // Dark brown leather lace-up shoes (matching photo!)
      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(0, -0.82, 0.05);
      const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.105, 0.11, 14), shoeMat);
      heel.position.set(0, 0, -0.04);
      heel.castShadow = true;
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.108, 14, 10), shoeMat);
      toe.scale.set(0.96, 0.62, 1.48);
      toe.position.set(0, -0.012, 0.095);
      toe.castShadow = true;
      const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.108, 0.032, 14), soleMat);
      sole.scale.set(1.0, 1, 1.65);
      sole.position.set(0, -0.056, 0.06);
      const lace = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.025, 0.09), soleMat);
      lace.position.set(0, 0.048, 0.06);
      shoeGroup.add(heel, toe, sole, lace);
      hip.add(shoeGroup);

      return hip;
    }
    parts.leftLeg = makeLeg(-0.165);
    parts.rightLeg = makeLeg(0.165);
    root.add(parts.leftLeg, parts.rightLeg);

    // --- Sculpted Torso: Black NEVER GIVE UP Tee + Open Printed Blazer ---
    const torso = new THREE.Group();
    torso.position.y = 1.3;
    parts.torso = torso;
    root.add(torso);

    // Lower hips / belt base
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.31, 0.24, 18), pantsMat);
    pelvis.scale.set(1.04, 1, 0.7);
    pelvis.position.y = -0.34;
    pelvis.castShadow = true;
    torso.add(pelvis);

    // Black leather belt & dark rectangular buckle
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.292, 0.292, 0.075, 20), beltMat);
    belt.scale.set(1.04, 1, 0.72);
    belt.position.y = -0.24;
    torso.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.082, 0.04), buckleMat);
    buckle.position.set(0, -0.24, 0.215);
    torso.add(buckle);

    // Inner Black T-shirt body
    const teeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.68, 20), shirtBaseMat);
    teeBody.scale.set(1.04, 1, 0.68);
    teeBody.position.y = 0.06;
    teeBody.castShadow = true;
    torso.add(teeBody);

    // Crisp wide front chest graphic panel: FULL NEVER GIVE UP visible!
    const teeFront = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.46),
      shirtGraphicMat
    );
    teeFront.position.set(0, 0.08, 0.236);
    torso.add(teeFront);

    // Thin silver chain necklace draped over the black tee
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.013, 8, 24, Math.PI), chainMat);
    chain.position.set(0, 0.31, 0.205);
    chain.rotation.z = Math.PI;
    chain.rotation.x = -0.22;
    torso.add(chain);

    // Open Vintage Sketch-Print Blazer Jacket (back + wide-open left/right flaps + lapels!)
    const blazerBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.355, 0.33, 0.74, 20, 1, false, Math.PI * 0.42, Math.PI * 1.16),
      blazerMat
    );
    blazerBack.scale.set(1.08, 1, 0.76);
    blazerBack.position.y = 0.05;
    blazerBack.castShadow = true;
    torso.add(blazerBack);

    // Flanked cleanly outward so the entire NEVER GIVE UP graphic shines!
    [-1, 1].forEach((side) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.74, 0.28), blazerMat);
      panel.position.set(side * 0.318, 0.05, 0.09);
      panel.rotation.y = side * -0.18;
      panel.castShadow = true;
      torso.add(panel);

      // Clean outer folded blazer lapel framing the tee without touching lettering
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.048), blazerMat);
      lapel.position.set(side * 0.268, 0.21, 0.236);
      lapel.rotation.z = side * -0.1;
      lapel.rotation.y = side * 0.22;
      torso.add(lapel);
    });

    // Rounded blazer shoulder bridge & neck collar
    const shBridge = new THREE.Mesh(new THREE.SphereGeometry(0.355, 18, 12), blazerMat);
    shBridge.scale.set(1.08, 0.38, 0.72);
    shBridge.position.set(0, 0.38, -0.02);
    shBridge.castShadow = true;
    torso.add(shBridge);

    // Skin neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.15, 0.22, 16), skinMat);
    neck.position.set(0, 0.47, 0.01);
    torso.add(neck);

    // Invisible dummy tail anchor so existing walk/idle code stays error-free
    const tailPivot = new THREE.Group();
    parts.tail = tailPivot;
    torso.add(tailPivot);

    // --- Smooth Articulated Arms with Rolled-Up Printed Blazer Cuffs ---
    function makeArm(x, isRight) {
      const sh = new THREE.Group();
      sh.position.set(x, 0.34, 0);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.122, 14, 12), blazerArmMat);
      cap.castShadow = true;
      sh.add(cap);

      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.102, 0.3, 14), blazerArmMat);
      upper.position.y = -0.15;
      upper.castShadow = true;
      sh.add(upper);

      // Rolled-up light sleeve cuff (exact photo vibe!)
      const cuffRoll = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.026, 8, 16), cuffInnerMat);
      cuffRoll.rotation.x = Math.PI / 2;
      cuffRoll.position.y = -0.3;
      sh.add(cuffRoll);

      // Exposed warm skin forearm
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.078, 0.26, 14), skinMat);
      forearm.position.y = -0.44;
      forearm.castShadow = true;
      sh.add(forearm);

      // Cute sculpted boy hand
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), skinMat);
      hand.scale.set(0.9, 1.12, 0.85);
      hand.position.set(0, -0.61, 0.015);
      sh.add(hand);

      if (isRight) {
        const wAnchor = new THREE.Group();
        wAnchor.position.set(0.02, -0.62, 0.2);
        sh.add(wAnchor);
        parts.weaponAnchor = wAnchor;
      }
      return sh;
    }
    parts.leftArm = makeArm(-0.42, false);
    parts.rightArm = makeArm(0.42, true);
    torso.add(parts.leftArm, parts.rightArm);

    // --- Faithful 3D Boy Head with Mapped Portrait Face & Tousled Black Hair ---
    const head = new THREE.Group();
    head.position.set(0, 0.82, 0.02);
    parts.head = head;
    torso.add(head);

    // Smooth rounded head base (matched warm skin tone!)
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.32, 26, 22), skinMat);
    cranium.scale.set(0.96, 1.02, 0.94);
    cranium.castShadow = true;
    head.add(cranium);

    // Front curved portrait face shell mapped seamlessly with boy_face.jpg!
    if (faceTex) {
      const faceMat = new THREE.MeshStandardMaterial({
        map: faceTex,
        color: 0xffffff,
        metalness: 0.01,
        roughness: 0.56,
        emissive: 0xffe4d0,
        emissiveIntensity: 0.08
      });
      const faceShell = new THREE.Mesh(
        new THREE.SphereGeometry(0.323, 24, 20, Math.PI * 0.23, Math.PI * 0.54, Math.PI * 0.26, Math.PI * 0.5),
        faceMat
      );
      faceShell.scale.set(0.96, 1.02, 0.945);
      head.add(faceShell);
    }

    // Subtle sculpted ears
    [-0.31, 0.31].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), skinMat);
      ear.scale.set(0.55, 1.05, 0.82);
      ear.position.set(ex, -0.02, -0.01);
      ear.rotation.z = ex > 0 ? -0.15 : 0.15;
      head.add(ear);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), earInnerMat);
      inner.scale.set(0.5, 0.92, 0.72);
      inner.position.set(ex * 1.02, -0.02, 0.018);
      head.add(inner);
    });

    // --- Thick Tousled Dark-Black 3D Hair (raised cleanly above eyes & eyebrows!) ---
    const hairGroup = new THREE.Group();
    head.add(hairGroup);

    // Hair crown tilted backward so forehead & expressive eyes are 100% open & bright!
    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.336, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.49),
      hairMat
    );
    hairCrown.scale.set(1.01, 0.98, 1.0);
    hairCrown.rotation.x = -0.36;
    hairCrown.position.set(0, 0.08, -0.055);
    hairCrown.castShadow = true;
    hairGroup.add(hairCrown);

    // Back nape hair volume
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.295, 16, 12), hairMat);
    hairBack.scale.set(1.04, 0.94, 0.82);
    hairBack.position.set(0, -0.01, -0.145);
    hairGroup.add(hairBack);

    // Tousled layered volume tufts on crown + high swept bangs cleanly ABOVE eyebrows!
    const tufts = [
      [0, 0.32, 0.04, 0.15, 0.11, 0.17, 0.1],
      [-0.14, 0.3, 0.06, 0.14, 0.1, 0.16, -0.25],
      [0.15, 0.3, 0.06, 0.15, 0.11, 0.17, 0.28],
      [-0.24, 0.22, -0.01, 0.13, 0.12, 0.15, -0.4],
      [0.24, 0.22, -0.01, 0.13, 0.12, 0.15, 0.4],
      [0.06, 0.36, -0.05, 0.16, 0.1, 0.18, 0.15],
      [-0.09, 0.35, -0.07, 0.14, 0.1, 0.16, -0.18],
      // Stylish high forehead bangs/fringe — ABOVE brow line so eyes shine!
      [-0.13, 0.265, 0.185, 0.11, 0.055, 0.11, -0.25],
      [0.0, 0.28, 0.2, 0.115, 0.058, 0.115, 0.18],
      [0.12, 0.255, 0.19, 0.105, 0.055, 0.105, 0.35],
      [0.22, 0.215, 0.14, 0.085, 0.06, 0.1, 0.48],
      // Sideburn tufts framing temples outside eyes
      [-0.285, 0.09, 0.06, 0.06, 0.11, 0.085, -0.1],
      [0.285, 0.09, 0.06, 0.06, 0.11, 0.085, 0.1]
    ];
    tufts.forEach(([x, y, z, sx, sy, sz, rz], i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), i % 3 === 0 ? hairHiMat : hairMat);
      m.scale.set(sx, sy, sz);
      m.position.set(x, y, z);
      m.rotation.z = rz;
      hairGroup.add(m);
    });

    // --- Optional Switchable Eyewear (default NONE so boy looks 100% original!) ---
    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, 0.025, 0.31);
    head.add(glassesGroup);

    function makeSpecs(frameColor, lensColor, emissive = 0x000000, metal = 0.55, opacity = 0.72) {
      const g = new THREE.Group();
      const fMat = matStd(frameColor, metal, 0.18, emissive, 0.24);
      const lMat = new THREE.MeshStandardMaterial({
        color: lensColor, metalness: 0.5, roughness: 0.08, transparent: true, opacity, emissive, emissiveIntensity: 0.25
      });
      [-0.112, 0.112].forEach((lx) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.011, 8, 22), fMat);
        rim.scale.set(1.12, 0.88, 1);
        rim.position.set(lx, 0, 0.016);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.076, 20), lMat);
        lens.scale.set(1.12, 0.88, 1);
        lens.position.set(lx, 0, 0.017);
        g.add(rim, lens);
      });
      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.22, 8), fMat);
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(0, 0.056, 0.02);
      const noseBridge = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 6, 12, Math.PI), fMat);
      noseBridge.position.set(0, 0.002, 0.02);
      g.add(topBar, noseBridge);
      [-0.21, 0.21].forEach((sx) => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.008, 0.26, 8), fMat);
        arm.rotation.x = Math.PI / 2;
        arm.position.set(sx, 0.028, -0.11);
        g.add(arm);
      });
      return g;
    }
    const specsMap = {
      gold_aviators: makeSpecs(0xfacc15, 0xb45309, 0x92400e, 0.55, 0.62),
      black_shades: makeSpecs(0x111827, 0x09090b, 0x000000, 0.35, 0.86),
      diamond_specs: makeSpecs(0xe0f2fe, 0x38bdf8, 0x0ea5e9, 0.55, 0.6)
    };
    Object.values(specsMap).forEach((m) => glassesGroup.add(m));

    // --- Optional Switchable Headwear (default NONE so boy's original hair shines!) ---
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.33, 0.02);
    head.add(hatGroup);

    function makeCrown(color, gemColor, emissive) {
      const g = new THREE.Group();
      const m = matStd(color, 0.45, 0.2, emissive, 0.3);
      const gemMat = matStd(gemColor, 0.55, 0.08, gemColor, 0.5);
      const velvet = matStd(gemColor === 0x38bdf8 ? 0x0c4a6e : 0x7f1d1d, 0.1, 0.85);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.205, 0.12, 22), m);
      base.position.y = 0.05;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.02, 8, 22), m);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.004;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), velvet);
      cap.position.y = 0.07;
      g.add(base, rim, cap);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.18, 8), m);
        spike.position.set(Math.sin(a) * 0.19, 0.19, Math.cos(a) * 0.19);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), m);
        orb.position.set(Math.sin(a) * 0.19, 0.285, Math.cos(a) * 0.19);
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), gemMat);
        gem.position.set(Math.sin(a) * 0.222, 0.064, Math.cos(a) * 0.222);
        g.add(spike, orb, gem);
      }
      return g;
    }

    function makeCap(color, badgeColor) {
      const g = new THREE.Group();
      const cMat = matStd(color, 0.12, 0.48);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.325, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), cMat);
      dome.position.y = -0.06;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.03, 18, 1, false, -Math.PI * 0.45, Math.PI * 0.9), cMat);
      brim.position.set(0, -0.02, 0.22);
      brim.rotation.x = 0.12;
      const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.024, 12), matStd(badgeColor, 0.48, 0.2, badgeColor, 0.28));
      badge.rotation.x = Math.PI / 2 - 0.3;
      badge.position.set(0, 0.1, 0.28);
      g.add(dome, brim, badge);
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
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.52, 12), wMat);
        body.rotation.x = Math.PI / 2;
        body.position.z = 0.2;
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 0.2, 10), accent);
        grip.position.set(0, -0.09, 0.02);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.18, 10), glow);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.02, 0.48);
        g.add(body, grip, barrel);
      } else if (type === 'diamond_beam') {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.085, 0.66, 12), wMat);
        body.rotation.x = Math.PI / 2;
        body.position.z = 0.26;
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), glow);
        core.position.set(0, 0.03, 0.46);
        const fin = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 6, 14), accent);
        fin.position.set(0, 0.02, 0.22);
        g.add(body, core, fin);
      } else if (type === 'royal_bazooka') {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.98, 14), wMat);
        tube.rotation.x = Math.PI / 2;
        tube.position.set(0, 0.08, 0.24);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.026, 8, 16), accent);
        rim.position.set(0, 0.08, 0.74);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.22, 12), glow);
        tip.rotation.x = Math.PI / 2;
        tip.position.set(0, 0.08, 0.8);
        g.add(tube, rim, tip);
      }
      currentWeaponMesh = g;
      parts.weaponAnchor.add(g);
    }

    function applyStyle(style) {
      const pal = SUIT_PALETTES[style.suit] || SUIT_PALETTES.original;
      blazerMat.color.setHex(pal.blazerTint);
      blazerArmMat.color.setHex(pal.blazerTint);
      blazerMat.map = pal.usePrint ? blazerTex : null;
      blazerArmMat.map = pal.usePrint ? blazerArmTex : null;
      blazerMat.needsUpdate = true;
      blazerArmMat.needsUpdate = true;
      pantsMat.color.setHex(pal.pants);
      shirtBaseMat.color.setHex(pal.shirt);
      chainMat.color.setHex(pal.chain);
      Object.entries(specsMap).forEach(([k, m]) => { m.visible = k === style.specs; });
      Object.entries(hatsMap).forEach(([k, m]) => { m.visible = k === style.hat; });
      setWeapon(style.weapon, style.weaponColor);
    }

    // Default EXACT original boy look from photo!
    applyStyle({
      suit: 'original',
      specs: 'none',
      hat: 'none',
      weapon: 'none',
      weaponColor: 0xfacc15
    });

    return { root, parts, applyStyle, setWeapon };
  }

  function createWheel(radius, width, rimColor = 0xfacc15) {
    const g = new THREE.Group();
    g.rotation.order = 'YXZ';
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

  let _beamFadeTex = null;
  function getBeamFadeTex() {
    if (_beamFadeTex) return _beamFadeTex;
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0.0, 'rgba(255,248,215,0.95)');
    g.addColorStop(0.45, 'rgba(255,244,195,0.42)');
    g.addColorStop(1.0, 'rgba(255,244,195,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 128);
    _beamFadeTex = new THREE.CanvasTexture(c);
    return _beamFadeTex;
  }

  function addCarLights(group, halfW, frontZ, rearZ, y, beamLen = 13) {
    const hlMat = matStd(0xfffbeb, 0.2, 0.1, 0xfef08a, 1.3);
    const tlMat = matStd(0xef4444, 0.2, 0.2, 0xdc2626, 1.1);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfff8dc,
      map: getBeamFadeTex(),
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const headlights = [];
    const headlightBeams = [];
    [-halfW, halfW].forEach((x) => {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.09), hlMat);
      h.position.set(x, y, frontZ);
      group.add(h);
      headlights.push(h);
      // Soft glowing forward volumetric headlight cone fading toward the road ahead
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.38, beamLen, 12, 1, true), beamMat);
      cone.rotation.x = -Math.PI / 2 + 0.09;
      cone.position.set(x, Math.max(0.28, y - 0.36), frontZ + beamLen * 0.5 + 0.12);
      cone.visible = false;
      group.add(cone);
      headlightBeams.push(cone);
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.09), tlMat);
      t.position.set(x, y, rearZ);
      group.add(t);
    });
    return { headlights, headlightBeams, hlMat, tlMat };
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
    const spec = VEHICLE_SPECS[type] || VEHICLE_SPECS.hypercar;
    const meta = { rotors: [], lightbar: null, flame: null, bodyTilt: null, lights: null, frontWheels: [], spec };
    // Soft grounded contact shadow blob beneath every vehicle
    group.add(makeShadowBlob(spec.halfW * 1.48, spec.halfL * 1.24, type === 'bike' ? 0.42 : 0.56));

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
      const ivoryMat = matStd(0xfffdf6, 0.42, 0.15, 0xfaf3e3, 0.08);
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

      // Hollow Royal Truck Cab (floor + firewall + left/right doors so steering wheel & hands NEVER clip!)
      const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.18, 2.25), blackMat);
      cabFloor.position.set(0, 1.06, 0.82);
      const cabFirewall = new THREE.Mesh(new THREE.BoxGeometry(2.74, 1.16, 0.18), ivoryMat);
      cabFirewall.position.set(0, 1.56, 1.86);
      cabFirewall.castShadow = true;
      tilt.add(cabFloor, cabFirewall);
      [-1.31, 1.31].forEach((dx) => {
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.16, 2.25), ivoryMat);
        door.position.set(dx, 1.56, 0.82);
        door.castShadow = true;
        tilt.add(door);
      });
      [-1.37, 1.37].forEach((sx) => {
        const gStripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 2.28), goldMat);
        gStripe.position.set(sx, 1.72, 0.82);
        const rStripe = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 2.29), redTrim);
        rStripe.position.set(sx, 1.56, 0.82);
        tilt.add(gStripe, rStripe);
      });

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

      // LIVE Glowing Gauge Cluster CanvasTexture (real KM/H + moving cyan arc + revving RPM + gear!)
      const gCanvas = document.createElement('canvas');
      gCanvas.width = 512;
      gCanvas.height = 160;
      const gCtx = gCanvas.getContext('2d');
      const gaugeTex = new THREE.CanvasTexture(gCanvas);
      function drawDashboard(speedKmh, rpmNorm, gear) {
        gCtx.fillStyle = '#090f1d';
        gCtx.fillRect(0, 0, 512, 160);
        gCtx.strokeStyle = '#facc15';
        gCtx.lineWidth = 6;
        gCtx.strokeRect(5, 5, 502, 150);

        const spdFrac = Math.max(0, Math.min(1, speedKmh / 180));
        const rpmFrac = Math.max(0.08, Math.min(1, rpmNorm));

        // Left: Live Speedometer dial
        gCtx.strokeStyle = '#334155';
        gCtx.lineWidth = 7;
        gCtx.beginPath();
        gCtx.arc(114, 84, 54, Math.PI * 0.75, Math.PI * 2.25);
        gCtx.stroke();
        gCtx.strokeStyle = '#38bdf8';
        gCtx.lineWidth = 8;
        gCtx.beginPath();
        gCtx.arc(114, 84, 54, Math.PI * 0.75, Math.PI * (0.75 + spdFrac * 1.5));
        gCtx.stroke();
        gCtx.fillStyle = '#ffffff';
        gCtx.font = '900 32px system-ui, sans-serif';
        gCtx.textAlign = 'center';
        gCtx.fillText(String(speedKmh), 114, 88);
        gCtx.fillStyle = '#fef08a';
        gCtx.font = 'bold 16px system-ui, sans-serif';
        gCtx.fillText('KM/H', 114, 114);

        // Right: Live RPM dial
        gCtx.strokeStyle = '#334155';
        gCtx.lineWidth = 7;
        gCtx.beginPath();
        gCtx.arc(398, 84, 54, Math.PI * 0.75, Math.PI * 2.25);
        gCtx.stroke();
        gCtx.strokeStyle = rpmFrac > 0.8 ? '#ef4444' : '#f97316';
        gCtx.lineWidth = 8;
        gCtx.beginPath();
        gCtx.arc(398, 84, 54, Math.PI * 0.75, Math.PI * (0.75 + rpmFrac * 1.5));
        gCtx.stroke();
        gCtx.fillStyle = '#fed7aa';
        gCtx.font = '900 26px system-ui, sans-serif';
        gCtx.fillText((rpmFrac * 7).toFixed(1), 398, 88);
        gCtx.fillStyle = '#fef08a';
        gCtx.font = 'bold 16px system-ui, sans-serif';
        gCtx.fillText('RPM x1k', 398, 114);

        // Center: Brand + Live Gear Badge
        gCtx.fillStyle = '#facc15';
        gCtx.font = '900 26px system-ui, sans-serif';
        gCtx.fillText('SHERU', 256, 54);
        gCtx.fillStyle = '#e0f2fe';
        gCtx.font = '700 18px system-ui, sans-serif';
        gCtx.fillText('ROYAL V8', 256, 80);
        gCtx.fillStyle = '#1e293b';
        gCtx.fillRect(222, 92, 68, 38);
        gCtx.strokeStyle = '#facc15';
        gCtx.lineWidth = 2;
        gCtx.strokeRect(222, 92, 68, 38);
        gCtx.fillStyle = gear === 'R' ? '#f87171' : gear === 'P' ? '#94a3b8' : '#4ade80';
        gCtx.font = '900 24px system-ui, sans-serif';
        gCtx.fillText(gear, 256, 120);

        gaugeTex.needsUpdate = true;
      }
      drawDashboard(0, 0.14, 'P');
      meta.updateDashboard = drawDashboard;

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

      // Original boy's hands & rolled-up vintage blazer sleeves gripping the steering wheel!
      const driverSkinMat = matStd(0xe7996a, 0.03, 0.56, 0xd88454, 0.06);
      const driverBlazerTex = (window.BOY_TEXTURES && window.BOY_TEXTURES.blazer) ? makeDataTex(window.BOY_TEXTURES.blazer, 1, 1) : null;
      const driverSleeveMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: driverBlazerTex, metalness: 0.04, roughness: 0.62 });
      const driverCuffMat = matStd(0xebe7df, 0.02, 0.72);
      [-0.325, 0.325].forEach((px) => {
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), driverSkinMat);
        hand.scale.set(0.92, 1.08, 0.88);
        hand.position.set(px, 0.04, -0.04);
        const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.22, 10), driverSkinMat);
        forearm.position.set(px * 1.12, -0.04, -0.14);
        forearm.rotation.x = Math.PI / 2.4;
        forearm.rotation.z = px > 0 ? 0.26 : -0.26;
        const cuffRoll = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.018, 6, 12), driverCuffMat);
        cuffRoll.position.set(px * 1.19, -0.09, -0.22);
        cuffRoll.rotation.x = Math.PI / 2.6;
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, 0.24, 10), driverSleeveMat);
        sleeve.position.set(px * 1.26, -0.15, -0.32);
        sleeve.rotation.x = Math.PI / 2.4;
        sleeve.rotation.z = px > 0 ? 0.26 : -0.26;
        steeringWheel.add(hand, forearm, cuffRoll, sleeve);
      });

      cockpit.add(steeringWheel);
      meta.steeringWheel = steeringWheel;
      // Camera anchor framed to show full steering wheel, boy hands/cuffs, live gauges, hood & mirrors!
      meta.cockpitAnchor = new THREE.Vector3(0, 2.65, 0.02);
      meta.cockpitLook = new THREE.Vector3(0, 1.92, 4.9);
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
    if (wheels.length >= 4) meta.frontWheels = [wheels[0], wheels[1]];
    else if (type === 'bike' && wheels.length >= 1) meta.frontWheels = [wheels[0]];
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
