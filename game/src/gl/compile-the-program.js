import { VERTEX_SHADER, FRAGMENT_SHADER } from './shader-sources.js';
export function compileProgram(gl) {
  const vs = compileOne(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileOne(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error('shader link failed: ' + gl.getProgramInfoLog(program));
  }
  return {
    program,
    aPos: gl.getAttribLocation(program, 'aPos'),
    aColor: gl.getAttribLocation(program, 'aColor'),
    aNormal: gl.getAttribLocation(program, 'aNormal'),
    uMVP: gl.getUniformLocation(program, 'uMVP'),
    uCamPos: gl.getUniformLocation(program, 'uCamPos'),
    uFogColor: gl.getUniformLocation(program, 'uFogColor'),
    uFogNear: gl.getUniformLocation(program, 'uFogNear'),
    uFogFar: gl.getUniformLocation(program, 'uFogFar'),
    uLanternPos: gl.getUniformLocation(program, 'uLanternPos'),
    uTime: gl.getUniformLocation(program, 'uTime'),
  };
}
function compileOne(gl, kind, source) {
  const shader = gl.createShader(kind);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error('shader compile failed: ' + gl.getShaderInfoLog(shader));
  }
  return shader;
}
