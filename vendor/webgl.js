// Web-All — WebGL demo
// Renders a colored triangle using WebGL2.

(function initWebGL() {
  const canvas = document.getElementById("webgl-canvas");
  if (!canvas) return;

  const log = (msg, type = "info") => {
    const el = document.getElementById("webgl-log");
    if (!el) return;
    const line = document.createElement("div");
    line.className = type;
    line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    el.appendChild(line);
    el.scrollTop = el.scrollHeight;
  };

  const status = (ok) => {
    const el = document.getElementById("webgl-status");
    if (!el) return;
    el.className = `status ${ok ? "ok" : "err"}`;
    el.textContent = ok ? "WebGL2 ready" : "WebGL2 unavailable";
  };

  const gl = canvas.getContext("webgl2");
  if (!gl) {
    log("WebGL2 not available — falling back to WebGL1", "err");
    const gl1 = canvas.getContext("webgl");
    if (!gl1) {
      log("No WebGL context available", "err");
      status(false);
      return;
    }
    log("WebGL1 context acquired", "warn");
  }

  status(true);

  // Vertex shader source
  const vsSource = `#version 300 es
in vec4 a_position;
in vec4 a_color;
out vec4 v_color;
void main() {
  gl_Position = a_position;
  v_color = a_color;
}
`;

  // Fragment shader source
  const fsSource = `#version 300 es
precision highp float;
in vec4 v_color;
out vec4 out_color;
void main() {
  out_color = v_color;
}
`;

  function createShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      log("Shader compile error: " + gl.getShaderInfoLog(shader), "err");
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createProgram(gl, vsSource, fsSource) {
    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vsSource);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      log("Program link error: " + gl.getProgramInfoLog(program), "err");
      return null;
    }
    return program;
  }

  const program = createProgram(gl, vsSource, fsSource);
  if (!program) return;

  const positionAttributeLocation = gl.getAttribLocation(program, "a_position");
  const colorAttributeLocation = gl.getAttribLocation(program, "a_color");

  // A triangle that fills clip space
  const positions = new Float32Array([
    0, 1, 0, 1,   // red
    -1, -1, 0, 1, // green
    1, -1, 0, 1   // blue
  ]);

  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  gl.enableVertexAttribArray(positionAttributeLocation);
  gl.vertexAttribPointer(positionAttributeLocation, 4, gl.FLOAT, false, 0, 0);

  gl.enableVertexAttribArray(colorAttributeLocation);
  gl.vertexAttribPointer(colorAttributeLocation, 4, gl.FLOAT, false, 0, 16);

  gl.bindVertexArray(null);

  function render() {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0.05, 0.05, 0.08, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);

    log("WebGL frame rendered", "ok");
  }

  render();
  log("WebGL initialized — colored triangle drawn", "ok");
})();
