import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
const cv = document.getElementById('c'), stage = document.getElementById('stage');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setClearColor(0xeef2f2);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 1, 2000), ctl = new OrbitControls(cam, cv); ctl.enableDamping = true;
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f98, 1.15));
const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(60, 120, 80); scene.add(dl);
const d2 = new THREE.DirectionalLight(0xffffff, 0.7); d2.position.set(-80, -60, -40); scene.add(d2);
const root = new THREE.Group(); root.rotation.x = -Math.PI / 2; scene.add(root);
const turn = new THREE.Group(); root.add(turn);
const COL = { tub: 0xb9c3cc, lid: 0x5f8f96, screw: 0x44464c, cable: 0x222222, bone: 0xe3d8bd, dog: 0x8e8f96 };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.2, roughness: 0.55, ...o });
const L = new GLTFLoader(), load = u => new Promise((ok, no) => L.load(u, g => ok(g.scene), undefined, no));
const OPTS = ['pocket_3p7mm', 'pocket_2p0mm', 'surface_0p0mm', 'pocket_3p7mm_ti_0p5mm'];
const NAME = {
  pocket_3p7mm: 'Full skull pocket (3.7 mm) · 1.0 mm resin',
  pocket_2p0mm: 'Partial skull pocket (2.0 mm) · 1.0 mm resin',
  surface_0p0mm: 'Surface on skull (0 mm) · 1.0 mm resin',
  pocket_3p7mm_ti_0p5mm: 'Full skull pocket (3.7 mm) · 0.5 mm titanium'
};
const state = { glass: true, open: false, stack: true, skull: true, dogs: true, opt: new URLSearchParams(location.search).get('opt') || OPTS[0] };
const boxes = {}, infos = {}; let stack = null;
const C = new THREE.Vector3(0, 4, 0);
function view(az, el, d) {
  d = d || (stage.clientWidth / stage.clientHeight < 1.1 ? 260 : 165);
  const a = az * Math.PI / 180, e = el * Math.PI / 180;
  cam.position.set(C.x + d * Math.cos(e) * Math.sin(a), C.y + d * Math.sin(e), C.z + d * Math.cos(e) * Math.cos(a));
  ctl.target.copy(C); ctl.update();
}
function size() { const w = stage.clientWidth, h = stage.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size(); view(55, 26);
(function loop() { ctl.update(); R.render(scene, cam); requestAnimationFrame(loop); })();
function apply() {
  const o = state.opt, b = boxes[o], I = infos[o]; if (!b) return;
  for (const k of OPTS) if (boxes[k]) boxes[k].g.visible = k === o;
  const zk = I.box.z.skull, flip = I.placement === 'surface' && !state.open;
  turn.rotation.y = flip ? Math.PI : 0;
  turn.position.z = flip ? zk : -(state.open ? I.box.z.hump_bottom : zk);
  b.tub.material.transparent = state.glass; b.tub.material.opacity = state.glass ? 0.34 : 1; b.tub.material.depthWrite = !state.glass;
  b.lid.material.transparent = state.glass && !state.open; b.lid.material.opacity = b.lid.material.transparent ? 0.45 : 1; b.lid.material.depthWrite = !b.lid.material.transparent;
  b.lid.position.z = state.open ? 18 : 0;
  b.bone.visible = state.skull && !state.open;
  for (const s of b.screws) s.visible = state.dogs && !state.open;
  for (const d of b.dogs) d.visible = state.dogs;
  if (stack) stack.visible = state.stack;
  C.y = state.open ? 12 : 4; ctl.target.copy(C);
  for (const [id, k] of [['b-glass', 'glass'], ['b-open', 'open'], ['b-stack', 'stack'], ['b-skull', 'skull'], ['b-dogs', 'dogs']])
    document.getElementById(id).setAttribute('aria-pressed', state[k]);
  for (const e of document.querySelectorAll('[data-opt]')) e.setAttribute('aria-pressed', e.dataset.opt === o);
  const x = I.box, f = v => v.toFixed(2);
  const rows = [
    ['Height above skull', f(x.height_above_skull_mm) + ' mm'],
    ['Overall W × L × H', `${f(x.width_mm)} × ${f(x.length_mm)} × ${f(x.total_height_mm)} mm`],
    ['Width over straps', f(x.width_over_straps_mm) + ' mm'],
    ['Wall thickness', f(I.params.wall_thickness) + ' mm'],
    ['Fillets / chamfers', 'None (sharp planar faces)'],
    ['Plug captured in epoxy', f(x.plug_captured_inside_mm) + ' mm'],
    ['Probe exits', `${x.probe_exits.count} × (${x.probe_exits.w} × ${x.probe_exits.h} mm), ${x.probe_exits.mode}`],
    ['Lid epoxy holes', 'None (solid lid)'],
    ['Straps', `${x.straps.length} pairs (rear / mid / head)`],
    ['Weight (resin / Ti)', `${x.resin_g.toFixed(1)} g / ${x.titanium_g.toFixed(1)} g`],
  ];
  if (x.pocket_mm) rows.splice(1, 0, ['Skull pocket', `${x.pocket_mm.depth.toFixed(1)} deep, ${x.pocket_mm.length.toFixed(1)} × ${x.pocket_mm.width.toFixed(1)} mm`]);
  document.getElementById('size').innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  document.getElementById('which').textContent = NAME[o];
}
for (const [id, k] of [['b-glass', 'glass'], ['b-open', 'open'], ['b-stack', 'stack'], ['b-skull', 'skull'], ['b-dogs', 'dogs']])
  document.getElementById(id).onclick = () => { state[k] = !state[k]; apply(); };
for (const e of document.querySelectorAll('[data-opt]')) e.onclick = () => { state.opt = e.dataset.opt; apply(); };
document.getElementById('v-iso').onclick = () => view(55, 26);
document.getElementById('v-side').onclick = () => view(90, 2);
document.getElementById('v-end').onclick = () => view(180, 4);
document.getElementById('v-top').onclick = () => view(0.01, 89.9);
await Promise.all(OPTS.map(async k => {
  const [g, i] = await Promise.all([load(`backend-box-v11-${k}.glb?v=20261210-v11a`), fetch(`box-${k}.json?v=20261210-v11a`).then(r => r.json())]);
  const b = { g, screws: [], dogs: [] };
  g.traverse(o => {
    if (!o.isMesh) return;
    const n = o.name || o.parent.name, key = n.startsWith('screw') ? 'screw' : n.startsWith('dog') ? 'dog' : n;
    o.material = mat(COL[key] ?? 0x999999, key === 'tub' || key === 'lid' ? { side: THREE.DoubleSide } : key === 'bone' ? { transparent: true, opacity: 0.55, roughness: 0.9, metalness: 0, depthWrite: false } : {});
    if (key === 'screw') b.screws.push(o); else if (key === 'dog') b.dogs.push(o); else b[key] = o;
  });
  g.visible = false; turn.add(g); boxes[k] = b; infos[k] = i;
}));
if (!boxes[state.opt]) state.opt = OPTS[0];
apply(); document.getElementById('loading').remove();
try {
  stack = await load('stack-a-v7-asic1p0.glb?v=20261210-e1');
  stack.traverse(o => { if (o.isMesh) o.material = mat(0x176849, { metalness: 0.05, roughness: 0.8 }); });
  turn.add(stack); apply();
} catch (e) { console.warn('boards not loaded', e); }
window.__v11 = { state, apply, view, boxes };
