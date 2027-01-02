import { useEffect, useMemo, useRef, useState } from 'react';
import { ATOM, ION_TEXT, buildScene } from '../utils/ionScene';
import { BACK_FRAGMENT, BACK_VERTEX, FRAGMENT, VERTEX } from '../utils/ionShader';

const START = 1.3; // seconds before the first ions meet
const MEET = 1.5; // how long one meeting takes
const SPREAD = 6;
const LONG = START + SPREAD + MEET;
const AWAY = 13;
const ZOOM = 2.35;
const HEART = [0, -0.35, 0];
const seeded = () => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const smooth = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const spin = (v, a, b) => { // turn about y, then about x
  const x = v[0] * Math.cos(a) + v[2] * Math.sin(a); const z = -v[0] * Math.sin(a) + v[2] * Math.cos(a);
  return [x, v[1] * Math.cos(b) - z * Math.sin(b), v[1] * Math.sin(b) + z * Math.cos(b)];
};

// CO3²⁻ → CO₃²⁻, (CuOH)2CO3 → (CuOH)₂CO₃
const LOW = '₀₁₂₃₄₅₆₇₈₉';
export const pretty = (text) => text.replace(/([A-Za-z)])(\d+)/g, (_, before, digits) => before + [...digits].map((d) => LOW[d]).join(''));

function lay(scene, half) {
  const next = seeded(); const placed = [];
  const clear = Math.min(scene.radius + 0.9, half[0] + 0.6);
  scene.groups.forEach((group) => {
    group.turn = [next() * 6.28, next() * 6.28, 0.25 + next() * 0.4, next() * 6.28];
    if (!group.ion) return;
    let best = null; let score = -1;
    for (let i = 0; i < 26; i += 1) {
      const at = [(next() * 2 - 1) * half[0], (next() * 1.72 - 0.72) * half[1], -4.4 + next() * 6.2];
      const core = Math.hypot(at[0] - HEART[0], at[1] - HEART[1], at[2]);
      let room = Math.min(2.2, ...placed.map((other) => Math.hypot(at[0] - other[0], at[1] - other[1], (at[2] - other[2]) * 0.8)));
      if (core < clear) room *= 0.25 * (core / clear);
      if (room > score) { score = room; best = at; }
    }
    group.at = best; placed.push(best);
  });
  const meeting = {};
  scene.groups.forEach((group) => { if (group.joins !== undefined) (meeting[group.joins] ||= []).push(group.at); });
  const twins = {};
  scene.groups.forEach((group) => {
    if (group.ion) return;
    if (group.kind === 'solid') { group.at = HEART; return; }
    const from = meeting[group.born]; const n = twins[group.born] = (twins[group.born] || 0) + 1;
    const mid = [0, 1, 2].map((i) => from.reduce((sum, v) => sum + v[i], 0) / from.length);
    const way = n * 2.1 + group.born; group.at = plus(mid, [Math.cos(way) * 0.95, Math.sin(way) * 0.95, n * 0.3]);
    const core = Math.hypot(group.at[0] - HEART[0], group.at[1] - HEART[1]);
    if (scene.radius && core < scene.radius + 0.9) { const k = (scene.radius + 0.9) / (core || 1); group.at = [HEART[0] + (group.at[0] - HEART[0]) * k, HEART[1] + (group.at[1] - HEART[1]) * k, group.at[2]]; }
  });
}

function program(gl, vertex, fragment) {
  const made = gl.createProgram();
  [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(made, s); });
  gl.linkProgram(made);
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) { console.warn(gl.getAttachedShaders(made).map((s) => gl.getShaderInfoLog(s)).join('\n')); return null; }
  return made;
}

