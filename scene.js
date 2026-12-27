import * as T from './vendor/three.module.min.js';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = s => document.querySelector(s);

/* ---------- hero: moving black satin, after the original background ---------- */
(() => {
  const c = $('#satin'), gl = c.getContext('webgl', { antialias: false });
  if (!gl) return;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;
  float n(vec2 p){return sin(p.x)*sin(p.y);}
  float f(vec2 p){float v=0.;v+=n(p*1.1+vec2(t*.10,0.));v+=.5*n(p*2.1+vec2(1.7,t*.13)+v);v+=.22*n(p*3.7-vec2(t*.09,.4)+v*1.6);return v;}
  void main(){vec2 u=gl_FragCoord.xy/r;vec2 q=vec2(u.x*r.x/r.y,u.y);
  float a=.62;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 p=R*q*vec2(2.6,.8)+m*.12;
  float e=.01,h=f(p),dx=(f(p+vec2(e,0.))-h)/e,dy=(f(p+vec2(0.,e))-h)/e;
  vec3 N=normalize(vec3(-dx*.55,-dy*.35,1.));
  float d=pow(max(dot(N,normalize(vec3(.55,.35,.75))),0.),5.);
  float s=pow(max(dot(N,normalize(vec3(-.6,.2,.75))),0.),14.);
  vec3 col=vec3(.004)+vec3(.205,.21,.222)*d+vec3(.10,.104,.115)*s;
  col*=.55+.45*smoothstep(0.,.5,u.y);
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.008;
  gl_FragColor=vec4(col,1.);}`));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { c.remove(); return; }
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(p, k), ur = U('r'), ut = U('t'), um = U('m');
  let mx = 0, my = 0, tx = 0, ty = 0, vis = true;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = .5 - e.clientY / innerHeight; }, { passive: true });
  const size = () => { c.width = c.clientWidth * .75; c.height = c.clientHeight * .75; gl.viewport(0, 0, c.width, c.height); };
  const draw = t => { mx += (tx - mx) * .03; my += (ty - my) * .03; gl.uniform2f(ur, c.width, c.height); gl.uniform1f(ut, t / 1000 + 8); gl.uniform2f(um, mx, my); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  new ResizeObserver(() => { size(); draw(0); }).observe(c);
  new IntersectionObserver(e => { const was = vis; vis = e[0].isIntersecting; if (vis && !was && !calm) requestAnimationFrame(loop); }).observe(c);
  const loop = t => { draw(t); if (vis) requestAnimationFrame(loop); };
  if (!calm) requestAnimationFrame(loop);
})();

/* ---------- shared stage: renderer, studio lights, drag to turn ---------- */
function makeStage(canvas, camZ) {
  let r;
  try { r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch { return null; }
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.35;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100); cam.position.set(0, 0, camZ);
  const env = new T.Scene(); env.background = new T.Color(0x16161a);
  const box = (w, h, x, y, z, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  box(3, 9, -7, 2, 3, 11); box(1.6, 9, 7, 1, 2, 10); box(9, 5, 0, 8, 1, 7); box(5, 2, -4, 6, 8, .7);
  const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(env, .02).texture;
  const key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(-3, 5, 6); scene.add(key);
  const rim = new T.DirectionalLight(0xffffff, 3); rim.position.set(5, 4, -4); scene.add(rim);
  const root = new T.Group(); scene.add(root);
  const S = { r, scene, cam, root, rot: 0, vel: 0, vis: false, tick: null, moved: 0 };
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = e.clientX; S.moved = 0; });
  addEventListener('pointermove', e => { if (down === null) return; const d = e.clientX - down; down = e.clientX; S.moved += Math.abs(d); S.vel = d * .006; S.rot += S.vel; S.kick(); });
  addEventListener('pointerup', () => down = null); addEventListener('pointercancel', () => down = null);
  S.dragging = () => down !== null;
  const size = () => { const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); S.fit && S.fit(w / h); S.frame(0); };
  let last = 0, live = false;
  S.frame = dt => { S.tick && S.tick(dt); r.render(scene, cam); };
  const loop = t => { const dt = Math.min((t - last) / 1000, .05); last = t; S.frame(dt); if (S.vis && !calm) requestAnimationFrame(loop); else live = false; };
  const start = () => { if (!live && S.vis && !calm) { live = true; last = performance.now(); requestAnimationFrame(loop); } };
  S.kick = () => calm && S.frame(1);
  S.begin = () => { new ResizeObserver(size).observe(canvas.parentElement); size(); new IntersectionObserver(e => { S.vis = e[0].isIntersecting; start(); }).observe(canvas); };
  return S;
}
const glass = (o = {}) => new T.MeshPhysicalMaterial({ color: 0x1c1c1f, metalness: .45, roughness: .28, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: 1.1, ...o });

function rounded(w, h, d, rad = .06) {
  const s = new T.Shape(), x = -w / 2, y = -d / 2, b = .035;
  s.moveTo(x + rad, y); s.lineTo(x + w - rad, y); s.quadraticCurveTo(x + w, y, x + w, y + rad); s.lineTo(x + w, y + d - rad); s.quadraticCurveTo(x + w, y + d, x + w - rad, y + d); s.lineTo(x + rad, y + d); s.quadraticCurveTo(x, y + d, x, y + d - rad); s.lineTo(x, y + rad); s.quadraticCurveTo(x, y, x + rad, y);
  const g = new T.ExtrudeGeometry(s, { depth: h - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 8 });
  g.rotateX(-Math.PI / 2); g.translate(0, -(h - b * 2) / 2, 0); return g;
}

/* ---------- the monument: one slab per result ---------- */
async function monument() {
  const S = makeStage($('#mono'), 15); if (!S) { $('.stage').style.display = 'none'; return; }
  await Promise.all([document.fonts.load('200 100px Sora'), document.fonts.load('italic 40px "Libre Baskerville"')]).catch(() => {});
  const D = window.C.results.items, N = D.length, H = .78, P = H + .045, mid = (N - 1) * P / 2, slabs = [];
  D.forEach((r, i) => {
    const w = 3.3 - i * .13, d = 1.9 - i * .09, g = new T.Group();
    const m = new T.Mesh(rounded(w, H, d), glass()); m.userData.i = i; g.add(m);
    const c = document.createElement('canvas'); c.width = 1200; c.height = Math.round(1200 * H / w); const x = c.getContext('2d');
    x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.font = `200 ${c.height * .5}px Sora`; x.fillText(r.big, 62, c.height * .68); const room = 1200 - 62 - 66 - 40 - x.measureText(r.big).width;
    let fs = c.height * .165; x.font = `italic ${fs}px "Libre Baskerville"`; const need = x.measureText(r.cut).width; if (need > room) x.font = `italic ${fs * room / need}px "Libre Baskerville"`; x.textAlign = 'right'; x.fillStyle = '#d6d6d6'; x.fillText(r.cut, 1200 - 66, c.height * .68);
    const tx = new T.CanvasTexture(c); tx.anisotropy = 8; tx.colorSpace = T.SRGBColorSpace;
    const face = new T.Mesh(new T.PlaneGeometry(w, H), new T.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false })); face.position.z = d / 2 + .042; g.add(face);
    const back = face.clone(); back.rotation.y = Math.PI; back.position.z = -d / 2 - .042; g.add(back);
    g.userData = { y: i * P - mid, twist: [.01, .06, .02, .07, .03, .01, .05][i % 7], face, m, t: -i * .16 }; g.position.y = 9; S.root.add(g); slabs.push(g);
  });
  const base = new T.Mesh(new T.CylinderGeometry(2.35, 2.4, .1, 96), glass({ roughness: .4 })); base.position.y = -mid - H / 2 - .09; S.root.add(base);
  let step = window.MONO_STEP || 0;
  addEventListener('mono', e => { step = e.detail; S.kick(); });
  S.fit = a => { S.cam.position.z = Math.max(14.2, 9.8 / a); };
  S.tick = dt => {
    const k = calm ? 1 : 1 - Math.pow(.002, dt || .016);
    slabs.forEach((g, i) => {
      const u = g.userData, sel = i === step; u.t += dt || 0;
      if (u.t > 0 || calm) g.position.y += (u.y - g.position.y) * k;
      g.position.z += ((sel ? .34 : 0) - g.position.z) * k; g.rotation.y += ((sel ? 0 : u.twist) - g.rotation.y) * k;
      u.face.material.opacity += ((sel ? 1 : .62) - u.face.material.opacity) * k;
      u.m.material.envMapIntensity += ((sel ? 1.9 : .85) - u.m.material.envMapIntensity) * k;
    });
    if (!S.dragging()) { S.vel *= .94; S.rot += S.vel; S.rot += (Math.round(S.rot / Math.PI) * Math.PI - S.rot) * k * .35; }
    S.root.rotation.y = S.rot - .27 + (calm ? 0 : Math.sin(performance.now() / 2600) * .045);
    S.cam.position.y = 1.7; S.cam.lookAt(0, -.22, 0);
  };
  const ray = new T.Raycaster(), v = new T.Vector2(), cv = $('#mono');
  const hit = e => { const b = cv.getBoundingClientRect(); v.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(v, S.cam); return ray.intersectObjects(slabs.map(g => g.userData.m))[0]; };
  cv.addEventListener('click', e => { if (S.moved > 6) return; const h = hit(e); if (h) window.goStep(h.object.userData.i); });
  cv.addEventListener('pointermove', e => { if (!S.dragging()) cv.style.cursor = hit(e) ? 'pointer' : 'grab'; });
  S.begin();
}
monument();
