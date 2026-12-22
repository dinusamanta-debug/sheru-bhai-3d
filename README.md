# 🦁 Sheru Bhai 3D — Royal Life Simulator

An offline-first 3D open-world Android game inspired by the viral **Sheru Bhai** royal white lion simulator! Play as **Sheru Bhai**, rule the tropical-royal island, summon luxury supercars, bikes, helicopters, and fighter jets from your gold-and-ivory smartphone, customize your look, hit stunt ramps, and outrun police chases.

## Features

- **Play as Sheru Bhai**: Royal white lion in a tailored white-and-gold suit with bow tie, gold chain, lion tail, walk/run/jump animations, and Lion Roar (`ROAR` button / `R`).
- **Open-World Island** (`web/js/world.js`):
  - **Royal Villa** (`SHERU VILLA` facade, columns, swimming pool)
  - **Sheru Motors Showroom** (rotating Gold Formula car pedestal)
  - **Downtown City & Highway Ring** (skyscrapers, glowing streetlamps, traffic & pedestrians)
  - **Airport & Helipad** (runway, hangar, control tower, parked Helicopter & Jet)
  - **Sandy Beach, Pier & Beach Island** (accessible via wooden bridge)
  - **Stunt Arena & Rings** (launch ramps with jump cash bonuses)
  - **Police Station & Desi Village** (wanted stars trigger active siren police chases!)
- **7 Drivable & Flyable Vehicles** (`web/js/models.js`):
  - Lion Hypercar, Diamond Supercar, Formula Gold, Royal SUV, Superbike, Royal Helicopter, and Sheru Jet
- **Gold & Ivory Smartphone (`SHERU OS`)**:
  - **Vehicles**: Summon any vehicle right beside you
  - **Style (Wardrobe)**: Swap eyewear (`Gold Aviators`, `Black Shades`, `Diamond Specs`), headwear (`Gold Crown`, `Diamond Crown`, `Black Cap`, `White Cap`), and suit editions live in 3D
  - **Weapons**: Choose `Gold Blaster`, `Diamond Beam`, or `Royal Bazooka` with 5 customizable finish colors
  - **Bank**: Track your royal fortune (`₹`) and claim your daily bonus
  - **Camera**: Selfie Mode with shutter flash, framed snapshot preview, and save button
  - **Weather**: `Auto Cycle`, `Sunny Day`, `Golden Sunset`, `Starry Night`, `Cloudy`, and `Monsoon Rain`
- **Offline Android App** (`android/`):
  - Native landscape fullscreen `WebView` wrapper (`minSdk 24` / Android 7.0+ → `targetSdk 35` / Android 15)
  - Bundled `three.min.js` + procedural Web Audio SFX synthesizer + native Android haptic vibration
  - **Zero internet permission required** — works 100% offline!

## Controls

- **Android / Touch**: Left virtual joystick to move/steer, drag screen to orbit camera, right action pad for `RUN`, `JUMP`/`UP`, `DOWN`, `DRIVE`/`EXIT`, `FIRE`/`HORN`, `ROAR`.
- **Desktop / Keyboard**: `WASD` / Arrow keys, `Shift` Run/Nitro, `Space` Jump/Fly Up, `C` Fly Down, `E` Enter/Exit Vehicle, `P` Gold Phone, `R` Roar, `M` Selfie Camera.

## Build the Android APK

```bash
./android/build_apk.sh
```

The script syncs `web/` into Android assets, compiles resources & Java sources using the Android SDK (`aapt2`, `javac`, `d8`, `zipalign`, `apksigner`), and outputs a signed **`SheruBhai3D.apk`**. You can also open the `android/` folder directly in Android Studio.
