/**
 * "Move the light": one printed design, three finishes, one lamp.
 *
 * Until 2026-12-29 this used three.js on a picture that already had light,
 * shadow and shine painted into it, so nothing the lamp did could show and
 * the three finishes looked the same. Now the picture is only colour, the
 * relief is a true height map (both drawn by scripts/make_finish_tile.py), and
 * the shader below does all of the lighting:
 *
 *   embossed  real relief: slopes catch the light and throw shadows
 *   glossy    flat, and it mirrors the window the light comes from
 *   matte     flat, soft and even, no reflection at all
 *
 * No 3D library: one quad and one shader. A single hidden WebGL canvas draws
 * each finish in turn and copies it into that finish's own canvas, so the
 * layout stays ordinary HTML. The still pictures under the canvases came from
 * this same shader; they are what shows without JavaScript or WebGL.
 *
 * Nothing loads until the section is near, nothing draws while nothing moves,
 * and with reduced motion the lamp only moves when the visitor moves it.
 */

type Finish = { relief: number; gloss: number };
const FINISHES: Record<string, Finish> = {
  embossed: { relief: 1, gloss: 0 },
  glossy: { relief: 0, gloss: 1 },
  matte: { relief: 0, gloss: 0 },
};

const COLOUR = "/media/finish-demo/lotus-colour.webp";
const RELIEF = "/media/finish-demo/lotus-relief.webp";
/** Where the lamp rests, in tile widths from the middle. The stills use it too. */
const REST = { x: -0.24, y: 0.24 };
const REACH = 0.62;

const VERTEX = `attribute vec2 a; varying vec2 uv; void main() { uv = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }`;

// SLOPE_RANGE and RELIEF match scripts/make_finish_tile.py.
const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D colourMap, reliefMap;
uniform vec2 lamp;
uniform float relief, gloss;
const float SLOPE_RANGE = 2.0, RELIEF = 0.055, EYE = 2.6, LAMP = 0.40;

// Three grey planes stacked in one picture: slope x, slope y, height.
vec2 slopeAt(vec2 p) {
  p = clamp(p, 0.001, 0.999);
  float y = 1.0 - p.y;
  return (vec2(texture2D(reliefMap, vec2(p.x, y * 0.4)).r, texture2D(reliefMap, vec2(p.x, 0.4 + y * 0.4)).r) * 2.0 - 1.0) * SLOPE_RANGE;
}
float heightAt(vec2 p) {
  p = clamp(p, 0.002, 0.998);
  return texture2D(reliefMap, vec2(p.x * 0.5, 0.8 + (1.0 - p.y) * 0.2)).r * RELIEF * relief;
}
float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

// How much of the lamp a point can see: walk towards it, look for anything
// taller in the way. Nearer obstacles give a harder edge.
float shadow(vec3 at, vec3 toLamp) {
  float reach = (RELIEF * relief - at.z) / toLamp.z;
  if (reach <= 0.0) return 1.0;
  float hidden = 0.0, start = noise(gl_FragCoord.xy);
  for (int i = 0; i < 30; i++) {
    float t = reach * (float(i) + start) / 30.0;
    vec3 p = at + toLamp * t;
    hidden = max(hidden, (heightAt(p.xy + 0.5) - p.z - 0.0009) / (0.004 + t * 0.16));
  }
  return 1.0 - clamp(hidden * 1.8, 0.0, 1.0);
}

