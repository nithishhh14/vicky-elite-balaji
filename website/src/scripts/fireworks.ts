// Gold fireworks for New Year and the showroom opening. Loaded only on the
// days SeasonHead.astro marks with data-fireworks, and only when the visitor
// allows motion. Each sky plays a short show, then stops drawing completely;
// after that a tap (or the "Light a firework" button) sends up one more.

type Spark = {
  x: number; y: number; vx: number; vy: number;
  age: number; life: number; size: number; color: string;
  drag: number; fall: number; flicker: boolean;
};
type Rocket = { x: number; y: number; fromX: number; fromY: number; toX: number; toY: number; age: number; time: number };

const GOLD = "#f4c868";
const IVORY = "#fff0cd";
const AMBER = "#e59a3c";
const EMBER = "#e2643a";
const LEAF = "#8fd0a8";
const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
const between = (a: number, b: number) => a + Math.random() * (b - a);

class Sky {
  private canvas = document.createElement("canvas");
  private ctx = this.canvas.getContext("2d")!;
  private sparks: Spark[] = [];
  private rockets: Rocket[] = [];
  private width = 0;
  private height = 0;
  private last = 0;
  private running = false;
  visible = false;

  constructor(private host: HTMLElement) {
    this.canvas.className = "sky-canvas";
    this.canvas.setAttribute("aria-hidden", "true");
    host.append(this.canvas);
    this.fit();
    new ResizeObserver(() => this.fit()).observe(host);
  }

  private fit() {
    const { clientWidth, clientHeight } = this.host;
    if (clientWidth === this.width && clientHeight === this.height) return;
    this.width = clientWidth;
    this.height = clientHeight;
    // One canvas pixel per CSS pixel: moving sparks look the same sharper,
    // and a budget phone keeps up.
    this.canvas.width = clientWidth;
    this.canvas.height = clientHeight;
  }

  /** Send one up. Positions are fractions of the section. */
  launch(fx: number, fy: number) {
    const toX = fx * this.width;
    const toY = fy * this.height;
    const fromX = toX + between(-0.06, 0.06) * this.width;
    this.rockets.push({ x: fromX, y: this.height, fromX, fromY: this.height, toX, toY, age: 0, time: between(0.75, 1.05) });
    if (!this.running) {
      this.running = true;
      this.last = performance.now();
      requestAnimationFrame(this.frame);
    }
  }

  private burst(x: number, y: number) {
    const reach = Math.min(this.width, this.height, 760);
    const kind = pick(["peony", "peony", "willow", "ring"]);
    const outer = kind === "willow" ? GOLD : pick([GOLD, GOLD, AMBER, EMBER, LEAF]);
    const count = (kind === "willow" ? 90 : kind === "ring" ? 54 : 110) * (this.width < 700 ? 0.7 : 1);
    for (let i = 0; i < count; i++) {
      // Directions spread over a ball, not a circle: that is what makes a
      // burst look round and deep instead of like a flat wheel.
      const turn = Math.random() * Math.PI * 2;
      const depth = kind === "ring" ? 1 : Math.sqrt(1 - Math.random() ** 2);
      const core = kind === "peony" && i % 4 === 0;
      const speed = reach * (kind === "willow" ? 0.62 : core ? 0.42 : 0.85) * depth * between(0.92, 1.05);
      this.sparks.push({
        x, y,
        vx: Math.cos(turn) * speed,
        vy: Math.sin(turn) * speed,
        age: 0,
        life: kind === "willow" ? between(1.7, 2.6) : between(0.9, 1.6),
        size: core ? 1.3 : between(1.3, 2.1),
        color: core ? IVORY : outer,
        drag: kind === "willow" ? 2.1 : 2.6,
        fall: reach * (kind === "willow" ? 0.2 : 0.12),
        flicker: Math.random() < 0.35,
      });
    }
  }

  private frame = (now: number) => {
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    const { ctx } = this;

    // Older light fades instead of vanishing, which draws the trails.
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 1 - Math.exp(-dt * 8);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";

    this.rockets = this.rockets.filter((r) => {
      r.age += dt;
      const t = Math.min(r.age / r.time, 1);
      const eased = 1 - (1 - t) ** 2;
      const x = r.fromX + (r.toX - r.fromX) * eased;
      const y = r.fromY + (r.toY - r.fromY) * eased;
      this.line(r.x, r.y, x, y, 1.8, IVORY, 0.85 * (1 - t * 0.5));
      r.x = x;
      r.y = y;
      if (t < 1) return true;
      this.burst(x, y);
      return false;
    });

    this.sparks = this.sparks.filter((s) => {
      s.age += dt;
      if (s.age >= s.life) return false;
      const slow = Math.exp(-s.drag * dt);
      s.vx *= slow;
      s.vy = s.vy * slow + s.fall * dt;
      const x = s.x + s.vx * dt;
      const y = s.y + s.vy * dt;
      const left = 1 - s.age / s.life;
      const glow = s.flicker && left < 0.5 ? left * (Math.random() < 0.5 ? 0.3 : 1.6) : left;
      this.line(s.x, s.y, x, y, s.size, s.color, Math.min(glow, 1));
      s.x = x;
      s.y = y;
      return true;
    });

    if (this.rockets.length || this.sparks.length) {
      requestAnimationFrame(this.frame);
      return;
    }
    // Let the last trails go, then draw nothing at all until the next one.
    this.running = false;
    this.canvas.animate([{ opacity: 1 }, { opacity: 0 }], 350).onfinish = () => {
      if (!this.running) ctx.clearRect(0, 0, this.width, this.height);
    };
  };

  private line(x1: number, y1: number, x2: number, y2: number, width: number, color: string, alpha: number) {
    const { ctx } = this;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
}

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

if (!calm && !saving) {
  const narrow = matchMedia("(max-width: 1023px)").matches;
  document.querySelectorAll<HTMLElement>("[data-sky]").forEach((host) => {
    const sky = new Sky(host);
    // Keep the bursts off the words: to the right of them on a wide screen,
    // above them on a phone.
    const somewhere = () => (narrow ? sky.launch(between(0.18, 0.85), between(0.14, 0.4)) : sky.launch(between(0.5, 0.92), between(0.2, 0.5)));
    const shots = Number(host.dataset.sky) || 3;
    let played = false;
    new IntersectionObserver(([entry]) => {
      sky.visible = entry.isIntersecting;
      if (!sky.visible || played) return;
      played = true;
      for (let i = 0; i < shots; i++) setTimeout(() => sky.visible && !document.hidden && somewhere(), 500 + i * between(850, 1150));
    }, { threshold: 0.3 }).observe(host);

    const button = host.querySelector<HTMLButtonElement>("[data-firework]");
    if (button) {
      button.hidden = false;
      button.addEventListener("click", somewhere);
    }
    host.addEventListener("click", (event) => {
      if ((event.target as Element).closest("a, button, input, select, textarea, label")) return;
      const box = host.getBoundingClientRect();
      sky.launch((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
    });
  });
}

export {};
