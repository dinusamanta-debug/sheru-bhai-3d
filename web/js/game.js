/* Sheru Bhai 3D — Core Game Engine, Physics, AI, Missions, Camera & Mini-Map */
(function () {
  const MISSIONS = [
    { id: 'summon_hyper', text: 'Summon a ride from Phone', reward: 500000 },
    { id: 'visit_showroom', text: 'Visit Sheru Motors Showroom', reward: 600000 },
    { id: 'collect_two', text: 'Collect 2 Gold/Diamond drops', target: 2, reward: 750000 },
    { id: 'hit_ring', text: 'Fly or jump through a Stunt Ring', reward: 1000000 },
    { id: 'fly_heli', text: 'Take off in Helicopter or Jet', reward: 850000 },
    { id: 'escape_police', text: 'Raise & escape Wanted Stars', reward: 1200000 }
  ];

  function formatINR(num) {
    const s = Math.floor(num).toString();
    if (s.length <= 3) return '₹ ' + s;
    const last3 = s.slice(-3);
    const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return '₹ ' + rest + ',' + last3;
  }

  class SheruGame {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.minimap = document.getElementById('minimap-canvas');
      this.mmCtx = this.minimap ? this.minimap.getContext('2d') : null;

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (THREE.ACESFilmicToneMapping) {
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.06;
      }
      if (THREE.sRGBEncoding) this.renderer.outputEncoding = THREE.sRGBEncoding;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x5bb2f5);
      this.scene.fog = new THREE.Fog(0xb6dcff, 120, 420);

      // Procedural Sky-to-Ground Environment Map for realistic PBR reflections on cars, glass, gold & chrome!
      try {
        if (THREE.PMREMGenerator) {
          const envScene = new THREE.Scene();
          const envGeo = new THREE.SphereGeometry(20, 24, 16);
          const envCanvas = document.createElement('canvas');
          envCanvas.width = 64;
          envCanvas.height = 128;
          const eCtx = envCanvas.getContext('2d');
          const eg = eCtx.createLinearGradient(0, 0, 0, 128);
          eg.addColorStop(0.0, '#1e6bd6');
          eg.addColorStop(0.38, '#7cc4fa');
          eg.addColorStop(0.5, '#fef6e4');
          eg.addColorStop(0.58, '#8fa37c');
          eg.addColorStop(1.0, '#2e382e');
          eCtx.fillStyle = eg;
          eCtx.fillRect(0, 0, 64, 128);
          // Bright sun glint spot
          const sg = eCtx.createRadialGradient(18, 28, 1, 18, 28, 14);
          sg.addColorStop(0, '#ffffff');
          sg.addColorStop(1, 'rgba(255,248,220,0)');
          eCtx.fillStyle = sg;
          eCtx.fillRect(0, 0, 64, 128);
          const envTex = new THREE.CanvasTexture(envCanvas);
          envTex.encoding = THREE.sRGBEncoding || THREE.LinearSRGBColorSpace;
          const envSphere = new THREE.Mesh(
            envGeo,
            new THREE.MeshBasicMaterial({ map: envTex, side: THREE.BackSide })
          );
          envScene.add(envSphere);
          const pmrem = new THREE.PMREMGenerator(this.renderer);
          pmrem.compileEquirectangularShader && pmrem.compileCubemapShader();
          this.scene.environment = pmrem.fromScene(envScene, 0.04).texture;
          pmrem.dispose();
        }
      } catch (_) {}

      this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.25, 620);

      // Realistic Three-Point Outdoor Lighting (Sun + Sky Hemisphere + Subtle Cool Bounce Fill)
      this.hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x5c7c46, 1.05);
      this.scene.add(this.hemiLight);
      this.sunLight = new THREE.DirectionalLight(0xfff5dc, 1.65);
      this.sunLight.position.set(50, 110, -45);
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(2048, 2048);
      this.sunLight.shadow.bias = -0.0005;
      this.sunLight.shadow.normalBias = 0.03;
      this.sunLight.shadow.camera.near = 20;
      this.sunLight.shadow.camera.far = 280;
      const d = 105;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.scene.add(this.sunLight);
      this.scene.add(this.sunLight.target);
      const fillLight = new THREE.DirectionalLight(0xcbe7ff, 0.45);
      fillLight.position.set(-45, 35, 85);
      this.scene.add(fillLight);

      this.world = window.SheruWorld.buildWorld(this.scene);

      // Player (Original 3D Boy Character)
      this.style = {
        suit: 'original',
        specs: 'none',
        hat: 'none',
        weapon: 'none',
        weaponColor: 0xfacc15
      };
      this.sheru = window.SheruModels.createSheruBhai();
      this.sheru.applyStyle(this.style);
      this.sheru.root.position.set(0, 0.1, 46);
      this.sheru.root.rotation.y = Math.PI;
      this.scene.add(this.sheru.root);

      // State
      this.started = false;
      this.money = 100000000; // ₹ 10 Crore Royal Fortune!
      this.earned = 0;
      this.stuntsDone = 0;
      this.dropsCollected = 0;
      this.missionIdx = 0;
      this.missionProgress = 0;
      this.hadWantedInMission = false;
      this.dailyClaimed = false;

      this.weatherMode = 'auto'; // auto | day | sunset | night | cloudy | rain
      this.activeWeather = 'day';
      this.weatherTimer = 0;

      this.playerVelY = 0;
      this.playerGrounded = true;
      this.walkCycle = 0;
      this.roarAnim = 0;
      this.shootCooldown = 0;

      // Vehicles
      this.vehicles = [];
      this.activeVehicle = null;
      this.nearbyVehicle = null;

      // Spawn iconic initial vehicles
      this._spawnVehicle('truck', 11, 48, Math.PI, false);
      this._spawnVehicle('hypercar', -8, 46, Math.PI / 2, false);
      this._spawnVehicle('diamond_car', 6, 40, Math.PI / 2, false);
      this._spawnVehicle('bike', -20, 44, 0, false);
      this._spawnVehicle('suv', 48, 22, Math.PI, false);
      this._spawnVehicle('heli', -86, -54, Math.PI / 2, false);
      this._spawnVehicle('jet', -112, -48, 0, false);

      // NPC Traffic
      this.traffic = [];
      const trafficColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0xec4899, 0x8b5cf6, 0xfacc15];
      for (let i = 0; i < 8; i++) {
        const car = window.SheruModels.createVehicle('npc', trafficColors[i % trafficColors.length]);
        this.scene.add(car.group);
        this.traffic.push({
          group: car.group,
          meta: car.meta,
          seg: i % 4,
          t: (i * 0.37) % 1,
          speed: 11 + (i % 3) * 3.5,
          respawn: 0,
          blastVel: new THREE.Vector3()
        });
      }

      // Pedestrians
      this.peds = [];
      const shirtCols = [0xf43f5e, 0x0ea5e9, 0x22c55e, 0xf59e0b, 0xa855f7, 0xf97316];
      for (let i = 0; i < 12; i++) {
        const npc = window.SheruModels.createNPC(shirtCols[i % shirtCols.length], 0x1e293b);
        const angle = (i / 12) * Math.PI * 2;
        npc.group.position.set(Math.cos(angle) * 36, 0.1, Math.sin(angle) * 28 - 10);
        this.scene.add(npc.group);
        this.peds.push({ ...npc, angle: Math.random() * Math.PI * 2, turnTimer: 2 + Math.random() * 4, speed: 2.2 + Math.random() * 1.4 });
      }

      // Police Chase System
      this.wantedStars = 0;
      this.wantedTimer = 0;
      this.police = [];

      // Projectiles, Explosions, Exhaust Smoke & Summon Beams
      this.projectiles = [];
      this.particles = [];
      this.smoke = [];
      this.beams = [];
      this.shake = 0;
      this.lastDashAt = 0;
      this.lastSmokeAt = 0;
      this.prevVehSpeed = 0;
      this.targetFov = 60;

      // Camera control
      this.camYaw = Math.PI;
      this.camPitch = 0.28;
      this.selfieMode = false;
      this.cockpitView = false;
      this.steerAngle = 0;
      this.titleOrbit = 0;
      this.cameraSnapshots = [];

      // Inputs
      this.keys = {};
      this.joyVec = { x: 0, y: 0 };
      this.touchSprint = false;
      this.touchFlyUp = false;
      this.touchFlyDown = false;
      this.touchFire = false;
      this.dragActive = false;
      this.dragLastX = 0;
      this.dragLastY = 0;
      this.phoneOpen = false;
      this.activePhoneApp = 'home';

      this._bindEvents();
      this._updateUI();
      this.lastTime = performance.now();
      this.elapsed = 0;
      this._loop(this.lastTime);
    }

    _spawnVehicle(type, x, z, rotY, withBeam = true) {
      const { group, meta } = window.SheruModels.createVehicle(type);
      const gy = this.world.getGroundY(x, z);
      group.position.set(x, gy, z);
      group.rotation.y = rotY;
      this.scene.add(group);
      const v = {
        id: Math.random().toString(36).slice(2, 8),
        type,
        spec: meta.spec,
        group,
        meta,
        speed: 0,
        velY: 0,
        grounded: true,
        steer: 0,
        altitude: 0,
        airTime: 0
      };
      this.vehicles.push(v);

      if (withBeam) {
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(2.6, 3.2, 22, 16, 1, true),
          new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
        );
        beam.position.set(x, gy + 11, z);
        this.scene.add(beam);
        this.beams.push({ mesh: beam, life: 0.85, maxLife: 0.85 });
      }
      return v;
    }

    startGame() {
      window.SheruAudio.init();
      window.SheruAudio.roar();
      this.started = true;
      this.roarAnim = 0.8;
      this.camYaw = this.sheru.root.rotation.y;
      document.getElementById('start-screen').classList.add('hidden');
      document.getElementById('hud').classList.remove('hidden');
      this.toast('👑 Welcome back, Sheru Bhai!');
    }

    _bindEvents() {
      window.addEventListener('resize', () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
      });

      window.addEventListener('keydown', (e) => {
        const k = e.key.toLowerCase();
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
        this.keys[k] = true;
        if (!this.started) {
          if (k === 'enter' || k === ' ') this.startGame();
          return;
        }
        if (k === 'e' || k === 'f') this.toggleVehicle();
        if (k === 'p') this.togglePhone();
        if (k === 'h') this.hornOrRoar();
        if (k === 'r') this.doRoar();
        if (k === 'm') this.toggleSelfie();
        if (k === 'v' && this.activeVehicle) this.toggleCockpitView();
        if (k === 'escape' && this.phoneOpen) this.togglePhone(false);
        if (k === ' ' && !this.activeVehicle && !this.phoneOpen) this.doJump();
      });
      window.addEventListener('keyup', (e) => { this.keys[e.key.toLowerCase()] = false; });

      // Camera drag on canvas (mouse + touch)
      const canvas = this.canvas;
      canvas.addEventListener('pointerdown', (e) => {
        if (!this.started) return;
        window.SheruAudio.init();
        this.dragActive = true;
        this.dragLastX = e.clientX;
        this.dragLastY = e.clientY;
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!this.dragActive || !this.started) return;
        const dx = e.clientX - this.dragLastX;
        const dy = e.clientY - this.dragLastY;
        this.dragLastX = e.clientX;
        this.dragLastY = e.clientY;
        this.camYaw -= dx * 0.0065;
        this.camPitch = Math.max(0.08, Math.min(0.88, this.camPitch + dy * 0.005));
      });
      const endDrag = () => { this.dragActive = false; };
      canvas.addEventListener('pointerup', endDrag);
      canvas.addEventListener('pointercancel', endDrag);

      // Virtual Joystick
      const joyZone = document.getElementById('joystick-zone');
      const joyKnob = document.getElementById('joystick-knob');
      if (joyZone && joyKnob) {
        let joyId = null;
        let rect = null;
        const updateJoy = (clientX, clientY) => {
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const maxR = rect.width * 0.38;
          let dx = clientX - cx;
          let dy = clientY - cy;
          const dist = Math.hypot(dx, dy);
          if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
          joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
          this.joyVec.x = dx / maxR;
          this.joyVec.y = dy / maxR;
        };
        joyZone.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          window.SheruAudio.init();
          joyId = e.pointerId;
          rect = joyZone.getBoundingClientRect();
          try { joyZone.setPointerCapture(joyId); } catch (_) {}
          updateJoy(e.clientX, e.clientY);
        });
        joyZone.addEventListener('pointermove', (e) => {
          if (e.pointerId !== joyId) return;
          e.stopPropagation();
          updateJoy(e.clientX, e.clientY);
        });
        const releaseJoy = (e) => {
          if (e.pointerId !== joyId) return;
          joyId = null;
          joyKnob.style.transform = 'translate(0px, 0px)';
          this.joyVec.x = 0;
          this.joyVec.y = 0;
        };
        joyZone.addEventListener('pointerup', releaseJoy);
        joyZone.addEventListener('pointercancel', releaseJoy);
      }

      // Android Back Button hook
      window.onAndroidBack = () => {
        if (this.phoneOpen) {
          if (this.activePhoneApp !== 'home') this.openPhoneApp('home');
          else this.togglePhone(false);
          return true;
        }
        if (this.selfieMode) {
          this.toggleSelfie(false);
          return true;
        }
        return false;
      };
    }

    // --- Actions ---
    summonVehicle(type) {
      window.SheruAudio.summon();
      const pos = this.activeVehicle ? this.activeVehicle.group.position : this.sheru.root.position;
      const yaw = this.activeVehicle ? this.activeVehicle.group.rotation.y : this.sheru.root.rotation.y;
      const spawnX = pos.x + Math.sin(yaw) * 6.5;
      const spawnZ = pos.z + Math.cos(yaw) * 6.5;
      const resolved = this.world.resolveBuildingCollisions(spawnX, spawnZ, 2.5);
      // Limit total spawned vehicles so performance stays silky on phones
      if (this.vehicles.length > 10) {
        const oldIdx = this.vehicles.findIndex((v) => v !== this.activeVehicle);
        if (oldIdx >= 0) {
          this.scene.remove(this.vehicles[oldIdx].group);
          this.vehicles.splice(oldIdx, 1);
        }
      }
      const v = this._spawnVehicle(type, resolved.x, resolved.z, yaw + Math.PI / 2, true);
      this.toast(`🚗 ${v.spec.name} delivered!`);
      this._checkMission('summon_hyper');
      this.togglePhone(false);
    }

    setStyle(patch) {
      window.SheruAudio.click();
      Object.assign(this.style, patch);
      this.sheru.applyStyle(this.style);
      this._renderPhoneApp();
      this.toast('✨ Royal look updated!');
    }

    setWeather(mode) {
      window.SheruAudio.click();
      this.weatherMode = mode;
      if (mode !== 'auto') this.activeWeather = mode;
      this._renderPhoneApp();
      this.toast(`🌤️ Weather: ${mode.toUpperCase()}`);
    }

    claimDailyBonus() {
      if (this.dailyClaimed) {
        this.toast('💰 Already claimed! Do stunts for more cash.');
        return;
      }
      this.dailyClaimed = true;
      this._addMoney(5000000, '👑 Royal Daily Bonus!');
      this._renderPhoneApp();
    }

    toggleCockpitView(forceState) {
      if (!this.activeVehicle) return;
      const v = this.activeVehicle;
      this.cockpitView = typeof forceState === 'boolean' ? forceState : !this.cockpitView;
      if (v.meta && v.meta.extWindshield) {
        v.meta.extWindshield.visible = !this.cockpitView;
      }
      window.SheruAudio.click();
      this._updateContextButtons();
      this.toast(this.cockpitView ? '🛞 Steering View ON' : '🎥 Chase Camera ON');
    }

    toggleVehicle() {
      if (this.activeVehicle) {
        // Exit vehicle
        const v = this.activeVehicle;
        if (v.meta && v.meta.extWindshield) v.meta.extWindshield.visible = true;
        this.cockpitView = false;
        const exitX = v.group.position.x - Math.cos(v.group.rotation.y) * (v.spec.halfW + 1.8);
        const exitZ = v.group.position.z + Math.sin(v.group.rotation.y) * (v.spec.halfW + 1.8);
        const res = this.world.resolveBuildingCollisions(exitX, exitZ, 0.8);
        this.sheru.root.position.set(res.x, Math.max(this.world.getGroundY(res.x, res.z), v.group.position.y), res.z);
        this.sheru.root.rotation.y = v.group.rotation.y;
        this.sheru.root.visible = true;
        this.scene.add(this.sheru.root);
        this.activeVehicle = null;
        this.selfieMode = false;
        v.speed *= 0.2;
        if (v.meta.flame) v.meta.flame.visible = false;
        window.SheruAudio.click();
        this._updateContextButtons();
      } else if (this.nearbyVehicle) {
        // Enter vehicle
        this.activeVehicle = this.nearbyVehicle;
        this.selfieMode = false;
        this.sheru.root.visible = false;
        this.camYaw = this.activeVehicle.group.rotation.y;
        this.cockpitView = !!this.activeVehicle.spec.hasCockpit;
        if (this.activeVehicle.meta && this.activeVehicle.meta.extWindshield) {
          this.activeVehicle.meta.extWindshield.visible = !this.cockpitView;
        }
        window.SheruAudio.click();
        if (this.activeVehicle.type === 'truck') {
          this.toast('🚚 Royal Truck Steering View! (V / Button to switch)');
        } else {
          this.toast(`🔥 Driving ${this.activeVehicle.spec.name}`);
        }
        if (this.activeVehicle.type === 'heli' || this.activeVehicle.type === 'jet') {
          this._checkMission('fly_heli');
        }
        this._updateContextButtons();
      }
    }

    doJump() {
      if (!this.activeVehicle && this.playerGrounded) {
        this.playerVelY = 12.2;
        this.playerGrounded = false;
        window.SheruAudio.jump();
      }
    }

    doRoar() {
      window.SheruAudio.roar();
      this.roarAnim = 0.85;
      this.shake = Math.max(this.shake, 0.35);
      this.toast('🦁 ROOAAR! Sheru Bhai is here!');
    }

    hornOrRoar() {
      if (this.activeVehicle) window.SheruAudio.horn();
      else this.doRoar();
    }

    fireWeapon() {
      if (this.shootCooldown > 0 || !this.started) return;
      if (this.activeVehicle) {
        this.hornOrRoar();
        return;
      }
      this.shootCooldown = this.style.weapon === 'royal_bazooka' ? 0.48 : 0.22;
      window.SheruAudio.shoot(this.style.weapon);
      this.shake = Math.max(this.shake, this.style.weapon === 'royal_bazooka' ? 0.45 : 0.14);

      const yaw = this.sheru.root.rotation.y;
      const origin = this.sheru.root.position.clone().add(new THREE.Vector3(Math.sin(yaw) * 1.1, 1.45, Math.cos(yaw) * 1.1));
      const size = this.style.weapon === 'royal_bazooka' ? 0.42 : this.style.weapon === 'diamond_beam' ? 0.26 : 0.2;
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(size, 8, 8),
        new THREE.MeshBasicMaterial({ color: this.style.weaponColor })
      );
      mesh.position.copy(origin);
      this.scene.add(mesh);

      const speed = this.style.weapon === 'diamond_beam' ? 78 : this.style.weapon === 'royal_bazooka' ? 46 : 62;
      this.projectiles.push({
        mesh,
        vel: new THREE.Vector3(Math.sin(yaw) * speed, 0.6, Math.cos(yaw) * speed),
        life: 1.6,
        radius: this.style.weapon === 'royal_bazooka' ? 5.2 : 2.6,
        color: this.style.weaponColor
      });
    }

    _spawnExplosion(x, y, z, colorHex = 0xf97316, big = true) {
      window.SheruAudio.explosion();
      this.shake = Math.max(this.shake, big ? 0.72 : 0.35);
      const count = big ? 16 : 9;
      for (let i = 0; i < count; i++) {
        const p = new THREE.Mesh(
          new THREE.BoxGeometry(0.45 + Math.random() * 0.4, 0.45 + Math.random() * 0.4, 0.45 + Math.random() * 0.4),
          new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xfef08a : i % 3 === 1 ? colorHex : 0xef4444 })
        );
        p.position.set(x, y, z);
        this.scene.add(p);
        this.particles.push({
          mesh: p,
          vel: new THREE.Vector3((Math.random() - 0.5) * 18, 6 + Math.random() * 14, (Math.random() - 0.5) * 18),
          life: 0.65 + Math.random() * 0.4
        });
      }
      // Expanding shockwave ring
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.0, 0.25, 6, 18),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(x, Math.max(0.3, y - 0.5), z);
      this.scene.add(ring);
      this.beams.push({ mesh: ring, life: 0.42, maxLife: 0.42, expand: true });
    }

    _raiseWanted(amount = 1) {
      this.wantedStars = Math.min(5, this.wantedStars + amount);
      this.wantedTimer = 18;
      this.hadWantedInMission = true;
      this._updateUI();
      // Spawn police cars near Police Station (in capital) or near player (anywhere in unlimited map!)
      const desired = Math.min(3, this.wantedStars);
      const pPos = this.getPlayerPos();
      const inCapital = Math.hypot(pPos.x, pPos.z) < 190;
      while (this.police.length < desired) {
        const car = window.SheruModels.createVehicle('police');
        const ang = Math.random() * Math.PI * 2;
        const sx = inCapital ? 66 + (Math.random() - 0.5) * 14 : pPos.x + Math.cos(ang) * 58;
        const sz = inCapital ? -56 + (Math.random() - 0.5) * 10 : pPos.z + Math.sin(ang) * 58;
        car.group.position.set(sx, 0.1, sz);
        this.scene.add(car.group);
        this.police.push({ group: car.group, meta: car.meta, speed: 0, sirenFlip: 0 });
      }
    }

    _addMoney(amount, label) {
      this.money += amount;
      this.earned += amount;
      window.SheruAudio.cash();
      this._updateUI();
      if (label) this.toast(`${label} +${formatINR(amount)}`);
    }

    _checkMission(eventId) {
      const m = MISSIONS[this.missionIdx];
      if (!m || m.id !== eventId) return;
      if (m.target) {
        this.missionProgress++;
        if (this.missionProgress < m.target) {
          this._updateUI();
          return;
        }
      }
      this._addMoney(m.reward, '🏆 Mission Complete!');
      this.missionProgress = 0;
      this.missionIdx = (this.missionIdx + 1) % MISSIONS.length;
      this._updateUI();
    }

    // --- Phone UI & Camera Snapshot ---
    togglePhone(forceState) {
      window.SheruAudio.click();
      this.phoneOpen = typeof forceState === 'boolean' ? forceState : !this.phoneOpen;
      const el = document.getElementById('phone-overlay');
      const hudEl = document.getElementById('hud');
      if (el) el.classList.toggle('hidden', !this.phoneOpen);
      if (hudEl) hudEl.classList.toggle('phone-open', this.phoneOpen);
      if (this.phoneOpen) {
        this.activePhoneApp = 'home';
        this._renderPhoneApp();
      } else if (this.selfieMode) {
        this.selfieMode = false;
      }
    }

    openPhoneApp(app) {
      window.SheruAudio.click();
      this.activePhoneApp = app;
      if (app === 'camera') this.selfieMode = true;
      this._renderPhoneApp();
    }

    toggleSelfie(force) {
      window.SheruAudio.click();
      this.selfieMode = typeof force === 'boolean' ? force : !this.selfieMode;
      if (this.selfieMode) {
        this.toast('📸 Selfie Mode ON — Tap shutter!');
        this.phoneOpen = true;
        this.activePhoneApp = 'camera';
        document.getElementById('phone-overlay').classList.remove('hidden');
        document.getElementById('hud').classList.add('phone-open');
        this._renderPhoneApp();
      }
    }

    takeSnapshot() {
      window.SheruAudio.shutter();
      const flash = document.getElementById('camera-flash');
      if (flash) {
        flash.classList.add('active');
        setTimeout(() => flash.classList.remove('active'), 180);
      }
      // Hide phone briefly for crisp clean photo
      const phoneEl = document.getElementById('phone-overlay');
      const prevHidden = phoneEl.classList.contains('hidden');
      phoneEl.classList.add('hidden');
      this.renderer.render(this.scene, this.camera);
      const dataUrl = this.canvas.toDataURL('image/jpeg', 0.86);
      if (!prevHidden) phoneEl.classList.remove('hidden');

      const loc = this.world.getDistrictName(this.getPlayerPos().x, this.getPlayerPos().z);
      this.cameraSnapshots.unshift({ url: dataUrl, loc, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
      if (this.cameraSnapshots.length > 4) this.cameraSnapshots.pop();
      this.toast(`📸 Saved snapshot at ${loc}!`);
      this._renderPhoneApp();
    }

    downloadSnapshot(idx) {
      const snap = this.cameraSnapshots[idx];
      if (!snap) return;
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.toast === 'function') {
          window.AndroidBridge.toast('📸 Snapshot saved in Sheru Gallery!');
          return;
        }
      } catch (_) {}
      const a = document.createElement('a');
      a.href = snap.url;
      a.download = `sheru_bhai_${idx + 1}.jpg`;
      a.click();
    }

    _renderPhoneApp() {
      const body = document.getElementById('phone-body');
      const title = document.getElementById('phone-header-title');
      const backBtn = document.getElementById('phone-back-btn');
      if (!body) return;
      backBtn.style.visibility = this.activePhoneApp === 'home' ? 'hidden' : 'visible';

      if (this.activePhoneApp === 'home') {
        title.textContent = 'SHERU OS';
        body.innerHTML = `
          <div class="phone-home-banner">
            <img src="assets/sheru_icon.jpg" alt="Sheru Bhai" class="phone-avatar"/>
            <div>
              <div class="phone-owner">Sheru Bhai</div>
              <div class="phone-bal-mini">${formatINR(this.money)}</div>
            </div>
          </div>
          <div class="app-grid">
            <button class="app-tile" data-app="vehicles"><span class="app-ico ico-gold">🏎️</span><span>Vehicles</span></button>
            <button class="app-tile" data-app="style"><span class="app-ico ico-ivory">👑</span><span>Style</span></button>
            <button class="app-tile" data-app="weapons"><span class="app-ico ico-ruby">🔫</span><span>Weapons</span></button>
            <button class="app-tile" data-app="bank"><span class="app-ico ico-emerald">🏦</span><span>Bank</span></button>
            <button class="app-tile" data-app="camera"><span class="app-ico ico-sky">📸</span><span>Camera</span></button>
            <button class="app-tile" data-app="weather"><span class="app-ico ico-amber">🌦️</span><span>Weather</span></button>
          </div>
        `;
        body.querySelectorAll('.app-tile').forEach((btn) => {
          btn.onclick = () => this.openPhoneApp(btn.dataset.app);
        });
      } else if (this.activePhoneApp === 'vehicles') {
        title.textContent = 'Vehicles';
        const items = [
          ['truck', 'Royal Truck', 'Steering View • Heavy Boss', 'TRUCK'],
          ['hypercar', 'Lion Hypercar', 'White • Black • Gold', 'FAST'],
          ['diamond_car', 'Diamond Supercar', 'Diamond & Gold Edition', 'ULTRA'],
          ['formula', 'Formula Gold', 'Showroom Race Spec', 'PRO'],
          ['suv', 'Royal SUV', 'Armored Boss Cruiser', 'HEAVY'],
          ['bike', 'Superbike', 'High-Agility Stunt Bike', 'DRIFT'],
          ['heli', 'Royal Helicopter', 'Fly Forever — Unlimited', 'AIR'],
          ['jet', 'Sheru Jet', 'Supersonic Afterburner', 'JET']
        ];
        body.innerHTML = `<div class="list-stack">${items.map(([k, n, d, b]) => `
          <button class="list-card" data-veh="${k}">
            <div><strong>${n}</strong><small>${d}</small></div>
            <span class="mini-tag">${b}</span>
          </button>`).join('')}</div>`;
        body.querySelectorAll('[data-veh]').forEach((el) => {
          el.onclick = () => this.summonVehicle(el.dataset.veh);
        });
      } else if (this.activePhoneApp === 'style') {
        title.textContent = 'Wardrobe';
        const chip = (label, active, fn) => `<button class="chip-btn ${active ? 'active' : ''}" data-fn="${fn}">${label}</button>`;
        body.innerHTML = `
          <div class="sec-label">Eyewear</div>
          <div class="chip-row">
            ${chip('Original (None)', this.style.specs === 'none', 's:none')}
            ${chip('Gold Aviators', this.style.specs === 'gold_aviators', 's:gold_aviators')}
            ${chip('Black Shades', this.style.specs === 'black_shades', 's:black_shades')}
            ${chip('Diamond Specs', this.style.specs === 'diamond_specs', 's:diamond_specs')}
          </div>
          <div class="sec-label">Headwear</div>
          <div class="chip-row">
            ${chip('Original Hair', this.style.hat === 'none', 'h:none')}
            ${chip('Gold Crown', this.style.hat === 'gold_crown', 'h:gold_crown')}
            ${chip('Diamond Crown', this.style.hat === 'diamond_crown', 'h:diamond_crown')}
            ${chip('Black Cap', this.style.hat === 'black_cap', 'h:black_cap')}
            ${chip('White Cap', this.style.hat === 'white_cap', 'h:white_cap')}
          </div>
          <div class="sec-label">Outfit Edition</div>
          <div class="chip-row">
            ${chip('Original Look', this.style.suit === 'original', 'u:original')}
            ${chip('White & Gold', this.style.suit === 'royal_gold', 'u:royal_gold')}
            ${chip('Crimson Boss', this.style.suit === 'crimson', 'u:crimson')}
            ${chip('Ice Diamond', this.style.suit === 'diamond', 'u:diamond')}
          </div>
        `;
        body.querySelectorAll('[data-fn]').forEach((b) => {
          b.onclick = () => {
            const [t, val] = b.dataset.fn.split(':');
            if (t === 's') this.setStyle({ specs: val });
            if (t === 'h') this.setStyle({ hat: val });
            if (t === 'u') this.setStyle({ suit: val });
          };
        });
      } else if (this.activePhoneApp === 'weapons') {
        title.textContent = 'Weapons';
        const colors = [
          ['Gold', 0xfacc15], ['Ruby', 0xef4444], ['Diamond', 0x38bdf8], ['Emerald', 0x10b981], ['Obsidian', 0x1f2937]
        ];
        body.innerHTML = `
          <div class="sec-label">Select Blaster</div>
          <div class="chip-row">
            <button class="chip-btn ${this.style.weapon === 'none' ? 'active' : ''}" data-w="none">None (Clean)</button>
            <button class="chip-btn ${this.style.weapon === 'gold_blaster' ? 'active' : ''}" data-w="gold_blaster">Gold Blaster</button>
            <button class="chip-btn ${this.style.weapon === 'diamond_beam' ? 'active' : ''}" data-w="diamond_beam">Diamond Beam</button>
            <button class="chip-btn ${this.style.weapon === 'royal_bazooka' ? 'active' : ''}" data-w="royal_bazooka">Royal Bazooka</button>
          </div>
          <div class="sec-label">Finish Colour</div>
          <div class="swatch-row">
            ${colors.map(([name, hex]) => `
              <button class="swatch-btn ${this.style.weaponColor === hex ? 'active' : ''}" data-c="${hex}" style="background:#${hex.toString(16).padStart(6, '0')}" title="${name}"></button>
            `).join('')}
          </div>
          <p class="phone-note">Exit your vehicle and tap FIRE to test your blaster & trigger fireworks!</p>
        `;
        body.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => this.setStyle({ weapon: b.dataset.w }); });
        body.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => this.setStyle({ weaponColor: parseInt(b.dataset.c, 10) }); });
      } else if (this.activePhoneApp === 'bank') {
        title.textContent = 'Royal Bank';
        body.innerHTML = `
          <div class="bank-card">
            <small>SHERU BHAI EMPIRE</small>
            <div class="bank-big">${formatINR(this.money)}</div>
            <div class="bank-row"><span>Earned Today</span><strong>${formatINR(this.earned)}</strong></div>
            <div class="bank-row"><span>Stunts Cleared</span><strong>${this.stuntsDone}</strong></div>
            <div class="bank-row"><span>Drops Found</span><strong>${this.dropsCollected}</strong></div>
          </div>
          <button class="phone-cta" id="btn-daily-bonus">${this.dailyClaimed ? 'Daily Bonus Claimed ✓' : 'Claim ₹ 50,00,000 Bonus'}</button>
        `;
        document.getElementById('btn-daily-bonus').onclick = () => this.claimDailyBonus();
      } else if (this.activePhoneApp === 'camera') {
        title.textContent = 'Camera';
        const latest = this.cameraSnapshots[0];
        body.innerHTML = `
          <div class="cam-controls">
            <button class="phone-cta" id="btn-snap">📸 Snap Photo Now</button>
            <button class="chip-btn" id="btn-cam-flip">${this.selfieMode ? 'Switch to Chase View' : 'Selfie Pose View'}</button>
          </div>
          ${latest ? `
            <div class="snap-preview">
              <img src="${latest.url}" alt="Snapshot"/>
              <div class="snap-meta"><span>${latest.loc} • ${latest.time}</span><button class="mini-tag" id="btn-dl-snap">Save</button></div>
            </div>
          ` : '<p class="phone-note">Line up Sheru Bhai in front of the Villa, Beach, or Supercar and tap Snap!</p>'}
        `;
        document.getElementById('btn-snap').onclick = () => this.takeSnapshot();
        document.getElementById('btn-cam-flip').onclick = () => {
          this.selfieMode = !this.selfieMode;
          this._renderPhoneApp();
        };
        const dl = document.getElementById('btn-dl-snap');
        if (dl) dl.onclick = () => this.downloadSnapshot(0);
      } else if (this.activePhoneApp === 'weather') {
        title.textContent = 'Weather';
        const modes = [
          ['auto', 'Auto Cycle'], ['day', 'Sunny Day'], ['sunset', 'Golden Sunset'],
          ['night', 'Starry Night'], ['cloudy', 'Cloudy'], ['rain', 'Monsoon Rain']
        ];
        body.innerHTML = `<div class="chip-row vertical">${modes.map(([k, lbl]) => `
          <button class="list-card ${this.weatherMode === k ? 'active' : ''}" data-we="${k}">
            <strong>${lbl}</strong><span class="mini-tag">${this.weatherMode === k ? 'ON' : 'SET'}</span>
          </button>`).join('')}</div>`;
        body.querySelectorAll('[data-we]').forEach((b) => { b.onclick = () => this.setWeather(b.dataset.we); });
      }
    }

    toast(msg) {
      const el = document.getElementById('toast-banner');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
    }

    getPlayerPos() {
      return this.activeVehicle ? this.activeVehicle.group.position : this.sheru.root.position;
    }

    _updateContextButtons() {
      const enterBtn = document.getElementById('btn-enter');
      const shootBtn = document.getElementById('btn-shoot');
      const jumpBtn = document.getElementById('btn-jump');
      const downBtn = document.getElementById('btn-down');
      const camBtn = document.getElementById('btn-cam-view');
      if (!enterBtn) return;

      if (this.activeVehicle) {
        const isAir = this.activeVehicle.type === 'heli' || this.activeVehicle.type === 'jet';
        enterBtn.classList.remove('hidden');
        enterBtn.innerHTML = '<span>EXIT</span>';
        shootBtn.innerHTML = '<span>HORN</span>';
        jumpBtn.innerHTML = isAir ? '<span>UP ▲</span>' : '<span>BOOST</span>';
        if (downBtn) downBtn.classList.toggle('hidden', !isAir);
        if (camBtn) {
          camBtn.classList.remove('hidden');
          camBtn.classList.toggle('active', this.cockpitView);
          camBtn.textContent = this.cockpitView ? '🎥 CHASE VIEW' : '🛞 STEER VIEW';
        }
      } else {
        enterBtn.classList.toggle('hidden', !this.nearbyVehicle);
        enterBtn.innerHTML = this.nearbyVehicle ? `<span>DRIVE</span>` : '';
        shootBtn.innerHTML = '<span>FIRE</span>';
        jumpBtn.innerHTML = '<span>JUMP</span>';
        if (downBtn) downBtn.classList.add('hidden');
        if (camBtn) camBtn.classList.add('hidden');
      }
    }

    _updateUI() {
      const mEl = document.getElementById('hud-money');
      if (mEl) mEl.textContent = formatINR(this.money);
      const starsEl = document.getElementById('hud-stars');
      if (starsEl) {
        starsEl.innerHTML = this.wantedStars > 0
          ? '★'.repeat(this.wantedStars) + '<span class="dim">' + '★'.repeat(5 - this.wantedStars) + '</span>'
          : '';
      }
      const mText = document.getElementById('hud-mission');
      const m = MISSIONS[this.missionIdx];
      if (mText && m) {
        const prog = m.target ? ` (${this.missionProgress}/${m.target})` : '';
        mText.textContent = `${m.text}${prog}`;
      }
      const spdEl = document.getElementById('hud-speed');
      if (spdEl) {
        const hideForCockpit = this.activeVehicle && this.cockpitView && this.activeVehicle.type === 'truck';
        if (this.activeVehicle && !hideForCockpit) {
          spdEl.classList.remove('hidden');
          const kmh = Math.round(Math.abs(this.activeVehicle.speed) * 3.8);
          spdEl.textContent = `${kmh} KM/H`;
        } else {
          spdEl.classList.add('hidden');
        }
      }
    }

    _drawMinimap() {
      const ctx = this.mmCtx;
      if (!ctx) return;
      const w = this.minimap.width;
      const h = this.minimap.height;
      const pPos = this.getPlayerPos();
      const scale = 0.34;
      const toX = (wx) => w / 2 + (wx - pPos.x) * scale;
      const toY = (wz) => h / 2 + (wz - pPos.z) * scale;

      ctx.clearRect(0, 0, w, h);
      // Endless land background
      ctx.fillStyle = '#3f6212';
      ctx.fillRect(0, 0, w, h);

      // Capital Sandy Beach & Coastal Lagoon
      ctx.fillStyle = '#e6c278';
      ctx.fillRect(toX(92), toY(-110), 40 * scale, 220 * scale);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(toX(119), toY(-110), 58 * scale, 220 * scale);
      ctx.fillStyle = '#e6c278';
      ctx.beginPath();
      ctx.arc(toX(162), toY(54), 24 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Core Highway ring
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.strokeRect(toX(-44), toY(-52), 88 * scale, 80 * scale);

      // Endless streamed chunk highway grid!
      if (this.world.activeChunks) {
        const cs = this.world.CHUNK_SIZE;
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 3;
        for (const ch of this.world.activeChunks.values()) {
          if (!ch.district) continue;
          const bx = ch.cx * cs;
          const bz = ch.cz * cs;
          ctx.beginPath();
          ctx.moveTo(toX(bx), toY(bz - cs / 2));
          ctx.lineTo(toX(bx), toY(bz + cs / 2));
          ctx.moveTo(toX(bx - cs / 2), toY(bz));
          ctx.lineTo(toX(bx + cs / 2), toY(bz));
          ctx.stroke();
        }
      }

      // Landmarks
      for (const l of this.world.landmarks) {
        ctx.fillStyle = l.color;
        ctx.beginPath();
        ctx.arc(toX(l.x), toY(l.z), 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Collectibles
      for (const c of this.world.collectibles) {
        if (!c.active) continue;
        const sx = toX(c.x);
        const sy = toY(c.z);
        if (sx < -6 || sx > w + 6 || sy < -6 || sy > h + 6) continue;
        ctx.fillStyle = c.kind === 'diamond' ? '#38bdf8' : '#facc15';
        ctx.fillRect(sx - 1.8, sy - 1.8, 3.6, 3.6);
      }
      // Police flashing dots
      const flashRed = Math.floor(this.elapsed * 8) % 2 === 0;
      for (const p of this.police) {
        ctx.fillStyle = flashRed ? '#ef4444' : '#3b82f6';
        ctx.beginPath();
        ctx.arc(toX(p.group.position.x), toY(p.group.position.z), 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Player chevron
      const yaw = this.activeVehicle ? this.activeVehicle.group.rotation.y : this.sheru.root.rotation.y;
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-yaw + Math.PI);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(5, 5);
      ctx.lineTo(0, 2);
      ctx.lineTo(-5, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Tiny ∞ Endless badge
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.fillRect(w - 22, 4, 18, 14);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('∞', w - 13, 15);
    }

    _updateWeather(dt) {
      if (this.weatherMode === 'auto') {
        this.weatherTimer += dt;
        const seq = ['day', 'sunset', 'night', 'cloudy', 'rain'];
        const idx = Math.floor(this.weatherTimer / 45) % seq.length;
        this.activeWeather = seq[idx];
      } else {
        this.activeWeather = this.weatherMode;
      }
      const beamsOn = ['sunset', 'night', 'rain', 'cloudy'].includes(this.activeWeather);
      const beamOp = this.activeWeather === 'night' ? 0.14 : this.activeWeather === 'rain' ? 0.11 : 0.08;
      const syncLights = (m) => {
        if (!m || !m.lights || !m.lights.headlightBeams) return;
        for (const b of m.lights.headlightBeams) {
          b.visible = beamsOn;
          if (beamsOn) b.material.opacity = beamOp;
        }
      };
      for (const v of this.vehicles) syncLights(v.meta);
      for (const tc of this.traffic) syncLights(tc.meta);
      for (const p of this.police) syncLights(p.meta);
    }

    _updatePlayerOrVehicle(dt) {
      const k = this.keys;
      const inForward = (k['w'] || k['arrowup'] ? 1 : 0) - (k['s'] || k['arrowdown'] ? 1 : 0) - this.joyVec.y;
      const inRight = (k['d'] || k['arrowright'] ? 1 : 0) - (k['a'] || k['arrowleft'] ? 1 : 0) + this.joyVec.x;
      const mag = Math.min(1, Math.hypot(inForward, inRight));
      const sprint = !!k['shift'] || this.touchSprint;

      if (this.activeVehicle) {
        const v = this.activeVehicle;
        const sp = v.spec;
        const isHeli = v.type === 'heli';
        const isJet = v.type === 'jet';
        const isAir = isHeli || isJet;
        const up = !!k[' '] || this.touchFlyUp;
        const down = !!k['c'] || !!k['q'] || this.touchFlyDown;

        if (isAir) {
          const throttle = Math.max(-0.5, Math.min(1, inForward));
          const targetSpd = isJet ? Math.max(up ? 28 : 0, throttle * sp.maxSpeed) : throttle * sp.maxSpeed;
          v.speed += (targetSpd - v.speed) * Math.min(1, dt * (isJet ? 1.8 : 2.6));
          v.group.rotation.y -= inRight * sp.turn * dt;
          if (up) v.velY = Math.min(20, v.velY + 26 * dt);
          else if (down) v.velY = Math.max(-18, v.velY - 26 * dt);
          else v.velY *= Math.pow(0.2, dt);

          v.group.position.x += Math.sin(v.group.rotation.y) * v.speed * dt;
          v.group.position.z += Math.cos(v.group.rotation.y) * v.speed * dt;
          v.group.position.y += v.velY * dt;
          const gy = this.world.getGroundY(v.group.position.x, v.group.position.z);
          if (v.group.position.y < gy) { v.group.position.y = gy; v.velY = 0; }
          if (v.group.position.y > 90) { v.group.position.y = 90; v.velY = 0; }
          v.altitude = v.group.position.y - gy;

          // UNLIMITED flight — no X/Z boundary walls!

          // Banking visual
          v.meta.bodyTilt.rotation.z += (-inRight * (isJet ? 0.55 : 0.25) - v.meta.bodyTilt.rotation.z) * Math.min(1, dt * 6);
          v.meta.bodyTilt.rotation.x += ((isHeli ? inForward * 0.16 : -v.velY * 0.025) - v.meta.bodyTilt.rotation.x) * Math.min(1, dt * 6);
          v.meta.rotors.forEach((r) => { r.obj.rotation[r.axis] += r.speed * (v.altitude > 0.5 ? 1.5 : 0.8) * dt; });
          if (v.meta.flame) v.meta.flame.scale.setScalar(0.8 + (Math.abs(v.speed) / sp.maxSpeed) * 0.9 + Math.sin(this.elapsed * 30) * 0.1);
        } else {
          const boost = (sprint || up) && inForward > 0.05;
          const top = sp.maxSpeed * (boost ? 1.38 : 1);
          const acc = sp.accel * (boost ? 1.55 : 1);
          if (Math.abs(inForward) > 0.06) {
            v.speed += inForward * acc * dt;
            v.speed = Math.max(-top * 0.42, Math.min(top, v.speed));
          } else {
            v.speed *= Math.pow(0.18, dt);
            if (Math.abs(v.speed) < 0.25) v.speed = 0;
          }
          const steerFactor = Math.min(1, Math.abs(v.speed) / 8) * (v.speed >= 0 ? 1 : -1);
          v.group.rotation.y -= inRight * sp.turn * steerFactor * dt;

          const nx = v.group.position.x + Math.sin(v.group.rotation.y) * v.speed * dt;
          const nz = v.group.position.z + Math.cos(v.group.rotation.y) * v.speed * dt;
          const res = this.world.resolveBuildingCollisions(nx, nz, sp.halfW + 0.35);
          if (Math.hypot(res.x - nx, res.z - nz) > 0.08) v.speed *= 0.35;
          v.group.position.x = res.x;
          v.group.position.z = res.z;

          const gy = this.world.getGroundY(v.group.position.x, v.group.position.z);
          if (v.group.position.y <= gy + 0.18 && v.velY <= 0) {
            if (!v.grounded && v.airTime > 0.45) {
              this.stuntsDone++;
              this._addMoney(Math.round(v.airTime * 150000), '🔥 Royal Jump!');
            }
            // Ramp launch check!
            const onRampBoost = gy > 0.9 && v.speed > 16;
            v.group.position.y = gy;
            v.velY = onRampBoost ? Math.min(19, v.speed * 0.32) : 0;
            v.grounded = !onRampBoost;
            v.airTime = 0;
          } else {
            v.grounded = false;
            v.airTime += dt;
            v.velY -= 26 * dt;
            v.group.position.y += v.velY * dt;
            if (v.group.position.y < gy) { v.group.position.y = gy; }
          }

          if (v.meta.wheels) v.meta.wheels.forEach((w) => { w.rotation.x += v.speed * dt * 1.4; });
          if (v.meta.flame) {
            v.meta.flame.visible = boost;
            if (boost) v.meta.flame.scale.set(1, 0.8 + Math.random() * 0.6, 1);
          }
          // Animate 3D Steering Wheel & front wheels (+angle = clockwise right turn from driver seat!)
          this.steerAngle += (inRight * 1.15 - this.steerAngle) * Math.min(1, dt * 10);
          if (v.meta.steeringWheel) {
            v.meta.steeringWheel.rotation.z = this.steerAngle;
          }
          if (v.meta.frontWheels && v.meta.frontWheels.length) {
            const wSteer = -this.steerAngle * 0.36;
            v.meta.frontWheels.forEach((fw) => { fw.rotation.y = wSteer; });
          }
          // Live animated Royal Truck digital/analog gauge cluster
          if (v.meta.updateDashboard && this.elapsed - this.lastDashAt > 0.06) {
            this.lastDashAt = this.elapsed;
            const kmh = Math.round(Math.abs(v.speed) * 3.8);
            const gear = v.speed < -0.5 ? 'R' : kmh < 2 ? 'P' : 'D' + Math.min(6, Math.max(1, Math.ceil(kmh / 26)));
            const rpmNorm = v.speed === 0 ? 0.14 : Math.min(1, 0.22 + ((kmh % 28) / 28) * 0.65 + (boost ? 0.18 : 0));
            v.meta.updateDashboard(kmh, rpmNorm, gear);
          }
          // Suspension squat on acceleration / dive on braking + cornering body roll
          const accelDelta = Math.max(-1, Math.min(1, (v.speed - this.prevVehSpeed) / Math.max(0.01, dt) / 26));
          this.prevVehSpeed = v.speed;
          const targetPitch = -accelDelta * (v.type === 'truck' ? 0.032 : 0.045);
          v.meta.bodyTilt.rotation.x += (targetPitch - v.meta.bodyTilt.rotation.x) * Math.min(1, dt * 7);
          if (v.type === 'bike') {
            v.meta.bodyTilt.rotation.z += (-inRight * Math.min(1, Math.abs(v.speed) / 20) * 0.38 - v.meta.bodyTilt.rotation.z) * Math.min(1, dt * 8);
          } else {
            v.meta.bodyTilt.rotation.z += (-inRight * Math.min(1, Math.abs(v.speed) / 30) * 0.08 - v.meta.bodyTilt.rotation.z) * Math.min(1, dt * 8);
          }
          // Pooled tire dust & Royal Truck exhaust stack smoke puffs
          if (this.smoke.length < 36 && this.elapsed - this.lastSmokeAt > (v.type === 'truck' ? 0.14 : 0.18)) {
            if (v.type === 'truck' && Math.abs(inForward) > 0.05) {
              this.lastSmokeAt = this.elapsed;
              const yaw = v.group.rotation.y;
              const side = Math.random() > 0.5 ? 1.44 : -1.44;
              const ex = v.group.position.x + Math.cos(yaw) * side - Math.sin(yaw) * 0.45;
              const ez = v.group.position.z - Math.sin(yaw) * side - Math.cos(yaw) * 0.45;
              this._spawnSmoke(ex, v.group.position.y + 4.12, ez, 0x374151, 0.24, 2.2);
            } else if (v.grounded && Math.abs(v.speed) > (boost ? 10 : 20)) {
              this.lastSmokeAt = this.elapsed;
              const yaw = v.group.rotation.y;
              const back = v.spec.halfL * 0.78;
              const side = (Math.random() - 0.5) * v.spec.halfW * 1.4;
              const dx = v.group.position.x - Math.sin(yaw) * back + Math.cos(yaw) * side;
              const dz = v.group.position.z - Math.cos(yaw) * back - Math.sin(yaw) * side;
              this._spawnSmoke(dx, v.group.position.y + 0.28, dz, boost ? 0xfef08a : 0xd6d3d1, boost ? 0.26 : 0.22, 1.3);
            }
          }
          // Dynamic FOV speed warp (60 -> 68 deg)
          this.targetFov = 60 + Math.min(8.5, (Math.abs(v.speed) / sp.maxSpeed) * (boost ? 8.5 : 5.5));
        }

        // Gentle auto-follow camera behind moving vehicle when user isn't dragging
        if (!this.dragActive && !this.selfieMode && Math.abs(v.speed) > 2.5) {
          let diff = v.group.rotation.y - this.camYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.camYaw += diff * Math.min(1, dt * 2.8);
        }
      } else {
        this.prevVehSpeed = 0;
        this.targetFov = 60;
        // On-foot Sheru Bhai movement relative to camera yaw
        const fwdX = Math.sin(this.camYaw);
        const fwdZ = Math.cos(this.camYaw);
        const rgtX = -Math.cos(this.camYaw);
        const rgtZ = Math.sin(this.camYaw);
        const moveX = fwdX * inForward + rgtX * inRight;
        const moveZ = fwdZ * inForward + rgtZ * inRight;
        const moveSpeed = (sprint ? 16.5 : 9.5) * mag;

        if (mag > 0.08) {
          const targetYaw = Math.atan2(moveX, moveZ);
          let diff = targetYaw - this.sheru.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.sheru.root.rotation.y += diff * Math.min(1, dt * 11);

          const nx = this.sheru.root.position.x + Math.sin(targetYaw) * moveSpeed * dt;
          const nz = this.sheru.root.position.z + Math.cos(targetYaw) * moveSpeed * dt;
          const res = this.world.resolveBuildingCollisions(nx, nz, 0.72);
          this.sheru.root.position.x = res.x;
          this.sheru.root.position.z = res.z;
          this.walkCycle += dt * (sprint ? 15 : 9.5);
        } else {
          this.walkCycle += dt * 1.4;
        }

        const gy = Math.max(-0.5, this.world.getGroundY(this.sheru.root.position.x, this.sheru.root.position.z));
        this.playerVelY -= 28 * dt;
        this.sheru.root.position.y += this.playerVelY * dt;
        if (this.sheru.root.position.y <= gy) {
          this.sheru.root.position.y = gy;
          this.playerVelY = 0;
          this.playerGrounded = true;
        }

        // Limb, tail, natural breathing & subtle walking head-bob
        const p = this.sheru.parts;
        const swing = mag > 0.08 ? Math.sin(this.walkCycle) * (sprint ? 0.75 : 0.48) : 0;
        const walkBob = mag > 0.08 ? Math.abs(Math.sin(this.walkCycle)) * (sprint ? 0.065 : 0.036) : 0;
        p.leftLeg.rotation.x = swing;
        p.rightLeg.rotation.x = -swing;
        p.leftArm.rotation.x = -swing * 0.7;
        p.rightArm.rotation.x = this.shootCooldown > 0 ? -1.45 : swing * 0.55 - 0.15;
        p.tail.rotation.y = Math.sin(this.elapsed * 3.5) * 0.35;
        p.torso.position.y = 1.3 + Math.sin(this.elapsed * 2.6) * 0.015 + walkBob;
        p.head.rotation.y = mag > 0.08 ? Math.sin(this.walkCycle) * 0.04 : Math.sin(this.elapsed * 1.4) * 0.12;
        if (this.roarAnim > 0) {
          this.roarAnim -= dt;
          p.head.scale.setScalar(1 + Math.sin(this.roarAnim * 12) * 0.09);
          p.head.rotation.x = -0.22;
        } else {
          p.head.scale.setScalar(1);
          p.head.rotation.x = 0;
        }

        // Nearby vehicle detection
        let closest = null;
        let bestD = 5.4;
        for (const v of this.vehicles) {
          const d = Math.hypot(v.group.position.x - this.sheru.root.position.x, v.group.position.z - this.sheru.root.position.z);
          if (d < bestD) { bestD = d; closest = v; }
        }
        if (closest !== this.nearbyVehicle) {
          this.nearbyVehicle = closest;
          this._updateContextButtons();
        }
      }

      if (this.touchFire && !this.activeVehicle) this.fireWeapon();
      if (this.shootCooldown > 0) this.shootCooldown -= dt;
    }

    _updateNPCsAndPolice(dt) {
      const rr = this.world.roadRingCoords;
      const pPos = this.getPlayerPos();
      const corners = [
        [rr.minX, rr.minZ],
        [rr.maxX, rr.minZ],
        [rr.maxX, rr.maxZ],
        [rr.minX, rr.maxZ]
      ];
      for (const tc of this.traffic) {
        if (tc.respawn > 0) {
          tc.respawn -= dt;
          tc.group.position.addScaledVector(tc.blastVel, dt);
          tc.blastVel.y -= 26 * dt;
          tc.group.rotation.x += dt * 4;
          if (tc.respawn <= 0) { tc.group.rotation.set(0, 0, 0); }
          continue;
        }
        tc.t += (tc.speed * dt) / 86;
        if (tc.t >= 1) { tc.t -= 1; tc.seg = (tc.seg + 1) % 4; }
        const a = corners[tc.seg];
        const b = corners[(tc.seg + 1) % 4];
        const laneOff = 2.8;
        const dx = b[0] - a[0];
        const dz = b[1] - a[1];
        const len = Math.hypot(dx, dz) || 1;
        tc.group.position.set(a[0] + dx * tc.t - (dz / len) * laneOff, 0.1, a[1] + dz * tc.t + (dx / len) * laneOff);
        tc.group.rotation.y = Math.atan2(dx, dz);
        tc.meta.wheels.forEach((w) => { w.rotation.x += tc.speed * dt * 1.4; });

        // Ram check when driving player car
        if (this.activeVehicle && Math.abs(this.activeVehicle.speed) > 12) {
          const dist = Math.hypot(tc.group.position.x - pPos.x, tc.group.position.z - pPos.z);
          if (dist < 3.6 && this.activeVehicle.altitude < 1.5) {
            this._spawnExplosion(tc.group.position.x, 1.4, tc.group.position.z, 0xf97316, false);
            tc.respawn = 3.0;
            tc.blastVel.set((tc.group.position.x - pPos.x) * 4, 12, (tc.group.position.z - pPos.z) * 4);
            this._raiseWanted(1);
            this._addMoney(50000, '💥 Road Smash');
          }
        }
      }

      // Pedestrians — wrap around player seamlessly so the endless world always feels alive!
      for (const ped of this.peds) {
        ped.turnTimer -= dt;
        if (ped.turnTimer <= 0) {
          ped.angle += (Math.random() - 0.5) * 2.2;
          ped.turnTimer = 2 + Math.random() * 4;
        }
        const nx = ped.group.position.x + Math.sin(ped.angle) * ped.speed * dt;
        const nz = ped.group.position.z + Math.cos(ped.angle) * ped.speed * dt;
        if (Math.hypot(nx - pPos.x, nz - pPos.z) < 115) {
          ped.group.position.set(nx, 0.1, nz);
          ped.group.rotation.y = ped.angle;
        } else {
          const ang = Math.random() * Math.PI * 2;
          const r = 34 + Math.random() * 38;
          ped.group.position.set(pPos.x + Math.cos(ang) * r, 0.1, pPos.z + Math.sin(ang) * r);
          ped.angle = Math.random() * Math.PI * 2;
        }
        const sw = Math.sin(this.elapsed * 6 + ped.speed) * 0.45;
        ped.lLeg.rotation.x = sw;
        ped.rLeg.rotation.x = -sw;
      }

      // Police Chase AI
      let closestPoliceDist = 999;
      if (this.wantedStars > 0) {
        this.wantedTimer -= dt;
        for (const p of this.police) {
          const dx = pPos.x - p.group.position.x;
          const dz = pPos.z - p.group.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist < closestPoliceDist) closestPoliceDist = dist;
          const targetYaw = Math.atan2(dx, dz);
          p.group.rotation.y = targetYaw;
          const chaseSpd = Math.min(28 + this.wantedStars * 3.5, Math.max(8, dist * 1.4));
          if (dist > 5.5) {
            const nx = p.group.position.x + Math.sin(targetYaw) * chaseSpd * dt;
            const nz = p.group.position.z + Math.cos(targetYaw) * chaseSpd * dt;
            const res = this.world.resolveBuildingCollisions(nx, nz, 1.5);
            p.group.position.set(res.x, 0.1, res.z);
          }
          p.meta.wheels.forEach((w) => { w.rotation.x += chaseSpd * dt * 1.2; });
          if (p.meta.lightbar) {
            const flip = Math.floor(this.elapsed * 10) % 2 === 0;
            p.meta.lightbar.rMat.emissiveIntensity = flip ? 2.5 : 0.2;
            p.meta.lightbar.bMat.emissiveIntensity = flip ? 0.2 : 2.5;
          }
        }
        if (this.wantedTimer <= 0) {
          this.wantedStars = 0;
          this.police.forEach((p) => this.scene.remove(p.group));
          this.police = [];
          this._addMoney(300000, '😎 Police Escaped!');
          if (this.hadWantedInMission) {
            this.hadWantedInMission = false;
            this._checkMission('escape_police');
          }
          this._updateUI();
        }
      }

      // Audio loop
      window.SheruAudio.updateLoop(dt, {
        inVehicle: !!this.activeVehicle,
        vehType: this.activeVehicle ? this.activeVehicle.type : null,
        speed: this.activeVehicle ? this.activeVehicle.speed : 0,
        altitude: this.activeVehicle ? this.activeVehicle.altitude : 0,
        nitro: !!this.activeVehicle && (this.keys['shift'] || this.touchSprint || this.touchFlyUp),
        wantedStars: this.wantedStars,
        policeClose: closestPoliceDist < 90,
        policeDist: closestPoliceDist
      });
    }

    _spawnSmoke(x, y, z, colorHex = 0xd6d3d1, radius = 0.22, rise = 1.6) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 6, 5),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.42, depthWrite: false })
      );
      m.position.set(x, y, z);
      this.scene.add(m);
      this.smoke.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 1.1, rise + Math.random() * 0.8, (Math.random() - 0.5) * 1.1),
        life: 0.72,
        maxLife: 0.72
      });
    }

    _updateProjectilesAndFX(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.life -= dt;
        pr.mesh.position.addScaledVector(pr.vel, dt);
        let hit = pr.life <= 0 || pr.mesh.position.y < 0;

        if (!hit) {
          // Check traffic hit
          for (const tc of this.traffic) {
            if (tc.respawn > 0) continue;
            if (tc.group.position.distanceTo(pr.mesh.position) < pr.radius + 1.8) {
              hit = true;
              this._spawnExplosion(tc.group.position.x, 1.5, tc.group.position.z, pr.color, true);
              tc.respawn = 3.2;
              tc.blastVel.set(pr.vel.x * 0.25, 16, pr.vel.z * 0.25);
              this._raiseWanted(1);
              this._addMoney(100000, '💥 Kaboom!');
              break;
            }
          }
        }
        if (hit) {
          if (pr.life > 0 && pr.mesh.position.y < 0) {
            this._spawnExplosion(pr.mesh.position.x, 0.5, pr.mesh.position.z, pr.color, false);
          }
          this.scene.remove(pr.mesh);
          this.projectiles.splice(i, 1);
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        p.vel.y -= 28 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += dt * 7;
        p.mesh.rotation.y += dt * 5;
        p.mesh.scale.setScalar(Math.max(0.01, p.life));
        if (p.life <= 0) {
          this.scene.remove(p.mesh);
          this.particles.splice(i, 1);
        }
      }

      for (let i = this.smoke.length - 1; i >= 0; i--) {
        const s = this.smoke[i];
        s.life -= dt;
        const frac = Math.max(0, s.life / s.maxLife);
        s.mesh.position.addScaledVector(s.vel, dt);
        s.mesh.scale.setScalar(1 + (1 - frac) * 2.4);
        s.mesh.material.opacity = frac * 0.42;
        if (s.life <= 0) {
          this.scene.remove(s.mesh);
          s.mesh.geometry.dispose();
          s.mesh.material.dispose();
          this.smoke.splice(i, 1);
        }
      }

      for (let i = this.beams.length - 1; i >= 0; i--) {
        const b = this.beams[i];
        b.life -= dt;
        const t = 1 - b.life / b.maxLife;
        b.mesh.material.opacity = Math.max(0, (1 - t) * 0.65);
        if (b.expand) b.mesh.scale.setScalar(1 + t * 5.2);
        else b.mesh.scale.set(1 - t * 0.6, 1, 1 - t * 0.6);
        if (b.life <= 0) {
          this.scene.remove(b.mesh);
          this.beams.splice(i, 1);
        }
      }
    }

    _checkWorldTriggers() {
      const pPos = this.getPlayerPos();
      // Collectibles
      for (const c of this.world.collectibles) {
        if (!c.active) continue;
        if (Math.hypot(c.x - pPos.x, c.z - pPos.z) < 4.2 && Math.abs(c.y - pPos.y) < 5) {
          c.active = false;
          c.mesh.visible = false;
          c.respawnTimer = 45;
          this.dropsCollected++;
          this._addMoney(c.value, c.kind === 'diamond' ? '💎 Diamond Chest!' : '💼 Gold Briefcase!');
          this._checkMission('collect_two');
        }
      }
      // Stunt Rings
      for (const r of this.world.stuntRings) {
        if (r.cooldown > 0) continue;
        if (Math.hypot(r.x - pPos.x, r.y - pPos.y, r.z - pPos.z) < r.radius) {
          r.cooldown = 6;
          this.stuntsDone++;
          this._addMoney(400000, '🎯 Stunt Ring Bonus!');
          this._checkMission('hit_ring');
        }
      }
      // Showroom mission
      if (Math.hypot(pPos.x - 68, pPos.z - 8) < 16) {
        this._checkMission('visit_showroom');
      }
      // District HUD badge
      const distEl = document.getElementById('hud-district');
      if (distEl) distEl.textContent = this.world.getDistrictName(pPos.x, pPos.z);
    }

    _updateCamera(dt) {
      if (Math.abs(this.camera.fov - this.targetFov) > 0.08) {
        this.camera.fov += (this.targetFov - this.camera.fov) * Math.min(1, dt * 6);
        this.camera.updateProjectionMatrix();
      }
      if (!this.started) {
        // Glamorous orbiting showcase facing Sheru Bhai's front side behind Start screen
        this.titleOrbit += dt * 0.24;
        const dist = 5.4;
        const baseYaw = this.sheru.root.rotation.y + 0.35 + Math.sin(this.titleOrbit) * 0.48;
        this.camera.position.set(
          this.sheru.root.position.x + Math.sin(baseYaw) * dist,
          this.sheru.root.position.y + 2.35,
          this.sheru.root.position.z + Math.cos(baseYaw) * dist
        );
        this.camera.lookAt(this.sheru.root.position.x + 0.85, this.sheru.root.position.y + 1.55, this.sheru.root.position.z);
        return;
      }

      const targetPos = this.getPlayerPos();
      let desiredPos;
      let lookAt;

      if (this.activeVehicle && this.cockpitView) {
        const v = this.activeVehicle;
        v.group.updateMatrixWorld(true);
        let camW;
        let lookW;
        if (v.meta && v.meta.cockpitAnchor && v.meta.cockpitLook) {
          camW = v.meta.cockpitAnchor.clone().applyMatrix4(v.meta.bodyTilt.matrixWorld);
          lookW = v.meta.cockpitLook.clone().applyMatrix4(v.meta.bodyTilt.matrixWorld);
        } else {
          const anchor = new THREE.Vector3(0, v.spec.seatY + 0.72, 0.35);
          const look = new THREE.Vector3(0, v.spec.seatY + 0.48, 8.0);
          camW = anchor.applyMatrix4(v.meta.bodyTilt.matrixWorld);
          lookW = look.applyMatrix4(v.meta.bodyTilt.matrixWorld);
        }
        this.camera.position.copy(camW);
        // Subtle Royal Truck diesel engine idle & road speed micro-vibration
        if (v.type === 'truck') {
          const vib = 0.004 + Math.min(0.012, Math.abs(v.speed) * 0.00035);
          this.camera.position.y += Math.sin(this.elapsed * 34) * vib;
        }
        if (this.shake > 0) {
          this.shake = Math.max(0, this.shake - dt * 2.2);
          this.camera.position.x += (Math.random() - 0.5) * this.shake * 0.4;
          this.camera.position.y += (Math.random() - 0.5) * this.shake * 0.4;
        }
        this.camera.lookAt(lookW);
        this.sunLight.position.set(targetPos.x - 42, 110, targetPos.z - 52);
        this.sunLight.target.position.copy(targetPos);
        return;
      } else if (this.selfieMode && !this.activeVehicle) {
        const yaw = this.sheru.root.rotation.y + Math.sin(this.elapsed * 0.4) * 0.25;
        desiredPos = new THREE.Vector3(
          targetPos.x + Math.sin(yaw) * 4.2,
          targetPos.y + 2.25,
          targetPos.z + Math.cos(yaw) * 4.2
        );
        lookAt = new THREE.Vector3(targetPos.x, targetPos.y + 1.68, targetPos.z);
      } else {
        const dist = this.activeVehicle ? (this.activeVehicle.type === 'jet' ? 14 : this.activeVehicle.type === 'heli' ? 13 : this.activeVehicle.type === 'truck' ? 13.5 : 9.8) : 7.6;
        const heightOffset = this.activeVehicle ? (this.activeVehicle.type === 'truck' ? 3.8 : 2.4) : 1.9;
        desiredPos = new THREE.Vector3(
          targetPos.x - Math.sin(this.camYaw) * Math.cos(this.camPitch) * dist,
          targetPos.y + heightOffset + Math.sin(this.camPitch) * dist * 0.78,
          targetPos.z - Math.cos(this.camYaw) * Math.cos(this.camPitch) * dist
        );
        lookAt = new THREE.Vector3(targetPos.x, targetPos.y + (this.activeVehicle ? (this.activeVehicle.type === 'truck' ? 2.1 : 1.3) : 1.65), targetPos.z);
      }

      this.camera.position.lerp(desiredPos, Math.min(1, dt * 8.5));
      if (this.shake > 0) {
        this.shake = Math.max(0, this.shake - dt * 2.2);
        this.camera.position.x += (Math.random() - 0.5) * this.shake;
        this.camera.position.y += (Math.random() - 0.5) * this.shake;
      }
      this.camera.lookAt(lookAt);

      // Keep sun shadow frustum centered near player
      this.sunLight.position.set(targetPos.x - 42, 110, targetPos.z - 52);
      this.sunLight.target.position.copy(targetPos);
    }

    _loop(now) {
      requestAnimationFrame((t) => this._loop(t));
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.elapsed += dt;

      this._updateWeather(dt);
      const pPos = this.getPlayerPos();
      this.world.updateWorld(dt, this.elapsed, this.activeWeather, pPos, { sun: this.sunLight, hemi: this.hemiLight });

      if (this.started) {
        this._updatePlayerOrVehicle(dt);
        this._updateNPCsAndPolice(dt);
        this._updateProjectilesAndFX(dt);
        this._checkWorldTriggers();
        this._updateUI();
        this._drawMinimap();
      }
      this._updateCamera(dt);
      this.renderer.render(this.scene, this.camera);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    const game = new SheruGame();
    window.sheruGame = game;

    document.getElementById('btn-play').onclick = () => game.startGame();
    document.getElementById('btn-phone').onclick = () => game.togglePhone();
    document.getElementById('phone-close-btn').onclick = () => game.togglePhone(false);
    document.getElementById('phone-back-btn').onclick = () => game.openPhoneApp('home');
    document.getElementById('btn-enter').onclick = () => game.toggleVehicle();
    document.getElementById('btn-cam-view').onclick = () => game.toggleCockpitView();
    document.getElementById('btn-roar').onclick = () => game.hornOrRoar();
    document.getElementById('btn-mute').onclick = (e) => {
      const next = !window.SheruAudio.muted;
      window.SheruAudio.setMuted(next);
      e.currentTarget.textContent = next ? '🔇' : '🔊';
    };
    document.getElementById('btn-weather-quick').onclick = () => {
      const seq = ['day', 'sunset', 'night', 'rain'];
      const next = seq[(seq.indexOf(game.activeWeather) + 1) % seq.length];
      game.setWeather(next);
    };

    const bindHold = (id, onDown, onUp) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => { e.stopPropagation(); window.SheruAudio.init(); onDown(); });
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
      el.addEventListener('pointerleave', onUp);
    };
    bindHold('btn-jump', () => { game.touchFlyUp = true; game.doJump(); }, () => { game.touchFlyUp = false; });
    bindHold('btn-down', () => { game.touchFlyDown = true; }, () => { game.touchFlyDown = false; });
    bindHold('btn-shoot', () => { game.touchFire = true; game.fireWeapon(); }, () => { game.touchFire = false; });
    bindHold('btn-sprint', () => { game.touchSprint = true; }, () => { game.touchSprint = false; });
  });
})();
