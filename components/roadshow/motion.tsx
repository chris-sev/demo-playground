"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

function still() {
  return (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  );
}

let visited = false;
// Coordinates share the 1200 × 920 camera frame. The second shape keeps a
// pointer on the same link as it follows the insert out of the case.
const caseItems = [
  {
    key: "playbooks",
    title: "Browse event formats",
    rest: "M181 173 L474 141 L558 458 L266 427 Z",
    reach: "M137 98 L437 32 L537 358 L255 430 Z",
  },
  {
    key: "demos",
    title: "Browse demos",
    rest: "M475 123 L805 199 L790 477 L551 460 L500 292 L475 185 Z",
    reach: "M461 58 L805 94 L805 219 L495 307 Z",
  },
  {
    key: "people",
    title: "Find speakers and partners",
    rest: "M757 226 L812 242 L825 166 L898 166 L896 264 L970 288 L923 549 L716 465 L724 420 L743 310 L742 310 L749 260 L752 258 Z",
    reach: "M792 130 L854 151 L878 82 L965 107 L939 193 L1017 222 L922 489 L713 397 Z",
  },
];
// Back to front, with the crop origins used by design-lab/pack-case.sh.
const inserts = [
  { index: 1, x: 460, y: 60 },
  { index: 0, x: 156, y: 32 },
  { index: 2, x: 660, y: 100 },
];

