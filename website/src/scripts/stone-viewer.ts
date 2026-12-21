/**
 * A surface under gallery light: move the light across it.
 *
 * Why this exists: a photograph shows one lighting condition. Relief and gloss
 * only show when the light moves, which is why a customer in the showroom
 * tilts a sample. This lets them do that on a phone.
 *
 * Since 2026-12-03 it shows the embossed printed tile, which is a generated
 * concept picture, not a photograph of stock. The page says so ("Concept
 * visual · finishes simulated"); keep that label while the picture is one.
 *
 * Cost discipline, because the page is 1.5MB and that is a competitive
 * advantage worth keeping:
 *   • three.js is bundled (CSP is script-src 'self' — no CDN is possible) but
 *     dynamically imported, so it is only fetched if a visitor actually
 *     reaches this section.
 *   • Nothing initialises until the section intersects the viewport.
 *   • The render loop runs only while visible and only while interacting;
 *     it is not a perpetual animation frame burning battery.
 *   • Under prefers-reduced-motion we never load three at all — the poster
 *     image is the experience.
 */

type Slab = { src: string; name: string; note: string; bump?: number; rough?: number };

const MAX_DPR = 2;
const LIGHT_HEIGHT = 2.2;

export function initStoneViewer(root: HTMLElement): void {
  const canvas = root.querySelector<HTMLCanvasElement>("[data-stone-canvas]");
  const poster = root.querySelector<HTMLElement>("[data-stone-poster]");
  const hint = root.querySelector<HTMLElement>("[data-stone-hint]");
  if (!canvas) return;

  // Reduced motion: the still is the whole experience. Don't download a 3D
  // engine to show someone a picture they asked not to have move.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const slabs: Slab[] = JSON.parse(root.dataset.slabs || "[]");
  if (!slabs.length) return;

  let started = false;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting && !started) {
          started = true;
          io.disconnect();
          void start(root, canvas, poster, hint, slabs);
        }
      }
    },
    { rootMargin: "200px" }
  );
  io.observe(root);
}