void main() {
  vec3 print = pow(texture2D(colourMap, vec2(uv.x, 1.0 - uv.y)).rgb, vec3(2.2));
  vec2 slope = slopeAt(uv) * relief;
  // A fired glaze is never perfectly flat; it bends straight reflections a little.
  vec2 glaze = vec2(sin(uv.y * 17.0 + sin(uv.x * 9.0) * 1.7), sin(uv.x * 14.0 + sin(uv.y * 11.0) * 1.5)) * 0.007 * gloss;
  vec3 n = normalize(vec3(-slope - glaze, 1.0));
  vec3 at = vec3(uv - 0.5, relief > 0.0 ? heightAt(uv) : 0.0);

  // Placed so that a flat, shiny tile shows the reflection under the finger.
  vec3 lampAt = vec3(lamp * (EYE + LAMP) / EYE, LAMP);
  vec3 toLamp = lampAt - at;
  float d2 = dot(toLamp, toLamp);
  vec3 l = toLamp / sqrt(d2);
  vec3 v = normalize(vec3(0.0, 0.0, EYE) - at);
  float facing = max(dot(n, l), 0.0);
  float lit = relief > 0.02 ? shadow(at, toLamp) : 1.0;
  float power = 0.62 / (0.16 + d2);
  vec3 warm = vec3(1.0, 0.94, 0.84), cool = vec3(0.80, 0.90, 1.0);

  // Matte: light spreads evenly, and blacks never go quite black.
  float soft = 1.0 - max(relief, gloss);
  vec3 body = mix(print, print * 0.88 + 0.030, soft);
  // Under a glaze colours look wetter: darker darks, fuller hues.
  body = mix(body, pow(print, vec3(1.18)) * 1.08, gloss);
  vec3 c = body * warm * mix(facing, facing * 0.62 + 0.26, soft) * power * lit * mix(1.0, 1.22, relief);
  c += body * cool * mix(mix(0.13, 0.24, soft), 0.085, relief);

  // Embossed: a satin glint where the raised edges turn to the lamp.
  vec3 h = normalize(l + v);
  c += warm * pow(max(dot(n, h), 0.0), 46.0) * 0.20 * power * lit * relief;

  // Glossy: the window itself, mirrored in the glaze. Four panes and a glow.
  if (gloss > 0.01) {
    vec3 r = reflect(-v, n);
    vec2 q = at.xy + r.xy * (LAMP / r.z) - lampAt.xy;
    q.x += q.y * 0.16;
    vec2 pane = vec2(0.150, 0.200);
    vec2 inPane = 1.0 - smoothstep(pane - 0.007, pane + 0.007, abs(q));
    float bars = smoothstep(0.006, 0.012, abs(q.x)) * smoothstep(0.006, 0.012, abs(q.y - 0.045));
    float mirror = inPane.x * inPane.y * bars;
    float glow = exp(-dot(q, q) * 16.0);
    c += vec3(0.96, 0.98, 1.0) * (mirror * 0.74 + glow * 0.045) * gloss;
    // the rest of the room, faint, brighter towards the ceiling
    c += cool * 0.010 * smoothstep(-0.5, 0.7, uv.y - 0.5) * gloss;
  }

  c = 1.0 - exp(-c * 1.42);
  gl_FragColor = vec4(pow(c, vec3(1.0 / 2.2)), 1.0);
}`;

export function initTileLight(root: HTMLElement): void {
  const tiles = [...root.querySelectorAll<HTMLElement>("[data-finish]")].map((el) => ({
    el,
    canvas: el.querySelector("canvas")!,
    now: { ...FINISHES[el.dataset.finish!] },
    goal: FINISHES[el.dataset.finish!],
  }));
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-finish-pick]")];
  const slider = root.querySelector<HTMLInputElement>("[data-light-slider]");
  if (!tiles.length || !slider) return;

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let wake = () => {}; // set once the lamp is running

  // Phones show one finish at a time. This works with the stills alone too.
  buttons.forEach((b) =>
    b.addEventListener("click", () => {
      const before = tiles.find((t) => t.el.hasAttribute("data-current"));
      const next = tiles.find((t) => t.el.dataset.finish === b.dataset.finishPick)!;
      if (before === next) return;
      // Grow out of the finish just left, so the change itself can be seen.
      if (before && !calm) next.now = { ...before.now };
      tiles.forEach((t) => t.el.toggleAttribute("data-current", t === next));
      buttons.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      wake();
    })
  );

  const near = new IntersectionObserver(
    (seen) => {
      if (!seen.some((e) => e.isIntersecting)) return;
      near.disconnect();
      // Without 3D graphics the stills stay, and the lamp's own controls go:
      // a slider that moves nothing is worse than none.
      light()
        .catch(() => false)
        .then((lit) => root.toggleAttribute("data-no-light", !lit));
    },
    { rootMargin: "300px" }
  );
  near.observe(root);

  async function light(): Promise<boolean> {
    const surface = document.createElement("canvas");
    const gl = surface.getContext("webgl", { alpha: false, antialias: false, depth: false });
    if (!gl) return false;
    const [colour, relief] = await Promise.all([COLOUR, RELIEF].map(load));
    const first = build(gl, colour, relief);
    if (!first) return false;
    let at = first;

    const lamp = { ...REST };
    const aim = { ...REST };
    let running = false;
    let last = 0;
    let slow = 0;
    let sharp = Math.min(Math.max(devicePixelRatio || 1, 1.5), 2);
    let show = 0; // when the opening sweep began; 0 when it is not playing
    let lost = false;

    const draw = () => {
      for (const t of tiles) {
        const size = Math.round(t.canvas.clientWidth * sharp);
        if (!size) continue;
        if (surface.width !== size) surface.width = surface.height = size;
        if (t.canvas.width !== size) t.canvas.width = t.canvas.height = size;
        gl.viewport(0, 0, size, size);
        gl.uniform2f(at.lamp, lamp.x, lamp.y);
        gl.uniform1f(at.relief, t.now.relief);
        gl.uniform1f(at.gloss, t.now.gloss);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        t.canvas.getContext("2d")!.drawImage(surface, 0, 0);
      }
    };

    const frame = (time: number) => {
      if (lost) return;
      const dt = Math.min(time - last, 60);
      // A phone that cannot keep up gets a slightly softer picture instead.
      slow = time - last > 40 ? slow + 1 : 0;
      if (slow > 8 && sharp > 1) {
        sharp = Math.max(1, sharp * 0.75);
        slow = 0;
      }
      last = time;

      if (show) {
        // One pass from left to right and back to rest, then it stops.
        const t = (time - show) / 4600;
        if (t >= 1) {
          show = 0;
          aim.x = REST.x;
          aim.y = REST.y;
        } else {
          const s = t < 0.6 ? t / 0.6 : 1 - (t - 0.6) / 0.4;
          const e = s * s * (3 - 2 * s);
          const from = t < 0.6 ? -0.56 : REST.x;
          aim.x = from + (0.56 - from) * e;
          aim.y = REST.y - Math.sin(e * Math.PI) * 0.16;
        }
        slider!.value = String(Math.round((aim.x / REACH) * 100));
      }

      const k = calm ? 1 : 1 - Math.exp(-dt / 70);
      let moving = show > 0;
      const ease = (from: number, to: number, rate: number) => {
        if (Math.abs(to - from) < 0.002) return to;
        moving = true;
        return from + (to - from) * rate;
      };
      lamp.x = ease(lamp.x, aim.x, k);
      lamp.y = ease(lamp.y, aim.y, k);
      for (const t of tiles) {
        t.now.relief = ease(t.now.relief, t.goal.relief, k * 0.45);
        t.now.gloss = ease(t.now.gloss, t.goal.gloss, k * 0.45);
      }
      draw();
      running = moving;
      if (moving) requestAnimationFrame(frame);
    };
    wake = () => {
      if (running || lost) return;
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    };

    let touched = 0;
    const take = (x: number, y: number, byHand = true) => {
      if (byHand) touched = performance.now();
      show = 0;
      aim.x = Math.max(-REACH, Math.min(REACH, x));
      aim.y = Math.max(-REACH, Math.min(REACH, y));
      wake();
    };

    for (const t of tiles) {
      const follow = (e: PointerEvent) => {
        // A mouse only has to pass over; a finger has to drag, so that the
        // page still scrolls.
        if (e.pointerType !== "mouse" && !t.canvas.hasPointerCapture(e.pointerId)) return;
        const r = t.canvas.getBoundingClientRect();
        take((e.clientX - r.left) / r.width - 0.5, 0.5 - (e.clientY - r.top) / r.height);
        slider!.value = String(Math.round((aim.x / REACH) * 100));
      };
      t.canvas.addEventListener("pointerdown", (e) => {
        t.canvas.setPointerCapture(e.pointerId);
        follow(e);
      });
      t.canvas.addEventListener("pointermove", follow);
    }
    slider!.addEventListener("input", () => take((Number(slider!.value) / 100) * REACH, aim.y));

    followTilt(root, () => show > 0 || performance.now() - touched < 4000, (x, y) => take(x, y, false));
    new ResizeObserver(wake).observe(root);
    // Phones take the graphics away from a page left in the background, and
    // hand them back when it returns. The stills cover the gap.
    surface.addEventListener("webglcontextlost", (e) => {
      e.preventDefault(); // asks for it back
      lost = true;
      root.removeAttribute("data-lit");
    });
    surface.addEventListener("webglcontextrestored", () => {
      const again = build(gl, colour, relief);
      if (!again) return root.toggleAttribute("data-no-light", true);
      at = again;
      lost = running = false;
      draw();
      root.setAttribute("data-lit", "");
    });

    draw();
    root.setAttribute("data-lit", "");

    // Show what the lamp does once, when most of the section can be seen.
    if (!calm) {
      const enter = new IntersectionObserver(
        (seen) => {
          if (!seen.some((e) => e.isIntersecting)) return;
          enter.disconnect();
          if (aim.x !== REST.x || aim.y !== REST.y) return; // already in use
          show = performance.now();
          wake();
        },
        { threshold: 0.6 }
      );
      enter.observe(root.querySelector("[data-finishes]")!);
    }
    return true;
  }
}

/** Tilting a phone moves the light. iPhones ask first, so they get a button. */
function followTilt(root: HTMLElement, busy: () => boolean, take: (x: number, y: number) => void) {
  if (!("DeviceOrientationEvent" in window) || !matchMedia("(pointer: coarse)").matches) return;
  let onScreen = false;
  new IntersectionObserver((seen) => (onScreen = seen[seen.length - 1].isIntersecting)).observe(root);
  const listen = () => {
    let base: { b: number; g: number } | null = null;
    addEventListener("deviceorientation", (e) => {
      if (e.beta === null || e.gamma === null || !onScreen || busy()) return;
      base ??= { b: e.beta, g: e.gamma };
      const x = (e.gamma - base.g) / 40;
      const y = (base.b - e.beta) / 40;
      // Ignore the shake of a hand.
      if (Math.hypot(x, y) < 0.06) return;
      take(REST.x + x, REST.y + y);
    });
  };
  const ask = (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission;
  const button = root.querySelector<HTMLButtonElement>("[data-light-tilt]");
  if (typeof ask !== "function") return listen();
  if (!button) return;
  button.hidden = false;
  button.addEventListener("click", async () => {
    button.hidden = true;
    if ((await ask.call(DeviceOrientationEvent).catch(() => "")) === "granted") listen();
  });
}

async function load(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

function build(gl: WebGLRenderingContext, colour: HTMLImageElement, relief: HTMLImageElement) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("tile light:", gl.getProgramInfoLog(program), gl.getAttachedShaders(program)?.map((s) => gl.getShaderInfoLog(s)).join(""));
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);
  [colour, relief].forEach((img, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  });
  const find = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform1i(find("colourMap"), 0);
  gl.uniform1i(find("reliefMap"), 1);
  return { lamp: find("lamp"), relief: find("relief"), gloss: find("gloss") };
}
