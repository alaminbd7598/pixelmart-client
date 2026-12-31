"use client";

import { useState } from "react";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [current, setCurrent] = useState(0);
  return (
    <div>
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
  );
}
