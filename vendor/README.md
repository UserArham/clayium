# Web-All

A single-page project bundling four modern web technologies together:

- **WebRTC** — peer-to-peer real-time audio/video/data (local two-peer demo)
- **WebGL** — 2D/3D graphics rendering
- **WasmGC** — WebAssembly with garbage-collected structs/arrays
- **WebGPU** — low-level GPU graphics and compute

## Project structure

```
Web-All/
├── index.html          # Single-page UI with one tab per technology
├── package.json        # npm metadata + dev server script
├── README.md           # This file
├── css/
│   └── style.css       # Styles
├── js/
│   ├── main.js         # Tab switching + global init
│   ├── webrtc.js       # WebRTC peer connection demo
│   ├── webgl.js        # WebGL triangle renderer
│   ├── webgpu.js       # WebGPU render pipeline
│   └── wasmgc.js       # WasmGC module loader + runner
├── shaders/
│   ├── webgl.vert      # WebGL vertex shader
│   ├── webgl.frag      # WebGL fragment shader
│   └── webgpu.wgsl     # WebGPU shader (WGSL)
└── wasm/
    └── gc.wat          # WebAssembly GC (structs) source
```

## Run it

Because WebGPU, WebRTC, and WasmGC are powerful features, serve the folder over HTTP (not `file://`):

```bash
cd Web-All
npm start   # or: python3 -m http.server 8080
```

Then open `http://localhost:8080` in a modern browser.

### Browser requirements

| Technology | Requirement |
|------------|-------------|
| WebRTC | Chrome/Edge/Firefox/Safari |
| WebGL | WebGL 2 context |
| WasmGC | Chrome 119+ with `--enable-features=ExperimentalWasmGC` (or flag enabled) |
| WebGPU | Chrome 113+ (or enabled via `chrome://flags/#enable-unsafe-webgpu`) |
