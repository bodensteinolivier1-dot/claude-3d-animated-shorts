// "He Drank a Coffee, Then Took a Nap" — ~41 s RicksClips-formula short on the office set.
// hook (2 PM zombie office) → Kevin's hour-long nap → sleep inertia (deep sleep after ~30 min) → Dave's coffee nap → mockery →
// science (caffeine kicks in after ~20 min) → alarm → payoff (Reyner & Horne 1997 driving study) → Kevin still asleep.
// Timings: film/story_nap.json (shorts/coffee-nap/timing.json), lip-sync envelope: film/story_nap_env.json.
// Render: XQ="&viewer=1&story=nap" node render.cjs out/nap.mp4 1080 1920 30   (SFX_OUT=file.json dumps the sound cues)
export default async function story(ctx) {
  const { THREE, SR, scene, camera, renderer, canvas, post, U, hemi, sun, SUNDIR, WW, HH, O, Z, FY, OUTF, thua, ti, ex, ALL,
    V, clamp, eio, lerp, place, idle, face, arm, Lw, dirW, look, headC, yawTo, hips, headTurn, waveArms, resetScene, setLook, put, addFace, base } = ctx;

  // ---------- timing ----------
  const T = await (await fetch('./film/story_nap.json')).json();
  const ENV = await (await fetch('./film/story_nap_env.json')).json();
  const LN = Object.fromEntries(T.lines.map(l => [l.id, l])), S = id => LN[id].start, E = id => LN[id].end;
  const DUR = +(E('end') + 2.3).toFixed(2);
  const wt = (id, w, n = 0) => { const xs = LN[id].words.filter(k => k.w.toLowerCase().replace(/[^a-z0-9']/g, '').startsWith(w)); return xs[n] ? xs[n].t : S(id); };
  const amp = t => { const i = Math.round(t * 30); return ENV[i] ?? 0; };
  const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const pulse = (t, a, b) => (t > a && t < b ? Math.sin(seg(t, a, b) * Math.PI) : 0);

  // ---------- faces (RicksClips deadpan family + sleepy / groggy / hyper variants) ----------
  const blinkEyes = (g, F) => { g.strokeStyle = F.IK; g.lineWidth = 16; g.lineCap = 'round'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * F.EX - 30, -52); g.quadraticCurveTo(sd * F.EX, -40, sd * F.EX + 30, -52); g.stroke(); } };
  const smallO = (g, w, h) => { g.fillStyle = '#5c1212'; g.strokeStyle = '#17141a'; g.lineWidth = 12; g.beginPath(); g.ellipse(0, 104, w, h, 0, 0, 7); g.fill(); g.stroke(); };
  const smugM = (g, F) => { g.strokeStyle = F.IK; g.lineWidth = F.LW; g.beginPath(); g.moveTo(-55, 205); g.quadraticCurveTo(10, 240, 75, 180); g.stroke(); };
  const rcEyes = (g, F) => { g.fillStyle = F.IK; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * F.EX * 1.15, -18, 25, 31, 0, 0, 7); g.fill(); } };
  const rcBrows = (g, F, k = 1) => { g.strokeStyle = F.IK; g.lineCap = 'round'; g.lineWidth = 34; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 40, -78 + 14 * k); g.lineTo(sd * 165, -100 - 10 * k); g.stroke(); } };
  const rcSmirk = (g, F) => { g.strokeStyle = F.IK; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(-34, 96); g.quadraticCurveTo(8, 108, 40, 88); g.stroke(); };
  const halfEye = (g, F, x, y, s = 1) => { g.fillStyle = F.IK; g.beginPath(); g.ellipse(x, y, 25 * s, 31 * s, 0, 0, Math.PI); g.fill(); g.strokeStyle = F.IK; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 36 * s, y); g.lineTo(x + 36 * s, y); g.stroke(); };
  const sadBrows = (g, F) => { g.strokeStyle = F.IK; g.lineCap = 'round'; g.lineWidth = 30; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 45, -112); g.lineTo(sd * 165, -84); g.stroke(); } };
  const wavyS = (g, F, y = 102) => { g.strokeStyle = F.IK; g.lineWidth = 13; g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(-48 + i * 16, y + (i % 2 ? -8 : 8)); g.stroke(); };
  const droolD = (g) => { g.fillStyle = '#8fd3ff'; g.strokeStyle = '#17141a'; g.lineWidth = 6; g.beginPath(); g.moveTo(52, 104); g.quadraticCurveTo(66, 140, 54, 156); g.quadraticCurveTo(40, 140, 52, 104); g.fill(); g.stroke(); };
  addFace('calm', (g, F) => { rcBrows(g, F); rcEyes(g, F); rcSmirk(g, F); });
  addFace('calm_b', (g, F) => { rcBrows(g, F); blinkEyes(g, F); rcSmirk(g, F); });
  addFace('calm_t', (g, F) => { rcBrows(g, F); rcEyes(g, F); smallO(g, 24, 20); });
  addFace('calm_tb', (g, F) => { rcBrows(g, F); blinkEyes(g, F); smallO(g, 24, 20); });
  addFace('smug_b', (g, F) => { blinkEyes(g, F); F.brows(g, 0.2, -86); smugM(g, F); });
  addFace('sleep', (g, F) => { blinkEyes(g, F); F.mO(g, 18, 215); });
  addFace('snore', (g, F) => { blinkEyes(g, F); smallO(g, 22, 26); droolD(g); });
  addFace('yawn', (g, F) => { blinkEyes(g, F); F.mOpen(g, 90, 130, 175, true); });
  addFace('bliss', (g, F) => { blinkEyes(g, F); F.brows(g, -0.3, -120, 32); F.mSmile(g, 80, 195, 0.55); });
  addFace('zombie', (g, F) => { sadBrows(g, F); halfEye(g, F, -F.EX * 1.15, -10); halfEye(g, F, F.EX * 1.15, -4, 0.9); smallO(g, 30, 30); });
  addFace('groggy', (g, F) => { sadBrows(g, F); halfEye(g, F, -F.EX * 1.15, -12); halfEye(g, F, F.EX * 1.15, 2, 0.75); wavyS(g, F); droolD(g); });
  addFace('groggy_t', (g, F) => { sadBrows(g, F); halfEye(g, F, -F.EX * 1.15, -12); halfEye(g, F, F.EX * 1.15, 2, 0.75); smallO(g, 30, 22); });
  addFace('gulp', (g, F) => { blinkEyes(g, F); rcBrows(g, F, -0.3); g.fillStyle = '#5c1212'; g.strokeStyle = '#17141a'; g.lineWidth = 12; g.beginPath(); g.arc(0, 96, 30, 0, 7); g.fill(); g.stroke(); });
  const dEyes = (g, F, r = 17) => { g.fillStyle = F.IK; for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * F.EX * 1.15, -18, r, 0, 7); g.fill(); } };
  const ringE = (g, F, r = 30) => { for (const sd of [-1, 1]) { g.fillStyle = '#fff'; g.strokeStyle = F.IK; g.lineWidth = 9; g.beginPath(); g.arc(sd * F.EX * 1.15, -22, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = F.IK; g.beginPath(); g.arc(sd * F.EX * 1.15, -18, r * 0.45, 0, 7); g.fill(); } };
  addFace('d_wide', (g, F) => { sadBrows(g, F); dEyes(g, F, 15); smallO(g, 20, 24); });
  addFace('d_talk', (g, F) => { rcBrows(g, F); dEyes(g, F, 20); smallO(g, 28, 24); });
  addFace('d_hyper', (g, F) => { rcBrows(g, F, -0.6); ringE(g, F, 34); g.fillStyle = '#fff'; g.strokeStyle = F.IK; g.lineWidth = 12; g.beginPath(); g.moveTo(-70, 80); g.quadraticCurveTo(0, 170, 70, 80); g.closePath(); g.fill(); g.stroke(); });
  addFace('d_zap', (g, F) => { rcBrows(g, F, -0.8); ringE(g, F, 38); smallO(g, 30, 34); });
  const DAVEF = { wide: 'd_wide', talk: 'd_talk' };
  const BLINKABLE = { calm: 'calm_b', calm_t: 'calm_tb', smug: 'smug_b', serious: 'calm_b', listen: 'calm_b' };

  // ---------- cast (same office crew as the first short) ----------
  const KEV = OUTF[0], THUA = thua, TI = ti, GREEN = ex[4];
  const DAVE = SR.build({ ...base, jacket: '#2f3542', jacket2: '#1f2430', pattern: ['vest', '#252a35'], details: ['tie', 'vestBtn', 'hanky'], tieCol: '#c8352f', hankyCol: '#f2cf2c', glasses: true });
  DAVE.root.scale.setScalar(0.8); DAVE.phase = 2.37; face(DAVE, 'calm'); DAVE.tint = DAVE.hm.material.uniforms.base.value.clone(); ALL.push(DAVE);
  const XS = [SR.build({ ...base, jacket: '#e8442a', jacket2: '#b8321f', details: ['polo'], collarCol: '#ffffff', logoCol: '#f2cf2c' }),
    SR.build({ ...base, jacket: '#8a5cd6', jacket2: '#6a40b0', details: ['hoodie'], hat: 'cap', hatCol: '#f27fb2', capBack: true }),
    SR.build({ ...base, jacket: '#2fb3a6', jacket2: '#1f8379', pattern: ['stripes', '#ffffff'], details: ['bow'], tieCol: '#f2cf2c' }),
    SR.build({ ...base, jacket: '#f2cf2c', jacket2: '#c9a516', pattern: ['dots', '#ff7a59'], details: ['collar'], collarCol: '#3d7be0' })];
  XS.forEach((c, i) => { c.root.scale.setScalar(0.8); c.phase = 5 + i * 0.53; face(c, 'calm'); c.tint = c.hm.material.uniforms.base.value.clone(); ALL.push(c); });
  const [XR, XP, XT, XY] = XS;
  const R0 = base.headR || 0.3;
  const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 });
  const inkM = new THREE.MeshBasicMaterial({ color: '#2a1612', side: THREE.BackSide });
  const part = (geo, col, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1], ink = 0.06) => { const m = new THREE.Mesh(geo, mat(col)); m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scl); m.castShadow = true;
    if (ink) { const h = new THREE.Mesh(geo, inkM); h.scale.setScalar(1 + ink); m.add(h); } return m; };
  const dome = (col, theta = 1.1, k = 1.05) => part(new THREE.SphereGeometry(R0 * k, 40, 20, 0, Math.PI * 2, 0, theta), col, [0, 0, 0], [-0.32, 0, 0], [1.06, 1, 1.02], 0.035);
  const wear = (c, ...parts) => { const g = new THREE.Group(); parts.forEach(p => g.add(p)); c.head.add(g); return g; };
  wear(DAVE, dome('#3b2a20', 1.0), part(new THREE.SphereGeometry(R0 * 0.42, 20, 12), '#3b2a20', [R0 * 0.35, R0 * 0.78, R0 * 0.38], [0, 0, -0.5], [1.4, 0.45, 0.9], 0.08));
  wear(TI, dome('#5a3420', 1.15), part(new THREE.SphereGeometry(R0 * 0.38, 20, 14), '#5a3420', [0, R0 * 1.05, -R0 * 0.4]), part(new THREE.TorusGeometry(R0 * 0.24, R0 * 0.07, 8, 20), '#e8442a', [0, R0 * 0.86, -R0 * 0.3], [1.1, 0, 0], [1, 1, 1], 0.12));
  wear(GREEN, dome('#e8442a', 1.25, 1.08), part(new THREE.TorusGeometry(R0 * 1.0, R0 * 0.13, 10, 36), '#ffffff', [0, R0 * 0.25, -R0 * 0.08], [Math.PI / 2 - 0.32, 0, 0], [1.06, 1.02, 1], 0.05), part(new THREE.SphereGeometry(R0 * 0.22, 16, 12), '#ffffff', [0, R0 * 1.1, -R0 * 0.35]));
  wear(XR, dome('#1f1a1c', 1.05), ...[-0.5, -0.25, 0, 0.25, 0.5].map((a, i) => part(new THREE.ConeGeometry(R0 * 0.16, R0 * 0.5, 8), '#1f1a1c', [Math.sin(a) * R0 * 0.75, R0 * 0.95 - Math.abs(a) * R0 * 0.25, -R0 * 0.15 + (i % 2) * R0 * 0.12], [-0.35, 0, -a * 1.2], [1, 1, 1], 0.1)));
  wear(XY, dome('#c8642a', 1.15), part(new THREE.SphereGeometry(R0 * 0.3, 18, 12), '#c8642a', [0, R0 * 0.45, -R0 * 1.1], [0.6, 0, 0], [0.8, 1.6, 0.8]), part(new THREE.TorusGeometry(R0 * 0.12, R0 * 0.05, 8, 16), '#3d7be0', [0, R0 * 0.78, -R0 * 0.92], [0.9, 0, 0], [1, 1, 1], 0.12));
  wear(XT, part(new THREE.CylinderGeometry(R0 * 1.0, R0 * 0.85, R0 * 0.22, 28), '#2b3a67', [R0 * 0.1, R0 * 0.85, -R0 * 0.05], [-0.25, 0, -0.18], [1, 1, 1], 0.05), part(new THREE.SphereGeometry(R0 * 0.07, 8, 6), '#2b3a67', [R0 * 0.1, R0 * 1.0, -R0 * 0.08]));
  // Kevin's nightcap for the nap (hidden while he is awake)
  const CAP = wear(KEV, part(new THREE.ConeGeometry(R0 * 0.95, R0 * 2.0, 24), '#3d7be0', [0, R0 * 1.25, -R0 * 0.35], [-0.9, 0, 0.25], [1, 1, 1], 0.05), part(new THREE.SphereGeometry(R0 * 0.2, 12, 10), '#ffffff', [0, R0 * 1.55, -R0 * 1.45]));
  const CAST = [KEV, DAVE, THUA, TI, GREEN, ...XS];
  CAST.forEach(c => (c.root.rotation.order = 'YXZ'));
  const ZB = Z - 6, ZD = Z - 2.9, CHZ = ZD - 0.55;
  const DX = 1.45;   // Dave's spot at the whiteboard
  const DESK = { kev: -6.2, thua: -2.1, dave: 2.1, ti: 6.2 };
  const DTOP = FY + 0.66;

  // ---------- set dressing ----------
  O.children.filter(o => /chair/i.test(o.name)).forEach(o => (o.visible = false));
  O.children.forEach(o => { if (Math.abs(o.position.z - ZD) < 0.01 && o.position.y > FY + 0.5 && /computerScreen|laptop/.test(o.name)) o.rotation.y = Math.PI; });
  if (put) {
    await put('polyhaven', 'metal_trash_can', -4.15, ZD + 0.1, 0); await put('polyhaven', 'metal_trash_can', 4.15, ZD + 0.1, 0.6);
    await put('polyhaven', 'cardboard_box_01', 8.2, ZB + 2.6, 0.3); await put('polyhaven', 'cardboard_box_01', 8.25, ZB + 2.6, 0.9, { y: FY + 0.42 });
    await put('polyhaven', 'binder_notebook', -2.55, ZD - 0.05, 0.3, { y: DTOP }); await put('polyhaven', 'binder_notebook', 6.65, ZD - 0.1, -0.4, { y: DTOP });
    await put('polyhaven', 'standing_picture_frame_01', 1.6, ZD - 0.15, 0.5, { y: DTOP });
    await put('kenney', 'coatRackStanding', -8.3, Z - 0.2, 0.4, { k: 1.25 });
    await put('polyhaven', 'CoffeeCart_01', -0.2, ZB + 0.55, Math.PI, {});
  }
  // warm, sleepy palette: lavender back wall, peach side walls
  O.children.forEach(o => { const p = o.geometry?.parameters; if (!o.isMesh || !p || p.height !== 4.2) return; if (p.width === 18) o.material.color.set('#8f7ee8'); else if (p.width === 0.2) o.material.color.set('#ffb38a'); });
  const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const panel = (tex, w, h, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; O.add(m); return m; };
  panel(ctex(300, 400, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 300, 400); g.fillStyle = '#3d7be0'; g.fillRect(0, 0, 300, 90); g.fillStyle = '#fff'; g.font = 'bold 54px InterB, sans-serif'; g.textAlign = 'center'; g.fillText('MONDAY', 150, 64);
    g.fillStyle = '#333'; g.font = 'bold 22px InterB, sans-serif'; for (let d = 0; d < 31; d++) { const c = d % 7, r = Math.floor(d / 7); g.fillText(String(d + 1), 40 + c * 37, 150 + r * 46); } }), 0.62, 0.82, 4.6, FY + 2.35, ZB + 0.16);
  panel(ctex(330, 450, (g) => { g.fillStyle = '#2b1f5c'; g.fillRect(0, 0, 330, 450); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(165, 190, 95, 0, 7); g.fill(); g.fillStyle = '#2b1f5c'; g.beginPath(); g.arc(205, 160, 85, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 50px Anton, sans-serif'; g.textAlign = 'center'; g.fillText('HUSTLE', 165, 375); g.font = '20px InterB, sans-serif'; g.fillText('sleep is for the weak', 165, 410); }), 1.05, 1.44, 7.3, FY + 2.4, ZB + 0.17);
  // wall clock
  const CLK = V(-0.8, FY + 3.0, ZB + 0.16); const clock = new THREE.Group(); clock.position.copy(CLK); O.add(clock);
  { const fc = new THREE.Mesh(new THREE.CircleGeometry(0.36, 48), new THREE.MeshStandardMaterial({ map: ctex(256, 256, (g) => { g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#222'; g.font = 'bold 30px InterB, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let h = 1; h <= 12; h++) { const a = h / 12 * Math.PI * 2; g.fillText(String(h), 128 + 96 * Math.sin(a), 128 - 96 * Math.cos(a)); } }), roughness: 0.5 })); clock.add(fc);
    clock.add(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 10, 48), new THREE.MeshStandardMaterial({ color: '#2a1612', roughness: 0.4 }))); }
  const hand = (l, w) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, l, 0.012), new THREE.MeshStandardMaterial({ color: '#17141a' })); m.geometry.translate(0, l / 2, 0); m.position.z = 0.02; clock.add(m); return m; };
  const hHand = hand(0.2, 0.035), mHand = hand(0.3, 0.022);
  const setClock = (hours) => { hHand.rotation.z = -(hours % 12) / 12 * Math.PI * 2; mHand.rotation.z = -(hours % 1) * Math.PI * 2; };
  // window view: sunny afternoon city (static)
  const winT = ctex(512, 384, (g) => { const sky = g.createLinearGradient(0, 0, 0, 384); sky.addColorStop(0, '#7cc0ff'); sky.addColorStop(1, '#ffe7c4'); g.fillStyle = sky; g.fillRect(0, 0, 512, 384);
    g.fillStyle = 'rgba(255,240,190,0.95)'; g.beginPath(); g.arc(110, 80, 42, 0, 7); g.fill(); g.fillStyle = '#ffffff'; for (const [x, y, r] of [[300, 70, 26], [330, 62, 32], [362, 72, 24], [420, 120, 18], [444, 114, 24]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    for (let i = 0; i < 14; i++) { const x = i * 40 - 20 + hash(i, 1) * 20, w = 34 + hash(i, 2) * 30, h = 90 + hash(i, 3) * 170; g.fillStyle = ['#7f8fb0', '#6f80a6', '#8e9cbc', '#65759a'][i % 4]; g.fillRect(x, 384 - h, w, h);
      g.fillStyle = 'rgba(255,235,180,0.8)'; for (let yy = 384 - h + 16; yy < 370; yy += 22) for (let xx = x + 6; xx < x + w - 8; xx += 12) if (hash(xx, yy) > 0.5) g.fillRect(xx, yy, 6, 9); } });
  O.children.forEach(o => { const p = o.geometry?.parameters; if (o.isMesh && p && p.width === 2.4 && p.height === 1.8) { o.material = new THREE.MeshBasicMaterial({ map: winT, toneMapped: true }); o.material.color.setRGB(1.5, 1.5, 1.5); } });
  O.children.forEach(o => { if (o.isMesh && o.geometry?.parameters?.width === 0.35 && Math.abs(o.position.z - (ZB + 0.14)) < 0.02) o.visible = false; });
  const SHAFTS = O.children.filter(o => o.isMesh && o.material?.blending === THREE.AdditiveBlending && o.material.side === THREE.DoubleSide);
  SHAFTS.forEach(o => { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; o.userData.x = (b.min.x + b.max.x) / 2; });
  // whiteboard
  const wbC = document.createElement('canvas'); wbC.width = 1024; wbC.height = 480; const wg = wbC.getContext('2d'); const wbT = new THREE.CanvasTexture(wbC); wbT.colorSpace = THREE.SRGBColorSpace;
  const wb = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.5), new THREE.MeshStandardMaterial({ map: wbT, roughness: 0.5 })); wb.position.set(2.2, FY + 2.4, ZB + 0.2); O.add(wb);
  let wbMode = '';
  const drawWB = (mode, n = 0) => { const key = mode + n; if (key === wbMode) return; wbMode = key; wg.fillStyle = '#fbfbf8'; wg.fillRect(0, 0, 1024, 480); wg.textAlign = 'left';
    const items = ['Q4 report', 'fix printer', 'inbox zero', 'client call'];
    wg.fillStyle = '#3d7be0'; wg.font = 'bold 54px InterB, sans-serif'; wg.fillText('TO DO:', 140, 100);
    items.forEach((s, i) => { const y = 180 + i * 72; wg.fillStyle = '#333'; wg.font = '48px InterB, sans-serif'; wg.fillText('- ' + s, 160, y);
      if (mode === 'done' && i < n) { wg.strokeStyle = '#2fa36b'; wg.lineWidth = 14; wg.lineCap = 'round'; wg.beginPath(); wg.moveTo(640, y - 18); wg.lineTo(675, y + 8); wg.lineTo(740, y - 48); wg.stroke(); } });
    if (mode === 'done' && n >= 4) { wg.save(); wg.translate(840, 260); wg.rotate(-0.25); wg.fillStyle = '#e8442a'; wg.font = 'bold 70px Anton, sans-serif'; wg.textAlign = 'center'; wg.fillText('DONE!', 0, 0); wg.restore(); }
    wbT.needsUpdate = true; };

  // ---------- props ----------
  const mug = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.4 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.12, 20), m); mug.add(b);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.03, 20), new THREE.MeshStandardMaterial({ color: '#e8442a', roughness: 0.5 })); st.position.y = 0.02; mug.add(st);
    const cof = new THREE.Mesh(new THREE.CircleGeometry(0.048, 20), new THREE.MeshStandardMaterial({ color: '#5a3216', roughness: 0.3 })); cof.rotation.x = -Math.PI / 2; cof.position.y = 0.05; mug.add(cof);
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.011, 8, 16), m); h.position.x = 0.06; mug.add(h); const ink = new THREE.Mesh(b.geometry, new THREE.MeshBasicMaterial({ color: '#2a1612', side: THREE.BackSide })); ink.scale.setScalar(1.08); b.add(ink);
    mug.traverse(o => { if (o.isMesh) o.castShadow = true; }); mug.scale.setScalar(1.25); scene.add(mug); }
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.75, 8), new THREE.MeshStandardMaterial({ color: '#7a4a2a', roughness: 0.6 })); stick.castShadow = true; scene.add(stick);
  const aimStick = (from, to) => { const d = to.clone().sub(from), L = 0.75; stick.position.copy(from).addScaledVector(d.normalize(), L / 2 - 0.05); stick.quaternion.setFromUnitVectors(V(0, 1, 0), d); stick.visible = true; };
  // sleeping bag (Kevin's nap) + pillow
  const bag = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#4f8a3c', roughness: 0.85 });
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.29, 0.22, 8, 24), m); bag.add(b);
    const ink = new THREE.Mesh(b.geometry, new THREE.MeshBasicMaterial({ color: '#2a1612', side: THREE.BackSide })); ink.scale.setScalar(1.04); b.add(ink);
    const zip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.6, 0.02), new THREE.MeshStandardMaterial({ color: '#f2cf2c' })); zip.position.set(0.12, 0, 0.28); bag.add(zip);
    bag.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(bag); }
  const pillow = part(new THREE.CapsuleGeometry(0.1, 0.32, 6, 16), '#ffffff', [0, 0, 0], [0, 0, Math.PI / 2], [1, 1, 0.55], 0.06); scene.add(pillow);
  // Dave's alarm clock (the Poly Haven one on his desk; simple stand-in if it is missing)
  let alarmC = O.children.find(o => /alarm_clock/i.test(o.name));
  if (!alarmC) { alarmC = new THREE.Group(); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 24), mat('#e8442a')); r.rotation.x = Math.PI / 2; r.position.y = 0.09; alarmC.add(r); alarmC.position.set(2.7, DTOP, ZD - 0.15); O.add(alarmC); }
  const AC0 = alarmC.position.clone(), ACR = alarmC.rotation.clone(); alarmC.position.x = 2.55;
  AC0.x = 2.55;
  // flying papers
  const paperM = new THREE.MeshStandardMaterial({ color: '#fbfaf4', side: THREE.DoubleSide, roughness: 0.8 });
  const papers = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), paperM); m.castShadow = true; scene.add(m); return m; });
  // sprites
  const zzz = ctex(128, 128, (g) => { g.fillStyle = '#fff'; g.strokeStyle = '#2a1612'; g.lineWidth = 8; g.font = 'bold 64px Anton, sans-serif'; g.textAlign = 'center'; g.strokeText('Z', 64, 84); g.fillText('Z', 64, 84); });
  const zs = Array.from({ length: 36 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zzz, transparent: true, depthWrite: false, depthTest: false })); s.visible = false; scene.add(s); return s; });

  // ---------- 2-D overlay ----------
  const out = document.createElement('canvas'); out.width = WW; out.height = HH; const og = out.getContext('2d'); const K = WW / 1080;
  const backOut = x => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const card = (text, t0, t1, t, y = 300, sz = 120, col = '#ffe36b', rot = -0.03, shake = 0) => { if (t < t0 || t > t1) return; const k = backOut((t - t0) / 0.3) * clamp((t1 - t) / 0.2);
    og.save(); og.translate(WW / 2 + shake * Math.sin(t * 70) * 6 * K, y * K); og.scale(k * K, k * K); og.rotate(rot); og.font = `${sz}px Anton, sans-serif`; og.textAlign = 'center'; og.textBaseline = 'middle';
    og.lineJoin = 'round'; og.lineWidth = sz * 0.2; og.strokeStyle = '#111'; og.strokeText(text, 0, 0); og.fillStyle = col; og.fillText(text, 0, 0); og.restore(); };
  const box = (t0, t1, t, title, y = 410) => { const a = clamp((t - t0) / 0.3) * clamp((t1 - t) / 0.25), pop = backOut((t - t0) / 0.35); og.globalAlpha = a; og.translate(WW / 2, y * K); og.scale(K * pop, K * pop); og.translate(-540, -410);
    og.fillStyle = 'rgba(255,255,255,0.95)'; og.strokeStyle = '#111'; og.lineWidth = 8; og.beginPath(); og.roundRect(110, 150, 860, 560, 28); og.fill(); og.stroke();
    og.fillStyle = '#111'; og.font = '62px Anton, sans-serif'; og.textAlign = 'center'; og.textBaseline = 'alphabetic'; og.fillText(title, 540, 228); };
  const sleepyHead = (x, y, r, awake = false) => { og.fillStyle = '#f6ead6'; og.strokeStyle = '#111'; og.lineWidth = 6; og.beginPath(); og.arc(x, y, r, 0, 7); og.fill(); og.stroke(); og.lineWidth = 5; og.lineCap = 'round';
    for (const sd of [-1, 1]) { og.beginPath(); if (awake) { og.fillStyle = '#111'; og.arc(x + sd * r * 0.38, y - r * 0.1, r * 0.13, 0, 7); og.fill(); } else { og.moveTo(x + sd * r * 0.38 - r * 0.18, y - r * 0.1); og.quadraticCurveTo(x + sd * r * 0.38, y + r * 0.05, x + sd * r * 0.38 + r * 0.18, y - r * 0.1); og.stroke(); } }
    og.beginPath(); if (awake) og.arc(x, y + r * 0.3, r * 0.25, 0.1, Math.PI - 0.1); else og.arc(x, y + r * 0.38, r * 0.1, 0, 7); og.stroke(); };
  // chart 1: sleep depth over a 60-minute nap (deep sleep after ~30 min)
  const depth = m => m < 30 ? 0.18 + 0.05 * Math.sin(m * 0.9) + 0.004 * m : m < 35 ? lerp(0.32, 0.86, eio((m - 30) / 5)) : 0.86 + 0.03 * Math.sin(m * 0.8);
  const hypno = (t0, t1, t) => { if (t < t0 || t > t1) return; og.save(); box(t0, t1, t, 'YOUR BRAIN ON A NAP');
    const X0 = 190, X1 = 900, Y0 = 280, Y1 = 640, mx = m => X0 + (X1 - X0) * m / 60, my = d => Y0 + (Y1 - Y0) * d;
    og.fillStyle = '#dff1ff'; og.fillRect(X0, Y0, X1 - X0, (Y1 - Y0) * 0.5); og.fillStyle = '#2b3a67'; og.fillRect(X0, Y0 + (Y1 - Y0) * 0.5, X1 - X0, (Y1 - Y0) * 0.5);
    og.font = '38px Anton, sans-serif'; og.textAlign = 'left'; og.fillStyle = '#3d7be0'; og.fillText('LIGHT SLEEP', X0 + 20, Y0 + 50); og.fillStyle = '#ffffff'; og.fillText('DEEP SLEEP', X0 + 20, Y1 - 24);
    const m = t < wt('deep', 'thirty') ? 30 * seg(t, t0 + 0.3, wt('deep', 'thirty')) : t < wt('deep', 'sink') ? 30 + seg(t, wt('deep', 'thirty'), wt('deep', 'sink')) : 31 + 29 * eio(seg(t, wt('deep', 'sink'), wt('deep', 'sleep') + 0.25));
    og.strokeStyle = '#e8442a'; og.lineWidth = 12; og.lineJoin = 'round'; og.lineCap = 'round'; og.beginPath(); for (let k = 0; k <= m; k += 0.5) og.lineTo(mx(k), my(depth(k))); og.stroke();
    if (t > wt('deep', 'thirty') - 0.1) { const p = backOut((t - wt('deep', 'thirty') + 0.1) / 0.3); og.save(); og.setLineDash([14, 12]); og.strokeStyle = '#111'; og.lineWidth = 5; og.beginPath(); og.moveTo(mx(30), Y0 - 10); og.lineTo(mx(30), Y1); og.stroke(); og.restore();
      og.save(); og.translate(mx(30) + 95, Y0 + 100); og.scale(p, p); og.fillStyle = '#e8442a'; og.font = '46px Anton, sans-serif'; og.textAlign = 'center'; og.lineWidth = 8; og.strokeStyle = '#fff'; og.strokeText('30 MIN', 0, 0); og.fillText('30 MIN', 0, 0); og.restore(); }
    og.fillStyle = '#111'; og.font = '32px Anton, sans-serif'; og.textAlign = 'center'; for (const v of [0, 60]) og.fillText(`${v} MIN`, mx(v), Y1 + 44);
    sleepyHead(mx(m), my(depth(m)), 34); og.restore(); };
  // chart 2: the coffee nap — caffeine rises while sleep stays light; alarm at 20 min
  const caf = m => clamp(eio(clamp((m - 4) / 16)));
  const nap20 = (t0, t1, t, mT0, mT1, label) => { if (t < t0 || t > t1) return; og.save(); box(t0, t1, t, 'THE COFFEE NAP');
    const X0 = 190, X1 = 900, Y0 = 280, Y1 = 640, mx = m => X0 + (X1 - X0) * m / 30, my = d => Y0 + (Y1 - Y0) * d;
    og.fillStyle = '#dff1ff'; og.fillRect(X0, Y0, X1 - X0, (Y1 - Y0) * 0.5); og.fillStyle = '#2b3a67'; og.fillRect(X0, Y0 + (Y1 - Y0) * 0.5, X1 - X0, (Y1 - Y0) * 0.5);
    og.font = '34px Anton, sans-serif'; og.textAlign = 'right'; og.fillStyle = '#ffffff'; og.fillText('DEEP SLEEP', X1 - 18, Y1 - 22);
    const m = 20 * eio(seg(t, mT0, mT1));
    og.lineJoin = 'round'; og.lineCap = 'round'; og.lineWidth = 12; og.strokeStyle = '#3d7be0'; og.beginPath(); for (let k = 0; k <= m; k += 0.5) og.lineTo(mx(k), my(depth(k))); og.stroke();
    og.strokeStyle = '#8a4b1c'; og.beginPath(); for (let k = 0; k <= m; k += 0.5) og.lineTo(mx(k), my(0.95 - 0.85 * caf(k))); og.stroke();
    og.font = '38px Anton, sans-serif'; og.textAlign = 'left'; og.fillStyle = '#3d7be0'; og.fillText('SLEEP', mx(m) + 26, my(depth(m)) + 14); og.fillStyle = '#8a4b1c'; og.fillText('CAFFEINE', Math.min(mx(m) + 24, X1 - 170), my(0.95 - 0.85 * caf(m)) + 14);
    og.fillStyle = '#111'; og.font = '32px Anton, sans-serif'; og.textAlign = 'center'; for (const v of [0, 30]) og.fillText(`${v} MIN`, mx(v), Y1 + 44);
    if (m > 19.9) { og.save(); og.setLineDash([14, 12]); og.strokeStyle = '#e8442a'; og.lineWidth = 6; og.beginPath(); og.moveTo(mx(20), Y0 - 10); og.lineTo(mx(20), Y1); og.stroke(); og.restore();
      const p = backOut(seg(t, mT1, mT1 + 0.3)); og.save(); og.translate(mx(20), Y1 + 44); og.scale(p, p); og.fillStyle = '#e8442a'; og.font = '46px Anton, sans-serif'; og.lineWidth = 8; og.strokeStyle = '#fff'; og.strokeText(label, 0, 0); og.fillText(label, 0, 0); og.restore(); }
    sleepyHead(mx(m), my(depth(m)), 30, m > 19.9); og.restore(); };
  // chart 3: driving study bars
  const bars = (t0, t1, t) => { if (t < t0 || t > t1) return; og.save(); box(t0, t1, t, 'MISTAKES WHILE DRIVING');
    og.fillStyle = '#555'; og.font = '28px InterB, sans-serif'; og.fillText('sleepy drivers · Loughborough University, 1997', 540, 272);
    const B3 = [['COFFEE', 0.62, '#8a4b1c'], ['NAP', 0.8, '#3d7be0'], ['COFFEE NAP', 0.22, '#2fa36b']], base = 630;
    B3.forEach(([lab, v, c], i) => { const g = eio(seg(t, t0 + 0.3 + i * 0.25, t0 + 0.9 + i * 0.25)), x = 200 + i * 245, h = 300 * v * g; og.fillStyle = c; og.strokeStyle = '#111'; og.lineWidth = 7; og.fillRect(x, base - h, 190, h); og.strokeRect(x, base - h, 190, h);
      og.fillStyle = '#111'; og.font = '40px Anton, sans-serif'; og.fillText(lab, x + 95, base + 50); });
    const tf = wt('study', 'fewer'); if (t > tf) { const p = backOut((t - tf) / 0.3); og.save(); og.translate(785, 470); og.rotate(-0.18); og.scale(p, p); og.font = '82px Anton, sans-serif'; og.lineWidth = 14; og.strokeStyle = '#111'; og.strokeText('FEWEST', 0, 0); og.fillStyle = '#ffe36b'; og.fillText('FEWEST', 0, 0); og.restore(); }
    og.restore(); };
  const flash = (t, t0, d = 0.12) => { if (t >= t0 && t < t0 + d) { og.fillStyle = `rgba(255,255,255,${0.7 * (1 - (t - t0) / d)})`; og.fillRect(0, 0, WW, HH); } };

  // ---------- pose helpers ----------
  const SC = 0.8; const squash = (c, k) => { c.root.scale.set(SC * (1 + 0.5 * k), SC * (1 - k), SC * (1 + 0.5 * k)); };
  const blinkAt = (c, t) => { const i = CAST.indexOf(c), p = 2.6 + hash(i, 9) * 1.6, ph = (t + hash(i, 10) * 3) % p; return ph < 0.11; };
  const mood = (c, m, t) => { if (c === DAVE && DAVEF[m]) m = DAVEF[m]; face(c, blinkAt(c, t) && BLINKABLE[m] ? BLINKABLE[m] : m); };
  const speak = (c, t, open, closed) => { const a = amp(t); c._talk = a; mood(c, a > 0.18 ? open : closed, t); headTurn(c, 0, 0.05 * Math.sin(t * 9) * clamp(a)); };
  const stand = (c, x, z, ry, t) => { place(c, x, z, ry, FY); c.root.scale.setScalar(SC); idle(c, t); headTurn(c, 0.07 * Math.sin(t * 1.3 + c.phase * 3), 0.03 * Math.sin(t * 1.9 + c.phase)); };
  const walk = (c, P, t0, t1, t, spd = 1.25) => { const k = seg(t, t0, t1), L = []; let tot = 0; for (let i = 1; i < P.length; i++) { L.push(P[i].distanceTo(P[i - 1])); tot += L[i - 1]; }
    let s = k * tot, i = 0; while (i < L.length - 1 && s > L[i]) { s -= L[i]; i++; } const a = P[i].clone().lerp(P[i + 1], clamp(s / L[i])), d = P[i + 1].clone().sub(P[i]);
    place(c, a.x, a.z, Math.atan2(d.x, d.z), FY); c.root.scale.setScalar(SC); if (k > 0 && k < 1) { SR.clipAt(c, 'walk', (t - t0) * spd); c._walk = (t - t0) * spd; } else idle(c, t); return a; };
  const type = (c, t, f = 1) => { const a = 0.03 * Math.sin(t * 28 * f), b = 0.03 * Math.sin(t * 31 * f + 1); arm(c, 'Left', Lw(c, 0.16, 0.97 + a, 0.52)); arm(c, 'Right', Lw(c, -0.16, 0.97 + b, 0.52)); };
  const zombieArms = (c, t) => { const a = 0.05 * Math.sin(t * 2.1 + c.phase); arm(c, 'Left', Lw(c, 0.2, 1.3 + a, 0.62), dirW(c, 0, -0.3, 1)); arm(c, 'Right', Lw(c, -0.2, 1.28 - a, 0.62), dirW(c, 0, -0.3, 1)); };
  const droop = (c, t, k = 1) => { headTurn(c, 0.12 * Math.sin(t * 0.9 + c.phase) * k, (0.42 + 0.12 * Math.sin(t * 1.3 + c.phase)) * k); c.root.rotation.z = 0.06 * Math.sin(t * 1.1 + c.phase) * k; };
  const hangArms = (c) => { arm(c, 'Left', Lw(c, 0.26, 0.62, 0.12)); arm(c, 'Right', Lw(c, -0.26, 0.62, 0.12)); };
  const holdMug = (c, t, sip = 0, side = 'Right') => { const sd = side === 'Right' ? -1 : 1, p = Lw(c, sd * (0.16 - 0.06 * sip), 1.0 + 0.55 * sip, 0.32 - 0.08 * sip); arm(c, side, p, dirW(c, sd, -0.3, -0.3)); mug.visible = true; mug.position.copy(p).add(V(0, 0.07, 0)); mug.rotation.set(0, c.root.rotation.y + Math.PI / 2, -1.3 * sip); };
  const headOnDesk = (c, t, k) => { c.root.rotation.x = 0.78 * k; c.root.updateMatrixWorld(true); if (k > 0.5) { arm(c, 'Left', Lw(c, 0.28, 1.12, 0.42)); arm(c, 'Right', Lw(c, -0.28, 1.12, 0.42)); } headTurn(c, 0, 0.15 * k); };
  const lieDown = (c, x, zFeet, t, breathe = true) => { place(c, x, zFeet, 0, FY); c.root.scale.setScalar(SC); idle(c, t); c.root.rotation.x = -Math.PI / 2; c.root.position.y = FY + 0.12 + (breathe ? 0.012 * Math.sin(t * 2.4) : 0); c.root.updateMatrixWorld(true);
    arm(c, 'Left', Lw(c, 0.22, 0.8, 0.05)); arm(c, 'Right', Lw(c, -0.22, 0.8, 0.05)); headBasis(c, dirW(c, 0, 1, 0), V(0.1, 1, 0.45)); };
  const headBasis = (c, Y, Zd) => { const Zn = Zd.clone().addScaledVector(Y, -Zd.dot(Y)).normalize(), X = Y.clone().cross(Zn), Qd = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Zn));
    const hb = c.bone('Head'), bw = Qd.multiply(c.head.quaternion.clone().invert()), pq = hb.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); hb.quaternion.copy(pq.multiply(bw)); hb.updateMatrixWorld(true); };
  const zOver = (c, i, t) => { const h = headC(c); for (let j = 0; j < 3; j++) { const s = zs[i * 3 + j], a = (t * 0.6 + j / 3 + i * 0.2) % 1; s.visible = true; s.position.set(h.x + 0.15 + a * 0.25, h.y + 0.3 + a * 0.45, h.z); s.scale.setScalar(0.1 + a * 0.12); s.material.opacity = clamp(a * 4) * clamp((1 - a) * 3); } };
  const flyPapers = (t, t0, srcs) => { papers.forEach((p, i) => { const a = t - t0 - hash(i, 20) * 0.6; if (a < 0 || a > 3.2) { p.visible = false; return; } const s = srcs[i % srcs.length];
      p.visible = true; p.position.set(s.x + (hash(i, 21) - 0.5) * 1.2 + a * (hash(i, 22) - 0.5) * 1.6, FY + 1.1 + a * 0.9 - a * a * 0.22 + 0.15 * Math.sin(a * 5 + i), s.z + a * (1.2 + hash(i, 23) * 1.6)); p.rotation.set(a * (3 + i % 3), a * 2.3 + i, a * (2 + i % 4)); }); };
  const haze = (k) => { k *= 0.7; scene.fog.color.set('#d8c8f0'); scene.fog.near = lerp(400, 2.5, k); scene.fog.far = lerp(4000, 26, k); };
  const grade = (mode) => { setLook('day'); SUNDIR.set(0.35, 0.5, -0.75).normalize(); U.uSat.value = 1.45; U.uVig.value = 0.3;
    const P = { drowsy: [0.6, '#eadcf4', 2.6, '#ffe2c0', 1.08, 0.06, 0.62], bright: [0.75, '#fff3e2', 2.9, '#fff0d0', 1.1, 0.08, 0.76] }[mode];
    hemi.intensity = P[0]; hemi.color.set(P[1]); sun.intensity = P[2]; sun.color.set(P[3]); U.uCon.value = P[4]; U.uWarm.value = P[5]; renderer.toneMappingExposure = P[6]; };
  const dof = (d, a) => { post.bokeh.enabled = d > 0; if (d > 0) { post.bokeh.uniforms.focus.value = d; post.bokeh.uniforms.aperture.value = a; } };
  let shakeAmt = 0, T0 = 0; const cam = (p, tg, fov, roll = 0) => { const s = shakeAmt, c0 = CUTS.filter(c => c <= T0 + 1e-4).pop() ?? 0, k = eio(seg(T0, c0, c0 + 0.22)); look(p.clone().add(V(s * Math.sin(T0 * 61), s * Math.sin(T0 * 47 + 1), 0)), tg, fov * (1 + 0.16 * (1 - k)), roll); };
  const shakeAt = (t, t0, d = 0.35, a = 0.03) => { if (t >= t0 && t < t0 + d) shakeAmt = Math.max(shakeAmt, a * (1 - (t - t0) / d)); };
  const whip = (t, t1, A, B, d = 0.26) => B && t > t1 ? A.clone().lerp(B, eio((t - t1) / d)) : A;

  // ---------- story beats ----------
  const B = {
    zomb2: 1.6, kev: S('kev') - 0.1, dive: wt('kev', 'hour') - 0.12, groggy: S('groggy') - 0.1, wake: S('groggy') + 0.2, deep: S('deep') - 0.1,
    fog: S('fog') - 0.1, miss: wt('fog', 'leaves') - 0.1, plant: wt('fog', 'groggy') + 0.1, dave: S('dave') - 0.1, drink: S('drink') - 0.1, chug: wt('drink', 'chugged') - 0.05,
    set: wt('drink', 'then') - 0.05, sleep: wt('drink', 'sleep') - 0.1, mock: S('mock') - 0.1, why: S('why') - 0.1, ring: S('alarm') + 0.05, rbd: wt('alarm', 'right') - 0.1,
    hit: wt('alarm', 'caffeine') - 0.05, study: S('study') - 0.1, end: S('end') - 0.1, kevEnd: wt('end', 'kevin') - 0.1,
  };
  const CUTS = [0, B.zomb2, B.kev, B.dive, B.groggy, B.deep, B.fog, B.dave, B.drink, B.set, B.mock, B.why, B.ring, B.rbd, B.hit, B.study, B.end, B.kevEnd].sort((a, b) => a - b);
  const ZOMB = new THREE.Color('#cfe8a6'), CREAM = new THREE.Color('#f6ead6');
  ALL.forEach(c => c.tint && c.tint.copy(CREAM));
  const tintK = (c, col, k) => { if (k > 0) c.hm.material.uniforms.base.value.copy(c.tint).lerp(col, k); };
  // background coworkers: zombies in the hook, busy afterwards, amazed when Dave springs awake
  const extras = (t, zomb) => {
    const zk = (c) => { zombieArms(c, t); droop(c, t, 0.7); mood(c, 'zombie', t); tintK(c, ZOMB, 0.55); };
    if (zomb) { const P = [[XP, -0.1, -25.2, 0.0], [XR, -0.95, -25.4, 0.25], [XY, 0.75, -25.6, 0.5]];
      P.forEach(([c, x, z0, d]) => { walk(c, [V(x, 0, z0), V(x + 0.1, 0, -21.4)], -d, 4.4, t, 0.9); zk(c); });
      stand(XT, 7.6, -24.95, 0.2, t + 3); zk(XT); return; }
    stand(XR, -0.6, -24.75, 0.2, t + 2); arm(XR, 'Left', Lw(XR, 0.12, 1.05, 0.36)); arm(XR, 'Right', Lw(XR, -0.12, 1.05, 0.36)); headTurn(XR, 0, 0.25); mood(XR, 'calm', t);
    { const per = 6.4, u = ((t + 1.3) % per) / per, fw = u < 0.5, x = fw ? lerp(3.9, 6.9, u * 2) : lerp(6.9, 3.9, (u - 0.5) * 2);
      place(XP, x, -24.35, fw ? Math.PI / 2 : -Math.PI / 2, FY); XP.root.scale.setScalar(SC); SR.clipAt(XP, 'walk', t * 1.3); XP._walk = t * 1.3; arm(XP, 'Left', Lw(XP, 0.12, 1.02, 0.36)); arm(XP, 'Right', Lw(XP, -0.12, 1.02, 0.36)); mood(XP, 'calm', t); }
    stand(XT, 7.6, -24.95, Math.PI, t + 3); { const r = Math.sin(t * 3); arm(XT, 'Left', Lw(XT, 0.25, 1.35 + 0.1 * r, 0.4)); arm(XT, 'Right', Lw(XT, -0.25, 1.3 - 0.1 * r, 0.4)); mood(XT, 'calm', t); }
    stand(XY, -7.7, -24.85, 0.35, t + 4); arm(XY, 'Left', Lw(XY, 0.1, 1.15, 0.38)); arm(XY, 'Right', Lw(XY, -0.12, 1.12, 0.36)); headTurn(XY, 0, 0.25); mood(XY, 'calm', t); };
  const TAKES = [[THUA, B.ring + 0.35], [TI, B.ring + 0.5], [XR, B.ring + 0.45], [GREEN, B.ring + 0.4], [DAVE, B.ring + 0.05], [KEV, B.wake - 0.05, 0]];

  // sound cues for the mix
  window.SFX = [['groan', 0.3], ['groan', 1.9], ['yawn', B.kev + 0.2], ['whoosh', B.dive - 0.05], ['flomp', B.dive + 0.05], ['snore', B.dive + 0.5], ['tick_fast', B.dive + 0.4], ['boing', B.wake], ['bonk', B.wake + 0.3],
    ['whoosh', B.deep + 0.1], ['tick_up', wt('deep', 'nap')], ['slide', wt('deep', 'sink')], ['splash', B.miss + 0.35], ['thud', B.plant + 0.35], ['whip', B.dave], ['ding', B.dave + 0.4],
    ['gulp', B.chug + 0.15], ['gulp', B.chug + 0.45], ['gulp', B.chug + 0.75], ['ahh', B.chug + 1.05], ['tap', B.set + 0.35], ['tap', B.set + 0.55], ['flomp', B.sleep + 0.35], ['snore', B.sleep + 0.9],
    ['snore', B.why + 0.3], ['tick_up', B.why + 0.4], ['ring', B.ring], ['boing', B.ring + 0.1], ['ding', B.rbd + 0.1], ['zing', B.hit + 0.05], ['typing', B.hit + 0.15],
    ['whoosh', B.study + 0.1], ['pop', B.study + 0.4], ['pop', B.study + 0.65], ['pop', B.study + 0.9], ['ding', wt('study', 'fewer')], ['sip', B.end + 0.6], ['snore', B.kevEnd + 0.3], ['snore', B.kevEnd + 1.8], ['sting', E('end') + 0.6]];
  window.MUSIC = { end: DUR };

  const toonPass = (t) => { for (const c of ALL) { if (!c.root.visible) continue; const ph = c.phase || 0; let sy = 1 + 0.028 * Math.sin(t * 5.5 + ph * 4), up = 0;
      if (c._walk) { up += 0.05 * Math.abs(Math.sin(c._walk * Math.PI * 1.9)); sy *= 1 + 0.06 * Math.sin(c._walk * Math.PI * 3.8); }
      if (c._talk) { up += 0.03 * clamp(c._talk); sy *= 1 + 0.06 * clamp(c._talk); }
      let take = false; for (const [tc, t0, jh = 1] of TAKES) if (tc === c && t >= t0 && t < t0 + 0.65) { take = jh > 0; if (!take) continue; const u = (t - t0) / 0.65;
        if (u < 0.12) sy *= 1 - 0.2 * (u / 0.12); else if (u < 0.78) { const v = (u - 0.12) / 0.66; up += 0.34 * Math.sin(Math.PI * v); sy *= 1 + 0.22 * Math.sin(Math.PI * v); c.head.scale.copy(c._hs).multiplyScalar(1 + 0.4 * Math.sin(Math.PI * v)); } else sy *= 1 - 0.16 * Math.sin(Math.PI * (u - 0.78) / 0.22); }
      c.root.position.y += up; c.root.scale.set(c.root.scale.x / Math.sqrt(sy), c.root.scale.y * sy, c.root.scale.z / Math.sqrt(sy)); c.root.updateMatrixWorld(true);
      if (take) { arm(c, 'Left', Lw(c, 0.42, 1.65, 0.12), dirW(c, 1, 0.2, -0.5)); arm(c, 'Right', Lw(c, -0.42, 1.65, 0.12), dirW(c, -1, 0.2, -0.5)); face(c, c === DAVE ? 'd_zap' : 'wide'); } } };
  // ---- comic FX ----
  const INK = '#1a1014';
  const proj = (P) => { const p = P.clone().project(camera), d = camera.position.distanceTo(P); return { x: (p.x + 1) / 2 * WW, y: (1 - p.y) / 2 * HH, ok: p.z < 1 && p.z > -1 && d > 0.3, m: v => v * HH / (2 * Math.tan(camera.fov * Math.PI / 360) * d) }; };
  const starPath = (r1, r2, n) => { og.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? r2 : r1; og.lineTo(Math.cos(a) * r, Math.sin(a) * r); } og.closePath(); };
  const burst = (P, t0, t, text, col = '#ffd21f', k = 1) => { const u = (t - t0) / 0.6; if (u < 0 || u > 1) return; const q = proj(P); if (!q.ok) return; const s = backOut(u / 0.35) * (1 - clamp((u - 0.75) / 0.25)), r = Math.min(q.m(0.42 * k), 260 * K) * s;
    og.save(); og.translate(q.x, q.y); og.rotate(-0.12 + 0.3 * u); og.lineJoin = 'round'; og.fillStyle = '#ffffff'; starPath(r * 1.12, r * 0.62, 12); og.fill(); og.fillStyle = col; starPath(r, r * 0.55, 12); og.fill(); og.lineWidth = 6 * K; og.strokeStyle = INK; og.stroke();
    og.rotate(-0.3 * u); og.font = `${Math.round(r * 0.42 * Math.min(1, 6 / text.length))}px Anton, sans-serif`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineWidth = r * 0.09; og.strokeStyle = INK; og.strokeText(text, 0, 0); og.fillStyle = '#e8442a'; og.fillText(text, 0, 0); og.restore(); };
  const emanata = (c, t0, t) => { const u = (t - t0) / 0.55; if (u < 0 || u > 1 || !c.root.visible) return; const q = proj(headC(c)); if (!q.ok) return; const r = q.m(0.3);
    og.save(); og.translate(q.x, q.y); og.strokeStyle = INK; og.lineWidth = 7 * K; og.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 8), r1 = r * (1.25 + 0.3 * u), r2 = r1 + r * 0.35 * (1 - u); og.beginPath(); og.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); og.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); og.stroke(); } og.restore(); };
  const cloud = (x, y, r, a, fillC = '#ffffff') => { og.globalAlpha = a; const C = [[0, 0, 0.6], ...[0, 1, 2, 3, 4].map(i => { const b = i / 5 * Math.PI * 2; return [Math.cos(b) * 0.55, Math.sin(b) * 0.45, 0.45]; })];
    for (const [pass, col, w] of [[0, INK, 10 * K], [1, fillC, 0]]) { og.fillStyle = col; og.beginPath(); for (const [cx, cy, cr] of C) { og.moveTo(x + cx * r + cr * r + w / 2, y + cy * r); og.arc(x + cx * r, y + cy * r, cr * r + w / 2, 0, 7); } og.fill(); } og.globalAlpha = 1; };
  const brainFog = (c, t) => { const q = proj(headC(c)); if (!q.ok) return; for (let j = 0; j < 5; j++) { const a = t * 0.7 + j / 5 * Math.PI * 2; cloud(q.x + Math.cos(a) * q.m(0.36), q.y - q.m(0.12) + Math.sin(a) * q.m(0.16) - q.m(0.18), q.m(0.1 + 0.02 * Math.sin(t * 3 + j)), 0.92, '#b9b4c8'); } };
  const steamUp = (P, t) => { const q = proj(P); if (!q.ok) return; for (let j = 0; j < 3; j++) { const a = (t * 0.9 + j / 3) % 1; cloud(q.x + q.m(0.03 * Math.sin(a * 6 + j)), q.y - q.m(0.06 + 0.3 * a), q.m(0.025 + 0.035 * a), 0.9 * (1 - a)); } };
  const star5 = (x, y, r, col) => { og.save(); og.translate(x, y); og.fillStyle = col; og.strokeStyle = INK; og.lineWidth = 4 * K; og.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; og.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } og.closePath(); og.fill(); og.stroke(); og.restore(); };
  const dizzy = (c, t) => { const h = headC(c).add(V(0, 0.36, 0)); for (let j = 0; j < 3; j++) { const a = t * 6 + j * 2.1, q = proj(h.clone().add(V(Math.cos(a) * 0.32, 0.05 * Math.sin(a), Math.sin(a) * 0.32))); if (q.ok) star5(q.x, q.y, q.m(0.07), '#ffd21f'); } };
  const sparkle = (c, t) => { const q = proj(headC(c)); if (!q.ok) return; for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2 + 0.5, s = Math.max(0, Math.sin(t * 7 + j * 1.9)), x = q.x + Math.cos(a) * q.m(0.48), y = q.y + Math.sin(a) * q.m(0.42) - q.m(0.1), r = q.m(0.07) * s;
      og.save(); og.translate(x, y); og.fillStyle = j % 2 ? '#ffe14d' : '#ffffff'; og.strokeStyle = INK; og.lineWidth = 3 * K; og.beginPath(); for (let i = 0; i < 8; i++) { const b = i / 8 * Math.PI * 2, rr = i % 2 ? r * 0.25 : r; og.lineTo(Math.cos(b) * rr, Math.sin(b) * rr); } og.closePath(); og.fill(); og.stroke(); og.restore(); } };
  const zap = (c, t) => { const q = proj(headC(c)); if (!q.ok) return; og.save(); og.strokeStyle = '#ffe14d'; og.lineCap = 'round'; og.lineJoin = 'round';
    for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2 + t * 2, r1 = q.m(0.42), r2 = q.m(0.62 + 0.06 * Math.sin(t * 30 + j)); const P = [0, 0.33, 0.66, 1].map((u, k) => { const r = lerp(r1, r2, u), o = (k % 2 ? 1 : -1) * 0.12; return [q.x + Math.cos(a + o) * r, q.y + Math.sin(a + o) * r]; });
      for (const [w, col] of [[12 * K, INK], [6 * K, '#ffe14d']]) { og.lineWidth = w; og.strokeStyle = col; og.beginPath(); P.forEach(([x, y]) => og.lineTo(x, y)); og.stroke(); } } og.restore(); };
  const fxPass = (t) => {
    for (const [c, t0] of TAKES) emanata(c, t0 + 0.05, t);
    if (t > B.wake + 0.3 && t < B.fog) dizzy(KEV, t);
    if (t > B.fog && t < B.dave && KEV.root.visible) brainFog(KEV, t);
    if (t > B.mock && t < B.why && KEV.root.visible) brainFog(KEV, t);
    if (t > B.rbd && t < B.study) sparkle(DAVE, t);
    if (t > B.hit && t < B.study) zap(DAVE, t);
    if (t > B.end && t < B.kevEnd) sparkle(DAVE, t);
    if (mug.visible && ((t > B.dave && t < B.chug) || (t > B.kevEnd))) steamUp(mug.position.clone().add(V(0, 0.1, 0)), t);
    const DK = V(DESK.kev, FY + 0.35, ZD + 0.1);
    burst(DK.clone().add(V(0, 0.15, 0.6)), B.dive + 0.05, t, 'FLOMP!', '#8fdc6a'); burst(headC(KEV).add(V(0, 0.3, 0)), B.wake + 0.05, t, 'BOING!', '#7fd4ff');
    if (KEV.root.visible) { burst(headC(KEV).add(V(0.3, 0.15, 0.1)), B.miss + 0.35, t, 'SPLASH!', '#c98a4a'); burst(headC(KEV).add(V(0, 0.25, 0.2)), B.plant + 0.35, t, 'THUD!', '#ffb02e'); }
    if (DAVE.root.visible) { burst(headC(DAVE).add(V(0.25, 0.3, 0.1)), B.chug + 0.2, t, 'GULP!', '#c98a4a'); burst(headC(DAVE).add(V(-0.2, 0.45, 0.1)), B.chug + 0.7, t, 'GULP!', '#c98a4a', 0.8); burst(headC(DAVE).add(V(0, 0.3, 0.2)), B.sleep + 0.35, t, 'FLOMP!', '#8fdc6a'); }
    burst(alarmC.position.clone().add(V(0, 0.35, 0.1)), B.ring, t, 'BRRRING!', '#ff7a59', 1.1); burst(alarmC.position.clone().add(V(0.1, 0.4, 0.1)), B.ring + 0.55, t, 'BRRRING!', '#ff7a59', 0.9);
    if (DAVE.root.visible) burst(headC(DAVE).add(V(0.2, 0.4, 0.1)), B.hit + 0.05, t, 'ZING!', '#ffe14d', 1.1); };
  const WORDS = T.lines.flatMap(l => l.words);
  const caption = (t) => { let i = -1; for (let k = 0; k < WORDS.length; k++) if (t >= WORDS[k].t - 0.03) i = k; if (i < 0) return; const w = WORDS[i], nx = WORDS[i + 1], end = nx ? Math.min(nx.t - 0.03, w.t + 0.9) : w.t + 0.9; if (t > end) return;
    const txt = w.w.replace(/["“”]/g, '').replace(/\.\.\.$/, '.'), p = backOut((t - w.t + 0.03) / 0.13), sz = 104;
    og.save(); og.translate(WW / 2, HH * 0.72); og.scale(K * (0.65 + 0.35 * p), K * (0.65 + 0.35 * p)); og.font = `${sz}px InterB, sans-serif`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
    const k = Math.min(1, 940 / og.measureText(txt).width); og.scale(k, k); og.lineWidth = sz * 0.2; og.strokeStyle = '#111'; og.strokeText(txt, 0, 0); og.fillStyle = '#ffffff'; og.fillText(txt, 0, 0); og.restore(); };

  const KFEET = V(DESK.kev, 0, ZD + 1.95);   // Kevin lies along z: feet toward camera, head under the desk
  const placeBag = (t) => { bag.visible = true; bag.position.set(KFEET.x, FY + 0.18, KFEET.z - 0.45); bag.rotation.set(Math.PI / 2, 0, 0); bag.scale.set(0.78, 1.32, 0.66 + 0.02 * Math.sin(t * 2.4));
    pillow.visible = true; pillow.position.set(KFEET.x, FY + 0.06, KFEET.z - 1.3); };
  const kevNap = (t, cap = true) => { lieDown(KEV, KFEET.x, KFEET.z, t); placeBag(t); CAP.visible = cap; mood(KEV, Math.sin(t * 2.4) > 0.2 ? 'snore' : 'sleep', t); zOver(KEV, 10, t); };

  const frame = (t) => {
    T0 = t; shakeAmt = 0;
    resetScene(); OUTF.forEach(c => (c.root.visible = false)); ex.forEach(c => (c.root.visible = false)); ALL.forEach(c => { c.root.scale.setScalar(SC); c.root.rotation.set(0, 0, 0); c._walk = 0; c._talk = 0; c._hs ??= c.head.scale.clone(); c.head.scale.copy(c._hs); });
    CAST.forEach(c => (c.root.visible = true));
    [bag, mug, stick, pillow].forEach(o => (o.visible = false)); zs.forEach(b => (b.visible = false)); papers.forEach(p => (p.visible = false)); CAP.visible = false;
    alarmC.position.copy(AC0); alarmC.rotation.copy(ACR);
    dof(0, 0); haze(0);
    const zomb = t < B.kev, bright = t >= B.ring;
    grade(bright ? 'bright' : 'drowsy'); if (zomb) haze(0.35);
    setClock(t < B.dive ? 14.0 + t * 0.003 : t < B.groggy ? lerp(14.05, 15.05, eio(seg(t, B.dive, B.groggy))) : t < B.drink ? 15.1 : t < B.ring ? lerp(15.2, 15.55, seg(t, B.sleep, B.ring)) : 15.56);
    drawWB(t >= B.hit ? 'done' : 'todo', Math.floor(seg(t, B.hit + 0.2, B.hit + 0.9) * 4 + 0.001));
    extras(t, zomb);
    stand(GREEN, 4.55, -24.2, -0.4, t + 5); if (zomb) { droop(GREEN, t); hangArms(GREEN); mood(GREEN, 'zombie', t); tintK(GREEN, ZOMB, 0.55); } else if (t < B.ring) { holdMug(GREEN, t, 0, 'Left'); mug.visible = false; mood(GREEN, 'calm', t); arm(GREEN, 'Right', Lw(GREEN, -0.2, 0.95, 0.3)); } else { mood(GREEN, 'wide', t); }
    // Thua + Ti at their desks
    [[THUA, DESK.thua], [TI, DESK.ti]].forEach(([c, x], i) => { stand(c, x, CHZ, 0.12 * (i ? -1 : 1), t + i);
      if (zomb) { droop(c, t); hangArms(c); mood(c, 'zombie', t); tintK(c, ZOMB, 0.55); } else if (t < B.ring) { type(c, t + i); mood(c, t > B.sleep && t < B.why ? 'listen' : 'calm', t); } else { type(c, t + i, 0.3); mood(c, 'wide', t); } });

    // ===== Kevin =====
    if (t < B.dive) { stand(KEV, DESK.kev, CHZ, 0.12, t);
      if (zomb) { droop(KEV, t); hangArms(KEV); mood(KEV, 'zombie', t); tintK(KEV, ZOMB, 0.55); }
      else { const y = pulse(t, B.kev + 0.05, B.dive - 0.05); mood(KEV, y > 0.25 ? 'yawn' : 'calm_b', t); arm(KEV, 'Left', Lw(KEV, 0.35, 1.3 + 0.9 * y, 0.05)); arm(KEV, 'Right', Lw(KEV, -0.35, 1.3 + 0.9 * y, 0.05)); squash(KEV, -0.07 * y); headTurn(KEV, 0, -0.25 * y); } }
    else if (t < B.wake) kevNap(t);
    else if (t < B.fog) { const r = eio(seg(t, B.wake, B.wake + 0.22)); place(KEV, KFEET.x, KFEET.z, 0, FY); KEV.root.scale.setScalar(SC); idle(KEV, t); placeBag(t); bag.scale.y = 1.2; bag.position.y = FY + 0.14;
      KEV.root.rotation.x = -Math.PI / 2 * (1 - r); KEV.root.position.y = FY + 0.12 * (1 - r); if (r >= 1) { KEV.root.rotation.z = 0.1 * Math.sin(t * 2.3); headTurn(KEV, 0.15 * Math.sin(t * 1.7), 0.25); } CAP.visible = true;
      KEV.root.updateMatrixWorld(true); hangArms(KEV); mood(KEV, r < 1 ? 'wide' : 'groggy', t); if (r >= 1 && t < B.wake + 0.5) squash(KEV, 0.12 * pulse(t, B.wake + 0.22, B.wake + 0.5)); }
    else if (t < B.dave) { stand(KEV, DESK.kev, ZD + 0.95, Math.PI, t); CAP.visible = true; KEV.root.rotation.z = 0.07 * Math.sin(t * 2.1);
      if (t < B.plant) { const s = pulse(t, B.miss - 0.3, B.miss + 0.55); holdMug(KEV, t, s); if (s > 0.6) { headTurn(KEV, -0.55, 0.1); mug.position.add(dirW(KEV, -1, 0, 0).multiplyScalar(-0.06)); } mood(KEV, 'groggy', t); arm(KEV, 'Left', Lw(KEV, 0.26, 0.7, 0.15)); }
      else { headOnDesk(KEV, t, eio(seg(t, B.plant, B.plant + 0.35))); mood(KEV, 'sleep', t); if (t > B.plant + 0.8) zOver(KEV, 10, t); shakeAt(t, B.plant + 0.35, 0.25, 0.03); } }
    else if (t < B.why) { if (t >= B.mock) { const kx = 0.55, kz = -23.25; stand(KEV, kx, kz, yawTo(kx, kz, DESK.dave, CHZ), t); CAP.visible = true; KEV.root.rotation.z = 0.06 * Math.sin(t * 2.1);
        if (t >= wt('mock', 'that') - 0.05) speak(KEV, t, 'groggy_t', 'groggy'); else mood(KEV, 'groggy', t); const jb = Math.max(0, Math.sin(t * 9)); arm(KEV, 'Left', Lw(KEV, 0.12, 1.25 + 0.04 * jb, 0.55 + 0.1 * jb)); arm(KEV, 'Right', Lw(KEV, -0.26, 0.7, 0.15)); }
      else { stand(KEV, DESK.kev, CHZ, 0.12, t); headOnDesk(KEV, t, 0.6); mood(KEV, 'sleep', t); CAP.visible = true; } }
    else if (t < B.kevEnd) { stand(KEV, DESK.kev, CHZ, 0.12, t); CAP.visible = true; if (t < B.ring) { headOnDesk(KEV, t, 0.6); mood(KEV, 'sleep', t); } else { mood(KEV, 'groggy', t); hangArms(KEV); } }
    else { kevNap(t); mug.visible = true; mug.position.set(KFEET.x + 0.34, FY + 0.075, KFEET.z - 0.95); mug.rotation.set(0, 0.6, 0); }

    // ===== Dave =====
    if (t < B.drink) { stand(DAVE, DESK.dave, CHZ, -0.05, t);
      if (zomb) { droop(DAVE, t); type(DAVE, t, 0.25); mood(DAVE, 'zombie', t); tintK(DAVE, ZOMB, 0.55); }
      else if (t < B.dave) { type(DAVE, t); mood(DAVE, 'calm', t); }
      else { const g = pulse(t, B.dave + 0.2, B.dave + 0.9); holdMug(DAVE, t, 0); arm(DAVE, 'Left', Lw(DAVE, 0.08, 1.38 + 0.03 * g, 0.24 + 0.02 * g), dirW(DAVE, 0, 1, 0.3)); mood(DAVE, t > B.dave + 0.9 ? 'smug' : 'calm', t); } }
    else if (t < B.ring) { stand(DAVE, DESK.dave, CHZ, -0.05, t);
      if (t < B.set) { const c = seg(t, B.chug, B.set - 0.15), s = c > 0 && c < 1 ? 1 : eio(seg(t, B.drink, B.chug)); holdMug(DAVE, t, s); headTurn(DAVE, 0, -0.45 * s); squash(DAVE, 0.05 * Math.sin(t * 22) * (c > 0 && c < 1 ? 1 : 0)); mood(DAVE, c > 0 && c < 1 ? 'gulp' : t > B.set - 0.2 ? 'bliss' : 'smug', t);
        arm(DAVE, 'Left', Lw(DAVE, 0.25, 0.8, 0.15)); }
      else if (t < B.sleep) { const tap = Math.pow(Math.max(0, Math.sin((t - B.set) * Math.PI / 0.2)), 3); arm(DAVE, 'Left', Lw(DAVE, 0.45, 1.12 + 0.05 * tap, 0.62)); arm(DAVE, 'Right', Lw(DAVE, -0.25, 0.8, 0.15)); headTurn(DAVE, 0.35, 0.25); mood(DAVE, 'smug', t); }
      else { headOnDesk(DAVE, t, backOut(seg(t, B.sleep, B.sleep + 0.35))); mood(DAVE, 'sleep', t); if (t > B.sleep + 0.6) zOver(DAVE, 11, t); shakeAt(t, B.sleep + 0.35, 0.2, 0.02); } }
    else if (t < B.study) { stand(DAVE, DESK.dave, CHZ, -0.05, t); const up = eio(seg(t, B.ring + 0.05, B.ring + 0.22)); headOnDesk(DAVE, t, 1 - up);
      if (t < B.rbd) { mood(DAVE, t < B.ring + 0.7 ? 'd_zap' : 'bliss', t); if (t > B.ring + 0.7) { const br = eio(seg(t, B.ring + 0.7, B.ring + 1.2)); arm(DAVE, 'Left', Lw(DAVE, 0.75 * br + 0.2, 1.0 + 0.9 * br, 0.1), dirW(DAVE, 1, 0.2, -0.5)); arm(DAVE, 'Right', Lw(DAVE, -0.75 * br - 0.2, 1.0 + 0.9 * br, 0.1), dirW(DAVE, -1, 0.2, -0.5)); squash(DAVE, -0.05 * br); } }
      else if (t < B.hit) { mood(DAVE, 'd_hyper', t); arm(DAVE, 'Left', Lw(DAVE, 0.4, 1.55, 0.25), dirW(DAVE, 1, 0.3, 0)); arm(DAVE, 'Right', Lw(DAVE, -0.4, 1.55, 0.25), dirW(DAVE, -1, 0.3, 0)); DAVE.root.position.y += 0.03 * Math.abs(Math.sin(t * 9)); }
      else { type(DAVE, t, 3.2); mood(DAVE, 'd_hyper', t); DAVE.root.position.x += 0.012 * Math.sin(t * 61); squash(DAVE, 0.03 * Math.sin(t * 40)); } }
    else { const at = t < B.end; stand(DAVE, DX, ZB + 0.8, at ? 0.25 : 0.05, t);
      if (at) { const hp = Lw(DAVE, 0.42, 1.45 + 0.1 * Math.sin(t * 3), 0.15); arm(DAVE, 'Left', hp, dirW(DAVE, 1, 0, 0)); aimStick(hp, V(DX + 1.3 + 0.2 * Math.sin(t * 2), FY + 2.2, ZB + 0.25)); arm(DAVE, 'Right', Lw(DAVE, -0.3, 1.0, 0.3)); mood(DAVE, 'smug', t); }
      else { const toast = eio(seg(t, B.end + 0.1, B.end + 0.5)); holdMug(DAVE, t, 0.35 * toast); mood(DAVE, 'smug', t); arm(DAVE, 'Left', Lw(DAVE, 0.3, 0.85, 0.15)); } }
    // alarm clock: rattles when it goes off
    if (t > B.ring && t < B.ring + 1.3) { const j = Math.sin(t * 90); alarmC.rotation.z = ACR.z + 0.12 * j; alarmC.position.y = AC0.y + 0.012 * Math.abs(j); alarmC.position.x = AC0.x + 0.01 * Math.sin(t * 53); }
    if (t > B.ring && t < B.ring + 0.65) shakeAt(t, B.ring, 0.5, 0.03);

    // ===== shots =====
    if (t < B.zomb2) { const u = eio(seg(t, 0, B.zomb2)); cam(V(lerp(0.6, 0.3, u), lerp(3.1, 2.8, u), lerp(-17.6, -18.3, u)), V(-0.4, 1.25, -23.6), 54); dof(5.5, 0.002); }   // A1 wide: the 2 PM zombie office
    else if (t < B.kev) { const u = eio(seg(t, B.zomb2, B.kev)); cam(V(0.25, 1.35, lerp(-19.2, -19.5, u)), V(0.0, 1.45, -22.4), 46); dof(camera.position.distanceTo(XP.root.position), 0.004); }   // A2 the zombies shuffle at us
    else if (t < B.dive) { const h = headC(KEV); cam(V(-5.55, 1.55, -21.15), h.clone().add(V(0, -0.05, 0)), 40); dof(h.distanceTo(camera.position), 0.01); }   // B1 Kevin's yawn
    else if (t < B.groggy) { const u = eio(seg(t, B.dive, B.groggy)); { const h = headC(KEV); cam(h.clone().add(V(0.1, lerp(2.0, 1.75, u), lerp(1.15, 1.0, u))), h.clone().add(V(0, 0, 0.42)), 48); dof(h.distanceTo(camera.position), 0.01); } }   // B2 low: asleep under the desk
    else if (t < B.deep) { const u = eio(seg(t, B.groggy, B.deep)); cam(V(-4.95, 1.35, lerp(-18.7, -19.0, u)), V(-6.15, 1.2, -21.5), 48); dof(2.9, 0.004); }   // C plank-rise, dizzy
    else if (t < B.fog) { const u = eio(seg(t, B.deep, B.fog)), h = headC(KEV); cam(V(-6.0, 1.2, lerp(-19.0, -19.5, u)), h.clone().add(V(0, -0.55, 0)), 50); dof(0.9, 0.02); }   // D chart over a blurred Kevin
    else if (t < B.dave) { const h = headC(KEV), A = h.clone().add(V(0, -0.1, 0)); cam(V(-4.95, 1.75, -25.2), A, 48); dof(camera.position.distanceTo(KEV.root.position.clone().add(V(0, 1, 0))), 0.008); }   // E from behind the desk: misses mouth, faceplant
    else if (t < B.drink) { const A = headC(KEV), Bh = headC(DAVE); cam(V(lerp(-1.0, 3.0, eio(seg(t, B.dave, B.dave + 0.26))), 1.55, -20.6), whip(t, B.dave, A, Bh).add(V(0, -0.12, 0)), 40, t < B.dave + 0.26 ? 0.05 : 0); dof(2.4, 0.008); }   // F whip to Dave
    else if (t < B.set) { const h = headC(DAVE); cam(V(2.55, 1.6, -21.6), h.clone().add(V(0, -0.05, 0)), 36); dof(h.distanceTo(camera.position), 0.012); }   // G1 chug
    else if (t < B.mock) { const u = eio(seg(t, B.set, B.mock)); cam(V(lerp(3.45, 3.3, u), lerp(1.85, 1.9, u), -20.6), V(2.3, 1.3, -23.0), 48); dof(2.6, 0.006); }   // G2 alarm set, flomp
    else if (t < B.why) { const u = eio(seg(t, B.mock, B.why)); cam(V(lerp(1.25, 1.35, u), 1.7, lerp(-19.0, -19.3, u)), V(1.3, 1.15, -23.15), 60); dof(4.0, 0.004); }   // H two-shot: Kevin mocks the sleeping Dave
    else if (t < B.ring) { const u = eio(seg(t, B.why, B.ring)); cam(V(2.3, lerp(2.2, 2.1, u), lerp(-20.0, -20.3, u)), V(2.1, 1.1, -22.95), 46); dof(1.0, 0.02); }   // I chart over sleeping Dave
    else if (t < B.rbd) { const u = eio(seg(t, B.ring, B.rbd)); cam(V(lerp(2.75, 2.65, u), 1.55, lerp(-20.6, -20.9, u)), V(2.3, 1.3, -23.2), 46); dof(2.5, 0.005); }   // J1 alarm, springs awake
    else if (t < B.hit) { const h = headC(DAVE); cam(V(2.3, 1.75, -20.9), h.clone().add(V(0, -0.35, 0)), 52); dof(1.0, 0.02); }   // J2 chart again: woke before deep sleep
    else if (t < B.study) { const h = headC(DAVE), u = eio(seg(t, B.hit, B.study)); cam(V(lerp(3.0, 2.8, u), 1.5, lerp(-21.0, -20.85, u)), h.clone().add(V(0, -0.2, 0)), 48, 0.08); dof(h.distanceTo(camera.position), 0.008); }   // J3 caffeine hits: hyper mode
    else if (t < B.end) { const u = eio(seg(t, B.study, B.end)); cam(V(lerp(2.4, 2.2, u), 1.8, lerp(-20.2, -20.6, u)), V(2.1, 1.4, ZB + 0.6), 52); dof(1.0, 0.02); }   // K study chart over Dave at the board
    else if (t < B.kevEnd) { const h = headC(DAVE), u = eio(seg(t, B.end, B.kevEnd)); cam(V(DX + 0.15, 1.45, ZB + 0.8 + lerp(1.9, 1.6, u)), h.clone().add(V(0, -0.05, 0)), 38); dof(lerp(1.9, 1.6, u), 0.012); }   // L1 Dave toasts: coffee nap
    else { const u = eio(seg(t, B.kevEnd, DUR)); const h = headC(KEV); cam(h.clone().add(V(0.1, lerp(2.1, 1.7, u), lerp(1.2, 0.95, u))), h.clone().add(V(0, 0, 0.42)), 48); dof(h.distanceTo(camera.position), 0.01); }   // L2 Kevin is still under the desk

    toonPass(t);
    for (const sh of SHAFTS) { const c = camera.position; sh.visible = !(Math.abs(c.x - sh.userData.x) < 2.4 && c.z < ZB + 5.8 && c.y < FY + 3.3); }
    ALL.forEach(c => SR.updateLimbs(c));
    const f = V(0, 1, -23); sun.target.position.copy(f); sun.position.copy(f).addScaledVector(SUNDIR, 60); const sc = sun.shadow.camera; sc.left = sc.bottom = -12; sc.right = sc.top = 12; sc.near = 1; sc.far = 140; sc.updateProjectionMatrix();
    U.uTime.value = t; post.render();
    // ---- overlay ----
    og.clearRect(0, 0, WW, HH); og.drawImage(canvas, 0, 0);
    card('2:00 PM', 0.5, B.zomb2 + 0.2, t, 300, 150);
    card('1 HOUR NAP', wt('kev', 'hour') - 0.05, B.groggy, t, 300, 130);
    card('1 HOUR LATER', B.groggy, B.deep - 0.1, t, 300, 120, '#ffffff');
    hypno(B.deep, B.fog + 0.1, t);
    card('GROGGY FOR UP TO 1 HOUR', wt('fog', 'groggy') - 0.05, B.dave, t, 200, 86, '#ffe36b', -0.02);
    card('20 MIN ALARM', B.set + 0.1, B.mock, t, 300, 120);
    nap20(B.why, B.ring, t, B.why + 0.3, wt('why', 'kick'), 'ALARM!');
    nap20(B.rbd, B.hit, t, B.rbd - 2, B.rbd - 1, 'WAKE UP');
    card('CAFFEINE: 100%', B.hit + 0.1, B.study, t, 300, 120, '#ff7a59', -0.03, 1);
    bars(B.study, B.end, t);
    card('COFFEE NAP', B.end + 0.05, B.kevEnd, t, 280, 160, '#ffe36b', -0.04);
    card('STILL ASLEEP.', E('end') + 0.4, DUR + 1, t, 280, 140, '#ffffff', -0.05);
    fxPass(t); caption(t);
    flash(t, B.wake); flash(t, B.ring, 0.15); flash(t, B.hit, 0.12);
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.frame = frame; window.DUR = DUR; window.ready = true;
}
