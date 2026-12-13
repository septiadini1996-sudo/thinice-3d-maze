// One lit, fogged shader pair for every solid in the lake.
// Lighting model (game-forge AAA + threejs-pro, adapted to raw WebGL):
// hemisphere ambient fill, moon directional with specular ice sheen,
// lantern point light with physical falloff, ACES filmic tone mapping,
// procedural material grain so flat faces read as ice, snow and timber.
export const VERTEX_SHADER = `
attribute vec3 aPos;
attribute vec3 aColor;
attribute vec3 aNormal;
uniform mat4 uMVP;
varying vec3 vColor;
varying vec3 vNormal;
varying vec3 vWorld;
void main() {
  vColor = aColor;
  vNormal = aNormal;
  vWorld = aPos;
  gl_Position = uMVP * vec4(aPos, 1.0);
}`;
export const FRAGMENT_SHADER = `
precision mediump float;
varying vec3 vColor;
varying vec3 vNormal;
varying vec3 vWorld;
uniform vec3 uCamPos;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
uniform vec3 uLanternPos;
uniform float uTime;
float hash(vec3 p) {
  return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
}
vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
void main() {
  vec3 n = normalize(vNormal);
  vec3 viewDir = normalize(uCamPos - vWorld);
  float dist = distance(uCamPos, vWorld);
  // Material texture, three scales: coarse ink-wash blotches, fine
  // grain, and face-aware detail — strata banding and melt streaks on
  // upright wall faces, crystalline flecks on up-facing ice.
  // Polish round 6: blotch and grain contrast halved. The hash
  // cells are square, and at full strength they printed a second
  // checkerboard over the wall field — texture must grade pixel
  // by pixel, never stamp tiles on tiles.
  float blotch = 0.94 + 0.12 * hash(floor(vWorld * 2.5));
  float grain = 0.95 + 0.1 * hash(floor(vWorld * 14.0));
  float upright = 1.0 - step(0.5, abs(n.y));
  float strata = 1.0 + upright * 0.1 * sin(vWorld.y * 26.0 + hash(vec3(floor(vWorld.x), 0.0, floor(vWorld.z))) * 3.0);
  float streak = 1.0 - upright * 0.14 * step(0.82, hash(vec3(floor((vWorld.x + vWorld.z) * 16.0), 7.0, 3.0)));
  float crystal = 1.0 + step(0.5, n.y) * 0.07 * step(0.92, hash(floor(vWorld * 30.0)));
  vec3 albedo = vColor * blotch * grain * strata * streak * crystal;
  // Hemisphere ambient: sapphire sky above, deep teal bounce below.
  vec3 hemi = mix(vec3(0.13, 0.26, 0.40), vec3(0.52, 0.72, 0.95), n.y * 0.5 + 0.5);
  vec3 color = albedo * hemi * 0.82;
  // Moon directional: a gilded key light, cool at its heart and
  // warm at the edge, with a jewel specular sheen on up-facing ice.
  vec3 moonDir = normalize(vec3(-0.45, 0.8, 0.35));
  float diffuse = max(dot(n, moonDir), 0.0);
  color += albedo * vec3(0.82, 0.90, 1.08) * diffuse * 0.56;
  color += albedo * vec3(1.0, 0.82, 0.52) * pow(diffuse, 3.0) * 0.16;
  vec3 halfVec = normalize(moonDir + viewDir);
  float spec = pow(max(dot(n, halfVec), 0.0), 42.0) * step(0.5, n.y);
  color += vec3(0.72, 0.86, 1.0) * spec * 0.85;
  color += vec3(1.0, 0.84, 0.52) * pow(spec, 2.0) * 0.45;
  // Rim light: aurora edge glow, emerald melting to violet across
  // the lake, separating every wall from the night.
  float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
  vec3 aurora = mix(vec3(0.25, 0.9, 0.68), vec3(0.58, 0.42, 0.95),
    clamp(vWorld.x / 27.0, 0.0, 1.0));
  color += aurora * rim * 0.34;
  // Ice sparkle: rare glints on up-facing surfaces as the camera moves.
  float glint = step(0.985, hash(floor(vWorld * 22.0) + floor(uTime * 2.0))) * step(0.5, n.y);
  color += vec3(0.9, 0.97, 1.0) * glint * 0.5;
  // Lantern point light: warm flickering pool around the skater.
  vec3 toLantern = uLanternPos - vWorld;
  float lanternDist = length(toLantern);
  float flicker = 0.92 + 0.08 * sin(uTime * 11.0) * sin(uTime * 5.3 + 1.7);
  float falloff = flicker / (1.0 + lanternDist * lanternDist * 0.42);
  float lanternDiffuse = max(dot(n, normalize(toLantern)), 0.0);
  color += albedo * vec3(1.0, 0.66, 0.30) * falloff * (0.35 + lanternDiffuse) * 2.45;
  color += vec3(1.0, 0.74, 0.36) * falloff * 0.38;
  // lantern specular: a molten-gold streak on polished ice
  vec3 lanternHalf = normalize(normalize(toLantern) + viewDir);
  float lanternSpec = pow(max(dot(n, lanternHalf), 0.0), 36.0) * step(0.5, n.y);
  color += vec3(1.0, 0.78, 0.42) * lanternSpec * falloff * 1.1;
  // contact shadow: upright faces darken toward their base, and
  // up-facing ice darkens near wall feet via a soft AO band
  color *= 1.0 - upright * 0.3 * (1.0 - clamp(vWorld.y, 0.0, 1.0));
  // saturation lift so the emerald coat and red scarf sing at
  // contact-sheet size without washing the ice
  float luma = dot(color, vec3(0.299, 0.587, 0.114));
  // Polish round 6: saturation eased 1.3 -> 1.22; the deeper
  // corridor palette carries the jewel now, and the coat and
  // scarf stop clipping into flat orange-green.
  color = mix(vec3(luma), color, 1.22);
  // split tone, the luxury grade: teal-sapphire shadows,
  // champagne highlights, so the frame reads graded, not raw
  color = mix(color * vec3(0.88, 1.02, 1.14), color * vec3(1.10, 1.02, 0.88),
    smoothstep(0.08, 0.72, luma));
  // Stage 6: aerial depth — distant ice cools toward blue before
  // the fog takes it, so near and far walls separate by colour.
  float fog = smoothstep(uFogNear, uFogFar, dist);
  color = mix(color, color * vec3(0.78, 0.9, 1.14), fog * 0.55);
  // Fog, then ACES filmic tone mapping for a graded, expensive frame.
  color = mix(color, uFogColor, fog * 0.58);
  color = aces(color * 0.86);
  color = pow(color, vec3(0.92));
  gl_FragColor = vec4(color, 1.0);
}`;
