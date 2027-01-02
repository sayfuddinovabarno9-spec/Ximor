import { useEffect, useRef, useState } from 'react';
import { ATOMS, onPaper } from '../utils/molecules';
import { FRAGMENT, VERTEX } from '../utils/moleculeShader';

const AWAY = 12.5;
const ZOOM = 3.75;
const mixed = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const scaled = (a, k) => a.map((value) => value * k);
const unit = (a) => { const l = Math.hypot(...a) || 1; return scaled(a, 1 / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const spring = (t) => (t >= 1 ? 1 : 1 - Math.exp(-6.5 * t) * Math.cos(9 * t) * (1 - t));

function compile(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn(gl.getAttachedShaders(program).map((shader) => gl.getShaderInfoLog(shader)).join('\n'), gl.getProgramInfoLog(program)); return null; }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const place = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(place); gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
  const found = {};
  return { gl, at: (name) => { if (!(name in found)) found[name] = gl.getUniformLocation(program, name); return found[name]; } };
}

// real: false shows the flat drawing; switching to true lets the molecule spring into its true shape.
// morph: atoms and lone pairs push each other to new places instead of starting the picture again.
export default function MoleculeStage({ item, real, lone, hint, failText, morph }) {
  const canvas = useRef(null);
  const overlay = useRef(null);
  const wanted = useRef({});
  const [failed, setFailed] = useState(false);
  useEffect(() => { wanted.current = { item, real, lone, morph }; }, [item, real, lone, morph]);

  useEffect(() => {
    const element = canvas.current;
    const tools = compile(element);
    if (!tools) { setFailed(true); return undefined; }
    const { gl, at } = tools;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame; let last = 0; let current = null; let real01 = 0; let started = 0; let lobe = 0; let quality = 1; let span = 0; let frames = 0; let seconds = 0; let tries = 0;
    let live = null; // { ends, lone }: [{ at, speed, size }] while morphing
    const settle = (old, goals) => {
      const free = [...old];
      return goals.map((goal) => {
        const to = unit(goal);
        if (!free.length) { const at = unit(to.map((v, i) => v + [0.31, -0.23, 0.27][i])); return { to, at, speed: [0, 0, 0], size: 0 }; }
        let best = 0; free.forEach((part, i) => { if (dot(part.at, to) > dot(free[best].at, to)) best = i; });
        return { ...free.splice(best, 1)[0], to };
      });
    };
    const push = (part, passed) => {
      if (calm) { part.at = part.to; part.size = 1; return; }
      for (let i = 0; i < 4; i += 1) {
        const dt = passed / 4;
        part.speed = part.speed.map((v, k) => (v + (part.to[k] - part.at[k] + (dot(part.at, part.to) < -0.97 ? [0.12, 0.05, 0.16][k] : 0)) * 70 * dt) * Math.exp(-7 * dt));
        part.at = unit(part.at.map((v, k) => v + part.speed[k] * dt));
      }
      part.size += (1 - part.size) * Math.min(1, passed * 7);
    };
    let turn = 0; let tilt = 0.16; let spin = 0; let drag = null; let visible = true; let isReal = false;

    const grab = (event) => { drag = { x: event.clientX, y: event.clientY }; spin = 0; element.setPointerCapture(event.pointerId); };
    const move = (event) => {
      if (!drag) return;
      const dx = event.clientX - drag.x; const dy = event.clientY - drag.y;
      turn -= dx * 0.011; tilt = Math.max(-1.2, Math.min(1.45, tilt + dy * 0.009)); spin = -dx * 0.6; drag = { x: event.clientX, y: event.clientY };
    };
    const drop = () => { drag = null; };
    const keys = (event) => {
      const step = { ArrowLeft: [0.2, 0], ArrowRight: [-0.2, 0], ArrowUp: [0, 0.15], ArrowDown: [0, -0.15] }[event.key];
      if (!step) return;
      event.preventDefault(); turn += step[0]; tilt = Math.max(-1.2, Math.min(1.45, tilt + step[1]));
    };
    element.addEventListener('pointerdown', grab); element.addEventListener('pointermove', move); element.addEventListener('pointerup', drop); element.addEventListener('pointercancel', drop); element.addEventListener('keydown', keys);
    const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); watcher.observe(element);

    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      if (!visible || document.hidden) { last = 0; return; }
      const passed = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now;
      // A weak phone gets a slightly softer picture rather than a slow one: judged by the average of a whole second, and tried again later.
      span += passed; frames += 1;
      if (span > 1) {
        const pace = span / frames; span = 0; frames = 0; seconds += 1;
        if (seconds > 1 && pace > 0.03 && quality > 0.6) { quality -= 0.2; seconds = 0; } else if (quality < 1 && pace < 0.019 && seconds > 4 && tries < 3) { quality = Math.min(1, quality + 0.2); tries += 1; seconds = 0; }
      }
      const want = wanted.current;
      if (!want.item) return;
      if (want.morph && want.item !== current) {
        if (!live) { turn = -0.55; tilt = 0.22; live = { ends: [], lone: [] }; }
        live = { ends: settle(live.ends, want.item.at), lone: settle(live.lone, want.item.lone) };
        current = want.item; isReal = true; real01 = 1;
      } else if (!want.morph) live = null;
      if (live) [...live.ends, ...live.lone].forEach((part) => push(part, passed));
      if (want.item !== current) { current = want.item; isReal = want.real; real01 = isReal ? 1 : 0; turn = isReal ? -0.55 : 0; tilt = isReal ? 0.22 : 0.05; spin = 0; lobe = 0; }
      if (want.real && !isReal) { isReal = true; started = now; }
      if (!want.real && isReal) { isReal = false; real01 = 0; }
      if (isReal && real01 < 1) { const t = calm ? 1 : Math.min(1, (now - started) / 1300); real01 = t >= 1 ? 1 : Math.max(0.0001, t); if (!calm && !drag) turn -= passed * 0.75 * (1 - t); }
      const bend = isReal ? spring(real01) : 0;
      const lobeTo = want.lone && isReal ? 1 : 0; lobe += (lobeTo - lobe) * Math.min(1, passed * 5); if (Math.abs(lobeTo - lobe) < 0.004) lobe = lobeTo;
      if (!drag) { turn += spin * passed * 1.6; spin *= Math.exp(-passed * 2.6); if (isReal && real01 === 1 && !calm) turn -= passed * 0.16; }

      const box = element.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2) * quality;
      const width = Math.round(box.width * density); const height = Math.round(box.height * density);
      if (!width || !height) return;
      if (element.width !== width || element.height !== height) { element.width = width; element.height = height; gl.viewport(0, 0, width, height); }

      const reach = current.length || 1.62; const flat = onPaper(current);
      const ends = live ? live.ends.map((part) => scaled(part.at, reach * (0.35 + 0.65 * part.size))) : current.at.map((to, i) => { const way = unit(mixed(flat[i], to, bend)); return scaled(way, reach); });
      const centre = [Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt)];
      const eye = scaled(centre, AWAY); eye[1] += 0.25;
      const back = unit([eye[0], eye[1] + 0.12, eye[2]]); const right = unit(cross([0, 1, 0], back)); const up = cross(back, right);
      const fit = ZOOM * Math.min(1, (width / height) * 1.12);

      const balls = new Float32Array(28); const paint = new Float32Array(21);
      [[0, 0, 0], ...ends].forEach((place, i) => { const [size, colour] = ATOMS[i ? current.ends[i - 1] : current.centre]; balls.set([...place, live && i ? size * live.ends[i - 1].size : size], i * 4); paint.set(colour, i * 3); });
      const from = new Float32Array(36); const to = new Float32Array(36); let n = 0;
      ends.forEach((place) => {
        const count = current.order || 1; const side = unit(cross(unit(place), Math.abs(place[2]) < reach * 0.9 ? [0, 0, 1] : [0, 1, 0]));
        for (let k = 0; k < count; k += 1) { const shift = scaled(side, count > 1 ? (k - 0.5) * 0.34 : 0); from.set(shift, n * 3); to.set(place.map((v, j) => v + shift[j]), n * 3); n += 1; }
      });
      const lobes = new Float32Array(9); current.lone.forEach((way, i) => lobes.set(live ? scaled(live.lone[i].at, Math.max(0.06, live.lone[i].size)) : scaled(unit(way), Math.max(0.06, lobe)), i * 3));
      gl.uniform2f(at('size'), width, height); gl.uniform1f(at('aa'), quality > 0.5 ? 2 : 1); gl.uniform1f(at('lobes'), current.lone.length ? lobe : 0);
      gl.uniform3fv(at('eye'), eye); gl.uniformMatrix3fv(at('look'), false, [...right, ...up, ...back]); gl.uniform1f(at('zoom'), fit);
      gl.uniform4fv(at('ball[0]'), balls); gl.uniform3fv(at('paint[0]'), paint); gl.uniform3fv(at('stickA[0]'), from); gl.uniform3fv(at('stickB[0]'), to); gl.uniform3fv(at('lone[0]'), lobes);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Angle marks are drawn over the picture with the same camera.
      const spot = (place) => { const q = place.map((v, i) => v - eye[i]); const deep = -dot(q, back); return [box.width / 2 + ((dot(q, right) / deep) * fit * box.height) / 2, box.height / 2 - ((dot(q, up) / deep) * fit * box.height) / 2]; };
      const shownMarks = isReal && real01 === 1 && !(live && live.ends.some((part) => dot(part.at, part.to) < 0.9995));
      [...overlay.current.children].forEach((mark, index) => {
        const angle = current.angles[index];
        mark.style.opacity = angle && shownMarks ? 1 : 0;
        if (!angle || !shownMarks) return;
        const a = unit(ends[angle[0]]); let b = unit(ends[angle[1]]); const size = 1.02;
        if (dot(a, b) < -0.995) b = unit(mixed(b, [0.02, 0.011, 0.07], 1).map((v, i) => b[i] + v));
        const steps = Array.from({ length: 21 }, (_, i) => { const whole = Math.acos(Math.max(-1, Math.min(1, dot(a, b)))); const t = i / 20; const k1 = Math.sin((1 - t) * whole) / Math.sin(whole); const k2 = Math.sin(t * whole) / Math.sin(whole); return a.map((v, j) => (v * k1 + b[j] * k2) * size); });
        const path = steps.map(spot); const label = spot(scaled(steps[10], 1.42));
        mark.children[0].setAttribute('points', path.map((q) => q.map((v) => v.toFixed(1)).join()).join(' ')); mark.children[1].setAttribute('points', mark.children[0].getAttribute('points'));
        mark.children[2].setAttribute('x', label[0]); mark.children[2].setAttribute('y', label[1]); if (mark.children[2].textContent !== angle[2]) mark.children[2].textContent = angle[2];
      });
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); watcher.disconnect(); element.removeEventListener('pointerdown', grab); element.removeEventListener('pointermove', move); element.removeEventListener('pointerup', drop); element.removeEventListener('pointercancel', drop); element.removeEventListener('keydown', keys); };
  }, []);

  return (
    <div className="kun-stage molecule-stage">
      {failed ? <p>{failText}</p> : <canvas aria-label={item ? `${item.id}. ${hint}` : hint} ref={canvas} role="img" tabIndex={0} />}
      <svg aria-hidden="true" ref={overlay}>{[0, 1].map((index) => <g key={index}><polyline className="is-under" /><polyline /><text /></g>)}</svg>
      {!failed && <span>{hint}</span>}
    </div>
  );
}
