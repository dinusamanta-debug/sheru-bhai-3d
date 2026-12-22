/* Open-World Tropical-Royal Island for Sheru Bhai 3D */
(function () {
  function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.encoding = THREE.sRGBEncoding || THREE.LinearSRGBColorSpace;
    return tex;
  }

  function makeBillboardTex(title, subtitle, bg, fg, accent) {
    return makeCanvasTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 14;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.fillStyle = fg;
      ctx.font = '900 66px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, w / 2, h / 2 - 22, w - 58);
      ctx.fillStyle = accent;
      ctx.font = '700 30px system-ui, sans-serif';
      ctx.fillText(subtitle, w / 2, h / 2 + 52, w - 58);
    });
  }

  function buildWorld(scene) {
    const colliders = []; // { minX, maxX, minZ, maxZ, height }
    const ramps = []; // { x, z, halfW, halfL, dirX, dirZ, maxH }
    const stuntRings = []; // { mesh, x, y, z, radius, cooldown }
    const collectibles = []; // { mesh, x, y, z, kind, value, active, respawnTimer }
    const lamps = []; // emissive bulbs for night/rain
    const beacons = []; // spinning police station lights
    const clouds = [];
    const landmarks = [
      { id: 'villa', name: 'Royal Villa', x: 0, z: 42, color: '#eab308' },
      { id: 'showroom', name: 'Car Showroom', x: 56, z: 16, color: '#f59e0b' },
      { id: 'city', name: 'Downtown', x: 0, z: -20, color: '#38bdf8' },
      { id: 'airport', name: 'Airport', x: -112, z: -18, color: '#94a3b8' },
      { id: 'beach', name: 'Sandy Beach', x: 118, z: 54, color: '#fbbf24' },
      { id: 'island', name: 'Beach Island', x: 162, z: 54, color: '#2dd4bf' },
      { id: 'stadium', name: 'Stunt Arena', x: -24, z: -102, color: '#fb7185' },
      { id: 'police', name: 'Police Station', x: 64, z: -64, color: '#3b82f6' },
      { id: 'village', name: 'Desi Village', x: -64, z: 76, color: '#f97316' }
    ];

    function addCollider(cx, cz, sx, sz, h = 10) {
      colliders.push({ minX: cx - sx / 2, maxX: cx + sx / 2, minZ: cz - sz / 2, maxZ: cz + sz / 2, height: h });
    }

    // Procedural Textures
    const grassTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#4e9a45';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(110,190,85,0.22)' : 'rgba(55,115,45,0.22)';
        ctx.fillRect(Math.random() * w, Math.random() * h, 6, 6);
      }
    }, 28, 28);

    const sandTex = makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#f0d494';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,244,210,0.35)' : 'rgba(205,168,104,0.28)';
        ctx.fillRect(Math.random() * w, Math.random() * h, 4, 4);
      }
    }, 10, 10);

    const roadTex = makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#2d333b';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(w / 2 - 2, 12, 4, 42);
      ctx.fillRect(w / 2 - 2, 74, 4, 42);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(4, 0, 3, h);
      ctx.fillRect(w - 7, 0, 3, h);
    }, 1, 1);

    const runwayTex = makeCanvasTex(256, 512, (ctx, w, h) => {
      ctx.fillStyle = '#272c34';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      for (let y = 24; y < h - 24; y += 64) ctx.fillRect(w / 2 - 5, y, 10, 36);
      for (let x = 22; x < w - 22; x += 28) {
        ctx.fillRect(x, 12, 14, 34);
        ctx.fillRect(x, h - 46, 14, 34);
      }
    }, 1, 1);

    const marbleTex = makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#faf7f0';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(212,175,55,0.38)';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.strokeRect(w / 2, 0, w / 2, h);
      ctx.strokeRect(0, h / 2, w, h / 2);
    }, 4, 4);

    function makeWinTex(baseHex, litHex) {
      return makeCanvasTex(128, 256, (ctx, w, h) => {
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, w, h);
        for (let r = 0; r < 10; r++) {
          for (let c = 0; c < 4; c++) {
            const lit = (r * 7 + c * 13) % 3 !== 0;
            ctx.fillStyle = lit ? litHex : 'rgba(15,23,42,0.72)';
            ctx.fillRect(10 + c * 29, 10 + r * 24, 19, 15);
          }
        }
      }, 1, 1);
    }

    // --- Infinite Endless Ground Plane (follows player smoothly!) ---
    const infGrassTex = grassTex.clone();
    infGrassTex.needsUpdate = true;
    infGrassTex.repeat.set(90, 90);
    const infiniteGround = new THREE.Mesh(
      new THREE.PlaneGeometry(1800, 1800),
      new THREE.MeshStandardMaterial({ map: infGrassTex, roughness: 0.92 })
    );
    infiniteGround.rotation.x = -Math.PI / 2;
    infiniteGround.position.set(0, -0.02, 0);
    infiniteGround.receiveShadow = true;
    scene.add(infiniteGround);

    // Coastal Royal Lagoon (East edge — replaces dead-end ocean wall so map is unlimited!)
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9, metalness: 0.3, roughness: 0.18, transparent: true, opacity: 0.9
    });
    const lagoon = new THREE.Mesh(new THREE.BoxGeometry(58, 0.12, 220), oceanMat);
    lagoon.position.set(148, -0.01, 0);
    scene.add(lagoon);
    const ocean = lagoon; // keep shimmer animation reference

    // Sandy Beach strip (East of Downtown)
    const beach = new THREE.Mesh(
      new THREE.BoxGeometry(40, 0.16, 220),
      new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.94 })
    );
    beach.position.set(112, 0.01, 0);
    beach.receiveShadow = true;
    scene.add(beach);

    // Beach Mini-Island & Wooden Bridge (connected smoothly to infinite land!)
    const miniIsland = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 28, 0.24, 20),
      new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.94 })
    );
    miniIsland.position.set(162, 0.06, 54);
    miniIsland.receiveShadow = true;
    scene.add(miniIsland);

    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.38, 8.5),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 })
    );
    bridge.position.set(138, 0.22, 54);
    bridge.receiveShadow = true;
    scene.add(bridge);

    // Beach pier extending over lagoon
    const pier = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.35, 6.2),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 })
    );
    pier.position.set(140, 0.22, 16);
    pier.receiveShadow = true;
    scene.add(pier);

    // --- Road Network ---
    function addRoad(x, z, w, l, rotY = 0) {
      const repY = Math.max(1, Math.round(l / 14));
      const tex = roadTex.clone();
      tex.needsUpdate = true;
      tex.repeat.set(1, repY);
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.14, l),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })
      );
      mesh.position.set(x, 0.03, z);
      mesh.rotation.y = rotY;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    }

    // Highway ring around Downtown (radius ~50 rectangle: x in [-44, 44], z in [-56, 30])
    addRoad(0, -52, 12, 100, Math.PI / 2); // North
    addRoad(0, 28, 12, 100, Math.PI / 2);  // South
    addRoad(-44, -12, 12, 92, 0);          // West
    addRoad(44, -12, 12, 92, 0);           // East
    // Cross avenues & connectors
    addRoad(0, -12, 10, 74, 0);            // Center avenue
    addRoad(0, 48, 10, 34, 0);             // Villa driveway
    addRoad(74, 28, 10, 52, Math.PI / 2);  // Road to Beach
    addRoad(-74, -18, 10, 50, Math.PI / 2);// Road to Airport
    addRoad(0, -76, 10, 38, 0);            // Road to Stunt Arena
    addRoad(44, 58, 10, 50, 0);            // South-East loop

    // Streetlamps along ring
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 });
    function addLamp(x, z) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 6), poleMat);
      pole.position.set(x, 3.1, z);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.14), poleMat);
      arm.position.set(x, 6.2, z);
      const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 0.2 });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), bulbMat);
      bulb.position.set(x, 6.02, z);
      scene.add(pole, arm, bulb);
      lamps.push(bulbMat);
    }
    for (let x = -40; x <= 40; x += 20) { addLamp(x, -60); addLamp(x, 20); }
    for (let z = -44; z <= 16; z += 20) { addLamp(-52, z); addLamp(52, z); }

    // --- 1. Sheru's Royal Villa (South Center) ---
    const villaGround = new THREE.Mesh(
      new THREE.BoxGeometry(44, 0.18, 34),
      new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.35 })
    );
    villaGround.position.set(0, 0.06, 62);
    villaGround.receiveShadow = true;
    scene.add(villaGround);

    const whiteWall = new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.38, emissive: 0xf5eedc, emissiveIntensity: 0.08 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.45, roughness: 0.22, emissive: 0xd97706, emissiveIntensity: 0.28 });
    const villaMain = new THREE.Mesh(new THREE.BoxGeometry(28, 11, 14), whiteWall);
    villaMain.position.set(0, 5.5, 72);
    villaMain.castShadow = true;
    villaMain.receiveShadow = true;
    scene.add(villaMain);
    addCollider(0, 72, 28, 14, 11);

    // Grand front double doors & warm luxury windows
    const vGlassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, metalness: 0.3, roughness: 0.15, emissive: 0xfde68a, emissiveIntensity: 0.35 });
    const vDoor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.8, 0.4), vGlassMat);
    vDoor.position.set(0, 2.9, 64.9);
    const vDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 6.2, 0.25), goldMat);
    vDoorFrame.position.set(0, 3.1, 64.95);
    scene.add(vDoorFrame, vDoor);
    [-9.2, -5.0, 5.0, 9.2].forEach((wx) => {
      const winB = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 0.3), vGlassMat);
      winB.position.set(wx, 3.2, 64.9);
      const winT = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 0.3), vGlassMat);
      winT.position.set(wx, 7.6, 64.9);
      scene.add(winB, winT);
    });
    const villaSign = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 2.1, 0.35),
      new THREE.MeshStandardMaterial({ map: makeBillboardTex('SHERU VILLA', 'ROYAL RESIDENCE', '#1c1917', '#fef08a', '#facc15') })
    );
    villaSign.position.set(0, 9.4, 64.85);
    scene.add(villaSign);

    const villaRoof = new THREE.Mesh(new THREE.BoxGeometry(30, 1.2, 16), goldMat);
    villaRoof.position.set(0, 11.4, 72);
    scene.add(villaRoof);
    const villaDome = new THREE.Mesh(new THREE.SphereGeometry(4.6, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), goldMat);
    villaDome.position.set(0, 12.0, 72);
    scene.add(villaDome);

    // Villa columns
    for (let cx = -11; cx <= 11; cx += 5.5) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 8, 10), goldMat);
      col.position.set(cx, 4.0, 63.8);
      scene.add(col);
    }

    // Swimming pool in front of villa
    const poolFrame = new THREE.Mesh(new THREE.BoxGeometry(16, 0.25, 8.5), whiteWall);
    poolFrame.position.set(11, 0.16, 54);
    const poolWater = new THREE.Mesh(
      new THREE.BoxGeometry(14.6, 0.28, 7.1),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, metalness: 0.25, roughness: 0.12, emissive: 0x0891b2, emissiveIntensity: 0.2 })
    );
    poolWater.position.set(11, 0.17, 54);
    scene.add(poolFrame, poolWater);

    // --- 2. Luxury Car Showroom (East of city, rotating Gold Formula Car!) ---
    const srFloor = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.22, 22),
      new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.2 })
    );
    srFloor.position.set(68, 0.09, 8);
    scene.add(srFloor);

    const glassWallMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd, metalness: 0.4, roughness: 0.08, transparent: true, opacity: 0.26
    });
    const srRoof = new THREE.Mesh(new THREE.BoxGeometry(26, 0.9, 22), goldMat);
    srRoof.position.set(68, 7.6, 8);
    scene.add(srRoof);
    const srBack = new THREE.Mesh(new THREE.BoxGeometry(26, 7.4, 0.6), whiteWall);
    srBack.position.set(68, 3.7, -2.8);
    scene.add(srBack);
    addCollider(68, -2.8, 26, 1, 7.4);
    // Pillars & open glass sides so players can admire & enter showroom
    [[55.5, -2.5], [80.5, -2.5], [55.5, 18.5], [80.5, 18.5]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 7.4, 0.9), goldMat);
      p.position.set(px, 3.7, pz);
      scene.add(p);
    });
    const srGlassSide = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.8, 20), glassWallMat);
    srGlassSide.position.set(80.5, 3.5, 8);
    scene.add(srGlassSide);

    const showroomSign = new THREE.Mesh(
      new THREE.BoxGeometry(16, 3.2, 0.5),
      new THREE.MeshStandardMaterial({ map: makeBillboardTex('SHERU MOTORS', 'ROYAL SHOWROOM', '#18181b', '#facc15', '#f59e0b') })
    );
    showroomSign.position.set(68, 9.6, 18.5);
    scene.add(showroomSign);

    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(5.2, 5.6, 0.7, 24),
      new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.7, roughness: 0.25 })
    );
    pedestal.position.set(68, 0.45, 8);
    scene.add(pedestal);
    const pedRing = new THREE.Mesh(
      new THREE.TorusGeometry(5.25, 0.14, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.set(68, 0.8, 8);
    scene.add(pedRing);

    const displayCar = window.SheruModels.createVehicle('formula').group;
    displayCar.position.set(68, 0.82, 8);
    scene.add(displayCar);

    // --- 3. Downtown Skyscrapers ---
    const winTextures = [
      makeWinTex('#1e293b', '#fef08a'),
      makeWinTex('#0f172a', '#bae6fd'),
      makeWinTex('#334155', '#fde68a'),
      makeWinTex('#3f3f46', '#e0f2fe')
    ];
    const towers = [
      [-24, -30, 14, 34, 14, 0],
      [-24, -4, 14, 24, 14, 1],
      [24, -30, 14, 42, 14, 2], // Sheru Tower!
      [24, -4, 14, 26, 14, 3],
      [-24, 12, 12, 16, 10, 1],
      [24, 12, 12, 19, 10, 0]
    ];
    towers.forEach(([x, z, w, h, d, ti]) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ map: winTextures[ti], metalness: 0.35, roughness: 0.35 })
      );
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.9, d + 0.8), goldMat);
      cap.position.set(x, h + 0.4, z);
      scene.add(cap);
      addCollider(x, z, w, d, h);
    });

    // Iconic Gold Billboards
    const bb1 = new THREE.Mesh(
      new THREE.BoxGeometry(16, 7.5, 0.6),
      new THREE.MeshStandardMaterial({ map: makeBillboardTex('SHERU BHAI', 'KING OF THE CITY', '#1c1917', '#fef08a', '#eab308') })
    );
    bb1.position.set(24, 46.5, -23);
    scene.add(bb1);
    const bb2 = new THREE.Mesh(
      new THREE.BoxGeometry(14, 6.5, 0.5),
      new THREE.MeshStandardMaterial({ map: makeBillboardTex('ROYAL LIFE', 'PRESS PHONE TO SUMMON', '#0f172a', '#ffffff', '#38bdf8') })
    );
    bb2.position.set(-24, 38.5, -23);
    scene.add(bb2);

    // --- 4. Airport & Runway (West) ---
    const runway = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.16, 118),
      new THREE.MeshStandardMaterial({ map: runwayTex, roughness: 0.82 })
    );
    runway.position.set(-112, 0.04, -18);
    runway.receiveShadow = true;
    scene.add(runway);

    // Helipad circle
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(7.2, 7.2, 0.18, 20),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
    );
    pad.position.set(-86, 0.06, -54);
    const padRing = new THREE.Mesh(
      new THREE.TorusGeometry(5.6, 0.28, 6, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    padRing.rotation.x = Math.PI / 2;
    padRing.position.set(-86, 0.18, -54);
    scene.add(pad, padRing);

    // Control Tower & Hangar
    const towerBase = new THREE.Mesh(new THREE.BoxGeometry(6, 20, 6), whiteWall);
    towerBase.position.set(-86, 10, -28);
    towerBase.castShadow = true;
    const towerTop = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.5, 9.5), glassWallMat);
    towerTop.position.set(-86, 22, -28);
    const towerCap = new THREE.Mesh(new THREE.BoxGeometry(10, 0.8, 10), goldMat);
    towerCap.position.set(-86, 24.5, -28);
    scene.add(towerBase, towerTop, towerCap);
    addCollider(-86, -28, 6.2, 6.2, 24);

    const hangar = new THREE.Mesh(new THREE.BoxGeometry(18, 8.5, 22), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.35, roughness: 0.5 }));
    hangar.position.set(-86, 4.25, 16);
    hangar.castShadow = true;
    scene.add(hangar);
    addCollider(-86, 16, 18, 22, 8.5);

    // --- 5. Police Station (North-East) ---
    const psBody = new THREE.Mesh(
      new THREE.BoxGeometry(20, 8.5, 14),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 })
    );
    psBody.position.set(66, 4.25, -72);
    psBody.castShadow = true;
    const psStripe = new THREE.Mesh(
      new THREE.BoxGeometry(20.4, 2.2, 14.4),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 })
    );
    psStripe.position.set(66, 6.4, -72);
    const psSign = new THREE.Mesh(
      new THREE.BoxGeometry(12, 2.4, 0.4),
      new THREE.MeshStandardMaterial({ map: makeBillboardTex('POLICE', 'CITY HQ', '#1e3a8a', '#ffffff', '#60a5fa') })
    );
    psSign.position.set(66, 9.8, -65);
    scene.add(psBody, psStripe, psSign);
    addCollider(66, -72, 20, 14, 9);

    const pBeaconR = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 10), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    pBeaconR.position.set(60, 9.2, -72);
    const pBeaconB = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 10), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
    pBeaconB.position.set(72, 9.2, -72);
    scene.add(pBeaconR, pBeaconB);
    beacons.push(pBeaconR, pBeaconB);

    // --- 6. Stunt Arena & Ramps (North) ---
    const arenaFloor = new THREE.Mesh(
      new THREE.BoxGeometry(72, 0.16, 46),
      new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.8 })
    );
    arenaFloor.position.set(-24, 0.04, -100);
    arenaFloor.receiveShadow = true;
    scene.add(arenaFloor);

    function addRamp(x, z, w, len, maxH, rotY) {
      const rampGeo = new THREE.BoxGeometry(w, 0.6, len);
      const mesh = new THREE.Mesh(rampGeo, new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.2, roughness: 0.55 }));
      const slopeAngle = Math.atan2(maxH, len);
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      mesh.rotation.x = -slopeAngle;
      mesh.position.set(0, maxH / 2 - 0.15, 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      g.add(mesh);
      // Side gold rails
      [-w / 2, w / 2].forEach((sx) => {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, len), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xd97706, emissiveIntensity: 0.25 }));
        stripe.rotation.x = -slopeAngle;
        stripe.position.set(sx, maxH / 2 + 0.1, 0);
        g.add(stripe);
      });
      scene.add(g);
      ramps.push({ x, z, halfW: w / 2, halfL: len / 2, dirX: Math.sin(rotY), dirZ: Math.cos(rotY), maxH });
    }
    addRamp(-38, -94, 8, 16, 4.6, 0);
    addRamp(-10, -104, 8, 18, 5.2, Math.PI / 2);
    addRamp(24, -44, 7, 14, 3.8, Math.PI);

    function addStuntRing(x, y, z, rotY = 0) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(4.4, 0.42, 10, 28),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.15, emissive: 0xf59e0b, emissiveIntensity: 0.65 })
      );
      ring.position.set(x, y, z);
      ring.rotation.y = rotY;
      scene.add(ring);
      stuntRings.push({ mesh: ring, x, y, z, radius: 5.0, cooldown: 0 });
    }
    addStuntRing(-38, 6.2, -78, 0);
    addStuntRing(8, 6.8, -104, Math.PI / 2);
    addStuntRing(-86, 18, -18, 0); // Aerial ring for heli/jet!
    addStuntRing(142, 12, 54, Math.PI / 2); // Beach bridge aerial ring!

    // --- 7. Desi Village (South-West) ---
    const houseColors = [0xfb923c, 0xfbbf24, 0xf472b6, 0x38bdf8, 0xa3e635];
    const houses = [
      [-64, 62, 0], [-82, 74, 1], [-58, 86, 2], [-80, 96, 3], [-48, 72, 4]
    ];
    houses.forEach(([x, z, ci]) => {
      const h = new THREE.Mesh(
        new THREE.BoxGeometry(8, 4.6, 7),
        new THREE.MeshStandardMaterial({ color: houseColors[ci], roughness: 0.78 })
      );
      h.position.set(x, 2.3, z);
      h.castShadow = true;
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(6.4, 2.8, 4),
        new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.88 })
      );
      roof.position.set(x, 6.0, z);
      roof.rotation.y = Math.PI / 4;
      scene.add(h, roof);
      addCollider(x, z, 8, 7, 6);
    });

    // --- Palm Trees & Beach Umbrellas ---
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 });
    function addPalm(x, z, scale = 1) {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.4 * scale, 7.2 * scale, 6), trunkMat);
      trunk.position.y = 3.6 * scale;
      trunk.rotation.z = (Math.random() - 0.5) * 0.14;
      trunk.castShadow = true;
      g.add(trunk);
      const top = new THREE.Group();
      top.position.set(0, 7.2 * scale, 0);
      for (let i = 0; i < 6; i++) {
        const frond = new THREE.Mesh(new THREE.BoxGeometry(0.65 * scale, 0.16 * scale, 4.0 * scale), leafMat);
        const a = (i / 6) * Math.PI * 2;
        frond.rotation.y = a;
        frond.rotation.x = 0.35;
        frond.position.set(Math.sin(a) * 1.6 * scale, 0, Math.cos(a) * 1.6 * scale);
        top.add(frond);
      }
      g.add(top);
      g.position.set(x, 0, z);
      scene.add(g);
    }

    // Scatter palms around villa, beach, mini-island & village
    const palmSpots = [
      [-18, 52], [-18, 70], [20, 52], [20, 72],
      [104, -30], [106, -12], [106, 20], [108, 42], [108, 66], [106, -54], [106, -78],
      [152, 42], [172, 44], [166, 68], [150, 66],
      [-52, 56], [-74, 58], [-90, 86], [-48, 96],
      [-10, 88], [12, 88], [46, 86], [84, 56]
    ];
    palmSpots.forEach(([x, z], i) => addPalm(x, z, 0.85 + (i % 4) * 0.14));

    // Colorful beach umbrellas
    const umbColors = [0xef4444, 0xfacc15, 0x3b82f6, 0xec4899];
    [[118, 28], [120, 38], [120, 64], [122, -4], [160, 50]].forEach(([x, z], i) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 6), whiteWall);
      pole.position.set(x, 1.6, z);
      const top = new THREE.Mesh(
        new THREE.ConeGeometry(2.3, 0.9, 8),
        new THREE.MeshStandardMaterial({ color: umbColors[i % umbColors.length], roughness: 0.7 })
      );
      top.position.set(x, 3.3, z);
      scene.add(pole, top);
    });

    // --- Collectibles: Gold Briefcases & Diamond Chests ---
    const collectSpots = [
      [0, 36, 'gold', 250000],
      [56, 26, 'gold', 250000],
      [68, 12, 'diamond', 750000],
      [12, -24, 'gold', 250000],
      [-36, -34, 'gold', 250000],
      [-112, -40, 'diamond', 750000],
      [-112, 16, 'gold', 250000],
      [122, 54, 'gold', 250000],
      [162, 54, 'diamond', 1000000],
      [148, 16, 'gold', 250000],
      [-68, 72, 'gold', 250000],
      [-76, 90, 'diamond', 600000],
      [66, -58, 'gold', 250000],
      [-24, -96, 'diamond', 800000],
      [44, -18, 'gold', 250000],
      [-44, 18, 'gold', 250000]
    ];
    collectSpots.forEach(([x, z, kind, val]) => {
      const g = new THREE.Group();
      const isDia = kind === 'diamond';
      const core = new THREE.Mesh(
        isDia ? new THREE.OctahedronGeometry(0.9, 0) : new THREE.BoxGeometry(1.3, 0.88, 0.42),
        new THREE.MeshStandardMaterial({
          color: isDia ? 0x38bdf8 : 0xfacc15,
          metalness: 0.9, roughness: 0.12,
          emissive: isDia ? 0x0284c7 : 0xd97706,
          emissiveIntensity: 0.6
        })
      );
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(1.25, 0.08, 6, 18),
        new THREE.MeshBasicMaterial({ color: isDia ? 0x7dd3fc : 0xfef08a, transparent: true, opacity: 0.7 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = -0.8;
      g.add(core, halo);
      g.position.set(x, 1.5, z);
      scene.add(g);
      collectibles.push({ mesh: g, x, y: 1.5, z, kind, value: val, active: true, respawnTimer: 0 });
    });

    // --- Fluffy Clouds ---
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, emissive: 0x1e293b, emissiveIntensity: 0.02 });
    for (let i = 0; i < 16; i++) {
      const cg = new THREE.Group();
      const puffs = 3 + (i % 2);
      for (let p = 0; p < puffs; p++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(5 + Math.random() * 4, 8, 8), cloudMat);
        s.scale.set(1.3, 0.65, 1.0);
        s.position.set((p - 1) * 5.5, Math.random() * 1.6, (Math.random() - 0.5) * 3);
        cg.add(s);
      }
      cg.position.set((Math.random() - 0.5) * 340, 54 + Math.random() * 24, (Math.random() - 0.5) * 320);
      scene.add(cg);
      clouds.push(cg);
    }

    // --- Night Stars ---
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(360 * 3);
    for (let i = 0; i < 360; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      const r = 360;
      starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      starPos[i * 3 + 1] = Math.cos(phi) * r + 20;
      starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.8, transparent: true, opacity: 0 }));
    scene.add(stars);

    // --- Monsoon Rain Particles ---
    const rainCount = 420;
    const rainGeo = new THREE.BufferGeometry();
    const rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 90;
      rainPos[i * 3 + 1] = Math.random() * 44;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.42, transparent: true, opacity: 0.72 }));
    rain.visible = false;
    scene.add(rain);

    // =========================================================================
    // INFINITE / ENDLESS PROCEDURAL CHUNK STREAMING ENGINE (NO ENDING POINT!)
    // =========================================================================
    const CHUNK_SIZE = 180;
    const STREAM_RADIUS = 2; // 5x5 active grid (~900x900m rendered at once)
    const activeChunks = new Map(); // key "cx,cz" -> { group, cx, cz, colliders, ramps, rings, drops, district }
    const BIOMES = ['skyline', 'oasis', 'stunt', 'township', 'villa_estate'];
    const BIOME_NAMES = {
      skyline: 'Endless Skyline',
      oasis: 'Palm Oasis',
      stunt: 'Infinite Stunt Park',
      township: 'Desi Township',
      villa_estate: 'Royal Estates'
    };

    function hash2D(cx, cz) {
      let n = Math.imul(cx, 374761393) + Math.imul(cz, 668265263);
      n = (n ^ (n >>> 13)) >>> 0;
      n = Math.imul(n, 1274126177) >>> 0;
      return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }

    // Shared geometries & materials for ultra-fast mobile chunk streaming
    const chRoadMatNS = new THREE.MeshStandardMaterial({
      map: (() => { const t = roadTex.clone(); t.needsUpdate = true; t.repeat.set(1, 13); return t; })(),
      roughness: 0.85
    });
    const chRoadMatEW = new THREE.MeshStandardMaterial({
      map: (() => { const t = roadTex.clone(); t.needsUpdate = true; t.repeat.set(1, 13); return t; })(),
      roughness: 0.85
    });
    const chRoadGeo = new THREE.BoxGeometry(11, 0.12, CHUNK_SIZE);
    const chSandMat = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.94 });
    const chMarbleMat = new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.35 });
    const chPoolMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, metalness: 0.25, roughness: 0.14, emissive: 0x0891b2, emissiveIntensity: 0.22 });
    const chRampMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.25, roughness: 0.5 });
    const chRailMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xd97706, emissiveIntensity: 0.25 });
    const chRingMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.5, roughness: 0.18, emissive: 0xf59e0b, emissiveIntensity: 0.6 });
    const chTowerMats = winTextures.map((t) => new THREE.MeshStandardMaterial({ map: t, metalness: 0.35, roughness: 0.35 }));
    const chHouseMats = houseColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78 }));
    const chRoofMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.88 });
    const chUmbMats = umbColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
    const chGoldBoxGeo = new THREE.BoxGeometry(1.3, 0.88, 0.42);
    const chDiaGeo = new THREE.OctahedronGeometry(0.9, 0);
    const chHaloGeo = new THREE.TorusGeometry(1.25, 0.08, 6, 16);
    const chGoldDropMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.15, emissive: 0xd97706, emissiveIntensity: 0.6 });
    const chDiaDropMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.6, roughness: 0.15, emissive: 0x0284c7, emissiveIntensity: 0.65 });
    const chGoldHaloMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.7 });
    const chDiaHaloMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.7 });
    const chPalmTrunkGeo = new THREE.CylinderGeometry(0.24, 0.4, 7.2, 6);
    const chPalmFrondGeo = new THREE.BoxGeometry(0.65, 0.16, 4.0);
    const chLampPoleGeo = new THREE.CylinderGeometry(0.14, 0.18, 6.2, 6);
    const chLampBulbGeo = new THREE.SphereGeometry(0.32, 6, 6);
    const chSharedBulbMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 0.2 });
    lamps.push(chSharedBulbMat);

    const chSigns = [
      new THREE.MeshStandardMaterial({ map: makeBillboardTex('SHERU EMPIRE', 'UNLIMITED WORLD', '#1c1917', '#fef08a', '#facc15') }),
      new THREE.MeshStandardMaterial({ map: makeBillboardTex('ROYAL ZONE', 'NO ENDING POINT', '#0f172a', '#ffffff', '#38bdf8') }),
      new THREE.MeshStandardMaterial({ map: makeBillboardTex('ENDLESS CITY', 'DRIVE FOREVER', '#18181b', '#fde047', '#f59e0b') })
    ];

    function makeChunkPalm(lx, lz, sc) {
      const g = new THREE.Group();
      const tr = new THREE.Mesh(chPalmTrunkGeo, trunkMat);
      tr.position.y = 3.6 * sc;
      tr.scale.setScalar(sc);
      g.add(tr);
      const top = new THREE.Group();
      top.position.y = 7.2 * sc;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const fr = new THREE.Mesh(chPalmFrondGeo, leafMat);
        fr.scale.setScalar(sc);
        fr.rotation.y = a;
        fr.rotation.x = 0.35;
        fr.position.set(Math.sin(a) * 1.55 * sc, 0, Math.cos(a) * 1.55 * sc);
        top.add(fr);
      }
      g.add(top);
      g.position.set(lx, 0, lz);
      return g;
    }

    function makeChunkDrop(wx, wz, kind, val) {
      const g = new THREE.Group();
      const isDia = kind === 'diamond';
      const core = new THREE.Mesh(isDia ? chDiaGeo : chGoldBoxGeo, isDia ? chDiaDropMat : chGoldDropMat);
      const halo = new THREE.Mesh(chHaloGeo, isDia ? chDiaHaloMat : chGoldHaloMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = -0.8;
      g.add(core, halo);
      g.position.set(wx, 1.5, wz);
      scene.add(g);
      const item = { mesh: g, x: wx, y: 1.5, z: wz, kind, value: val, active: true, respawnTimer: 0, chunkKey: null };
      collectibles.push(item);
      return item;
    }

    function buildChunk(cx, cz) {
      const key = `${cx},${cz}`;
      if (activeChunks.has(key)) return;
      const baseX = cx * CHUNK_SIZE;
      const baseZ = cz * CHUNK_SIZE;
      const rng = hash2D(cx, cz);
      const rng2 = hash2D(cx + 17, cz - 31);
      const rng3 = hash2D(cx - 53, cz + 71);
      const biome = BIOMES[Math.floor(rng * BIOMES.length)];

      const group = new THREE.Group();
      group.position.set(baseX, 0, baseZ);

      const chColliders = [];
      const chRamps = [];
      const chRings = [];
      const chDrops = [];

      function pushCol(lx, lz, sx, sz, h) {
        const c = { minX: baseX + lx - sx / 2, maxX: baseX + lx + sx / 2, minZ: baseZ + lz - sz / 2, maxZ: baseZ + lz + sz / 2, height: h };
        colliders.push(c);
        chColliders.push(c);
      }

      // Skip overwriting core Royal Capital footprint (x: -145..195, z: -140..125)
      const isCore = Math.abs(baseX) < 180 && Math.abs(baseZ) < 180;
      if (isCore) {
        activeChunks.set(key, { group, cx, cz, colliders: [], ramps: [], rings: [], drops: [], district: null });
        return;
      }

      // Seamless cross-highway connecting infinitely across every chunk!
      const roadNS = new THREE.Mesh(chRoadGeo, chRoadMatNS);
      roadNS.position.set(0, 0.03, 0);
      roadNS.receiveShadow = true;
      const roadEW = new THREE.Mesh(chRoadGeo, chRoadMatEW);
      roadEW.rotation.y = Math.PI / 2;
      roadEW.position.set(0, 0.04, 0);
      roadEW.receiveShadow = true;
      group.add(roadNS, roadEW);

      // Intersection lamps
      [[-9, -9], [9, 9], [-9, 48], [9, -48]].forEach(([lx, lz]) => {
        const pole = new THREE.Mesh(chLampPoleGeo, poleMat);
        pole.position.set(lx, 3.1, lz);
        const bulb = new THREE.Mesh(chLampBulbGeo, chSharedBulbMat);
        bulb.position.set(lx, 6.2, lz);
        group.add(pole, bulb);
      });

      // Biome-specific landmarks (kept clear of center roads [-10..10])
      if (biome === 'skyline') {
        const corners = [[-44, -44], [44, -44], [-44, 44], [44, 44]];
        corners.forEach(([lx, lz], i) => {
          const w = 14 + (i % 2) * 4;
          const h = 18 + Math.floor(hash2D(cx + i, cz - i) * 30);
          const d = 14 + ((i + 1) % 2) * 4;
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), chTowerMats[(i + Math.floor(rng2 * 4)) % chTowerMats.length]);
          m.position.set(lx, h / 2, lz);
          m.castShadow = true;
          const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.9, d + 0.8), goldMat);
          cap.position.set(lx, h + 0.4, lz);
          group.add(m, cap);
          pushCol(lx, lz, w, d, h);
        });
        const sign = new THREE.Mesh(new THREE.BoxGeometry(15, 6.5, 0.5), chSigns[Math.floor(rng3 * chSigns.length)]);
        sign.position.set(44, 24, -36);
        group.add(sign);
      } else if (biome === 'oasis') {
        const sandPad = new THREE.Mesh(new THREE.BoxGeometry(64, 0.12, 64), chSandMat);
        sandPad.position.set(46, 0.02, 46);
        const pool = new THREE.Mesh(new THREE.BoxGeometry(28, 0.14, 22), chPoolMat);
        pool.position.set(46, 0.04, 46);
        group.add(sandPad, pool);
        [[-38, -40], [-56, -24], [24, 68], [68, 26], [70, 68], [-44, 46]].forEach(([lx, lz], i) => {
          group.add(makeChunkPalm(lx, lz, 0.9 + (i % 3) * 0.15));
        });
        [[26, 26], [66, 62]].forEach(([lx, lz], i) => {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 6), whiteWall);
          pole.position.set(lx, 1.6, lz);
          const top = new THREE.Mesh(new THREE.ConeGeometry(2.3, 0.9, 8), chUmbMats[(i + Math.floor(rng2 * 4)) % chUmbMats.length]);
          top.position.set(lx, 3.3, lz);
          group.add(pole, top);
        });
      } else if (biome === 'stunt') {
        // Two big jump ramps + glowing stunt rings!
        const rampSpecs = [
          { lx: -34, lz: -36, w: 9, len: 18, maxH: 5.0, rotY: 0 },
          { lx: 38, lz: 32, w: 9, len: 18, maxH: 5.4, rotY: Math.PI / 2 }
        ];
        rampSpecs.forEach((rs) => {
          const rg = new THREE.Group();
          rg.position.set(rs.lx, 0, rs.lz);
          rg.rotation.y = rs.rotY;
          const slopeAngle = Math.atan2(rs.maxH, rs.len);
          const mesh = new THREE.Mesh(new THREE.BoxGeometry(rs.w, 0.6, rs.len), chRampMat);
          mesh.rotation.x = -slopeAngle;
          mesh.position.set(0, rs.maxH / 2 - 0.15, 0);
          rg.add(mesh);
          [-rs.w / 2, rs.w / 2].forEach((sx) => {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, rs.len), chRailMat);
            rail.rotation.x = -slopeAngle;
            rail.position.set(sx, rs.maxH / 2 + 0.1, 0);
            rg.add(rail);
          });
          group.add(rg);
          const rObj = { x: baseX + rs.lx, z: baseZ + rs.lz, halfW: rs.w / 2, halfL: rs.len / 2, dirX: Math.sin(rs.rotY), dirZ: Math.cos(rs.rotY), maxH: rs.maxH };
          ramps.push(rObj);
          chRamps.push(rObj);

          // Floating ring ahead of ramp!
          const rx = baseX + rs.lx + Math.sin(rs.rotY) * 18;
          const rz = baseZ + rs.lz + Math.cos(rs.rotY) * 18;
          const ry = rs.maxH + 2.2;
          const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.42, 8, 22), chRingMat);
          ringMesh.position.set(rx, ry, rz);
          ringMesh.rotation.y = rs.rotY;
          scene.add(ringMesh);
          const sRing = { mesh: ringMesh, x: rx, y: ry, z: rz, radius: 5.2, cooldown: 0 };
          stuntRings.push(sRing);
          chRings.push(sRing);
        });
      } else if (biome === 'township') {
        [[-38, -38], [-60, -28], [38, 42], [58, 30], [-42, 42], [42, -40]].forEach(([lx, lz], i) => {
          const h = new THREE.Mesh(new THREE.BoxGeometry(8, 4.6, 7), chHouseMats[(i + Math.floor(rng2 * 5)) % chHouseMats.length]);
          h.position.set(lx, 2.3, lz);
          h.castShadow = true;
          const roof = new THREE.Mesh(new THREE.ConeGeometry(6.4, 2.8, 4), chRoofMat);
          roof.position.set(lx, 6.0, lz);
          roof.rotation.y = Math.PI / 4;
          group.add(h, roof);
          pushCol(lx, lz, 8, 7, 6);
        });
        [[-26, -50], [26, 56], [52, -24], [-56, 26]].forEach(([lx, lz]) => group.add(makeChunkPalm(lx, lz, 1.0)));
      } else {
        // villa_estate
        [[-46, -42], [46, 42]].forEach(([lx, lz]) => {
          const pad = new THREE.Mesh(new THREE.BoxGeometry(34, 0.14, 28), chMarbleMat);
          pad.position.set(lx, 0.04, lz);
          const house = new THREE.Mesh(new THREE.BoxGeometry(20, 8.5, 11), whiteWall);
          house.position.set(lx, 4.25, lz + 5);
          house.castShadow = true;
          const roof = new THREE.Mesh(new THREE.BoxGeometry(22, 1.0, 13), goldMat);
          roof.position.set(lx, 8.8, lz + 5);
          const pool = new THREE.Mesh(new THREE.BoxGeometry(11, 0.18, 6.5), chPoolMat);
          pool.position.set(lx, 0.08, lz - 6);
          group.add(pad, house, roof, pool);
          pushCol(lx, lz + 5, 20, 11, 9);
        });
        [[-64, -28], [-28, -60], [64, 28], [28, 60]].forEach(([lx, lz]) => group.add(makeChunkPalm(lx, lz, 1.05)));
      }

      // Add a collectible drop in every outer chunk so exploring forever stays rewarding!
      const isDia = rng3 > 0.52;
      const dx = (rng2 - 0.5) * 32;
      const dz = (rng3 - 0.5) * 32;
      const dropX = baseX + (Math.abs(dx) < 8 ? 22 : dx);
      const dropZ = baseZ + (Math.abs(dz) < 8 ? -22 : dz);
      const dItem = makeChunkDrop(dropX, dropZ, isDia ? 'diamond' : 'gold', isDia ? 750000 : 250000);
      dItem.chunkKey = key;
      chDrops.push(dItem);

      scene.add(group);
      activeChunks.set(key, {
        group,
        cx,
        cz,
        colliders: chColliders,
        ramps: chRamps,
        rings: chRings,
        drops: chDrops,
        district: `${BIOME_NAMES[biome]} ${cx},${cz}`
      });
    }

    function removeChunk(key) {
      const ch = activeChunks.get(key);
      if (!ch) return;
      scene.remove(ch.group);
      if (ch.colliders.length) {
        const set = new Set(ch.colliders);
        for (let i = colliders.length - 1; i >= 0; i--) if (set.has(colliders[i])) colliders.splice(i, 1);
      }
      if (ch.ramps.length) {
        const set = new Set(ch.ramps);
        for (let i = ramps.length - 1; i >= 0; i--) if (set.has(ramps[i])) ramps.splice(i, 1);
      }
      if (ch.rings.length) {
        const set = new Set(ch.rings);
        for (let i = stuntRings.length - 1; i >= 0; i--) {
          if (set.has(stuntRings[i])) {
            scene.remove(stuntRings[i].mesh);
            stuntRings.splice(i, 1);
          }
        }
      }
      if (ch.drops.length) {
        const set = new Set(ch.drops);
        for (let i = collectibles.length - 1; i >= 0; i--) {
          if (set.has(collectibles[i])) {
            scene.remove(collectibles[i].mesh);
            collectibles.splice(i, 1);
          }
        }
      }
      activeChunks.delete(key);
    }

    let lastChunkX = null;
    let lastChunkZ = null;
    function streamChunks(px, pz) {
      const curX = Math.round(px / CHUNK_SIZE);
      const curZ = Math.round(pz / CHUNK_SIZE);
      if (curX === lastChunkX && curZ === lastChunkZ) return;
      lastChunkX = curX;
      lastChunkZ = curZ;

      for (let dz = -STREAM_RADIUS; dz <= STREAM_RADIUS; dz++) {
        for (let dx = -STREAM_RADIUS; dx <= STREAM_RADIUS; dx++) {
          buildChunk(curX + dx, curZ + dz);
        }
      }
      for (const [key, ch] of activeChunks.entries()) {
        if (Math.abs(ch.cx - curX) > STREAM_RADIUS + 1 || Math.abs(ch.cz - curZ) > STREAM_RADIUS + 1) {
          removeChunk(key);
        }
      }
    }

    // Stream initial surrounding sectors right away!
    streamChunks(0, 0);

    // --- Ground & Ramp Height Query (NO OCEAN DROP-OFF!) ---
    function getGroundY(x, z) {
      let y = 0.08;
      const onBridge = x >= 118 && x <= 158 && Math.abs(z - 54) <= 5.2;
      const onPier = x >= 122 && x <= 153 && Math.abs(z - 16) <= 3.6;
      if (onBridge || onPier) y = 0.42;

      for (const r of ramps) {
        const dx = x - r.x;
        const dz = z - r.z;
        const forward = dx * r.dirX + dz * r.dirZ;
        const right = dx * r.dirZ - dz * r.dirX;
        if (Math.abs(right) <= r.halfW + 0.6 && Math.abs(forward) <= r.halfL) {
          const t = (forward + r.halfL) / (r.halfL * 2);
          y = Math.max(y, t * r.maxH);
        }
      }
      return y;
    }

    // Zero outer boundary clamps — UNLIMITED map in EVERY direction!
    function resolveBuildingCollisions(x, z, radius) {
      let nx = x;
      let nz = z;
      for (const c of colliders) {
        const cx = Math.max(c.minX, Math.min(nx, c.maxX));
        const cz = Math.max(c.minZ, Math.min(nz, c.maxZ));
        const dx = nx - cx;
        const dz = nz - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < radius * radius) {
          if (dSq < 0.0001) {
            nx = c.minX - radius;
          } else {
            const d = Math.sqrt(dSq);
            nx += (dx / d) * (radius - d);
            nz += (dz / d) * (radius - d);
          }
        }
      }
      return { x: nx, z: nz };
    }

    // Weather presets
    const WEATHER = {
      day: { sky: 0x56b4ff, fog: 0x8fd2ff, fogNear: 110, fogFar: 350, sun: 0xfffbeb, sunInt: 1.55, hemiSky: 0xffffff, hemiGnd: 0x86efac, hemiInt: 1.15, lampInt: 0.2, starOp: 0, rain: false, cloudColor: 0xffffff },
      sunset: { sky: 0xf4845f, fog: 0xf9a27c, fogNear: 88, fogFar: 300, sun: 0xffb74d, sunInt: 1.35, hemiSky: 0xfde68a, hemiGnd: 0x7c2d12, hemiInt: 0.85, lampInt: 1.1, starOp: 0.25, rain: false, cloudColor: 0xfed7aa },
      night: { sky: 0x0b132b, fog: 0x0f1a36, fogNear: 72, fogFar: 260, sun: 0x93c5fd, sunInt: 0.52, hemiSky: 0x3b82f6, hemiGnd: 0x0f172a, hemiInt: 0.65, lampInt: 2.1, starOp: 0.95, rain: false, cloudColor: 0x334155 },
      cloudy: { sky: 0x94a3b8, fog: 0xaab7c4, fogNear: 82, fogFar: 260, sun: 0xf1f5f9, sunInt: 0.9, hemiSky: 0xe2e8f0, hemiGnd: 0x475569, hemiInt: 0.95, lampInt: 0.75, starOp: 0, rain: false, cloudColor: 0xe2e8f0 },
      rain: { sky: 0x475569, fog: 0x64748b, fogNear: 60, fogFar: 205, sun: 0xcbd5e1, sunInt: 0.68, hemiSky: 0x94a3b8, hemiGnd: 0x1e293b, hemiInt: 0.78, lampInt: 1.8, starOp: 0, rain: true, cloudColor: 0x64748b }
    };

    function updateWorld(dt, time, weatherName, playerPos, lights) {
      if (playerPos) {
        // Snap endless ground plane to grass tile step (1800 / 90 = 20m) so texture NEVER slides!
        const tileStep = 20;
        infiniteGround.position.x = Math.floor(playerPos.x / tileStep) * tileStep;
        infiniteGround.position.z = Math.floor(playerPos.z / tileStep) * tileStep;
        stars.position.set(playerPos.x, 0, playerPos.z);
        streamChunks(playerPos.x, playerPos.z);
      }

      // Animate showroom car pedestal
      displayCar.rotation.y += dt * 0.65;

      // Animate police station beacons
      beacons[0].scale.setScalar(0.85 + Math.sin(time * 9) * 0.35);
      beacons[1].scale.setScalar(0.85 + Math.cos(time * 9) * 0.35);

      // Animate collectibles & stunt rings
      for (const c of collectibles) {
        if (!c.active) {
          c.respawnTimer -= dt;
          if (c.respawnTimer <= 0) {
            c.active = true;
            c.mesh.visible = true;
          }
        } else {
          c.mesh.rotation.y += dt * 2.2;
          c.mesh.position.y = c.y + Math.sin(time * 3.1 + c.x) * 0.28;
        }
      }
      for (const r of stuntRings) {
        if (r.cooldown > 0) r.cooldown -= dt;
        r.mesh.rotation.z += dt * 0.8;
      }

      // Drift & wrap clouds endlessly around player
      const px = playerPos ? playerPos.x : 0;
      const pz = playerPos ? playerPos.z : 0;
      for (let i = 0; i < clouds.length; i++) {
        const cg = clouds[i];
        cg.position.x += dt * (1.2 + (i % 3) * 0.5);
        if (cg.position.x - px > 220) cg.position.x = px - 220;
        if (cg.position.x - px < -220) cg.position.x = px + 220;
        if (cg.position.z - pz > 220) cg.position.z = pz - 220;
        if (cg.position.z - pz < -220) cg.position.z = pz + 220;
      }

      // Subtle lagoon shimmer
      ocean.position.y = -0.02 + Math.sin(time * 1.4) * 0.02;

      // Weather apply
      const w = WEATHER[weatherName] || WEATHER.day;
      scene.background.lerp(new THREE.Color(w.sky), dt * 1.8);
      scene.fog.color.lerp(new THREE.Color(w.fog), dt * 1.8);
      scene.fog.near += (w.fogNear - scene.fog.near) * Math.min(1, dt * 1.8);
      scene.fog.far += (w.fogFar - scene.fog.far) * Math.min(1, dt * 1.8);
      lights.sun.color.lerp(new THREE.Color(w.sun), dt * 1.8);
      lights.sun.intensity += (w.sunInt - lights.sun.intensity) * Math.min(1, dt * 1.8);
      lights.hemi.color.lerp(new THREE.Color(w.hemiSky), dt * 1.8);
      lights.hemi.groundColor.lerp(new THREE.Color(w.hemiGnd), dt * 1.8);
      lights.hemi.intensity += (w.hemiInt - lights.hemi.intensity) * Math.min(1, dt * 1.8);
      cloudMat.color.lerp(new THREE.Color(w.cloudColor), dt * 1.5);
      stars.material.opacity += (w.starOp - stars.material.opacity) * Math.min(1, dt * 1.8);
      lamps.forEach((lm) => { lm.emissiveIntensity = w.lampInt; });

      rain.visible = w.rain;
      if (w.rain && playerPos) {
        rain.position.set(playerPos.x, 0, playerPos.z);
        const arr = rain.geometry.attributes.position.array;
        for (let i = 0; i < rainCount; i++) {
          arr[i * 3 + 1] -= dt * 42;
          if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 44;
        }
        rain.geometry.attributes.position.needsUpdate = true;
      }
    }

    function getDistrictName(x, z) {
      for (const l of landmarks) {
        if (Math.hypot(x - l.x, z - l.z) < 54) return l.name;
      }
      const cx = Math.round(x / CHUNK_SIZE);
      const cz = Math.round(z / CHUNK_SIZE);
      const ch = activeChunks.get(`${cx},${cz}`);
      if (ch && ch.district) return ch.district;
      return 'Endless Highway ∞';
    }

    return {
      colliders,
      ramps,
      stuntRings,
      collectibles,
      landmarks,
      activeChunks,
      CHUNK_SIZE,
      getGroundY,
      resolveBuildingCollisions,
      updateWorld,
      getDistrictName,
      streamChunks,
      roadRingCoords: { minX: -44, maxX: 44, minZ: -52, maxZ: 28 }
    };
  }

  window.SheruWorld = { buildWorld };
})();
