// Balls drawn on flat squares: each pixel works out the true sphere, its shading and its depth.
export const BACK_VERTEX = `#version 300 es
in vec2 p; out vec2 at; void main() { at = p; gl_Position = vec4(p, 1., 1.); }`;
const WATER = `
vec3 water(vec2 q) { float l = smoothstep(-1.1, 1.25, q.y + .25 * q.x); vec3 c = mix(vec3(.006, .020, .036), vec3(.050, .145, .205), l * l); return c * (1. - .30 * dot(q, q) * .5); }
vec3 film(vec3 k) { k = clamp(k * (2.51 * k + .10) / (k * (2.2 * k + .62) + .14), 0., 1.); return pow(k, vec3(1. / 2.2)); }`;
export const BACK_FRAGMENT = `#version 300 es
precision highp float; in vec2 at; out vec4 o; ${WATER}
void main() { float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; o = vec4(film(water(at)) + n / 200., 1.); }`;
export const VERTEX = `#version 300 es
in vec2 p; in vec4 ball; in vec4 paint; in vec4 n0; in vec4 n1; in vec4 n2; in vec4 n3;
uniform vec2 lens; out vec2 at; flat out vec4 B; flat out vec4 C; flat out vec4 N[4];
void main() {
  B = ball; C = paint; N[0] = n0; N[1] = n1; N[2] = n2; N[3] = n3;
  vec2 q = (ball.xy + p * ball.w * (1.12 + paint.w)) ; float z = -ball.z;
  vec2 s = q / z * lens; at = s; gl_Position = vec4(s, 0., 1.);
}`;
export const FRAGMENT = `#version 300 es
precision highp float; in vec2 at; flat in vec4 B; flat in vec4 C; flat in vec4 N[4]; uniform vec2 lens; uniform float dot1; out vec4 o; ${WATER}
const vec3 SUN = vec3(-.40, .78, .48);
vec3 studio(vec3 d) {
  vec3 c = mix(vec3(.02, .05, .08), vec3(.28, .44, .54), smoothstep(-.4, 1., d.y));
  float a = smoothstep(.10, .0, abs(d.x + .46) - .24) * smoothstep(.12, .0, abs(d.y - .56) - .26) * step(0., d.z);
  float b = smoothstep(.06, .0, abs(d.x - .76) - .05) * smoothstep(.15, .0, abs(d.y - .1) - .5);
  return c + vec3(4.6) * a + vec3(.7, .95, 1.1) * b;
}
void main() {
  vec3 d = normalize(vec3(at / lens, -1.)); float b = dot(B.xyz, d); float off = length(B.xyz - d * b) / B.w;
  float soft = max(C.w, 1.6 * dot1 * -B.z / B.w); float cover = 1. - smoothstep(1. - soft, 1. + soft * .6, off); if (cover < .004) discard;
  float h = sqrt(max(0., 1. - min(off, 1.) * min(off, 1.))) * B.w; vec3 p = d * (b - h); vec3 n = normalize(p - B.xyz);
  float hid = 1., sun = 1.;
  for (int i = 0; i < 4; i++) { if (N[i].w <= 0.) continue; vec3 r = N[i].xyz - p; float l = length(r), w = N[i].w;
    hid *= 1. - .9 * clamp(dot(n, r) / l, 0., 1.) * min(1., w * w / (l * l));
    float t = dot(r, SUN); if (t > 0.) sun *= smoothstep(-.12, .16, (length(r - SUN * t) - w) / (.35 * t + .25) * .5 + .02) ; }
  float face = max(0., dot(n, SUN)); vec3 sky = mix(vec3(.05, .09, .13), vec3(.42, .55, .64), .5 + .5 * n.y);
  vec3 k = C.rgb * (sky * hid + vec3(1.5, 1.42, 1.3) * face * sun);
  float edge = .05 + .95 * pow(1. - max(0., dot(-d, n)), 5.); k += studio(reflect(d, n)) * edge * mix(.35, 1., hid);
  float deep = smoothstep(11.5, 20., -p.z); k = mix(k, water(at) * 1.5, deep * .82);
  o = vec4(film(k), cover); gl_FragDepth = clamp((-p.z - 2.) / 30., 0., 1.);
}`;
