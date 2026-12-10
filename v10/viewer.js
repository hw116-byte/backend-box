import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
const cv = document.getElementById('c'), stage = document.getElementById('stage');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setClearColor(0xeef2f2);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 1, 2000), ctl = new OrbitControls(cam, cv); ctl.enableDamping = true;
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f98, 1.15)); const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(60, 120, 80); scene.add(dl);
const d2 = new THREE.DirectionalLight(0xffffff, 0.7); d2.position.set(-80, -60, -40); scene.add(d2);
const root = new THREE.Group(); root.rotation.x = -Math.PI / 2; scene.add(root);   // model is z-up, mm
const turn = new THREE.Group(); root.add(turn);                                      // turned over when the flat side is on the skull
const COL = { tub: 0xb9c3cc, lid: 0x5f8f96, screw: 0x44464c, cable: 0x222222, bone: 0xe3d8bd, dog: 0x8e8f96 };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.25, roughness: 0.55, ...o });
const L = new GLTFLoader(), load = u => new Promise((ok, no) => L.load(u, g => ok(g.scene), undefined, no));
const OPTS = ['pocket-cable-up', 'pocket-cable-end', 'surface-cable-end'], NAME = { 'pocket-cable-up': 'hump in a skull pocket, cable up', 'pocket-cable-end': 'hump in a skull pocket, cable out of the end', 'surface-cable-end': 'flat side on the skull' };
const state = { glass: true, open: false, stack: true, skull: true, dogs: true, opt: new URLSearchParams(location.search).get('opt') || OPTS[0] };
const boxes = {}, infos = {}, tis = {}; let stack = null;
const C = new THREE.Vector3(0, 4, 0);
function view(az, el, d) { d = d || (stage.clientWidth / stage.clientHeight < 1.1 ? 270 : 175); const a = az * Math.PI / 180, e = el * Math.PI / 180; cam.position.set(C.x + d * Math.cos(e) * Math.sin(a), C.y + d * Math.sin(e), C.z + d * Math.cos(e) * Math.cos(a)); ctl.target.copy(C); ctl.update(); }
function size() { const w = stage.clientWidth, h = stage.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size(); view(55, 26);
(function loop() { ctl.update(); R.render(scene, cam); requestAnimationFrame(loop); })();
function apply() {
  const o = state.opt, b = boxes[o], I = infos[o]; if (!b) return;
  for (const k of OPTS) if (boxes[k]) boxes[k].g.visible = k === o;
  const zk = I.box.z.skull, flip = I.placement === 'surface' && !state.open;       // on the bench every version lies flat side up
  turn.rotation.y = flip ? Math.PI : 0; turn.position.z = flip ? zk : -(state.open ? I.box.z.hump_bottom : zk);
  b.tub.material.transparent = state.glass; b.tub.material.opacity = state.glass ? 0.32 : 1; b.tub.material.depthWrite = !state.glass;
  b.lid.material.transparent = state.glass && !state.open; b.lid.material.opacity = b.lid.material.transparent ? 0.45 : 1; b.lid.material.depthWrite = !b.lid.material.transparent;
  b.lid.position.z = state.open ? 16 : 0;
  b.bone.visible = state.skull && !state.open; for (const s of b.screws) s.visible = state.dogs && !state.open; for (const d of b.dogs) d.visible = state.dogs;
  if (stack) stack.visible = state.stack;
  C.y = state.open ? 12 : 4; ctl.target.copy(C);
  for (const [id, k] of [['b-glass', 'glass'], ['b-open', 'open'], ['b-stack', 'stack'], ['b-skull', 'skull'], ['b-dogs', 'dogs']]) document.getElementById(id).setAttribute('aria-pressed', state[k]);
  for (const e of document.querySelectorAll('[data-opt]')) e.setAttribute('aria-pressed', e.dataset.opt === o);
  const x = I.box, t = tis[o]?.box, f = v => v.toFixed(1), rows = [['Height above the skull', f(x.height_above_skull_mm) + ' mm'], ['Whole height', f(x.height_mm) + ' mm'], ['Width', f(x.width_mm) + ' mm'], ['Width over the dog bones', f(x.dog_bones.width_over_dog_bones_mm) + ' mm'], ['Length', f(x.length_mm) + ' mm']];
  if (x.pocket_mm) rows.push(['Pocket in the skull', `${f(x.pocket_mm.depth)} deep, ${f(x.pocket_mm.length)} × ${f(x.pocket_mm.width)} mm`]);
  rows.push(['Edge radius under the skin', f(x.outside_radius_mm.skin_side_edges) + ' mm'], ['Walls (resin test print)', f(I.params.wall) + ' mm'], ['Weight in resin', f(x.resin_g) + ' g']);
  if (t) rows.push(['In titanium, 0.5 mm walls', `${f(t.height_above_skull_mm)} mm above the skull, ${f(t.titanium_g)} g`]);
  document.getElementById('size').innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join(''); document.getElementById('which').textContent = NAME[o];
  const pk = I.placement === 'pocket', up = x.dog_bones.plate_above_skull_mm;
  document.getElementById('dogtxt').textContent = (pk ? 'In this version the plate lies on the floor of the box, under the edge of the boards (' + (I.params.wall > 0.5 ? 'the floor is thinned to 0.5 mm under it' : 'floor 0.5 mm') + ').' : 'In this version the plate lies in a notch in the rim, directly under the lid.') + ' Outside it comes out ' + f(up) + ' mm above the skull' + (t ? ' (' + f(t.dog_bones.plate_above_skull_mm) + ' mm in titanium)' : '') + ', so it needs a slight bend down.';
  document.getElementById('dogstep').textContent = pk ? 'Push the four dog bones through their slots from inside. They lie on the floor, so they go in before the boards.' : 'After the boards are in, lay the four dog bones in their notches in the rim.';
}
for (const [id, k] of [['b-glass', 'glass'], ['b-open', 'open'], ['b-stack', 'stack'], ['b-skull', 'skull'], ['b-dogs', 'dogs']]) document.getElementById(id).onclick = () => { state[k] = !state[k]; apply(); };
for (const e of document.querySelectorAll('[data-opt]')) e.onclick = () => { state.opt = e.dataset.opt; apply(); };
document.getElementById('v-iso').onclick = () => view(55, 26); document.getElementById('v-side').onclick = () => view(90, 2);
document.getElementById('v-end').onclick = () => view(180, 4); document.getElementById('v-top').onclick = () => view(0.01, 89.9);
await Promise.all(OPTS.map(async k => {
  const [g, i, t] = await Promise.all([load(`backend-box-v10-${k}.glb?v=20261210-v10a`), fetch(`box-${k}.json?v=20261210-v10a`).then(r => r.json()), fetch(`box-ti-${k}.json?v=20261210-v10a`).then(r => r.json())]);
  const b = { g, screws: [], dogs: [] }; g.traverse(o => { if (!o.isMesh) return; const n = o.name || o.parent.name, key = n.startsWith('screw') ? 'screw' : n.startsWith('dog') ? 'dog' : n;
    o.material = mat(COL[key] ?? 0x999999, key === 'tub' || key === 'lid' ? { side: THREE.DoubleSide } : key === 'bone' ? { transparent: true, opacity: 0.55, roughness: 0.9, metalness: 0, depthWrite: false } : {});
    if (key === 'screw') b.screws.push(o); else if (key === 'dog') b.dogs.push(o); else b[key] = o; }); b.screws.sort((p, q) => parseInt((p.name || p.parent.name).split('_')[1]) - parseInt((q.name || q.parent.name).split('_')[1]));
  g.visible = false; turn.add(g); boxes[k] = b; infos[k] = i; tis[k] = t; }));
if (!boxes[state.opt]) state.opt = OPTS[0];
apply(); document.getElementById('loading').remove();
try { stack = await load('../stack-a-v7-asic1p0.glb?v=20261210-e1'); stack.traverse(o => { if (o.isMesh) o.material = mat(0x176849, { metalness: 0.05, roughness: 0.8 }); }); turn.add(stack); apply(); } catch (e) { console.warn('boards not loaded', e); }
window.__v10 = { state, apply, view, boxes };