// Draw only while moving. One strip plays in either direction, including mid-toggle.
function bindCase(canvas: HTMLCanvasElement, setOpen: (open: boolean) => void) {
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let position = 0,
    lifts = caseItems.map(() => 0),
    target = -1;
  let open = false,
    disposed = false,
    frame = 0,
    previous = 0;
  let lid: HTMLImageElement | undefined, items: HTMLImageElement | undefined;
  let intro = !visited && !still() && !!ctx;
  const deadline = setTimeout(showOpen, intro ? 450 : 0);

  function paint(strip: HTMLImageElement, index: number, columns: number) {
    const w = strip.naturalWidth / columns;
    const h = (w * 840) / 880;
    ctx!.clearRect(0, 0, canvas.width, canvas.height);
    ctx!.drawImage(strip, (index % columns) * w, Math.floor(index / columns) * h, w, h, 150, 40, 880, 840);
    canvas.hidden = false;
  }
  function paintInserts(strip: HTMLImageElement) {
    ctx!.clearRect(0, 0, 1200, 920);
    ctx!.drawImage(strip, 0, 0, 1200, 920, 0, 0, 1200, 920);
    inserts.forEach(({ index, x, y }, layer) => {
      const cell = layer * 12 + Math.round(lifts[index] * 11);
      ctx!.drawImage(strip, (cell % 6) * 400, 920 + Math.floor(cell / 6) * 450, 400, 450, x, y, 400, 450);
    });
    canvas.hidden = false;
  }
  function tick(now: number) {
    frame = 0;
    const dt = previous ? now - previous : 16;
    previous = now;
    const end = open ? 1 : 0;
    if (position !== end) {
      const step = dt / (open ? 330 : 260);
      position = open ? Math.min(1, position + step) : Math.max(0, position - step);
      if (position !== end) paint(lid!, Math.min(15, Math.floor(position * 16)), 4);
      else canvas.hidden = true;
    }
    if (position === 1 && items) {
      // A previous item can settle while its neighbor is already rising.
      lifts = lifts.map((amount, i) =>
        i === target ? Math.min(1, amount + dt / 160) : Math.max(0, amount - dt / 170),
      );
      if (lifts.some((amount) => amount > 0)) paintInserts(items);
      else canvas.hidden = true;
    }
    if (position !== end || lifts.some((amount) => amount > 0 && amount < 1))
      frame = requestAnimationFrame(tick);
    else previous = 0;
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function move(next: boolean, animate: boolean) {
    visited = true;
    intro = false;
    clearTimeout(deadline);
    open = next;
    setOpen(next);
    target = -1;
    lifts.fill(0);
    if (animate && lid && !still()) wake();
    else {
      position = next ? 1 : 0;
      canvas.hidden = true;
    }
  }
  function showOpen() {
    move(true, false);
  }
  function stop() {
    if (reduced.matches) move(intro || open, false);
  }
  reduced.addEventListener("change", stop);
  if (ctx && !still()) {
    const strip = new window.Image();
    strip.src = matchMedia("(max-width:700px)").matches
      ? "/roadshow/case-motion-small.webp"
      : "/roadshow/case-motion.webp";
    strip
      .decode()
      .then(() => {
        if (disposed) return;
        lid = strip;
        if (intro) move(true, true);
      })
      .catch(() => {
        if (!disposed && intro) showOpen();
      });
    const sprites = new window.Image();
    sprites.src = "/roadshow/case-inserts.webp";
    sprites
      .decode()
      .then(() => {
        if (disposed) return;
        items = sprites;
        if (target !== -1) wake();
      })
      .catch(() => {}); // The static image and all three links still work.
  }
  return {
    toggle() {
      move(!open, true);
    },
    highlight(index: number) {
      if (!open || still()) return;
      target = index;
      if (items) wake();
    },
    dispose() {
      disposed = true;
      clearTimeout(deadline);
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", stop);
    },
  };
}

export function Case() {
  const [open, setOpen] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const animation = useRef<ReturnType<typeof bindCase> | null>(null);
  useEffect(() => {
    const player = bindCase(canvas.current!, setOpen);
    animation.current = player;
    return () => player.dispose();
  }, []);
  return (
    <div className="case-kit">
      <button
        className="scene"
        aria-label="Toggle case"
        aria-pressed={open}
        onClick={() => animation.current?.toggle()}
      >
        <canvas ref={canvas} width="1200" height="920" aria-hidden="true" hidden />
        <Image
          unoptimized
          loading="eager"
          fetchPriority="high"
          width={1200}
          height={920}
          src={open ? "/roadshow/open.webp" : "/roadshow/closed.webp"}
          alt=""
        />
      </button>
      {open && (
        <svg className="kit-links" viewBox="0 0 1200 920" aria-label="Inside the toolbox">
          {caseItems.map(({ key, title, rest, reach }, index) => (
            <Link
              key={key}
              href={"/" + key}
              data-lift={key}
              aria-label={title}
              onPointerEnter={(e) => {
                if (e.pointerType !== "touch") animation.current?.highlight(index);
              }}
              onPointerDown={(e) => {
                if (e.pointerType === "touch") animation.current?.highlight(index);
              }}
              onPointerLeave={() => animation.current?.highlight(-1)}
              onPointerCancel={() => animation.current?.highlight(-1)}
              onFocus={(e) => {
                if (e.target.matches(":focus-visible")) animation.current?.highlight(index);
              }}
              onBlur={() => animation.current?.highlight(-1)}
            >
              <path d={rest} />
              <path className="reach" d={reach} />
            </Link>
          ))}
        </svg>
      )}
    </div>
  );
}

type Model = {
  draw(ctx: CanvasRenderingContext2D, t: number, x: number, y: number, blink?: number): void;
  dispose(): void;
};
let studio: Promise<{ load(path: string): Promise<Model> }> | undefined;
// Keep the renderer out of the page bundle. All models share one offscreen context.
async function liveModel(path: string) {
  studio ??= import("./renderer").then((m) => m.studio());
  return (await studio).load(path);
}
async function sprite(path: string): Promise<Model> {
  const atlas = new window.Image();
  atlas.src = path + "-motion.webp";
  await atlas.decode();
  return {
    draw(ctx, t, _x, _y, blink = 0) {
      const lid = Math.round(blink * 4);
      const f = lid ? 15 + lid : Math.round(t * 15);
      ctx.drawImage(atlas, (f % 4) * 480, Math.floor(f / 4) * 368, 480, 368, 21.6, 16.56, 436.8, 334.88);
    },
    dispose() {
      atlas.removeAttribute("src");
    },
  };
}
function bindProp(canvas: HTMLCanvasElement, path: string) {
  const tile = canvas.closest<HTMLElement>("[data-prop]")!;
  const ctx = canvas.getContext("2d")!;
  const portrait = tile.dataset.prop === "jessicai";
  // Downsample the small portrait in two steps to keep facial details smooth on hover.
  if (portrait && window.devicePixelRatio < 2) {
    canvas.width = 240;
    canvas.height = 184;
    ctx.scale(0.5, 0.5);
    ctx.imageSmoothingQuality = "high";
  }
  const fine = matchMedia("(hover:hover) and (pointer:fine)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let model: Model | undefined,
    disposed = false,
    visible = false,
    loading = false,
    hover = false,
    focus = false;
  let t = 0,
    x = 0,
    y = 0,
    px = 0,
    py = 0,
    frame = 0,
    previous = 0,
    preview = -Infinity;
  let eviction: ReturnType<typeof setTimeout> | undefined;
  let blinkTimer: ReturnType<typeof setTimeout> | undefined;
  let blinkStart = -Infinity;
  let smilePending = portrait;

  function scheduleBlink() {
    clearTimeout(blinkTimer);
    blinkTimer = setTimeout(
      () => {
        blinkStart = performance.now();
        void request();
        scheduleBlink();
      },
      2700 + Math.random() * 3600,
    );
  }
  function release() {
    clearTimeout(blinkTimer);
    blinkStart = -Infinity;
    model?.dispose();
    model = undefined;
    canvas.hidden = true;
    t = x = y = 0;
  }
  function tick(now: number) {
    frame = 0;
    if (!model || !visible || disposed || still()) return;
    const dt = previous ? Math.min(66, now - previous) : 16;
    previous = now;
    const elapsed = Math.max(0, now - preview);
    const duration = portrait ? 1700 : 960;
    const playing = elapsed < duration && !hover && !focus;
    const target = hover
      ? 0.68 + px * 0.31
      : focus
        ? 1
        : playing
          ? Math.sin((Math.PI * elapsed) / duration)
          : 0;
    // Lids close quickly, pause, then open more slowly.
    const ms = now - blinkStart;
    const blink = Math.max(0, Math.min(1, ms / 78, (222 - ms) / 122));
    const dx = hover ? px : 0,
      dy = hover ? py : 0;
    const blend = 1 - Math.exp(-dt / 84);
    x += (dx - x) * blend;
    y += (dy - y) * blend;
    t += (target - t) * blend;
    ctx.clearRect(0, 0, 480, 368);
    model.draw(ctx, t, x, y, blink);
    canvas.hidden = false;
    if (ms < 222 || playing || Math.abs(target - t) + Math.abs(dx - x) + Math.abs(dy - y) > 0.002)
      frame = requestAnimationFrame(tick);
    else {
      previous = 0;
      if (!portrait && !hover && !focus) eviction = setTimeout(release, fine.matches ? 8000 : 300);
    }
  }
  async function request() {
    if (disposed || still() || !visible || document.hidden) return;
    clearTimeout(eviction);
    if (!model && !loading) {
      loading = true;
      try {
        const result = await (fine.matches ? liveModel(path).catch(() => sprite(path)) : sprite(path));
        if (disposed || !visible || still() || document.hidden) {
          result.dispose();
          return;
        }
        model = result;
        if (portrait && !smilePending) scheduleBlink();
        if (!portrait && !fine.matches) preview = performance.now();
      } catch {
        return;
      } finally {
        loading = false;
      }
    }
    if (model && smilePending) {
      smilePending = false;
      preview = performance.now();
      scheduleBlink();
    }
    if (model && !frame) frame = requestAnimationFrame(tick);
  }
  const events = new AbortController();
  const options = { signal: events.signal };
  function pointer(e: PointerEvent) {
    if (e.pointerType === "touch") return;
    const r = tile.getBoundingClientRect();
    hover = true;
    px = Math.max(-1, Math.min(1, ((e.clientX - r.left) * 2) / r.width - 1));
    py = Math.max(-1, Math.min(1, ((e.clientY - r.top) * 2) / r.height - 1));
    void request();
  }
  tile.addEventListener("pointerenter", pointer, options);
  tile.addEventListener("pointermove", pointer, options);
  tile.addEventListener(
    "pointerleave",
    () => {
      hover = false;
      if (model) void request();
    },
    options,
  );
  tile.addEventListener(
    "focus",
    () => {
      focus = tile.matches(":focus-visible");
      if (focus) void request();
    },
    options,
  );
  tile.addEventListener(
    "blur",
    () => {
      focus = false;
      if (model) void request();
    },
    options,
  );
  function resume() {
    if (!visible || document.hidden || still()) release();
    else if (portrait || hover || focus || (!fine.matches && preview === -Infinity)) void request();
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.intersectionRatio >= 0.2;
      resume();
    },
    { threshold: 0.2 },
  );
  observer.observe(tile);
  reduced.addEventListener("change", resume, options);
  if (portrait) document.addEventListener("visibilitychange", resume, options);
  return {
    smile() {
      if (!portrait || still()) return;
      smilePending = true;
      void request();
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      events.abort();
      clearTimeout(eviction);
      cancelAnimationFrame(frame);
      release();
    },
  };
}
export function Prop({ name, reply }: { name: string; reply?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controller = useRef<ReturnType<typeof bindProp> | null>(null);
  const path = "/roadshow/" + name;
  useEffect(() => {
    const prop = bindProp(canvas.current!, path);
    controller.current = prop;
    return () => prop.dispose();
  }, [path]);
  useEffect(() => {
    if (reply) controller.current?.smile();
  }, [reply]);
  return (
    <span className="prop" aria-hidden="true">
      <Image src={path + ".webp"} unoptimized alt="" width={480} height={368} />
      <canvas ref={canvas} width="480" height="368" hidden />
    </span>
  );
}
export function ObjectView({ name }: { name: string }) {
  return (
    <div className="library-object" data-prop={name}>
      <Prop name={name} />
    </div>
  );
}