async function start(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  poster: HTMLElement | null,
  hint: HTMLElement | null,
  slabs: Slab[]
): Promise<void> {
  let THREE: typeof import("three");
  try {
    THREE = await import("three");
  } catch {
    return; // bundle failed to load: the poster stays, nothing breaks
  }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_DPR));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85; // tuned for a pale printed tile

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 100);
  // Where it stands is worked out in resize(), from the frame and the picture.

  // A gallery, not a showroom: one hard key light the visitor owns, and just
  // enough ambient to keep the shadows from going black.
  const ambient = new THREE.AmbientLight(0xc8ccd4, 0.35);
  scene.add(ambient);
  const key = new THREE.SpotLight(0xfff2dc, 38, 12, Math.PI / 6, 0.6, 1.6);
  key.position.set(1.4, LIGHT_HEIGHT, 2.4);
  scene.add(key);
  scene.add(key.target);

  const loader = new THREE.TextureLoader();
  const material = new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0.0 });

  let current = 0;
  await applySlab(THREE, loader, material, slabs[0]);

  // The surface takes the picture's own proportions. It was a fixed 16:9 once,
  // which drew a 4:3 picture a third too wide.
  const PLANE_W = 3.2;
  const picture = material.map!.image as { width: number; height: number };
  const PLANE_H = PLANE_W * (picture.height / picture.width);
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(PLANE_W, PLANE_H, 1, 1), material));
  poster?.setAttribute("hidden", "");
  hint?.removeAttribute("hidden");

  // ── interaction: drag moves the light, not the camera ──────────────────
  // Moving the camera would be the obvious choice and the wrong one. The
  // question a stone buyer is asking is "how does it catch the light", so the
  // light is what their finger should hold.
  let dragging = false;
  let visible = true;
  let needsRender = true;
  let centreX = 0; // middle of the visible part of the surface, set by resize()
  const aimLight = (x: number, y: number) => {
    key.position.set(centreX + x * 2.6, LIGHT_HEIGHT * (0.35 + y * 0.5), 2.2 + Math.abs(x) * 0.4);
    needsRender = true;
  };
  const setLightFromPointer = (clientX: number, clientY: number) => {
    const r = canvas.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * 2 - 1;
    const y = -(((clientY - r.top) / r.height) * 2 - 1);
    aimLight(x, y);
  };

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    canvas.setPointerCapture(e.pointerId);
    setLightFromPointer(e.clientX, e.clientY);
    hint?.setAttribute("hidden", "");
  });
  canvas.addEventListener("pointermove", (e) => {
    if (dragging) setLightFromPointer(e.clientX, e.clientY);
  });
  const stop = () => (dragging = false);
  canvas.addEventListener("pointerup", stop);
  canvas.addEventListener("pointercancel", stop);
  canvas.addEventListener("pointerleave", stop);

  // Keyboard: the same control, reachable without a pointer.
  canvas.addEventListener("keydown", (e) => {
    const step = 0.35;
    if (e.key === "ArrowLeft") key.position.x -= step;
    else if (e.key === "ArrowRight") key.position.x += step;
    else if (e.key === "ArrowUp") key.position.y += step;
    else if (e.key === "ArrowDown") key.position.y -= step;
    else return;
    e.preventDefault();
    key.position.x = Math.max(-2.8, Math.min(2.8, key.position.x));
    key.position.y = Math.max(0.5, Math.min(3.2, key.position.y));
    needsRender = true;
  });

  root.querySelectorAll<HTMLButtonElement>("[data-stone-pick]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const i = Number(btn.dataset.stonePick);
      if (Number.isNaN(i) || i === current || !slabs[i]) return;
      current = i;
      root.querySelectorAll("[data-stone-pick]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn))
      );
      const label = root.querySelector("[data-stone-name]");
      const note = root.querySelector("[data-stone-note]");
      if (label) label.textContent = slabs[i].name;
      if (note) note.textContent = slabs[i].note;
      await applySlab(THREE, loader, material, slabs[i]);
      needsRender = true;
    });
  });

  // ── tilt: the phone is the sample in your hand ─────────────────────────
  // Android reports tilt straight away; iPhones need a tap to allow it.
  const tiltBtn = root.querySelector<HTMLButtonElement>("[data-stone-tilt]");
  type Asks = { requestPermission?: () => Promise<string> };
  const listen = () => {
    let base: { b: number; g: number } | null = null;
    window.addEventListener("deviceorientation", (e) => {
      if (e.beta === null || e.gamma === null || !visible || dragging) return;
      if (!base) {
        base = { b: e.beta, g: e.gamma };
        if (hint) hint.textContent = "Tilt your phone to move the light";
      }
      const x = Math.max(-1, Math.min(1, (e.gamma - base.g) / 25));
      const y = Math.max(-1, Math.min(1, (base.b - e.beta) / 25));
      aimLight(x, y);
    });
  };
  if ("DeviceOrientationEvent" in window && window.matchMedia("(pointer: coarse)").matches) {
    const ask = (window.DeviceOrientationEvent as unknown as Asks).requestPermission;
    if (typeof ask === "function" && tiltBtn) {
      tiltBtn.hidden = false;
      tiltBtn.addEventListener("click", async () => {
        try {
          if ((await ask.call(window.DeviceOrientationEvent)) === "granted") listen();
        } catch {
          // refused: dragging still works
        }
        tiltBtn.hidden = true;
      });
    } else {
      listen();
    }
  }

  // ── sizing and the render loop ─────────────────────────────────────────
  const resize = () => {
    const w = canvas.clientWidth || root.clientWidth;
    const h = canvas.clientHeight || Math.round(w * (9 / 16));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Like CSS object-fit: cover. Show as much of the picture as fills the
    // frame, with a hair to spare so its edge never shows. On a narrow frame
    // lean right, where the flower is; the poster's object-position matches.
    const seenH = Math.min(PLANE_H, PLANE_W / camera.aspect) * 0.98;
    const lean = camera.aspect < 1.2 ? 0.88 : 0.5;
    const shift = (lean - 0.5) * (PLANE_W - seenH * camera.aspect);
    key.position.x += shift - centreX;
    key.target.position.x = shift;
    centreX = shift;
    camera.position.set(shift, 0, seenH / (2 * Math.tan(((camera.fov / 2) * Math.PI) / 180)));
    camera.updateProjectionMatrix();
    needsRender = true;
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(root);

  // Render on demand. A slab sitting still costs nothing; only movement does.
  const vis = new IntersectionObserver((es) => es.forEach((e) => (visible = e.isIntersecting)));
  vis.observe(root);

  const tick = () => {
    if (visible && needsRender) {
      renderer.render(scene, camera);
      needsRender = false;
    }
    requestAnimationFrame(tick);
  };
  tick();
}

