"use client";

import { useState } from "react";

/** On a phone the pictures fill the width and move with a swipe. */
function Swipe({ images, name }: { images: string[]; name: string }) {
  const [seen, setSeen] = useState(0);
  return (
    <div className="relative -mx-4 sm:mx-0 lg:hidden">
      <ul
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] sm:rounded-box"
        tabIndex={0}
        aria-label={`Pictures of ${name}`}
        onScroll={(event) => setSeen(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
      >
        {images.map((image, index) => (
          <li key={`${image}-${index}`} className="aspect-[4/3] w-full shrink-0 snap-center bg-base-300">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={`${name}, image ${index + 1}`} loading={index ? "lazy" : "eager"} className="size-full object-cover" />
          </li>
        ))}
      </ul>
      {images.length > 1 && (
        <span className="absolute bottom-3 right-3 rounded-full bg-neutral/80 px-2.5 py-1 text-xs font-semibold tabular-nums text-neutral-content">
          {seen + 1} / {images.length}
        </span>
      )}
    </div>
  );
}

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [current, setCurrent] = useState(0);
  return (
    <>
      <Swipe images={images} name={name} />
      <div className="max-lg:hidden">
      <div className="panel aspect-[4/3] overflow-hidden bg-base-300">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={images[current]} src={images[current]} alt={`${name}, image ${current + 1}`} className="gallery-image size-full object-cover" />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-3">
          {images.map((image, index) => (
            <li key={`${image}-${index}`}>
              <button
                type="button"
                aria-label={`Show image ${index + 1}`}
                aria-pressed={index === current}
                onClick={() => setCurrent(index)}
                className={`block aspect-[4/3] w-full overflow-hidden rounded-field border-2 ${index === current ? "border-accent" : "border-transparent"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt="" loading="lazy" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      </div>
    </>
  );
}
