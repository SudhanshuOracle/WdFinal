(function (global) {
  'use strict';

  var AlBaik = (global.AlBaik = global.AlBaik || {});

  // Procedural WebGL2 Warm Charcoal Contour & Ember Glow Shader
  AlBaik.initHeroCanvas = function initHeroCanvas(canvas) {
    if (!canvas) return function () {};
    var gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    });
    if (!gl) return function () {};

    var vertexShaderSource = [
      '#version 300 es',
      'in vec2 a_pos;',
      'out vec2 v_uv;',
      'void main() {',
      '  v_uv = a_pos * 0.5 + 0.5;',
      '  gl_Position = vec4(a_pos, 0.0, 1.0);',
      '}',
    ].join('\n');

    var fragmentShaderSource = [
      '#version 300 es',
      'precision highp float;',
      'in vec2 v_uv;',
      'out vec4 outColor;',
      'uniform float u_time;',
      'uniform vec2 u_mouse;',
      'uniform vec2 u_res;',
      'uniform float u_isDark;',
      'float hash21(vec2 p) {',
      '  p = fract(p * vec2(234.34, 435.345));',
      '  p += dot(p, p + 34.23);',
      '  return fract(p.x * p.y);',
      '}',
      'float smoothNoise(vec2 p) {',
      '  vec2 cell = floor(p);',
      '  vec2 f = fract(p);',
      '  f = f * f * (3.0 - 2.0 * f);',
      '  float a = hash21(cell);',
      '  float b = hash21(cell + vec2(1.0, 0.0));',
      '  float c = hash21(cell + vec2(0.0, 1.0));',
      '  float d = hash21(cell + vec2(1.0, 1.0));',
      '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
      '}',
      'void main() {',
      '  vec2 uv = v_uv;',
      '  float aspect = u_res.x / max(u_res.y, 1.0);',
      '  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);',
      '  float fieldA = smoothNoise(p * 2.3 + vec2(u_time * 0.032, -u_time * 0.045));',
      '  float fieldB = smoothNoise(p * 4.8 - vec2(u_time * 0.024, u_time * 0.03));',
      '  float heatMap = fieldA * 0.64 + fieldB * 0.36;',
      '  float band = abs(fract(heatMap * 8.5) - 0.5);',
      '  float contourLine = smoothstep(0.468, 0.495, band);',
      '  vec2 pointerPos = (u_mouse - 0.5) * vec2(aspect, 1.0);',
      '  float dist = length(p - pointerPos);',
      '  float emberGlow = exp(-dist * dist * 2.2);',
      '  vec3 lightBg = vec3(0.969, 0.957, 0.941);',
      '  vec3 lightAccent = vec3(0.651, 0.204, 0.106);',
      '  vec3 darkBg = vec3(0.063, 0.047, 0.043);',
      '  vec3 darkAccent = vec3(0.800, 0.294, 0.173);',
      '  vec3 baseCol = mix(lightBg, darkBg, u_isDark);',
      '  vec3 accentCol = mix(lightAccent, darkAccent, u_isDark);',
      '  vec3 col = baseCol;',
      '  col = mix(col, accentCol, emberGlow * (u_isDark > 0.5 ? 0.24 : 0.11));',
      '  col = mix(col, accentCol, contourLine * (u_isDark > 0.5 ? 0.105 : 0.065));',
      '  outColor = vec4(col, 1.0);',
      '}',
    ].join('\n');

    function compileShader(type, source) {
      var shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    var program = gl.createProgram();
    if (!program) return function () {};
    var vs = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
    var fs = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      gl.deleteProgram(program);
      return function () {};
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
      return function () {};
    }

    var quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    var aPos = gl.getAttribLocation(program, 'a_pos');
    var uTime = gl.getUniformLocation(program, 'u_time');
    var uMouse = gl.getUniformLocation(program, 'u_mouse');
    var uRes = gl.getUniformLocation(program, 'u_res');
    var uIsDark = gl.getUniformLocation(program, 'u_isDark');

    var mouseX = 0.7;
    var mouseY = 0.5;
    var targetX = 0.7;
    var targetY = 0.5;
    var rafId = 0;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var width = Math.floor(canvas.clientWidth * dpr);
      var height = Math.floor(canvas.clientHeight * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    }

    function onPointerMove(e) {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = (e.clientX - rect.left) / rect.width;
      targetY = 1.0 - (e.clientY - rect.top) / rect.height;
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    resize();

    var prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    var startTime = performance.now();

    function render(now) {
      resize();
      mouseX += (targetX - mouseX) * 0.08;
      mouseY += (targetY - mouseY) * 0.08;

      var isDark =
        document.documentElement.getAttribute('data-theme') === 'dark'
          ? 1.0
          : 0.0;
      var elapsed = prefersReduced ? 0.0 : (now - startTime) * 0.001;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.enableVertexAttribArray(aPos);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, mouseX, mouseY);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uIsDark, isDark);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    }

    rafId = requestAnimationFrame(render);

    return function cleanup() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
    };
  };
})(window);
