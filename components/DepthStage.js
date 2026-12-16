'use client';
import { useEffect, useRef } from 'react';

// A photograph rebuilt as a 3D relief. Each original photo has a depth map; a dense
// mesh is pushed out along it so a real perspective camera can move through the scene.
const VERT = `
uniform sampler2D dA,dB; uniform vec2 uPlane,cA,cB,oA,oB; uniform float uMix,uAmp,uD;
varying vec2 vUv;
void main(){
  vUv=uv;
  float a=texture2D(dA,(uv-.5)*cA+.5+oA).r;
  float b=texture2D(dB,(uv-.5)*cB+.5+oB).r;
  float z=mix(a,b,smoothstep(.15,.85,uMix))*uAmp;
  vec2 p=position.xy*uPlane*(uD-z)/uD;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,z,1.);
}`;
const FRAG = `
precision highp float;
uniform sampler2D tA,tB,dA; uniform vec2 cA,cB,oA,oB; uniform float uMix,uTime,wA,wB,uKind;
varying vec2 vUv;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 pick(sampler2D t,vec2 uv,float water){
  vec3 c=texture2D(t,uv).rgb;
  if(water>0.){
    // Only teal or blue pixels below the waterline move, so stone and planting stay still.
    float m=smoothstep(.02,.14,min(c.g,c.b)-c.r)*(1.-smoothstep(water-.1,water,uv.y));
    float k=1.-uv.y/water;
    vec2 s=vec2(sin(uv.y*190.+uTime*1.3+sin(uv.x*23.+uTime*.6)*2.),cos(uv.x*70.+uTime*.9+uv.y*60.))*vec2(.0016,.0011)*(.5+k);
    c=mix(c,texture2D(t,uv+s).rgb,m);
  }
  return c;
}
void main(){
  vec2 ua=(vUv-.5)*cA+.5+oA, ub=(vUv-.5)*cB+.5+oB;
  vec3 col;
  if(uMix<=0.) col=pick(tA,ua,wA);
  else if(uKind<.5){
    // Weave: bands cross from alternating sides.
    float n=14.; float band=floor((1.-vUv.y)*n);
    float x=mod(band,2.)<.5?vUv.x:1.-vUv.x;
    float q=clamp(uMix*1.45-.45*band/(n-1.),0.,1.);
    float e=1.-smoothstep(q,q+.004,x);
    float sh=(1.-smoothstep(0.,.05,x-q))*step(q,x)*step(.001,q)*step(q,.999);
    col=mix(pick(tA,ua,wA)*(1.-.3*sh),pick(tB,ub,wB),q>=1.?1.:q<=0.?0.:e);
  } else if(uKind<1.5){
    // Depth sweep: the near things go first, the far view last, following the photo's own depth.
    float v=(1.-texture2D(dA,ua).r)*.7+noise(vUv*vec2(9.,6.))*.3;
    float q=mix(-.14,1.14,uMix);
    float m=1.-smoothstep(q-.13,q,v);
    float rim=m*(1.-m)*4.;
    col=mix(pick(tA,ua,wA),pick(tB,ub,wB),m)+vec3(.88,.69,.48)*rim*.16;
  } else {
    // Melt: both pictures flow along the same currents and settle into the new one.
    vec2 f=vec2(noise(vUv*3.2+uTime*.12),noise(vUv*3.2+7.3-uTime*.12))-.5;
    float n=noise(vUv*4.+3.1);
    float m=smoothstep(n*.45,n*.45+.55,uMix);
    col=mix(pick(tA,ua+f*.2*uMix,wA),pick(tB,ub-f*.2*(1.-uMix),wB),m);
  }
  gl_FragColor=vec4(col,1.);
}`;

