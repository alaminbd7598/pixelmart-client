"use client";

import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";

/** Rises into place while it scrolls into view. The movement itself is in globals.css. */
export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`reveal ${className}`}>{children}</div>;
}

const spring = { stiffness: 220, damping: 22 };

/** Turns a card towards the pointer, like a box picked up from a shelf. Touch screens skip it. */
export function HoverCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const still = useReducedMotion();
  const rotateX = useSpring(0, spring);
  const rotateY = useSpring(0, spring);
  const lift = useSpring(0, spring);
  // At rest there is no transform at all, so text and edges stay exactly on the pixel grid.
  const transform = useTransform([rotateX, rotateY, lift], ([x, y, up]: number[]) =>
    x || y || up ? `perspective(900px) translateY(${up}px) rotateX(${x}deg) rotateY(${y}deg)` : "none",
  );
  return (
    <motion.div
      className={`tilt ${className}`}
      style={{ transform }}
      onPointerMove={(event) => {
        if (still || event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        rotateY.set(((event.clientX - box.left) / box.width - 0.5) * 9);
        rotateX.set((0.5 - (event.clientY - box.top) / box.height) * 7);
        lift.set(-6);
      }}
      onPointerLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
        lift.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}
