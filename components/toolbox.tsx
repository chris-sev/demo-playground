"use client";

import { useEffect, useRef, useState } from "react";
import s from "./toolbox.module.css";

// What floats out of the light when it opens, placed in % of the stage. Decorative: the
// catalog below is the real navigation.
const TOOLS = [
  { label: "Demos", x: 24, y: 30, r: -7, dot: "#ff6217" },
  { label: "Workshops", x: 36, y: 13, r: 4, dot: "#96ffbb" },
  { label: "Playbooks", x: 51, y: 22, r: -2, dot: "#b866ff" },
  { label: "Talks", x: 65, y: 10, r: -5, dot: "#d4a1ff" },
  { label: "Skills", x: 77, y: 27, r: 6, dot: "#ffd36b" },
];

// Fraction of the clip after which the lid is open enough for the contents to rise.
const REVEAL_AT = 0.6;
// Playback speed: the 4s clip opens in ~2.5s and snaps shut faster.
const OPEN_SPEED = 1.6;
const CLOSE_SPEED = 2.6;

export function Toolbox({ label = "DevRel Toolbox" }: { label?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [hover, setHover] = useState(false);
  const [tapped, setTapped] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const open = hover || tapped;

  // Scrub the clip toward its end while open and back to its start while closed, so the
  // lid follows the pointer in both directions instead of jumping.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const d = v.duration || 0;
      if (d) {
        const target = open ? d : 0;
        if (reduced) v.currentTime = target;
        else {
          const speed = open ? OPEN_SPEED : CLOSE_SPEED;
          const next = v.currentTime + Math.sign(target - v.currentTime) * dt * speed;
          v.currentTime = open ? Math.min(next, d) : Math.max(next, 0);
        }
        setRevealed(v.currentTime / d >= REVEAL_AT);
        if (v.currentTime === target) return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [open]);

  return (
    <div
      className={s.stage}
      data-open={revealed}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
      onPointerUp={(e) => e.pointerType !== "mouse" && setTapped((t) => !t)}
    >
      <h1 className="sr-only">Auth0 {label}</h1>
      <video
        ref={video}
        className={s.art}
        src="/toolbox/open.mp4"
        poster="/toolbox/closed.jpg"
        muted
        playsInline
        preload="auto"
        aria-hidden
      />
      <div aria-hidden>
        {TOOLS.map((tool, i) => (
          <span
            key={tool.label}
            className={s.chip}
            style={
              {
                left: `${tool.x}%`,
                top: `${tool.y}%`,
                "--r": `${tool.r}deg`,
                "--i": i,
                "--dot": tool.dot,
              } as React.CSSProperties
            }
          >
            <i />
            {tool.label}
          </span>
        ))}
      </div>
    </div>
  );
}
