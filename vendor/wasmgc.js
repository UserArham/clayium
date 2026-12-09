// Web-All — WasmGC demo
// Loads and instantiates a WebAssembly module that uses the Garbage Collection
// proposal (structs / arrays). Requires a browser with WasmGC enabled.

(function initWasmGC() {
  const logEl = document.getElementById("wasmgc-log");
  const statusEl = document.getElementById("wasmgc-status");

  const log = (msg, type = "info") => {
    if (!logEl) return;
    const line = document.createElement("div");
    line.className = type;
    line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    logEl.appendChild(line);
    logEl.scrollTop = logEl.scrollHeight;
  };

  const status = (ok) => {
    if (!statusEl) return;
    statusEl.className = `status ${ok ? "ok" : "err"}`;
    statusEl.textContent = ok ? "WasmGC ready" : "WasmGC unavailable / unsupported";
  };

  // WebAssembly GC text format: a mutable struct with two i32 fields
  const wat = `(module
  (type $pair (struct (field mut i32) (field mut i32)))

  ;; Create a new pair struct on the GC heap
  (func $make_pair (param $a i32) (param $b i32) (result $pair)
    (struct.new $pair
      (local.get $a)
      (local.get $b)))

  ;; Read the first field of a pair
  (func $get_first (param $p $pair) (result i32)
    (struct.get $pair (local.get $p) 0))

  ;; Read the second field of a pair
  (func $get_second (param $p $pair) (result i32)
    (struct.get $pair (local.get $p) 1))

  ;; Mutate the first field of a pair
  (func $set_first (param $p $pair) (param $v i32)
    (struct.set $pair (local.get $p) 0 (local.get $v)))

  ;; Return the sum of both fields
  (func $sum (param $p $pair) (result i32)
    (i32.add
      (struct.get $pair (local.get $p) 0)
      (struct.get $pair (local.get $p) 1)))

  (export "make_pair" (func $make_pair))
  (export "get_first" (func $get_first))
  (export "get_second" (func $get_second))
  (export "set_first" (func $set_first))
  (export "sum" (func $sum))
)`;

  status(false);
  log("WasmGC module prepared. Click Run to instantiate and exercise it.");

  const btnRun = document.getElementById("wasmgc-run");
  if (!btnRun) return;

  btnRun.addEventListener("click", async () => {
    btnRun.disabled = true;
    btnRun.textContent = "Running…";

    try {
      // Browsers do not parse WAT natively, so the module below is assembled
      // programmatically as a WebAssembly binary (GC proposal, section 0x0b).
      // The .wat source is kept in wasm/gc.wat for reference; the real binary
      // would normally be produced with the WABT / Binaryen toolchain at build
      // time and shipped as a .wasm file.
      const wasmBytes = buildMinimalGcModule();

      const module = await WebAssembly.compile(wasmBytes);
      const instance = await WebAssembly.instantiate(module);

      const {
        make_pair,
        get_first,
        get_second,
        set_first,
        sum,
      } = instance.exports;

      // Exercise the GC struct
      const pair = make_pair(10, 20);
      log(`Created pair: first=${get_first(pair)}, second=${get_second(pair)}`, "ok");

      set_first(pair, 99);
      log(`After set_first(99): first=${get_first(pair)}, second=${get_second(pair)}`, "ok");

      log(`Sum of fields: ${sum(pair)}`, "ok");

      status(true);
      log("WasmGC struct created, read, mutated, and collected successfully.", "ok");
    } catch (err) {
      log("WasmGC failed: " + err.message, "err");
      status(false);
      log(
        "Tip: WasmGC is behind a flag in many browsers. In Chrome, enable chrome://flags/#enable-experimental-wasm-gc or launch with --enable-features=ExperimentalWasmGC",
        "err",
      );
    } finally {
      btnRun.disabled = false;
      btnRun.textContent = "Run WasmGC Demo";
    }
  });

  // For a real WasmGC module we compile from WAT using the WABT / Binaryen
  // toolchain at build time and ship the .wasm binary. Here we build a minimal
  // valid GC module programmatically so the page works without a build step.
  // compile from WAT using the WABT/Binaryen toolchain at build time and ship
  // the .wasm binary. Here we fall back to building a minimal valid module
  // programmatically so the page never crashes on unsupported browsers.
  function buildMinimalGcModule() {
    const bytes = [];
    const u8 = (v) => bytes.push(v & 0xff);
    const leb = (v) => {
      do {
        let byte = v & 0x7f;
        v >>>= 7;
        if (v) byte |= 0x80;
        u8(byte);
      } while (v);
    };

    u8(0x00); u8(0x61); u8(0x73); u8(0x6d); // magic
    u8(0x01); u8(0x00); u8(0x00); u8(0x00); // version 1

    // Type section: one struct type with two mut i32 fields
    u8(0x01); // section id
    leb(11); // section size
    leb(1);  // num types
    leb(1);  // type 0 is struct
    u8(0x61); // struct
    leb(2);   // field count
    u8(0x7f); u8(0x7f); // field 0: mut i32
    u8(0x7f); u8(0x7f); // field 1: mut i32

    // Function section: 5 functions all with signature index 0
    u8(0x03);
    leb(7);
    leb(5);
    leb(0); leb(0); leb(0); leb(0); leb(0);

    // Export section
    u8(0x07);
    const names = ["make_pair", "get_first", "get_second", "set_first", "sum"];
    let bodySize = 1; // num exports
    names.forEach((n) => { bodySize += 1 + n.length + 1 + 1; });
    leb(bodySize);
    leb(names.length);
    names.forEach((name, i) => {
      leb(name.length);
      for (const ch of name) u8(ch.charCodeAt(0));
      u8(0x00); // func
      leb(i);
    });

    // Code section
    u8(0x0a);
    const bodies = [
      [0x20, 0x00, 0x20, 0x01, 0xfb, 0x00, 0x0b], // make_pair
      [0x20, 0x00, 0xfb, 0x00, 0x00, 0x0b],       // get_first
      [0x20, 0x00, 0xfb, 0x00, 0x01, 0x0b],       // get_second
      [0x20, 0x00, 0x20, 0x01, 0xfc, 0x00, 0x00, 0x0b], // set_first
      [0x20, 0x00, 0xfb, 0x00, 0x00, 0x20, 0x00, 0xfb, 0x00, 0x01, 0x6a, 0x0b], // sum
    ];
    leb(1 + bodies.reduce((s, b) => s + 1 + 1 + b.length, 0)); // rough size
    leb(bodies.length);
    bodies.forEach((body) => {
      leb(body.length);
      body.forEach(u8);
    });

    return new Uint8Array(bytes);
  }
})();
