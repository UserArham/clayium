// Web-All — WebGPU demo
// Requests an adapter/device, configures the canvas, and renders a full-screen
// rainbow triangle using a WGSL shader.

(function initWebGPU() {
  const canvas = document.getElementById("webgpu-canvas");
  const logEl = document.getElementById("webgpu-log");

  const log = (msg, type = "info") => {
    if (!logEl) return;
    const line = document.createElement("div");
    line.className = type;
    line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    logEl.appendChild(line);
    logEl.scrollTop = logEl.scrollHeight;
  };

  const status = (ok) => {
    const el = document.getElementById("webgpu-status");
    if (!el) return;
    el.className = `status ${ok ? "ok" : "err"}`;
    el.textContent = ok ? "WebGPU ready" : "WebGPU unavailable";
  };

  if (!navigator.gpu) {
    log("navigator.gpu is undefined — WebGPU not available", "err");
    status(false);
    return;
  }

  status(true);
  log("Requesting GPU adapter...");

  (async () => {
    try {
      const adapter = await navigator.gpu.requestAdapter({
        powerPreference: "high-performance",
      });
      if (!adapter) {
        log("No GPU adapter found", "err");
        status(false);
        return;
      }
      log("Adapter: " + adapter.name);

      const device = await adapter.requestDevice();
      device.onuncapturederror = (event) => {
        log("WebGPU device error: " + event.error.message, "err");
      };
      log("GPU device created");

      const context = canvas.getContext("webgpu");
      const presentationFormat = navigator.gpu.getPreferredCanvasFormat();

      context.configure({
        device,
        format: presentationFormat,
        alphaMode: "premultiplied",
      });

      // Resize canvas to match display size
      function resize() {
        const dpr = window.devicePixelRatio || 1;
        canvas.width = canvas.clientWidth * dpr;
        canvas.height = canvas.clientHeight * dpr;
      }
      resize();
      window.addEventListener("resize", resize);

      // WGSL shader: full-screen triangle with per-vertex colors
      const wgsl = `
struct VertexOutput {
  @builtin(position) position: vec4<f32>,
  @location(0) color: vec4<f32>,
};

@vertex
fn vs(@builtin(vertex_index) vertex_index: u32) -> VertexOutput {
  var positions = array<vec2<f32>, 3>(
    vec2<f32>(0.0, 0.5),
    vec2<f32>(-0.5, -0.5),
    vec2<f32>(0.5, -0.5));
  var colors = array<vec4<f32>, 3>(
    vec4<f32>(1.0, 0.0, 0.0, 1.0),
    vec4<f32>(0.0, 1.0, 0.0, 1.0),
    vec4<f32>(0.0, 0.0, 1.0, 1.0));

  var output: VertexOutput;
  output.position = vec4<f32>(positions[vertex_index], 0.0, 1.0);
  output.color = colors[vertex_index];
  return output;
}

@fragment
fn fs(@location(0) color: vec4<f32>) -> @location(0) vec4<f32> {
  return color;
}
`;

      const shaderModule = device.createShaderModule({ code: wgsl });
      const pipeline = device.createRenderPipeline({
        layout: "auto",
        vertex: {
          module: shaderModule,
          entryPoint: "vs",
        },
        fragment: {
          module: shaderModule,
          entryPoint: "fs",
          targets: [{ format: presentationFormat }],
        },
        primitive: { topology: "triangle-list" },
      });

      function frame() {
        const texture = context.getCurrentTexture();
        const renderPassDescriptor = {
          colorAttachments: [
            {
              view: texture.createView(),
              clearValue: { r: 0.05, g: 0.05, b: 0.08, a: 1.0 },
              loadOp: "clear",
              storeOp: "store",
            },
          ],
        };

        const commandEncoder = device.createCommandEncoder();
        const passEncoder = commandEncoder.beginRenderPass(renderPassDescriptor);
        passEncoder.setPipeline(pipeline);
        passEncoder.draw(3);
        passEncoder.end();

        device.queue.submit([commandEncoder.finish()]);
        log("WebGPU frame rendered", "ok");
        requestAnimationFrame(frame);
      }

      requestAnimationFrame(frame);
    } catch (err) {
      log("WebGPU initialization failed: " + err, "err");
      status(false);
    }
  })();
})();
