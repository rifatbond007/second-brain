"use client";

import { useEffect, useRef, useState } from "react";

const TILT = 0.45;
const SECONDS_PER_TURN = 90;
const FLIGHT = "M215 470C250 405 300 345 375 300C435 262 505 225 575 215C655 205 735 230 800 275C880 325 945 385 985 455";

/** Dots spread evenly over a sphere: latitude, longitude, and whether the dot stands out. */
const DOTS = (() => {
  const dots: { phi: number; lambda: number; bright: boolean }[] = [];
  for (let lat = -88, row = 0; lat <= 88; lat += 4, row++) {
    const phi = (lat * Math.PI) / 180;
    const count = Math.max(1, Math.round(90 * Math.cos(phi)));
    for (let i = 0; i < count; i++) {
      const lambda = (2 * Math.PI * (i + (row % 2) / 2)) / count;
      dots.push({ phi, lambda, bright: (row * 31 + i * 17) % 23 === 0 });
    }
  }
  return dots;
})();

function draw(canvas: HTMLCanvasElement, turn: number) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const scale = canvas.width / 1200;
  const style = getComputedStyle(canvas);
  const plain = style.getPropertyValue("--color-muted");
  const bright = style.getPropertyValue("--color-route");
  context.clearRect(0, 0, canvas.width, canvas.height);
  for (const dot of DOTS) {
    const cos = Math.cos(dot.phi);
    const forward = cos * Math.cos(dot.lambda + turn);
    const depth = forward * Math.cos(TILT) - Math.sin(dot.phi) * Math.sin(TILT);
    const y = Math.sin(dot.phi) * Math.cos(TILT) + forward * Math.sin(TILT);
    if (depth < 0.03 || y < -0.02) continue;
    context.globalAlpha = (dot.bright ? 0.35 : 0.15) + 0.4 * depth;
    context.fillStyle = dot.bright ? bright : plain;
    context.beginPath();
    context.arc((600 + 540 * cos * Math.sin(dot.lambda + turn)) * scale, (600 - 540 * y) * scale, (dot.bright ? 5 : 2.2) * scale, 0, 7);
    context.fill();
  }
}

const STOPS = [
  { x: 215, y: 470, label: "Your CV", known: true },
  { x: 375, y: 300, label: "Python", known: true },
  { x: 575, y: 215, label: "PostgreSQL", known: true },
  { x: 800, y: 275, label: "Docker", known: false, beside: true },
  { x: 985, y: 455, label: "Backend job", known: false },
];

/** A flight chart from the CV to a job: solid where skills exist, dashed where they must be learned.
 *  The globe turns only while it is on screen, and stays still if the system asks for less motion. */
export function RouteGlobe() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const surface = canvas.current;
    if (!box.current || !surface) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let turn = 0;
    let last = 0;
    let visible = false;

    const tick = (now: number) => {
      if (last) turn += (Math.min(now - last, 100) / 1000) * ((2 * Math.PI) / SECONDS_PER_TURN);
      last = now;
      draw(surface, turn);
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !still.matches) frame = requestAnimationFrame(tick);
      else draw(surface, turn);
    };
    const resize = new ResizeObserver(() => {
      surface.width = Math.round(surface.clientWidth * Math.min(devicePixelRatio, 2));
      surface.height = surface.width / 2;
      draw(surface, turn);
    });
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (entry.intersectionRatio >= 0.35) setSeen(true);
      update();
    }, { threshold: [0, 0.35] });

    resize.observe(surface);
    watch.observe(box.current);
    still.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      still.removeEventListener("change", update);
    };
  }, []);

  return (
    <div
      ref={box}
      role="img"
      aria-label="Example route: your CV already shows Python and PostgreSQL. Docker is still to learn before the backend job."
      className={`relative mx-auto aspect-[2/1] w-full max-w-6xl overflow-hidden ${seen ? "" : "[&_*]:[animation-play-state:paused]"}`}
    >
      <svg viewBox="0 0 1200 600" aria-hidden="true" className="absolute inset-0 size-full">
        <circle cx="600" cy="600" r="554" className="fill-sheet stroke-line" />
      </svg>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <svg viewBox="0 0 1200 600" aria-hidden="true" className="absolute inset-0 size-full fill-none">
        <mask id="flown" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="600">
          <path d={FLIGHT} pathLength="1" strokeDasharray="1" className="animate-trace stroke-white stroke-[24]" />
        </mask>
        <g mask="url(#flown)" strokeLinecap="round" className="stroke-route stroke-[6]">
          <path d="M215 470C250 405 300 345 375 300C435 262 505 225 575 215" />
          <path d="M575 215C655 205 735 230 800 275C880 325 945 385 985 455" strokeDasharray="3 17" />
        </g>
        {STOPS.map((s, i) => (
          <circle key={s.label} cx={s.x} cy={s.y} r="12" style={{ animationDelay: `${i * 0.55}s` }} className={`origin-center animate-pop stroke-route stroke-[6] [transform-box:fill-box] ${s.known ? "fill-route" : "fill-sheet"}`} />
        ))}
        {seen && (
          <g className="motion-reduce:hidden">
            <path d="M12 2 21 21 12 16.5 3 21Z" transform="rotate(90) scale(2) translate(-12 -12)" className="fill-ink stroke-white stroke-[1.5]" />
            <animateMotion path={FLIGHT} dur="9s" repeatCount="indefinite" rotate="auto" />
          </g>
        )}
      </svg>
      {STOPS.map((s, i) => (
        <span
          key={s.label}
          aria-hidden="true"
          style={{ left: `${s.x / 12}%`, top: `${s.y / 6}%`, animationDelay: `${0.15 + i * 0.55}s` }}
          className={`absolute animate-pop rounded-full border border-route px-2 py-0.5 font-mono text-xs font-medium whitespace-nowrap sm:px-3 sm:py-1 sm:text-sm ${s.beside ? "-translate-x-[118%] -translate-y-1/2 sm:-translate-x-1/2 sm:-translate-y-[170%]" : "-translate-x-1/2 -translate-y-[170%]"} ${s.known ? "bg-route text-white" : "bg-sheet text-route"}`}
        >
          {s.label}
        </span>
      ))}
    </div>
  );
}
