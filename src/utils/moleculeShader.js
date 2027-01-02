// Ray-traced balls and sticks: every pixel follows a ray, its shadow and one mirror bounce.
export const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
export const FRAGMENT = `
precision highp float;
uniform vec2 size; uniform float aa; uniform float lobes;
uniform vec3 eye; uniform mat3 look; uniform float zoom;
uniform vec4 ball[7]; uniform vec3 paint[7];
uniform vec3 stickA[12]; uniform vec3 stickB[12];
uniform vec3 lone[3];
const float FLOOR = -2.75; const float R = .105;
const vec3 SUN = vec3(-.42, .80, .43);

float sphere(vec3 o, vec3 d, vec4 s) { vec3 q = o - s.xyz; float b = dot(q, d); float h = b * b - dot(q, q) + s.w * s.w; return h < 0. ? -1. : -b - sqrt(h); }
float stick(vec3 o, vec3 d, vec3 a, vec3 b) {
  vec3 ba = b - a, oa = o - a; float baba = dot(ba, ba); if (baba < .001) return -1.;
  float bard = dot(ba, d), baoa = dot(ba, oa), rdoa = dot(d, oa), oaoa = dot(oa, oa);
  float k = baba - bard * bard, m = baba * rdoa - baoa * bard, c = baba * oaoa - baoa * baoa - R * R * baba, h = m * m - k * c;
  if (h < 0.) return -1.; float t = (-m - sqrt(h)) / k, y = baoa + t * bard; return y > 0. && y < baba ? t : -1.;
}
vec3 studio(vec3 d) {          // what the glossy balls reflect: a white room with two soft boxes and a dark edge
  vec3 c = mix(vec3(.16, .17, .21), vec3(.62, .66, .74), smoothstep(-.5, .9, d.y));
  float a = smoothstep(.10, .0, abs(d.x + .52) - .20) * smoothstep(.12, .0, abs(d.y - .50) - .34) * step(0., d.z);
  float b = smoothstep(.06, .0, abs(d.x - .74) - .06) * smoothstep(.15, .0, abs(d.y - .15) - .55) * step(-.2, d.z);
  return c + vec3(5.2) * a + vec3(1.25, 1.3, 1.4) * b;
}
float shade(vec3 p) {          // soft shadow
  float s = 1.;
  for (int i = 0; i < 7; i++) { if (ball[i].w <= 0.) continue;
    vec3 q = p - ball[i].xyz; float b = dot(q, SUN), c = dot(q, q) - ball[i].w * ball[i].w, h = b * b - c; float dist = sqrt(max(0., ball[i].w * ball[i].w - h)) - ball[i].w, t = -b - sqrt(max(h, 0.));
    if (t > .01) s = min(s, smoothstep(0., 1., 4.2 * dist / t + .0)); }
  return s;
}
float hollow(vec3 p, vec3 n) {  // light lost next to other balls
  float o = 1.;
  for (int i = 0; i < 7; i++) { if (ball[i].w <= 0.) continue; vec3 r = ball[i].xyz - p; float l = length(r); if (l < ball[i].w + .004) continue; o *= 1. - .92 * clamp(dot(n, r) / l, 0., 1.) * ball[i].w * ball[i].w / (l * l); }
  return o;
}
float trace(vec3 o, vec3 d, out vec3 n, out vec3 c) {
  float t = 1e5; n = vec3(0.); c = vec3(0.);
  for (int i = 0; i < 7; i++) { if (ball[i].w <= 0.) continue; float h = sphere(o, d, ball[i]); if (h > .002 && h < t) { t = h; n = (o + d * h - ball[i].xyz) / ball[i].w; c = paint[i]; } }
  for (int i = 0; i < 12; i++) { float h = stick(o, d, stickA[i], stickB[i]); if (h > .002 && h < t) { t = h; vec3 a = stickA[i], b = normalize(stickB[i] - a), q = o + d * h - a; n = normalize(q - b * dot(q, b)); c = vec3(.30, .315, .35); } }
  return t;
}
vec3 ground(vec3 p) { float f = smoothstep(4., 15., length(p.xz)); float s = mix(shade(p), 1., f * .8); return vec3(.50, .53, .60) * mix(.34, 1., s) * (mix(hollow(p, vec3(0., 1., 0.)), 1., .25)); }
vec3 backdrop(vec3 o, vec3 d) {
  vec3 wall = mix(vec3(.50, .53, .60), vec3(.80, .83, .89), smoothstep(-.12, .35, d.y));
  if (d.y > -.001) return wall; float t = (FLOOR - o.y) / d.y; vec3 p = o + d * t; return mix(ground(p), wall, smoothstep(9., 24., length(p.xz)));
}
vec3 surface(vec3 p, vec3 d, vec3 n, vec3 c, bool bounce) {
  float sun = max(0., dot(n, SUN)) * shade(p + n * .01), o = hollow(p, n);
  vec3 sky = mix(vec3(.20, .21, .25), vec3(.62, .67, .78), .5 + .5 * n.y);
  vec3 lit = c * (sky * o * .86 + vec3(1.16, 1.12, 1.05) * sun * .92);
  float edge = .045 + .955 * pow(1. - max(0., dot(-d, n)), 5.);
  vec3 r = reflect(d, n), mirror = studio(r);
  if (bounce) { vec3 n2, c2; float t = trace(p + n * .01, r, n2, c2); if (t < 1e4) { vec3 q = p + r * t; mirror = c2 * (.45 + .75 * max(0., dot(n2, SUN))) + .05 * studio(reflect(r, n2)); } }
  return lit * mix(.58, .92, smoothstep(.55, .8, min(c.r, min(c.g, c.b)))) + mirror * edge * mix(.55, 1., o);
}
vec4 cloud(vec3 o, vec3 d, vec3 to, float stop) {   // a lone pair: a soft see-through lobe stretched away from the centre
  float l = length(to); if (l < .05) return vec4(0.); vec3 a = to / l, m = a * (.50 + .42 * l); float k = 1. / (.72 * l + .02), w = 1. / (.50 * l + .02);
  vec3 q = o - m; float qa = dot(q, a), da = dot(d, a); vec3 Q = (q - a * qa) * w + a * qa * k, D = (d - a * da) * w + a * da * k;
  float A = dot(D, D), B = dot(Q, D), C = dot(Q, Q) - 1., h = B * B - A * C; if (h < 0.) return vec4(0.); float t = (-B - sqrt(h)) / A; if (t > stop || t < 0.) return vec4(0.);
  vec3 N = Q + D * t; N = normalize((N - a * dot(N, a)) * w + a * dot(N, a) * k); float f = 1. - max(0., dot(-d, N)); float deep = min(1., sqrt(h) / sqrt(A) * w * .9);
  vec3 c = mix(vec3(.11, .06, .62), vec3(.42, .34, .95), pow(f, 1.6)) * (.55 + .6 * max(0., dot(N, SUN)) + .25 * N.y) + .10 * studio(reflect(d, N)); return vec4(c, clamp(.26 + .24 * deep + .50 * pow(f, 2.4), 0., .88) * min(1., l * 1.6));
}
vec3 pixel(vec2 at) {
  vec2 u = (2. * at - size) / size.y; vec3 d = normalize(look * vec3(u, -zoom)), n, c; float t = trace(eye, d, n, c); vec3 k;
  if (t < 1e4) k = surface(eye + d * t, d, n, c, true); else k = backdrop(eye, d);
  if (lobes > .01) for (int i = 0; i < 3; i++) { vec4 q = cloud(eye, d, lone[i], t); k = mix(k, q.rgb, q.a * lobes); }
  return k;
}
void main() {
  vec3 k = vec3(0.);
  if (aa > 1.5) { k += pixel(gl_FragCoord.xy + vec2(-.125, -.375)); k += pixel(gl_FragCoord.xy + vec2(.375, -.125)); k += pixel(gl_FragCoord.xy + vec2(.125, .375)); k += pixel(gl_FragCoord.xy + vec2(-.375, .125)); k *= .25; }
  else k = pixel(gl_FragCoord.xy);
  k = clamp(k * (2.51 * k + .18) / (k * (2.1 * k + .62) + .14), 0., 1.); k = pow(k, vec3(1. / 2.2));
  vec2 v = gl_FragCoord.xy / size - .5; k *= 1. - .16 * dot(v, v) * 2.;
  k += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  gl_FragColor = vec4(k, 1.);
}`;
