import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
const cv = document.getElementById('c'), stage = document.getElementById('stage');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setClearColor(0xeef2f2);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 1, 2000), ctl = new OrbitControls(cam, cv); ctl.enableDamping = true;
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f98, 1.15)); const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(60, 120, 80); scene.add(dl);
const d2 = new THREE.DirectionalLight(0xffffff, 0.9); d2.position.set(-80, -90, -40); scene.add(d2);
const root = new THREE.Group(); root.rotation.x = -Math.PI / 2; scene.add(root);   // model is z-up, mm
const turn = new THREE.Group(); root.add(turn);
const COL = { tub: 0xb9c3cc, lid: 0x7fa7c9, screw: 0x44464c, fix: 0xc0392b, cable: 0x222222, bone: 0xe3d8bd, dog: 0x8e8f96 };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.25, roughness: 0.55, ...o });
const L = new GLTFLoader(), load = u => new Promise((ok, no) => L.load(u, g => ok(g.scene), undefined, no));
const state = { glass: true, open: false, stack: true, skull: true, dogs: true };
let b = null, I = null, T = null, stack = null;
const C = new THREE.Vector3(0, 5, 0);
function view(az, el, d) { d = d || (stage.clientWidth / stage.clientHeight < 1.1 ? 270 : 175); const a = az * Math.PI / 180, e = el * Math.PI / 180; cam.position.set(C.x + d * Math.cos(e) * Math.sin(a), C.y + d * Math.sin(e), C.z + d * Math.cos(e) * Math.cos(a)); ctl.target.copy(C); ctl.update(); }
function size() { const w = stage.clientWidth, h = stage.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size(); view(55, 26);
(function loop() { ctl.update(); R.render(scene, cam); requestAnimationFrame(loop); })();
function apply() {
  if (!b) return;
  const bench = I.flipped && state.open;      // flipped: 'On the bench' shows the box open side up, as it is filled
  turn.rotation.y = I.flipped && !bench ? Math.PI : 0; turn.position.z = bench ? -I.box.z.bottom : I.flipped ? I.box.z.skull : -I.box.z.skull;
  b.tub.material.transparent = state.glass; b.tub.material.opacity = state.glass ? 0.32 : 1; b.tub.material.depthWrite = !state.glass;
  b.lid.material.transparent = state.glass && !state.open; b.lid.material.opacity = b.lid.material.transparent ? 0.45 : 1; b.lid.material.depthWrite = !b.lid.material.transparent;
  b.lid.position.z = state.open ? 16 : 0;
  b.bone.visible = state.skull && !bench; for (const s of b.screws) s.visible = state.dogs && state.skull && !bench; for (const d of b.dogs) d.visible = state.dogs; for (const d of b.fixs) d.visible = state.dogs;
  if (stack) stack.visible = state.stack;
  for (const [id, k] of [['b-glass', 'glass'], ['b-open', 'open'], ['b-stack', 'stack'], ['b-skull', 'skull'], ['b-dogs', 'dogs']]) document.getElementById(id).setAttribute('aria-pressed', state[k]);
  const x = I.box, t = T.box, f = v => v.toFixed(1), rows = [...(I.flipped ? [['Above the skull, large boards', f(x.thin_part_above_skull_mm) + ' mm'], ['Above the skull, chip boards', f(x.height_above_skull_mm) + ' mm']] : [['Height above the skull', f(x.height_above_skull_mm) + ' mm']]), ['Whole height, thick part', f(x.height_mm) + ' mm'], ['Pocket in the skull', x.pocket_mm ? `${f(x.pocket_mm.depth)} deep, ${f(x.pocket_mm.length)} × ${f(x.pocket_mm.width)} mm` : 'none'], ['Width', f(x.width_mm) + ' mm'], ['Width over the ears', f(x.dog_bones.width_over_ears_mm) + ' mm'], ['Width over the dog bones', f(x.dog_bones.width_over_dog_bones_mm) + ' mm'], ['Length', f(x.length_mm) + ' mm'], ['Length with the plug sleeve', f(x.length_with_sleeve_mm) + ' mm'], ['Plug moulding held', f(x.plug.sleeve.moulding_held_mm) + ' mm of ' + f(I.params.cable.L) + ' mm'], ['Plug above the skull', f(x.plug.moulding_to_skull_mm) + ' mm'],
    ['Walls and floor (resin test print)', f(x.wall_mm) + ' mm'], ['Weight in resin', f(x.resin_g) + ' g'],
    ['Titanium, above the skull', `${f(I.flipped ? t.thin_part_above_skull_mm : t.height_above_skull_mm)}${I.flipped ? ' / ' + f(t.height_above_skull_mm) : ''} mm`], ['Titanium, weight', f(t.titanium_g) + ' g']];
  document.getElementById('size').innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
}
for (const [id, k] of [['b-glass', 'glass'], ['b-open', 'open'], ['b-stack', 'stack'], ['b-skull', 'skull'], ['b-dogs', 'dogs']]) document.getElementById(id).onclick = () => { state[k] = !state[k]; apply(); };
document.getElementById('v-iso').onclick = () => view(55, 26); document.getElementById('v-side').onclick = () => view(90, 2);
document.getElementById('v-end').onclick = () => view(180, 4); document.getElementById('v-top').onclick = () => view(0.01, 89.9);
document.getElementById('v-bot').onclick = () => { state.skull = false; apply(); view(180.01, -89.9); };
const NAMES = { pocket: 'thick part in a skull pocket, lid under the skin · resin, 1.0 mm walls', flipped: 'flipped: lid and plug side on the skull, no pocket · resin, 1.0 mm walls' }, cache = {}, loading = document.getElementById('loading');
let cur = 'pocket', mode = '3d'; const frame = document.getElementById('draw');
function url() { const q = [cur === 'flipped' ? 'v=flipped' : '', mode === 'drawings' ? 'view=drawings' : ''].filter(Boolean).join('&'); history.replaceState(null, '', location.pathname + (q ? '?' + q : '')); }
function setMode(m) {
  mode = m; const d = m === 'drawings';
  stage.style.display = d ? 'none' : ''; frame.style.display = d ? '' : 'none'; document.getElementById('cap').style.display = d ? 'none' : '';
  for (const e of document.querySelectorAll('.only3d')) e.style.display = d ? 'none' : 'contents';
  for (const bt of document.querySelectorAll('[data-mode]')) bt.setAttribute('aria-pressed', bt.dataset.mode === m);
  if (d) { const u = `v15/${cur}/details/index.html?v=20261210-v15b`; if (frame.dataset.src !== u) { frame.dataset.src = u; frame.src = u; } } else size();
  url();
}
for (const bt of document.querySelectorAll('[data-mode]')) bt.onclick = e => { e.preventDefault(); setMode(bt.dataset.mode); };
async function show(k) {
  loading.style.display = '';
  if (!cache[k]) {
    const [g, i, t] = await Promise.all([load(`v15/${k}/backend-box-v15.glb?v=20261210-v15b`), fetch(`v15/${k}/box.json?v=20261210-v15b`).then(r => r.json()), fetch(`v15/${k}/box-ti.json?v=20261210-v15b`).then(r => r.json())]);
    const n = { g, screws: [], dogs: [], fixs: [] };
    g.traverse(o => { if (!o.isMesh) return; const nm = o.name || o.parent.name, key = nm.startsWith('screw') ? 'screw' : nm.startsWith('dog') ? 'dog' : nm.startsWith('fix') ? 'fix' : nm;
      o.material = mat(COL[key] ?? 0x999999, key === 'tub' || key === 'lid' ? { side: THREE.DoubleSide } : key === 'bone' ? { transparent: true, opacity: 0.55, roughness: 0.9, metalness: 0, depthWrite: false } : {});
      if (key === 'screw') n.screws.push(o); else if (key === 'dog') n.dogs.push(o); else if (key === 'fix') n.fixs.push(o); else n[key] = o; });
    cache[k] = { b: n, I: i, T: t };
  }
  if (b) turn.remove(b.g);
  ({ b, I, T } = cache[k]); turn.add(b.g); state.open = false;
  for (const el of document.querySelectorAll('[data-ver]')) el.hidden = el.dataset.ver !== k;
  for (const bt of document.querySelectorAll('[data-opt]')) bt.setAttribute('aria-pressed', bt.dataset.opt === k);
  document.getElementById('b-open').textContent = I.flipped ? 'On the bench' : 'Lid off'; document.getElementById('which').textContent = NAMES[k];
  cur = k; apply(); loading.style.display = 'none'; setMode(mode);
}
for (const bt of document.querySelectorAll('[data-opt]')) bt.onclick = () => show(bt.dataset.opt);
const QS = new URLSearchParams(location.search); mode = QS.get('view') === 'drawings' ? 'drawings' : '3d';
await show(QS.get('v') === 'flipped' ? 'flipped' : 'pocket');
try { stack = await load('stack-a-v7-asic1p0.glb?v=20261210-e1'); stack.traverse(o => { if (o.isMesh) o.material = mat(0x2f6b46, { metalness: 0.05, roughness: 0.8 }); }); turn.add(stack); apply(); } catch (e) { console.warn('boards not loaded', e); }
window.__v15 = { state, apply, view, show };
