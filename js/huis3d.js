/* =====================================================================
   3D-HUIS (360 graden) voor "Isolatie uitgelegd" op de homepage.
   Een doorgesneden huis in de winter: warmte lekt weg (oranje pijlen),
   per stap komt er isolatie in. Rond te draaien met vinger of muis.
   Gebruikt three.js (MIT-licentie), zelf gehost in /js/three.module.min.js.
   Geen externe diensten, geen cookies. Wordt geladen door premium.js
   (window.NIG_IU) zodra de bezoeker in de buurt van dit blok komt.
   Lukt WebGL niet, dan blijft de vaste tekening (SVG) staan.
   ===================================================================== */
import * as THREE from './three.module.min.js';

const cfg = window.NIG_IU;
if (cfg && cfg.houder) {
  try { const api = maak(cfg); if (api) cfg.klaar(api); }
  catch (e) { if (window.console) console.warn('3D-huis niet gestart', e); }
}

function maak(cfg) {
  const houder = cfg.houder;
  const RUSTIG = !!cfg.rustig;

  /* ---------- maten (zelfde als de tekening), in meters ---------- */
  const XC = 5.9, D = 6.0, TW = 0.9, YO = 0.28, YK = 0.6, H = 3.0, ZAF = 2.78;
  const ZG = -0.45, ZB = -2.25, GX0 = -1.0, GY0 = -0.9, GY1 = 7.1;
  const TF = 0.9, ZC = -1.15, ZS0 = -0.3;
  const O = 0.45, ZE = 2.75, ZR = 5.6, TT = 0.22, TI = 0.42;
  const WX0 = 2.9, WZ0 = 0.85, WZ1 = 2.35, DX0 = 0.55, DX1 = 1.5, DZ1 = 2.2;
  const CX = (GX0 + XC) / 2, CY = (GY0 + GY1) / 2;
  const zout = y => ZE + (ZR - ZE) * (1 - Math.abs(y - D / 2) / (D / 2 + O));
  // plan (x langs de voorgevel, y diepte met voorkant op D, z omhoog) -> three (X, Y omhoog, Z)
  const V = (x, y, z) => new THREE.Vector3(x - CX, z, y - CY);
  const R3 = (x, y, z) => new THREE.Vector3(x, z, y);   // richting

  /* ---------- renderer, scène, camera ---------- */
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, powerPreference: 'high-performance'});
  } catch (e) { return null; }
  if (!renderer.getContext()) return null;
  const MOBIEL = window.matchMedia && window.matchMedia('(max-width: 760px)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOBIEL ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  houder.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);
  const doelPunt = new THREE.Vector3(0, 1.45, 0);

  /* ---------- licht: maanlicht, lucht, warm licht binnen ---------- */
  scene.add(new THREE.HemisphereLight(0xc7dcf7, 0x3a2a20, 1.35));
  const maan = new THREE.DirectionalLight(0xe4edff, 2.3);
  maan.position.set(9, 14, 11);
  maan.castShadow = true;
  maan.shadow.mapSize.set(MOBIEL ? 1024 : 2048, MOBIEL ? 1024 : 2048);
  Object.assign(maan.shadow.camera, {left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 45});
  maan.shadow.bias = -0.0005; maan.shadow.normalBias = 0.02;
  scene.add(maan);
  const rand = new THREE.DirectionalLight(0x7fb2ff, 0.9);
  rand.position.set(-10, 6, -9);
  scene.add(rand);
  const lampKamer = new THREE.PointLight(0xffa452, 9, 7.5, 1.4);
  lampKamer.position.copy(V(4.1, 2.9, 1.9));
  scene.add(lampKamer);
  const lampZolder = new THREE.PointLight(0xffa452, 5, 5.5, 1.4);
  lampZolder.position.copy(V(4.6, 3.0, H + 1.3));
  scene.add(lampZolder);

  /* ---------- texturen (getekend in de browser, niets downloaden) ---------- */
  const texCache = {};
  function canvasTex(naam, w, h, teken) {
    if (texCache[naam]) return texCache[naam];
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    teken(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return (texCache[naam] = t);
  }
  let zaad = 7;
  const rnd = () => { zaad = (zaad * 16807) % 2147483647; return (zaad - 1) / 2147483646; };
  const T = {
    baksteen: () => canvasTex('baksteen', 256, 152, (g, w, h) => {
      g.fillStyle = '#d2bcab'; g.fillRect(0, 0, w, h);
      const rh = h / 4, bw = w / 2;
      for (let r = 0; r < 4; r++) for (let i = -1; i < 3; i++) {
        const x = i * bw + (r % 2 ? bw / 2 : 0);
        const l = 40 + rnd() * 14;
        g.fillStyle = `hsl(${12 + rnd() * 8},${48 + rnd() * 10}%,${l}%)`;
        g.fillRect(x + 3, r * rh + 3, bw - 6, rh - 6);
      }
    }),
    pannen: () => canvasTex('pannen', 128, 152, (g, w, h) => {
      g.fillStyle = '#34485f'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 4; r++) {
        const y = r * h / 4;
        const gr = g.createLinearGradient(0, y, 0, y + h / 4);
        gr.addColorStop(0, '#5a7491'); gr.addColorStop(.75, '#3a5068'); gr.addColorStop(1, '#22324a');
        g.fillStyle = gr; g.fillRect(0, y, w, h / 4 - 2);
        g.fillStyle = 'rgba(0,0,0,.22)';
        for (let i = 0; i < 2; i++) g.fillRect(i * w / 2 + (r % 2 ? w / 4 : 0), y, 2, h / 4);
      }
    }),
    grond: () => canvasTex('grond', 256, 256, (g, w, h) => {
      g.fillStyle = '#6a4a33'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '40,26,16' : '150,112,80'},${.08 + rnd() * .12})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
      for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(214,190,160,${.18 + rnd() * .2})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 6, 2 + rnd() * 4, rnd() * 3, 0, 7); g.fill(); }
    }),
    hout: () => canvasTex('hout', 256, 256, (g, w, h) => {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = `hsl(${28 + rnd() * 6},${45 + rnd() * 8}%,${52 + rnd() * 9}%)`; g.fillRect(0, i * h / 8, w, h / 8);
        g.fillStyle = 'rgba(80,50,25,.25)'; g.fillRect(0, i * h / 8, w, 1.5);
        g.fillRect(rnd() * w, i * h / 8, 1.5, h / 8);
      }
    }),
    wol: () => canvasTex('wol', 128, 128, (g, w, h) => {
      g.fillStyle = '#f2cb5a'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#fbe6a2'; g.lineWidth = 4;
      for (let y = 8; y < h; y += 16) { g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, y + Math.sin(x / 10) * 4); g.stroke(); }
    }),
    cellulose: () => canvasTex('cellulose', 128, 128, (g, w, h) => {
      g.fillStyle = '#c8bba4'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 380; i++) { g.fillStyle = rnd() < .5 ? '#a39279' : '#e5dac8'; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 1.5 + rnd() * 2.5); }
    }),
    pur: () => canvasTex('pur', 128, 128, (g, w, h) => {
      g.fillStyle = '#efe5c7'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#d6c79c'; g.lineWidth = 1.6;
      for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(rnd() * w, rnd() * h, 2 + rnd() * 5, 0, 7); g.stroke(); }
    }),
    quad: () => canvasTex('quad', 128, 128, (g, w, h) => {
      g.fillStyle = '#eedb9c'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#d2bb75'; g.lineWidth = 1.6;
      for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(rnd() * w, rnd() * h, 2 + rnd() * 5, 0, 7); g.stroke(); }
    }),
    pir: () => canvasTex('pir', 128, 128, (g, w, h) => {
      g.fillStyle = '#e7d58f'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#c9b46a'; g.fillRect(0, 0, 3, h); g.fillRect(w / 2, 0, 3, h);
      g.fillStyle = '#f5efd2'; g.fillRect(0, 0, w, 4);
    }),
    pif: () => canvasTex('pif', 128, 128, (g, w, h) => {
      g.fillStyle = '#cdd7e0'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 12) { g.fillStyle = '#f3f7fa'; g.fillRect(0, y, w, 3); g.fillStyle = '#a7b5c3'; for (let x = (y / 12) % 2 * 8; x < w; x += 16) g.fillRect(x, y + 3, 2, 9); }
    }),
    eps: () => canvasTex('eps', 128, 128, (g, w, h) => {
      g.fillStyle = '#dfe6ed'; g.fillRect(0, 0, w, h);
      for (let y = 6; y < h + 6; y += 11) for (let x = (y % 22 ? 6 : 0); x < w + 6; x += 11) {
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 4.6, 0, 7); g.fill();
        g.strokeStyle = '#c2ced9'; g.lineWidth = 1; g.stroke();
      }
    }),
  };
  const MAT_TEX = {iuMatWol: 'wol', iuMatCellulose: 'cellulose', iuMatPUR: 'pur', iuMatQuad: 'quad', iuMatPIR: 'pir', iuMatPIF: 'pif', iuMatEPS: 'eps'};
  function texRep(naam, rx, ry) {
    const sleutel = naam + '|' + rx.toFixed(2) + '|' + ry.toFixed(2);
    if (texCache[sleutel]) return texCache[sleutel];
    const t = T[naam]().clone(); t.repeat.set(rx, ry); t.needsUpdate = true;
    return (texCache[sleutel] = t);
  }
  const std = (kleur, extra) => new THREE.MeshStandardMaterial(Object.assign({color: kleur, roughness: .86, metalness: 0}, extra || {}));
  const M = {
    sneeuw: std(0xeaf2f9, {roughness: .95}),
    beton: std(0xb3bdc7), betonDonker: std(0x5b6774),
    binnenblad: std(0xe4ded4), spouwLeeg: std(0x17212c, {roughness: 1}),
    plint: std(0x5c3427), kozijn: std(0xf3f5f7, {roughness: .5}), deur: std(0x1b3550, {roughness: .55}),
    muurIn: std(0xf2e6d4), dakRand: std(0x2b3b4f), schoorsteen: std(0x8a4a35),
    kruipBodem: std(0x3a2a1e, {roughness: 1}), goot: std(0xc7d1da, {roughness: .4, metalness: .3}),
    bank: std(0x2f527a), bankLicht: std(0x3a6292), kussen: std(0x8cc8f2), radiator: std(0xf1f3f5, {roughness: .4}),
    bedHout: std(0xe9e1d4), deken: std(0x8cc8f2), lijst: std(0x20344d), kunst: std(0x1a73b8, {emissive: 0x0a2a44, emissiveIntensity: .3}),
    vloerkleed: std(0xe7d6bf), lampVoet: std(0x1c2b3b), lampKap: std(0xffe2a8, {emissive: 0xffb257, emissiveIntensity: 1.6}),
    glas: new THREE.MeshStandardMaterial({color: 0xbfe5ff, roughness: .08, metalness: .1, transparent: true, opacity: .32, depthWrite: false}),
    gas: new THREE.MeshStandardMaterial({color: 0x9fd4f5, roughness: .2, transparent: true, opacity: .22, depthWrite: false}),
    coating: new THREE.MeshBasicMaterial({color: 0xf4be3f, transparent: true, opacity: .95}),
    coatingVlak: new THREE.MeshBasicMaterial({color: 0xf4be3f, transparent: true, opacity: .1, depthWrite: false}),
    raamGloed: new THREE.MeshStandardMaterial({color: 0x412a1a, emissive: 0xffb15a, emissiveIntensity: .9, roughness: .3}),
  };

  /* ---------- bouwstenen ---------- */
  const klikbaar = [];
  // doos in plan-maten; mat is één materiaal of {px,nx,py,ny,pz,nz,rest} (three-assen: px = snedekant, pz = voorkant)
  function doos(x0, x1, y0, y1, z0, z1, mat, opt) {
    opt = opt || {};
    const geo = new THREE.BoxGeometry(Math.max(1e-3, x1 - x0), Math.max(1e-3, z1 - z0), Math.max(1e-3, y1 - y0));
    let mats = mat;
    if (mat && !mat.isMaterial) {
      const r = mat.rest || M.beton;
      mats = [mat.px || r, mat.nx || r, mat.py || r, mat.ny || r, mat.pz || r, mat.nz || r];
    }
    const m = new THREE.Mesh(geo, mats);
    if (opt.pivot === 'onder') { geo.translate(0, (z1 - z0) / 2, 0); m.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, z0)); }
    else if (opt.pivot === 'boven') { geo.translate(0, -(z1 - z0) / 2, 0); m.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, z1)); }
    else m.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
    m.castShadow = opt.schaduw !== false; m.receiveShadow = true;
    if (opt.stap) { m.userData.stap = opt.stap; klikbaar.push(m); }
    (opt.ouder || scene).add(m);
    return m;
  }
  const steen = (rx, ry) => std(0xffffff, {map: texRep('baksteen', rx, ry)});

  /* ---------- grondblok met sneeuw en een kruipruimte ---------- */
  const grondZij = (b, h) => std(0xffffff, {map: texRep('grond', b / 1.6, h / 1.6), roughness: 1});
  const grondMat = (bx, by, h) => ({px: grondZij(by, h), pz: grondZij(bx, h), nx: grondZij(by, h), nz: grondZij(bx, h), py: M.kruipBodem, rest: M.kruipBodem});
  doos(GX0, XC, GY0, GY1, ZB, ZC, grondMat(XC - GX0, GY1 - GY0, ZC - ZB), {schaduw: false});
  doos(GX0, 0, GY0, GY1, ZC, ZG, grondMat(-GX0, GY1 - GY0, ZG - ZC), {schaduw: false});
  doos(0, XC, GY0, 0, ZC, ZG, grondMat(XC, -GY0, ZG - ZC), {schaduw: false});
  doos(0, XC, D, GY1, ZC, ZG, grondMat(XC, GY1 - D, ZG - ZC), {schaduw: false});
  doos(GX0, 0, GY0, GY1, ZG, ZG + 0.06, M.sneeuw, {schaduw: false});
  doos(0, XC, GY0, 0, ZG, ZG + 0.06, M.sneeuw, {schaduw: false});
  doos(0, XC, D, GY1, ZG, ZG + 0.06, M.sneeuw, {schaduw: false});
  // fundering
  doos(0, XC, 0, TF, ZC, ZS0, {rest: M.beton, pz: M.betonDonker}, {stap: 4});
  doos(0, XC, D - TF, D, ZC, ZS0, {rest: M.beton, pz: M.plint}, {stap: 4});
  doos(0, TF, TF, D - TF, ZC, ZS0, M.beton, {stap: 4});
  // bodemisolatie (EPS-parels) in de kruipruimte
  const matBodem = std(0xffffff, {map: texRep('eps', 3, 1)});
  const isoBodem = doos(TF, XC, TF, D - TF, ZC, ZC + 0.32, matBodem, {pivot: 'onder', stap: 5});
  // vloer
  doos(0, XC, 0, D, ZS0, 0, {rest: M.beton, pz: M.plint, nz: M.plint, nx: M.plint}, {stap: 4});
  doos(TW, XC, TW, D - TW, 0, 0.03, std(0xffffff, {map: texRep('hout', 2.5, 2)}), {stap: 4});
  const matVloer = std(0xffffff, {map: texRep('pif', 3, 1)});
  const isoVloer = doos(TF, XC, TF, D - TF, ZS0 - 0.36, ZS0, matVloer, {pivot: 'boven', stap: 4});

  /* ---------- muren met spouw ---------- */
  const matSpouw = std(0xffffff, {map: texRep('wol', 1, 4)});
  const spouwVul = [];
  // een muurstuk langs x (achter- of voorgevel), van buiten naar binnen: buitenblad, spouw, binnenblad
  function gevelStuk(x0, x1, z0, z1, voor) {
    const yb = voor ? [D - YO, D] : [0, YO], ys = voor ? [D - YK, D - YO] : [YO, YK], yi = voor ? [D - TW, D - YK] : [YK, TW];
    const buitenKant = voor ? 'pz' : 'nz';
    const hoek = x0 === 0 ? steen(TW / 0.44, (z1 - z0) / 0.26) : null;
    const mb = {rest: std(0xb9654b)}; mb[buitenKant] = steen((x1 - x0) / 0.44, (z1 - z0) / 0.26); if (hoek) mb.nx = hoek;
    doos(x0, x1, yb[0], yb[1], z0, z1, mb, {stap: 2});
    doos(x0, x1, ys[0], ys[1], z0, z1, hoek ? {rest: M.spouwLeeg, nx: hoek} : M.spouwLeeg, {stap: 2, schaduw: false});
    const mi = {rest: M.binnenblad}; mi[voor ? 'nz' : 'pz'] = M.muurIn; if (hoek) mi.nx = hoek;
    doos(x0, x1, yi[0], yi[1], z0, z1, mi, {stap: 2});
    const vul = doos(x0 + (x0 === 0 ? 0 : 0.002), x1 - 0.002, ys[0] + 0.004, ys[1] - 0.004, z0, z1, matSpouw, {pivot: 'onder', stap: 2, schaduw: false});
    spouwVul.push(vul);
  }
  gevelStuk(0, XC, 0, H, false);                       // achtergevel
  gevelStuk(0, DX0, 0, H, true);                       // voorgevel links van de deur
  gevelStuk(DX0, DX1, DZ1, H, true);                   // boven de deur
  gevelStuk(DX1, WX0, 0, H, true);                     // tussen deur en raam
  gevelStuk(WX0, XC, 0, WZ0, true);                    // onder het raam
  gevelStuk(WX0, XC, WZ1, H, true);                    // boven het raam
  // linker zijgevel (dicht): lagen in x-richting, tussen de voor- en achtergevel
  doos(0, 0.28, TW, D - TW, 0, H, {rest: std(0xb9654b), nx: steen((D - 2 * TW) / 0.44, H / 0.26)}, {stap: 2});
  doos(0.28, 0.6, TW, D - TW, 0, H, M.spouwLeeg, {stap: 2, schaduw: false});
  doos(0.6, TW, TW, D - TW, 0, H, {rest: M.binnenblad, px: M.muurIn}, {stap: 2});
  spouwVul.push(doos(0.284, 0.596, TW, D - TW, 0, H, matSpouw, {pivot: 'onder', stap: 2, schaduw: false}));

  // driehoek van de zijgevel (zolder)
  {
    const vorm = new THREE.Shape();
    vorm.moveTo(0, H); vorm.lineTo(D / 2, zout(D / 2) - TT); vorm.lineTo(D, H); vorm.closePath();
    const geo = new THREE.ExtrudeGeometry(vorm, {depth: TW, bevelEnabled: false});
    // vorm ligt in (y,z); extrusie langs x. In three: vorm-x -> Z, vorm-y -> Y, extrusie -> X
    geo.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0)));
    geo.translate(TW, 0, 0);
    // de voor- en achterkant van een extrusie hebben uv's in meters: één steenpatroon per 0,44 x 0,26 m
    const m = new THREE.Mesh(geo, steen(1 / 0.44, 1 / 0.26));
    m.position.copy(V(0, 0, 0)).setY(0);
    m.castShadow = m.receiveShadow = true; m.userData.stap = 2; klikbaar.push(m);
    scene.add(m);
    // kleine zolderraam in de zijgevel
    doos(-0.03, 0.02, D / 2 - 0.45, D / 2 + 0.45, H + 0.55, H + 1.45, M.kozijn, {schaduw: false});
    doos(-0.05, 0.0, D / 2 - 0.35, D / 2 + 0.35, H + 0.65, H + 1.35, M.raamGloed, {schaduw: false});
  }
  // raam in de achtergevel (alleen aan de buitenkant zichtbaar)
  doos(1.0, 2.4, -0.04, 0.02, 0.85, 2.2, M.kozijn, {schaduw: false});
  doos(1.1, 2.3, -0.06, 0.0, 0.95, 2.1, M.raamGloed, {schaduw: false});
  doos(1.67, 1.73, -0.08, 0.0, 0.95, 2.1, M.kozijn, {schaduw: false});

  /* ---------- voordeur en raam ---------- */
  doos(DX0 - 0.08, DX1 + 0.08, D - 0.04, D + 0.02, 0, DZ1 + 0.08, M.kozijn, {schaduw: false, stap: 2});
  doos(DX0, DX1, D - 0.3, D + 0.03, 0, DZ1, M.deur, {stap: 2});
  doos(DX1 - 0.22, DX1 - 0.12, D + 0.03, D + 0.07, 1.0, 1.08, std(0xf4be3f, {metalness: .6, roughness: .3}), {schaduw: false});
  doos(DX0 + 0.25, DX1 - 0.25, D + 0.031, D + 0.04, 1.35, 1.95, M.raamGloed, {schaduw: false});
  // kozijn rond het raam (de snedekant heeft geen kozijn)
  doos(WX0, XC, D - TW, D, WZ0, WZ0 + 0.1, M.kozijn, {stap: 3});
  doos(WX0, XC, D - TW, D, WZ1 - 0.1, WZ1, M.kozijn, {stap: 3});
  doos(WX0, WX0 + 0.1, D - TW, D, WZ0, WZ1, M.kozijn, {stap: 3});
  doos(4.86, 4.96, D - 0.62, D - 0.08, WZ0, WZ1, M.kozijn, {stap: 3});
  doos(WX0 - 0.1, XC, D, D + 0.12, WZ0 - 0.08, WZ0, std(0xdde3e8), {stap: 3});
  doos(WX0 + 0.1, XC, D - 1.05, D - TW, WZ0 - 0.06, WZ0 + 0.02, std(0xeef1f4), {stap: 3});
  // glas: enkel, HR++ (2 bladen + gas) of triple (3 bladen + 2 gaslagen)
  const g0 = WZ0 + 0.1, g1 = WZ1 - 0.1, gx0 = WX0 + 0.1;
  const blad = (y, mat) => doos(gx0, XC, y - 0.012, y + 0.012, g0, g1, mat, {schaduw: false, stap: 3});
  const glasMat = () => M.glas.clone();
  const glasSets = {
    enkel: [blad(D - 0.36, glasMat())],
    // HR++: twee bladen, gas ertussen en een coating die warmte terugkaatst (als gouden lijn te zien in de doorsnede)
    hr: [blad(D - 0.5, glasMat()), blad(D - 0.22, glasMat()), doos(gx0, XC, D - 0.488, D - 0.232, g0, g1, M.gas.clone(), {schaduw: false}),
      doos(gx0, XC - 0.05, D - 0.49, D - 0.486, g0, g1, M.coatingVlak.clone(), {schaduw: false}), doos(XC - 0.05, XC, D - 0.494, D - 0.482, g0, g1, M.coating.clone(), {schaduw: false})],
    triple: [blad(D - 0.56, glasMat()), blad(D - 0.36, glasMat()), blad(D - 0.16, glasMat()),
      doos(gx0, XC, D - 0.548, D - 0.372, g0, g1, M.gas.clone(), {schaduw: false}), doos(gx0, XC, D - 0.348, D - 0.172, g0, g1, M.gas.clone(), {schaduw: false})],
  };
  Object.values(glasSets).forEach(set => set.forEach(m => { m.userData.basis = m.material.opacity; }));
  let glasSoort = 'hr';

  /* ---------- binnen: kamer en zolder ---------- */
  doos(TW, XC, TW, TW + 0.01, 0, 0.09, std(0xffffff), {schaduw: false});
  doos(2.9, 4.3, TW, TW + 0.04, 1.45, 2.3, M.lijst, {schaduw: false});
  doos(3.0, 4.2, TW + 0.04, TW + 0.05, 1.54, 2.21, M.kunst, {schaduw: false});
  doos(2.5, 5.6, 2.2, 4.3, 0.03, 0.045, M.vloerkleed, {schaduw: false});
  doos(4.75, 5.75, TW, TW + 0.16, 0.25, 1.05, M.radiator);
  doos(2.45, 4.45, TW + 0.1, TW + 1.1, 0.03, 0.44, M.bank);
  doos(2.45, 4.45, TW + 0.1, TW + 0.42, 0.44, 1.0, M.bankLicht);
  doos(4.2, 4.45, TW + 0.1, TW + 1.1, 0.44, 0.66, M.bankLicht);
  doos(2.45, 2.7, TW + 0.1, TW + 1.1, 0.44, 0.66, M.bankLicht);
  doos(3.55, 3.95, TW + 0.44, TW + 0.6, 0.44, 0.84, M.kussen);
  {
    const voet = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 8), M.lampVoet);
    voet.position.copy(V(2.15, TW + 0.45, 0.93)); scene.add(voet);
    const kap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 18, 1, true), M.lampKap);
    kap.position.copy(V(2.15, TW + 0.45, 1.85)); scene.add(kap);
  }
  doos(TW, XC, TW, D - TW, ZAF, H, {rest: std(0xb98a5e), py: std(0xffffff, {map: texRep('hout', 2.5, 2)})}, {stap: 1});
  doos(3.7, 5.65, 2.25, 3.75, H, H + 0.36, M.bedHout);
  doos(3.7, 5.65, 2.25, 3.75, H + 0.36, H + 0.44, M.deken);
  doos(3.85, 4.3, 2.45, 3.55, H + 0.44, H + 0.6, std(0xffffff));

  /* ---------- dak: pannen, dakisolatie, nok, goten, schoorsteen ---------- */
  const a = D / 2 + O, b = ZR - ZE, l = Math.hypot(a, b);
  const matDak = std(0xffffff, {map: texRep('pir', 4, 2)});
  const dakIso = [];
  function dakvlak(voor) {
    const n = voor ? R3(0, b / l, a / l) : R3(0, -b / l, a / l);
    const s = voor ? R3(0, a / l, -b / l) : R3(0, -a / l, -b / l);
    const xas = voor ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-1, 0, 0);
    const g = new THREE.Group();
    g.matrixAutoUpdate = false;
    const nok = V((XC - O) / 2, D / 2, ZR);
    g.matrix.makeBasis(xas, n, s).setPosition(nok);
    scene.add(g);
    // pannenlaag: lokaal x langs de gevel, y = dikte (buiten = 0), z = langs het dakvlak omlaag
    const Lx = XC + O;
    const pan = new THREE.Mesh(new THREE.BoxGeometry(Lx, TT, l), [std(0x2b3b4f), std(0x2b3b4f), std(0xffffff, {map: texRep('pannen', Lx / 0.32, l / 0.38)}), std(0x223144), std(0x2b3b4f), std(0x2b3b4f)]);
    pan.position.set(0, -TT / 2, l / 2);
    pan.castShadow = pan.receiveShadow = true; pan.userData.stap = 1; klikbaar.push(pan);
    g.add(pan);
    // dakisolatie onder de pannen, van de nok tot de muur
    const Ls = (D / 2 - 0.25) * l / a, Lxi = XC - TW + 0.02;
    const iso = new THREE.Mesh(new THREE.BoxGeometry(Lxi, TI, Ls), matDak);
    iso.geometry.translate(0, -TI / 2, 0);
    iso.position.set((voor ? 1 : -1) * ((TW + XC) / 2 - (XC - O) / 2), -TT, Ls / 2);
    iso.userData.stap = 1; klikbaar.push(iso);
    g.add(iso);
    dakIso.push(iso);
  }
  dakvlak(true); dakvlak(false);
  {
    const nok = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, XC + O, 10), std(0x22364d, {roughness: .6}));
    nok.rotation.z = Math.PI / 2; nok.position.copy(V((XC - O) / 2, D / 2, ZR + 0.02)); nok.castShadow = true; scene.add(nok);
    [D + O + 0.05, -O - 0.05].forEach(y => {
      const goot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, XC + O, 10), M.goot);
      goot.rotation.z = Math.PI / 2; goot.position.copy(V((XC - O) / 2, y, ZE - 0.06)); scene.add(goot);
    });
    doos(0.9, 1.62, 1.05, 1.75, 3.9, ZR + 0.55, {rest: M.schoorsteen, nz: steen(0.72 / 0.44, 2.2 / 0.26), pz: steen(0.72 / 0.44, 2.2 / 0.26), px: steen(0.7 / 0.44, 2.2 / 0.26), nx: steen(0.7 / 0.44, 2.2 / 0.26)});
    doos(0.85, 1.67, 1.0, 1.8, ZR + 0.55, ZR + 0.65, std(0x5b2e20));
  }

  /* ---------- warmtepijlen, teruggekaatste warmte, vocht, radiatorwarmte, sneeuw ---------- */
  const golfPad = new THREE.CatmullRomCurve3(Array.from({length: 9}, (_, i) => new THREE.Vector3(Math.sin(i / 8 * Math.PI * 2) * 0.07, i / 8 * 0.62, 0)));
  const golfGeo = new THREE.TubeGeometry(golfPad, 48, 0.034, 6, false);
  const kopGeo = new THREE.ConeGeometry(0.095, 0.2, 12); kopGeo.translate(0, 0.72, 0);
  const omhoog = new THREE.Vector3(0, 1, 0);
  const pijlen = [];
  function pijl(deel, p, r, fase, schaal) {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({color: 0xff6b3d, transparent: true, opacity: 0, depthWrite: false});
    g.add(new THREE.Mesh(golfGeo, mat), new THREE.Mesh(kopGeo, mat));
    const dir = R3(r[0], r[1], r[2]).normalize();
    g.quaternion.setFromUnitVectors(omhoog, dir);
    g.scale.setScalar(schaal || 1);
    const basis = V(p[0], p[1], p[2]);
    g.position.copy(basis);
    scene.add(g);
    pijlen.push({g, mat, basis, dir, fase, deel});
  }
  const nV = [0, b / l, a / l], nA = [0, -b / l, a / l];
  pijl('dak', [0.7, 4.4, zout(4.4) + 0.05], nV, 0.0, 1.2);
  pijl('dak', [2.7, 4.6, zout(4.6) + 0.05], nV, 0.45, 1.2);
  pijl('dak', [4.7, 4.3, zout(4.3) + 0.05], nV, 0.8, 1.1);
  pijl('dak', [3.3, 1.3, zout(1.3) + 0.05], nA, 0.25, 1.1);
  pijl('dak', [XC - 0.08, 1.95, zout(1.95) - TT - TI - 0.38], nA, 0.6, 1.0);
  pijl('muren', [2.05, D + 0.02, 0.8], [0, 1, 0], 0.15);
  pijl('muren', [2.05, D + 0.02, 2.0], [0, 1, 0], 0.65);
  pijl('muren', [XC - 0.08, TW + 0.5, 1.15], [0, -1, 0], 0.35);
  pijl('muren', [XC - 0.08, TW + 0.5, 2.2], [0, -1, 0], 0.85);
  pijl('muren', [3.6, -0.02, 1.4], [0, -1, 0], 0.5);
  pijl('muren', [-0.02, 3.0, 1.4], [-1, 0, 0], 0.1);
  pijl('glas', [3.6, D + 0.02, 1.6], [0, 1, 0], 0.0, 1.15);
  pijl('glas', [5.15, D + 0.02, 1.6], [0, 1, 0], 0.5, 1.15);
  pijl('glas', [XC - 0.08, D - TW - 0.5, 1.6], [0, 1, 0], 0.3);
  pijl('vloer', [XC - 0.1, 1.9, 0.5], [0, 0, -1], 0.2, 0.95);
  pijl('vloer', [XC - 0.1, 3.4, 0.5], [0, 0, -1], 0.7, 0.95);
  pijl('vloer', [XC - 0.1, 4.6, 0.5], [0, 0, -1], 0.45, 0.95);

  const terugPad = new THREE.CatmullRomCurve3([[0, 0], [0, 0.22], [0.05, 0.36], [0.15, 0.42], [0.25, 0.36], [0.3, 0.22], [0.3, 0.06]].map(([x, y]) => new THREE.Vector3(x - 0.15, y, 0)));
  const terugGeo = new THREE.TubeGeometry(terugPad, 40, 0.03, 6, false);
  const terugKop = new THREE.ConeGeometry(0.08, 0.16, 12); terugKop.rotateZ(Math.PI); terugKop.translate(0.15, -0.02, 0);
  const terug = [];
  function terugPijl(deel, p, r) {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({color: 0xf4be3f, transparent: true, opacity: 0, depthWrite: false});
    g.add(new THREE.Mesh(terugGeo, mat), new THREE.Mesh(terugKop, mat));
    const dir = R3(r[0], r[1], r[2]).normalize();
    g.quaternion.setFromUnitVectors(omhoog, dir);
    g.scale.setScalar(1.25);
    g.position.copy(V(p[0], p[1], p[2]));
    scene.add(g);
    terug.push({g, mat, deel, fase: Math.random()});
  }
  terugPijl('dak', [XC - 0.1, 2.0, zout(2.0) - TT - TI - 0.34], nA);
  terugPijl('muren', [XC - 0.1, TW + 0.36, 1.7], [0, -1, 0]);
  terugPijl('glas', [XC - 0.1, D - TW - 0.4, 1.6], [0, 1, 0]);
  terugPijl('vloer', [XC - 0.1, 2.6, 0.38], [0, 0, -1]);

  const drupGeo = new THREE.SphereGeometry(0.055, 12, 10); drupGeo.scale(1, 1.35, 1);
  const druppels = [];
  [[XC - 0.25, 1.5, 0.0], [XC - 0.55, 2.4, 0.3], [XC - 0.2, 3.3, 0.6], [XC - 0.5, 4.2, 0.15], [XC - 0.3, 4.9, 0.45], [XC - 0.7, 3.8, 0.8]].forEach(([x, y, f]) => {
    const mat = new THREE.MeshBasicMaterial({color: 0x8ccbf5, transparent: true, opacity: 0, depthWrite: false});
    const m = new THREE.Mesh(drupGeo, mat); scene.add(m);
    druppels.push({m, mat, x, y, f});
  });

  const radGolf = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 7}, (_, i) => new THREE.Vector3(Math.sin(i / 6 * Math.PI * 2) * 0.05, i / 6 * 0.5, 0))), 30, 0.018, 5, false);
  const radWarm = [4.95, 5.25, 5.55].map((x, i) => {
    const mat = new THREE.MeshBasicMaterial({color: 0xffaa5c, transparent: true, opacity: .7, depthWrite: false});
    const m = new THREE.Mesh(radGolf, mat); m.position.copy(V(x, TW + 0.12, 1.12)); scene.add(m);
    return {m, mat, f: i / 3, y0: m.position.y};
  });

  const nVlok = MOBIEL ? 160 : 260;
  const vlokPos = new Float32Array(nVlok * 3);
  for (let i = 0; i < nVlok; i++) {
    let x, z;
    do { x = (Math.random() - .5) * 14; z = (Math.random() - .5) * 14; } while (Math.abs(x) < 3.9 && Math.abs(z) < 4.4);
    vlokPos[i * 3] = x; vlokPos[i * 3 + 1] = Math.random() * 11 - 2; vlokPos[i * 3 + 2] = z;
  }
  const vlokGeo = new THREE.BufferGeometry(); vlokGeo.setAttribute('position', new THREE.BufferAttribute(vlokPos, 3));
  const vlokken = new THREE.Points(vlokGeo, new THREE.PointsMaterial({color: 0xffffff, size: 0.06, transparent: true, opacity: .8, depthWrite: false}));
  if (!RUSTIG) scene.add(vlokken);

  /* ---------- staat: welke delen zijn geïsoleerd ---------- */
  const DELEN = ['dak', 'muren', 'glas', 'vloer', 'bodem'];
  const staat = {}; DELEN.forEach(d => { staat[d] = {doel: 0, v: 0}; });
  let niveau = 0, niveauDoel = 0, stapNu = 0;
  const MATERIALEN = {dak: matDak, muren: matSpouw, vloer: matVloer, bodem: matBodem};
  const REP = {dak: [4, 2], muren: [1, 4], vloer: [3, 1], bodem: [3, 1]};

  /* ---------- camera: vrij rond te draaien ---------- */
  const graad = Math.PI / 180;
  let theta = 40 * graad, phi = 26 * graad, vTheta = 0;
  let doelTheta = null, doelPhi = null;
  let draai = true, laatsteActie = -1e9, boven = false, inBeeld = true;
  const AANZICHT = {1: [56, 30], 2: [62, 18], 3: [46, 11], 4: [70, 9], 5: [76, 7]};
  let afstand = 21;
  function zetCamera() {
    camera.position.set(doelPunt.x + afstand * Math.sin(theta) * Math.cos(phi), doelPunt.y + afstand * Math.sin(phi), doelPunt.z + afstand * Math.cos(theta) * Math.cos(phi));
    camera.lookAt(doelPunt);
  }
  function maat() {
    const w = houder.clientWidth || 400, h = houder.clientHeight || 400;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // past het hele grondblok in beeld, ook bij smalle schermen
    afstand = 21.8 / Math.min(1, camera.aspect * 1.08);
    camera.updateProjectionMatrix();
  }
  maat();
  if (window.ResizeObserver) new ResizeObserver(maat).observe(houder); else window.addEventListener('resize', maat);

  /* slepen (360 graden) en tikken op een onderdeel */
  const doek = renderer.domElement;
  let sleep = null;
  doek.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    sleep = {x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), bewogen: false, id: e.pointerId, muis: e.pointerType === 'mouse'};
    vTheta = 0;
  });
  doek.addEventListener('pointermove', e => {
    if (!sleep || e.pointerId !== sleep.id) return;
    const dx = e.clientX - sleep.lx, dy = e.clientY - sleep.ly;
    if (!sleep.bewogen) {
      const tx = e.clientX - sleep.x, ty = e.clientY - sleep.y;
      if (Math.abs(tx) < 5 && Math.abs(ty) < 5) return;
      if (!sleep.muis && Math.abs(ty) > Math.abs(tx)) { sleep = null; return; }   // verticaal vegen = scrollen
      sleep.bewogen = true; houder.classList.add('is-sleep');
      try { doek.setPointerCapture(e.pointerId); } catch (err) {}
      if (cfg.gedraaid) cfg.gedraaid();
    }
    const now = performance.now(), dt = Math.max(1, now - sleep.t);
    theta -= dx * 0.0085;
    vTheta = -dx * 0.0085 / dt;
    if (sleep.muis) phi = Math.min(62 * graad, Math.max(4 * graad, phi + dy * 0.006));
    sleep.lx = e.clientX; sleep.ly = e.clientY; sleep.t = now;
    doelTheta = doelPhi = null; laatsteActie = now;
  });
  const los = e => {
    if (!sleep || (e && e.pointerId !== sleep.id)) return;
    const was = sleep; sleep = null; houder.classList.remove('is-sleep');
    laatsteActie = performance.now();
    if (!was.bewogen && e && e.type === 'pointerup') {
      const r = doek.getBoundingClientRect();
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
      const hit = ray.intersectObjects(klikbaar, false).find(h => h.object.visible);
      if (hit && cfg.kies) cfg.kies(hit.object.userData.stap);
    }
  };
  doek.addEventListener('pointerup', los);
  doek.addEventListener('pointercancel', los);
  doek.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') boven = true; });
  doek.addEventListener('pointerleave', () => { boven = false; });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { inBeeld = es[0].isIntersecting; }, {rootMargin: '100px'}).observe(houder);

  /* ---------- labels (genummerde punten) mee laten bewegen ---------- */
  // per onderdeel een of meer aanwijspunten (p = punt, n = richting waarin het vlak kijkt, w = voorkeur)
  const LABELS = {
    1: [{p: [2.2, 4.25, zout(4.25) + 0.05], n: nV}, {p: [3.4, 1.75, zout(1.75) + 0.05], n: nA}],
    2: [{p: [XC, 0.44, 1.7], n: [1, 0, 0], w: 1.35}, {p: [2.2, D + 0.01, 1.45], n: [0, 1, 0]}, {p: [3.9, -0.01, 1.45], n: [0, -1, 0]}, {p: [-0.01, 4.3, 1.45], n: [-1, 0, 0]}],
    3: [{p: [4.3, D + 0.03, 1.95], n: [0, 1, 0]}, {p: [XC, D - 0.36, 1.95], n: [1, 0, 0], w: 1.1}],
    4: [{p: [XC, 1.2, -0.15], n: [1, 0, 0]}],
    5: [{p: [XC, 1.15, ZC + 0.16], n: [1, 0, 0]}],
  };
  const labelEls = (cfg.labels || []).map(el => ({el, ankers: LABELS[+el.getAttribute('data-stap')], toon: 0})).filter(x => x.ankers);
  labelEls.forEach(x => x.ankers.forEach(a => { a.pos = V(...a.p); a.norm = R3(...a.n).normalize(); a.w = a.w || 1; a.zicht = 0; }));
  const tmp = new THREE.Vector3(), naarCam = new THREE.Vector3();
  function plaatsLabels(nu) {
    const w = houder.clientWidth, h = houder.clientHeight;
    labelEls.forEach(x => {
      let doel = x.toon, top = -9;
      x.ankers.forEach((a, i) => {
        naarCam.copy(camera.position).sub(a.pos).normalize();
        a.zicht = naarCam.dot(a.norm);
        const score = a.zicht * a.w + (i === x.toon ? 0.08 : 0);
        if (score > top) { top = score; doel = i; }
      });
      // wisselen van aanwijspunt gebeurt onzichtbaar: eerst uitfaden, dan verplaatsen
      if (doel !== x.toon && x.verborgen && nu - x.verborgenSinds > 260) x.toon = doel;
      const a = x.ankers[x.toon];
      tmp.copy(a.pos).project(camera);
      const sx = (tmp.x + 1) / 2 * w, sy = (1 - tmp.y) / 2 * h;
      const weg = doel !== x.toon || a.zicht < 0.12 || sx < 8 || sx > w - 8 || sy < 8 || sy > h - 8;
      if (weg !== x.verborgen) { x.verborgen = weg; x.verborgenSinds = nu; x.el.classList.toggle('is-verborgen', weg); }
      if (!weg || nu - x.verborgenSinds > 260) {
        x.el.style.left = sx.toFixed(1) + 'px';
        x.el.style.top = sy.toFixed(1) + 'px';
        // tekst links van het nummer als het label rechts in beeld staat
        if (sx > w * 0.64) x.el.classList.add('iu-label-l'); else if (sx < w * 0.56) x.el.classList.remove('iu-label-l');
      }
    });
  }

  /* ---------- tekenlus ---------- */
  let tVorig = performance.now(), tijd = 0;
  function lus(nu) {
    requestAnimationFrame(lus);
    if (!inBeeld || document.hidden) { tVorig = nu; return; }
    const dt = Math.min(0.05, (nu - tVorig) / 1000); tVorig = nu; tijd += dt;
    // camera
    if (!sleep) {
      if (Math.abs(vTheta) > 1e-5) { theta += vTheta * dt * 1000; vTheta *= Math.pow(0.9, dt * 60); }
      else if (doelTheta !== null) {
        let d = doelTheta - theta; d = Math.atan2(Math.sin(d), Math.cos(d));
        const kc = RUSTIG ? 1 : Math.min(1, dt * 2.6);
        theta += d * kc; phi += (doelPhi - phi) * kc;
        if (Math.abs(d) < 0.002 && Math.abs(doelPhi - phi) < 0.002) doelTheta = doelPhi = null;
      } else if (draai && !RUSTIG && !boven && nu - laatsteActie > 3500) {
        theta += dt * 0.16;
      }
    }
    zetCamera();
    // isolatie en effecten
    const k = Math.min(1, dt * (RUSTIG ? 60 : 2.4));
    DELEN.forEach(d => { const s = staat[d]; s.v += (s.doel - s.v) * k; if (Math.abs(s.doel - s.v) < 0.001) s.v = s.doel; });
    niveau += (niveauDoel - niveau) * Math.min(1, dt * 2);
    const zet = (m, v) => { m.scale.y = Math.max(0.001, v); m.visible = v > 0.01; };
    dakIso.forEach(m => zet(m, staat.dak.v));
    spouwVul.forEach(m => zet(m, staat.muren.v));
    zet(isoVloer, staat.vloer.v); zet(isoBodem, staat.bodem.v);
    const gv = staat.glas.v;
    glasSets.enkel.forEach(m => { m.material.opacity = m.userData.basis * (1 - gv); m.visible = gv < 0.99; });
    ['hr', 'triple'].forEach(soort => glasSets[soort].forEach(m => { const v = soort === glasSoort ? gv : 0; m.material.opacity = m.userData.basis * v; m.visible = v > 0.01; }));
    lampKamer.intensity = 6 + niveau * 2.6; lampZolder.intensity = 3 + niveau * 1.8;
    M.raamGloed.emissiveIntensity = 0.7 + niveau * 0.12;
    const bew = RUSTIG ? 0 : 1;
    pijlen.forEach(p => {
      const fase = bew ? (tijd / 2.4 + p.fase) % 1 : 0.5;
      const uit = 1 - staat[p.deel].v;
      p.g.position.copy(p.basis).addScaledVector(p.dir, fase * 0.55);
      p.mat.opacity = Math.sin(fase * Math.PI) * 0.95 * uit;
      p.g.visible = p.mat.opacity > 0.02;
    });
    terug.forEach(t => {
      const v = staat[t.deel].v;
      t.mat.opacity = v * (0.75 + 0.25 * Math.sin((tijd + t.fase * 6) * 2.6 * bew));
      t.g.visible = v > 0.02;
    });
    druppels.forEach(d => {
      const f = bew ? (tijd / 2.8 + d.f) % 1 : 0.5;
      d.m.position.copy(V(d.x, d.y, ZC + 0.08 + f * 0.6));
      d.mat.opacity = Math.sin(f * Math.PI) * 0.9 * (1 - staat.bodem.v);
      d.m.visible = d.mat.opacity > 0.02;
    });
    radWarm.forEach(r => { const f = bew ? (tijd / 2.4 + r.f) % 1 : 0.5; r.m.position.y = r.y0 + f * 0.2; r.mat.opacity = Math.sin(f * Math.PI) * 0.75; });
    if (!RUSTIG) {
      for (let i = 0; i < nVlok; i++) {
        vlokPos[i * 3 + 1] -= dt * (0.45 + (i % 7) * 0.05);
        vlokPos[i * 3] += Math.sin(tijd + i) * dt * 0.04;
        if (vlokPos[i * 3 + 1] < -2.2) vlokPos[i * 3 + 1] = 9;
      }
      vlokGeo.attributes.position.needsUpdate = true;
    }
    renderer.render(scene, camera);
    plaatsLabels(nu);
  }
  zetCamera();
  requestAnimationFrame(lus);

  /* ---------- wat premium.js kan aansturen ---------- */
  return {
    stap(n) {
      stapNu = n;
      const klaar = Math.min(n, 5);
      DELEN.forEach((d, i) => { staat[d].doel = i < klaar ? 1 : 0; });
      niveauDoel = klaar;
      const az = AANZICHT[n];
      draai = !az;
      if (az) { doelTheta = az[0] * graad; doelPhi = az[1] * graad; vTheta = 0; }
      else { doelTheta = null; doelPhi = null; laatsteActie = performance.now() - 2500; }
    },
    materiaal(deel, mat) {
      if (deel === 'glas') { glasSoort = mat === 'triple' ? 'triple' : 'hr'; return; }
      const m = MATERIALEN[deel], tn = MAT_TEX[mat];
      if (!m || !tn) return;
      const r = REP[deel];
      m.map = texRep(tn, r[0], r[1]); m.needsUpdate = true;
    },
  };
}
