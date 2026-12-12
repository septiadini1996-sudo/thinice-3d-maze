// One lit, fogged shader pair for every solid in the lake.
export const VERTEX_SHADER = `
attribute vec3 aPos;
attribute vec3 aColor;
attribute vec3 aNormal;
uniform mat4 uMVP;
uniform vec3 uCamPos;
varying vec3 vColor;
varying vec3 vNormal;
varying float vDist;
void main() {
  vColor = aColor;
  vNormal = aNormal;
  vDist = distance(uCamPos, aPos);
  gl_Position = uMVP * vec4(aPos, 1.0);
}`;
export const FRAGMENT_SHADER = `
precision mediump float;
varying vec3 vColor;
varying vec3 vNormal;
varying float vDist;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
uniform vec3 uLanternPos;
void main() {
  vec3 lightDir = normalize(vec3(-0.45, 0.8, 0.35));
  float diffuse = 0.55 + 0.45 * max(dot(normalize(vNormal), lightDir), 0.0);
  vec3 color = vColor * diffuse;
  float lantern = clamp(1.6 - vDist * 0.12, 0.0, 0.35);
  color += vec3(1.0, 0.72, 0.38) * lantern * 0.25;
  float fog = smoothstep(uFogNear, uFogFar, vDist);
  color = mix(color, uFogColor, fog * 0.58);
  gl_FragColor = vec4(color, 1.0);
}`;
