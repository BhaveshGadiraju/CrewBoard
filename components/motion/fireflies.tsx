"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#ffb300", "#ff5f8d", "#14b8a6", "#ff7a3a", "#7a6cff"];
const PARTY = "crewboard:party";

/** Throws confetti from the middle of the screen, for work that got finished. */
export const throwConfetti = () => window.dispatchEvent(new Event(PARTY));

type Bit = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: string;
  paper: boolean;
};

/**
 * A few fireflies follow the mouse, and confetti falls when work is finished. Purely
 * decorative: it ignores clicks, sleeps when nothing moves, and stays off for touch
 * screens and anyone who prefers less motion.
 */
export function Fireflies() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const pen = canvas?.getContext("2d");
    if (!canvas || !pen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
    let bits: Bit[] = [];
    let request = 0;
    let last = 0;
    let trail = 0;

    const size = () => {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
    };
    const color = () => COLORS[Math.floor(Math.random() * COLORS.length)] ?? "#ffb300";

    function draw(now: number) {
      request = 0;
      if (!canvas || !pen) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      pen.clearRect(0, 0, canvas.width, canvas.height);
      bits = bits.filter((bit) => (bit.life -= dt) > 0 && bit.y < canvas.height + 20);
      for (const bit of bits) {
        bit.vy += (bit.paper ? 900 : -26) * dt;
        bit.vx *= 1 - dt * 1.5;
        bit.x += bit.vx * dt;
        bit.y += bit.vy * dt;
        pen.globalAlpha = Math.min(1, bit.life * (bit.paper ? 2 : 1.1));
        pen.fillStyle = bit.color;
        pen.beginPath();
        if (bit.paper) {
          const flip = Math.abs(Math.sin(bit.life * 9)) * bit.size;
          pen.rect(bit.x, bit.y, bit.size, flip);
        } else pen.arc(bit.x, bit.y, bit.size * Math.min(1, bit.life * 1.6), 0, 7);
        pen.fill();
      }
      if (bits.length) request = requestAnimationFrame(draw);
    }
    function wake() {
      if (request) return;
      last = performance.now();
      request = requestAnimationFrame(draw);
    }
    function onMove(event: PointerEvent) {
      trail += Math.abs(event.movementX) + Math.abs(event.movementY);
      if (trail < 26 || bits.length > 70) return;
      trail = 0;
      bits.push({
        x: event.clientX + (Math.random() - 0.5) * 14,
        y: event.clientY + 10 + Math.random() * 8,
        vx: (Math.random() - 0.5) * 50 + event.movementX * 2,
        vy: (Math.random() - 0.5) * 30,
        life: 0.9,
        size: 2 + Math.random() * 2.5,
        color: color(),
        paper: false,
      });
      wake();
    }
    function onParty() {
      for (let i = 0; i < 130; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const speed = 450 + Math.random() * 650;
        bits.push({
          x: innerWidth / 2,
          y: innerHeight * 0.6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1.8 + Math.random(),
          size: 7 + Math.random() * 6,
          color: color(),
          paper: true,
        });
      }
      wake();
    }
    size();
    addEventListener("resize", size);
    addEventListener(PARTY, onParty);
    if (mouse) addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(request);
      removeEventListener("resize", size);
      removeEventListener(PARTY, onParty);
      removeEventListener("pointermove", onMove);
    };
  }, []);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 size-full"
    />
  );
}
