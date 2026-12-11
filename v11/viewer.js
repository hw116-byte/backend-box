import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
const cv = document.getElementById('c'), stage = document.getElementById('stage');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setClearColor(0xeef2f2);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 1, 2000), ctl = new OrbitControls(cam, cv); ctl.enableDamping = true;
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f98, 1.15));
const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(60, 120, 80); scene.add(dl);
const d2 = new THREE.DirectionalLight(0xffffff, 0.7); d2.position.set(-80, -60, -40); scene.add(d2);
const root = new THREE.Group(); root.rotation.x = -Math.PI / 2; scene.add(root);
const turn = new THREE.Group(); root.add(turn);
const COL = { tub: 0xb9c3cc, lid: 0x5f8f96, screw: 0x44464c, cable: 0x222222, bone: 0xe3d8bd, dog: 0x8e8f96 };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.25, roughness: 0.55, ...o });
const L = new GLTFLoader(), load = u => new Promise((ok, no) => L.load(u, g => ok(g.scene), undefined, no));
const OPTS = ['pocket_3p7mm', 'pocket_2p0mm', 'surface_0p0mm', 'pocket_3p7mm_ti_0p5mm'];
const NAME = {
  pocket_3p7mm: 'hump in a 3.7 mm skull pocket (1.0 mm resin)',
  pocket_2p0mm: 'hump in a 2.0 mm partial pocket (1.0 mm resin)',
  surface_0p0mm: 'flat side on the skull (1.0 mm resin)',
  pocket_3p7mm_ti_0p5mm: 'hump in a 3.7 mm skull pocket (0.5 mm titanium)'
};
const state = { glass: true, open: false, stack: true, skull: true, dogs: true, opt: new URLSearchParams(location.search).get('opt') || OPTS[0] };
const boxes = {}, infos = {}; let stack = null;
const C = new THREE.Vector3(0, 4, 0);
function view(az, el, d) {
  d = d || (stage.clientWidth / stage.clientHeight < 1.1 ? 265 : 170);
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
  b.tub.material.transparent = state.glass; b.tub.material.opacity = state.glass ? 0.32 : 1; b.tub.material.depthWrite = !state.glass;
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
  const x = I.box, f = v => v.toFixed(1), pk = I.placement === 'pocket';
  const rows = [
    ['Height above the skull', f(x.height_above_skull_mm) + ' mm'],
    ['Whole height', f(x.total_height_mm) + ' mm'],
    ['Width', f(x.width_mm) + ' mm'],
    ['Width over the dog bones', f(x.width_over_straps_mm) + ' mm'],
    ['Length', f(x.length_mm) + ' mm'],
  ];
  if (x.pocket_mm) rows.push(['Pocket in the skull', `${f(x.pocket_mm.depth)} deep, ${f(x.pocket_mm.length)} × ${f(x.pocket_mm.width)} mm`]);
  rows.push(
    ['Walls', f(I.params.wall_thickness) + ' mm (' + (I.params.wall_thickness <= 0.6 ? 'titanium' : 'resin') + ')'],
    ['Fillets / chamfers', 'None (add in Fusion)'],
    ['Dog-bone locking', pk ? 'Floor pockets + Ø1.4 pins + head tunnels' : 'Lid pockets + Ø1.4 pins (all 6)'],
    ['Weight', (I.params.wall_thickness <= 0.6 ? f(x.titanium_g) + ' g (titanium)' : f(x.resin_g) + ' g (resin)')],
  );
  document.getElementById('size').innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  document.getElementById('which').textContent = NAME[o];
  const st0 = x.straps[0], st2 = x.straps[2];
  document.getElementById('dogtxt').textContent = pk
    ? `Rear & middle pairs drop into closed 3-sided floor pockets onto Ø1.4 mm locating pins (exit ${f(st0.plate_above_skull_mm)} mm above skull). Head pair enters a snug 4-sided 1.6 mm wall tunnel straight into ASIC Gap 1 (${st2.plate_above_skull_mm >= 0 ? f(st2.plate_above_skull_mm) + ' mm above skull; pre-bend down' : f(-st2.plate_above_skull_mm) + ' mm below skull rim'}).`
    : `All six plates sit in rim notches under the flat lid; six Ø1.4 mm locating pins and closed pockets on the underside of the lid lock every inner ring hole in X, Y, and Z (exit ${f(st0.plate_above_skull_mm)} mm above skull).`;
  document.getElementById('dogstep').textContent = pk
    ? 'Feed the rear and middle four dog bones out through their side-wall slots at ~18° tilt and drop each inner ring straight onto its Ø1.4 mm floor pin inside the closed pocket.'
    : 'Leave all six dog bones out while lowering the boards — they sit in the top rim notches afterward.';
  document.getElementById('dogstep2').textContent = pk
    ? 'Slide the two head dog bones in from outside through their snug 4-sided tunnels into Gap 1 between ASIC #1 and #2.'
    : 'Lay all six dog bones into their top rim notches; when the lid closes, its six Ø1.4 mm locating pins drop straight through every inner ring hole.';
}
for (const [id, k] of [['b-glass', 'glass'], ['b-open', 'open'], ['b-stack', 'stack'], ['b-skull', 'skull'], ['b-dogs', 'dogs']])
  document.getElementById(id).onclick = () => { state[k] = !state[k]; apply(); };
for (const e of document.querySelectorAll('[data-opt]')) e.onclick = () => { state.opt = e.dataset.opt; apply(); };
document.getElementById('v-iso').onclick = () => view(55, 26);
document.getElementById('v-side').onclick = () => view(90, 2);
document.getElementById('v-end').onclick = () => view(180, 4);
document.getElementById('v-top').onclick = () => view(0.01, 89.9);
await Promise.all(OPTS.map(async k => {
  const [g, i] = await Promise.all([load(`backend-box-v11-${k}.glb?v=20261210-v11b`), fetch(`box-${k}.json?v=20261210-v11b`).then(r => r.json())]);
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
  stack = await load('../stack-a-v7-asic1p0.glb?v=20261210-e1');
  stack.traverse(o => { if (o.isMesh) o.material = mat(0x176849, { metalness: 0.05, roughness: 0.8 }); });
  turn.add(stack); apply();
} catch (e) { console.warn('boards not loaded', e); }
window.__v11 = { state, apply, view, boxes };