export default function DepthStage({ scenes, index, warmRef, onReady, scrollRef, drift = 1, eager = false }) {
  const host = useRef(null);
  const api = useRef(null);
  const want = useRef(index);

  useEffect(() => { want.current = index; api.current?.go(index); }, [index]);

  useEffect(() => {
    let dead = false, raf = 0, cleanup = () => {};
    const el = host.current;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const boot = async () => {
      const THREE = await import('three');
      if (dead) return;
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); } catch { return; }
      const small = innerWidth < 800;
      renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.6));
      const cv = renderer.domElement;
      cv.setAttribute('aria-hidden', 'true');
      el.appendChild(cv);

      // Decode off the main thread so loading a scene never blocks scrolling.
      const loader = new THREE.ImageBitmapLoader();
      loader.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
      const cache = new Map();
      const tex = (url) => {
        if (!cache.has(url)) cache.set(url, loader.loadAsync(url).then((bmp) => { const t = new THREE.Texture(bmp); t.flipY = false; t.needsUpdate = true; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; }));
        return cache.get(url);
      };
      const load = async (i) => {
        const s = scenes[i];
        const [t, d] = await Promise.all([tex(`/img/${s.img}${small ? (s.small ?? '-s') : ''}.webp`), tex(`/depth/${s.img}.webp`)]);
        return { t, d, s, r: t.image.width / t.image.height };
      };

      const fov = 35, D = 0.5 / Math.tan((fov * Math.PI) / 360), OVER = 1.1;
      const cam = new THREE.PerspectiveCamera(fov, 1, 0.1, 10);
      const v2 = () => new THREE.Vector2();
      const u = { tA: { value: null }, tB: { value: null }, dA: { value: null }, dB: { value: null }, cA: { value: v2() }, cB: { value: v2() }, oA: { value: v2() }, oB: { value: v2() }, uPlane: { value: v2() }, uMix: { value: 0 }, uAmp: { value: D * 0.3 }, uD: { value: D }, uTime: { value: 0 }, wA: { value: 0 }, wB: { value: 0 }, uKind: { value: 0 } };
      const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u });
      const geo = new THREE.PlaneGeometry(1, 1, small ? 110 : 200, small ? 140 : 130);
      const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false;
      const scene = new THREE.Scene(); scene.add(mesh);

      let turn = 0, A = null, B = null, cur = want.current, anim = null, visible = true, aspect = 1;
      const fit = (S, k) => {
        if (!S) return;
        const c = u['c' + k].value, o = u['o' + k].value;
        c.set(Math.min(1, aspect / S.r), Math.min(1, S.r / aspect));
        o.set(((S.s.fx ?? 0.5) - 0.5) * (1 - c.x), ((S.s.fy ?? 0.5) - 0.5) * (1 - c.y));
        u['t' + k].value = S.t; u['d' + k].value = S.d; u['w' + k].value = S.s.water ?? 0;
      };
      const size = () => {
        const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
        aspect = w / h; renderer.setSize(w, h, false);
        cam.aspect = aspect; cam.updateProjectionMatrix();
        u.uPlane.value.set(aspect * OVER, OVER);
        fit(A, 'A'); fit(B, 'B'); draw(performance.now());
      };
      const commit = () => { if (B) { A = B; B = null; fit(A, 'A'); u.uMix.value = 0; anim = null; } };
      const go = async (i) => {
        if (i === cur && !B) return;
        cur = i;
        const N = await load(i);
        if (dead || cur !== i) return;
        commit(); B = N; fit(B, 'B');
        if (reduce) { commit(); draw(0); return; }
        u.uKind.value = (turn = (turn + 1) % 3);
        anim = { t0: performance.now(), d: 1500 };
        kick();
      };
      const t00 = performance.now();
      const draw = (now) => {
        if (!A) return;
        const t = (now - t00) / 1000;
        if (anim) {
          const p = Math.min(1, (now - anim.t0) / anim.d);
          u.uMix.value = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          if (p >= 1) commit();
        }
        u.uTime.value = t;
        const s = scrollRef?.current ?? 0;
        const k = reduce ? 0 : drift;
        // Start pulled to one side, glide in, then breathe.
        const intro = reduce ? 0 : Math.exp(-t * 0.55);
        cam.position.set(Math.sin(t * 0.24) * 0.034 * k - intro * 0.03, Math.sin(t * 0.19 + 1) * 0.011 * k + s * 0.02, D - (0.05 + Math.sin(t * 0.15) * 0.02) * k + intro * 0.03 - s * 0.34);
        renderer.render(scene, cam);
      };
      const loop = (n) => { raf = 0; draw(n); kick(); };
      const kick = () => { if (!raf && visible && !document.hidden && !dead && !reduce) raf = requestAnimationFrame(loop); };
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? kick() : (cancelAnimationFrame(raf), raf = 0); });
      const vis = () => kick();
      const ro = new ResizeObserver(size);
      cleanup = () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', vis); geo.dispose(); mat.dispose(); cache.forEach((p) => p.then((t) => { t.dispose(); t.image.close?.(); }, () => {})); renderer.dispose(); cv.remove(); };

      try { A = await load(cur); } catch { cleanup(); return; }
      if (dead) { cleanup(); return; }
      fit(A, 'A'); fit(A, 'B');
      await renderer.compileAsync(scene, cam);
      if (dead) { cleanup(); return; }
      renderer.initTexture(A.d); await new Promise((r) => setTimeout(r)); renderer.initTexture(A.t); await new Promise((r) => setTimeout(r));
      if (dead) { cleanup(); return; }
      ro.observe(el); io.observe(el); document.addEventListener('visibilitychange', vis); size();
      cv.classList.add('on'); api.current = { go, warm: (i) => { load(i).catch(() => {}); } }; if (warmRef) warmRef.current = api.current.warm; onReady?.(); kick();
      if (want.current !== cur) go(want.current);
    };

    const start = () => { const ric = window.requestIdleCallback || ((f) => setTimeout(f, 200)); ric(() => !dead && boot(), { timeout: 3000 }); };
    let gate;
    if (eager) { if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true }); }
    else { gate = new IntersectionObserver(([e]) => { if (e.isIntersecting) { gate.disconnect(); start(); } }, { rootMargin: '80% 0px' }); gate.observe(el); }
    return () => { dead = true; gate?.disconnect(); api.current = null; cleanup(); };
    // Scenes are static data; the stage is built once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} className="depth" />;
}
