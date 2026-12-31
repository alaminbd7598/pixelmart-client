"use client";

import { motion, useReducedMotion, useSpring } from "motion/react";
import Link from "next/link";
import { Block, PixelCube } from "@/components/ui/solid";
import { type ArtKind, ArtBox } from "./asset-art";

const rows: { kind: ArtKind; label: string; category: string }[][] = [
  [
    { kind: "template", label: "Websites", category: "website-templates" },
    { kind: "illustration", label: "Illustrations", category: "illustrations" },
    { kind: "kit", label: "UI kits", category: "ui-kits" },
  ],
  [
    { kind: "slides", label: "Slide decks", category: "presentation-templates" },
    { kind: "code", label: "Source code", category: "source-code" },
    { kind: "ebook", label: "E-books", category: "e-books" },
  ],
];

/** The shop shelf: six boxes that open their category. It turns a little towards the pointer. */
export function Shelf() {
  const still = useReducedMotion();
  const rotateX = useSpring(-9, { stiffness: 60, damping: 16 });
  const rotateY = useSpring(-24, { stiffness: 60, damping: 16 });

  return (
    <div
      className="shelf-stage"
      onPointerMove={(event) => {
        if (still || event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        rotateY.set(-24 + ((event.clientX - box.left) / box.width - 0.5) * 16);
        rotateX.set(-9 - ((event.clientY - box.top) / box.height - 0.5) * 9);
      }}
      onPointerLeave={() => {
        rotateX.set(-9);
        rotateY.set(-24);
      }}
    >
      <motion.div className="shelf" style={{ rotateX, rotateY }}>
        {rows.map((row, level) => (
          <div key={level} className="shelf-row">
            <ul className="shelf-items">
              {row.map((item, index) => (
                <li key={item.kind} className="shelf-item" style={{ animationDelay: `${120 + (level * 3 + index) * 80}ms` }}>
                  <Link href={`/explore?category=${item.category}`} className="shelf-link">
                    <span className="shelf-shadow" aria-hidden="true" />
                    <ArtBox kind={item.kind} className="shelf-box" />
                    <span className="shelf-label">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Block className="shelf-board" front="#f1e6cf" side="#c9b78f" top="#fbf4e4" />
          </div>
        ))}
      </motion.div>
      <PixelCube paint="yellow" size="2.6rem" className="float-a absolute -top-2 left-[4%]" />
      <PixelCube paint="orange" size="1.7rem" className="float-b absolute right-[3%] top-[4%]" />
      <PixelCube paint="cream" size="1.2rem" className="float-c absolute -bottom-3 left-[3%]" />
    </div>
  );
}