/**
 * Build the material from one photograph.
 *
 * There is no authored normal map — we derive relief from the photo's own
 * luminance. It is an approximation, but for stone it is a good one: the dark
 * parts of a granite photo genuinely are the pits and the veins, so lighting
 * them as depth reads true rather than invented.
 */
async function applySlab(
  THREE: typeof import("three"),
  loader: import("three").TextureLoader,
  material: import("three").MeshStandardMaterial,
  slab: Slab
): Promise<void> {
  const map = await loader.loadAsync(slab.src);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  material.map = map;

  const derived = derivedMaps(map.image as HTMLImageElement);
  if (derived) {
    const bump = new THREE.CanvasTexture(derived.bump);
    material.bumpMap = bump;
    material.bumpScale = slab.bump ?? 0.9;
    // A set roughness means a uniform finish (glossy, matte); otherwise the
    // photo's own light/dark decides where it shines.
    material.roughnessMap = slab.rough === undefined ? new THREE.CanvasTexture(derived.rough) : null;
    material.roughness = slab.rough ?? 0.28;
  }
  material.needsUpdate = true;
}

function derivedMaps(img: HTMLImageElement): { bump: HTMLCanvasElement; rough: HTMLCanvasElement } | null {
  if (!img || !img.width) return null;
  const w = Math.min(img.width, 1024);
  const h = Math.round((img.height / img.width) * w);

  const src = document.createElement("canvas");
  src.width = w;
  src.height = h;
  const sctx = src.getContext("2d", { willReadFrequently: true });
  if (!sctx) return null;
  sctx.drawImage(img, 0, 0, w, h);

  let data: ImageData;
  try {
    data = sctx.getImageData(0, 0, w, h);
  } catch {
    return null; // tainted canvas — same-origin only, so this should not happen
  }

  const bump = document.createElement("canvas");
  const rough = document.createElement("canvas");
  bump.width = rough.width = w;
  bump.height = rough.height = h;
  const bctx = bump.getContext("2d");
  const rctx = rough.getContext("2d");
  if (!bctx || !rctx) return null;

  const bOut = bctx.createImageData(w, h);
  const rOut = rctx.createImageData(w, h);
  for (let i = 0; i < data.data.length; i += 4) {
    const lum = (data.data[i] * 0.299 + data.data[i + 1] * 0.587 + data.data[i + 2] * 0.114) | 0;
    bOut.data[i] = bOut.data[i + 1] = bOut.data[i + 2] = lum;
    bOut.data[i + 3] = 255;
    // Bright crystal faces take a polish; dark pits stay matte. Inverting
    // luminance gives that without authoring a second texture.
    const r = 255 - lum;
    rOut.data[i] = rOut.data[i + 1] = rOut.data[i + 2] = 60 + ((r * 0.55) | 0);
    rOut.data[i + 3] = 255;
  }
  bctx.putImageData(bOut, 0, 0);
  rctx.putImageData(rOut, 0, 0);
  return { bump, rough };
}