export default function IonStage({ pair, lang, onClose }) {
  const t = ION_TEXT[lang] || ION_TEXT.uz;
  const canvas = useRef(null); const tags = useRef(null); const slider = useRef(null);
  const clock = useRef({ time: 0, held: false });
  const [failed, setFailed] = useState(false);
  const [a, b] = pair;
  const scene = useMemo(() => buildScene(a, b), [a, b]);
  const names = useMemo(() => {
    const first = {};
    scene.groups.forEach((group, index) => { if (!(group.name in first)) first[group.name] = index; });
    return Object.entries(first);
  }, [scene]);

  useEffect(() => {
    const element = canvas.current;
    const gl = element.getContext('webgl2', { antialias: false, alpha: false });
    const back = gl && program(gl, BACK_VERTEX, BACK_FRAGMENT); const main = gl && program(gl, VERTEX, FRAGMENT);
    if (!back || !main) { setFailed(true); return undefined; }
    const box = element.getBoundingClientRect(); const wide = box.width / box.height;
    const tall = AWAY / ZOOM; lay(scene, [tall * wide * 0.92, tall * 0.9]);
    // Label the ion of each kind that is nearest to the viewer and not at the very edge.
    const marked = names.map(([name, index]) => scene.groups.reduce((best, group, i) => (group.name === name && group.ion && Math.abs(group.at[0]) < tall * wide * 0.75 && group.at[2] > scene.groups[best].at[2] ? i : best), index));
    clock.current = { time: 0, held: false };
    const total = scene.atoms.length; const data = new Float32Array(total * 24); const buffer = gl.createBuffer(); const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const backShape = gl.createVertexArray(); gl.bindVertexArray(backShape); const q = gl.getAttribLocation(back, 'p'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
    const shape = gl.createVertexArray(); gl.bindVertexArray(shape); const p = gl.getAttribLocation(main, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    ['ball', 'paint', 'n0', 'n1', 'n2', 'n3'].forEach((name, i) => { const at = gl.getAttribLocation(main, name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 96, i * 16); gl.vertexAttribDivisor(at, 1); });
    const lens = gl.getUniformLocation(main, 'lens'); const dot1 = gl.getUniformLocation(main, 'dot1');

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame; let last = 0; let life = 0; let turn = 0; let tilt = 0.08; let drag = null; let sharp = 1; let slow = 0; let seen = 0;
    const grab = (event) => { drag = [event.clientX, event.clientY]; element.setPointerCapture(event.pointerId); };
    const move = (event) => { if (!drag) return; turn += (event.clientX - drag[0]) * 0.008; tilt = Math.max(-0.7, Math.min(0.9, tilt + (event.clientY - drag[1]) * 0.006)); drag = [event.clientX, event.clientY]; };
    const drop = () => { drag = null; };
    const events = [['pointerdown', grab], ['pointermove', move], ['pointerup', drop], ['pointercancel', drop]];
    events.forEach(([name, handler]) => element.addEventListener(name, handler));

    const begins = (event) => START + (event * SPREAD) / Math.max(1, scene.events);
    const groupAt = (group, time) => {
      if (group.kind === 'solid') return group.at;
      const [x, y, rate, phase] = group.turn; const k = group.kind === 'gas' ? 0.25 : 0.42;
      const at = plus(group.at, [Math.sin(life * rate + phase) * k, Math.cos(life * rate * 0.83 + x) * k, Math.sin(life * rate * 0.7 + y) * k]);
      if (group.kind === 'gas') { const up = Math.max(0, time - begins(group.born) - MEET * 0.7); at[1] += up * up * 0.9 + up * 0.5; }
      return at;
    };
    const turned = (group, off) => (group.kind === 'solid' ? spin(off, life * 0.16 - 0.5, 0.3) : spin(off, group.turn[0] + life * group.turn[2], group.turn[1] + life * 0.2));

    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      if (document.hidden) { last = 0; return; }
      const passed = last ? Math.min(0.06, (now - last) / 1000) : 0.016; const real = last ? now - last : 16; last = now; seen += 1;
      if (seen > 40) { slow = slow * 0.95 + real * 0.05; if (slow > 30 && sharp > 0.55) { sharp -= 0.2; slow = 16; seen = 0; } }
      life += calm ? 0 : passed;
      const state = clock.current; if (!state.held) state.time = Math.min(LONG, state.time + passed);
      const time = scene.events ? state.time : 0;
      if (slider.current && !state.held) slider.current.value = state.time;
      const rect = element.getBoundingClientRect(); const density = Math.min(window.devicePixelRatio || 1, 2) * sharp;
      const width = Math.round(rect.width * density); const height = Math.round(rect.height * density); if (!width || !height) return;
      if (element.width !== width || element.height !== height) { element.width = width; element.height = height; }
      const look = turn + Math.sin(life * 0.17) * 0.16;
      const view = (v) => { const r = spin(v, look, tilt); r[2] -= AWAY; return r; };

      const places = scene.groups.map((group) => groupAt(group, time));
      const list = scene.atoms.map((atom) => {
        const [g0, o0] = atom.from; const [g1, o1] = atom.to; const group = scene.groups[g0];
        const k = atom.event < 0 ? 0 : smooth((time - begins(atom.event)) / MEET);
        let at = k < 1 ? plus(places[g0], turned(group, o0)) : null;
        if (k > 0) { const end = plus(places[g1], turned(scene.groups[g1], o1)); at = at ? at.map((v, i) => v + (end[i] - v) * k) : end; }
        const [size, colour] = ATOM[atom.el]; const [x, y, z] = view(at);
        const paint = k > 0 && scene.groups[g1].name === 'Fe²⁺' ? colour.map((v, i) => v + ([0.22, 0.5, 0.3][i] - v) * k) : colour;
        return { x, y, z, r: size, paint };
      });
      list.sort((m, n) => m.z - n.z);
      list.forEach((m, i) => {
        const near = [];
        for (let j = 0; j < list.length; j += 1) {
          if (j === i) continue; const n = list[j]; const dx = n.x - m.x; const dy = n.y - m.y; const dz = n.z - m.z; const d = dx * dx + dy * dy + dz * dz;
          if (d < 7) { const pull = d / (n.r * n.r) - (dy * 0.9 - dx * 0.4 + dz * 0.4) * 0.8; near.push([pull, n]); }
        }
        near.sort((u, v) => u[0] - v[0]);
        const at = i * 24; const blur = Math.min(0.5, Math.max(0, Math.abs(m.z + AWAY - 0.6) - 1.9) * 0.085);
        data.set([m.x, m.y, m.z, m.r, m.paint[0], m.paint[1], m.paint[2], blur], at); data.fill(0, at + 8, at + 24);
        near.slice(0, 4).forEach(([, n], j) => data.set([n.x, n.y, n.z, n.r], at + 8 + j * 4));
      });
      gl.viewport(0, 0, width, height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(back); gl.bindVertexArray(backShape); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(main); gl.uniform2f(lens, (ZOOM * height) / width, ZOOM); gl.uniform1f(dot1, 1 / (height * ZOOM)); gl.bindVertexArray(shape); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, total);

      [...tags.current.children].forEach((tag, i) => {
        const index = marked[i]; const group = scene.groups[index]; const [x, y, z] = view(places[index]);
        let on = smooth(life * 1.4 - 0.3);
        if (group.joins !== undefined) on *= 1 - smooth((time - begins(group.joins)) / 0.4);
        if (group.born !== undefined) on *= smooth((time - begins(group.kind === 'solid' ? Math.min(group.born, 3) : group.born) - MEET) / 0.5);
        const under = group.kind === 'solid' ? -(scene.radius + 0.25) : -0.95;
        const px = rect.width / 2 + ((x / -z) * ZOOM * rect.height) / 2; const py = rect.height / 2 - (((y + under) / -z) * ZOOM * rect.height) / 2;
        tag.style.opacity = on * (py < 58 ? 0 : 1); tag.style.transform = `translate(${px}px, ${Math.min(py, rect.height - 92)}px) translate(-50%, -50%)`;
      });
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); events.forEach(([name, handler]) => element.removeEventListener(name, handler)); };
  }, [scene, names]);

  const seek = (event) => { clock.current.held = true; clock.current.time = Number(event.target.value); };
  const release = () => { clock.current.held = false; };
  return (
    <div className="ion-stage">
      {failed ? <p className="ion-fail">{t.fail}</p> : <canvas aria-label={scene.equation ? pretty(scene.equation) : t.none} ref={canvas} role="img" />}
      <div aria-hidden="true" className="ion-tags" ref={tags}>{names.map(([name]) => <span key={name}>{pretty(name)}</span>)}</div>
      <div className="ion-top">
        <p>{scene.equation ? pretty(scene.equation) : t.none}</p>
        <button aria-label={t.close} onClick={onClose} title={t.close} type="button"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17" /></svg></button>
      </div>
      <div className="ion-foot">
        {scene.events > 0 && !failed && <input aria-label={t.time} defaultValue="0" max={LONG} min="0" onChange={seek} onKeyUp={release} onPointerCancel={release} onPointerUp={release} ref={slider} step="0.02" type="range" />}
        <small>{scene.bystanders.length > 0 && scene.equation && `${t.idle}: ${scene.bystanders.map(pretty).join(', ')}. `}{t.note}</small>
      </div>
    </div>
  );
}
