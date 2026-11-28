"use client";

import { ChevronLeftIcon, ChevronRightIcon, XMarkIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type GalleryGridProps = {
  images: string[];
};

export default function GalleryGrid({ images }: GalleryGridProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const isViewerOpen = activeIndex !== null;

  useEffect(() => {
    if (!isViewerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((current) =>
          current === null ? current : (current + 1) % images.length,
        );
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((current) =>
          current === null ? current : (current - 1 + images.length) % images.length,
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previouslyFocusedRef.current?.focus();
    };
  }, [isViewerOpen, images.length]);

  const openImage = (index: number) => {
    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setActiveIndex(index);
  };

  const activeImage = activeIndex === null ? null : images[activeIndex];

  return (
    <>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((fileName, index) => (
          <figure
            key={fileName}
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-200 shadow-sm"
          >
            <button
              type="button"
              onClick={() => openImage(index)}
              aria-label={`Open showroom opening photo ${index + 1}`}
              className="absolute inset-0 h-full w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC4226]"
            >
              <Image
                src={`/img/SUNGAM/${fileName}`}
                alt=""
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            </button>
          </figure>
        ))}
      </div>

      {activeIndex !== null && activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Showroom opening photo viewer"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveIndex(null);
          }}
          className="fixed inset-0 z-[60] bg-black/95"
        >
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close image viewer"
            className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-6 sm:top-6"
          >
            <XMarkIcon className="h-6 w-6" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveIndex((current) =>
                current === null ? current : (current - 1 + images.length) % images.length,
              )
            }
            aria-label="Previous image"
            className="absolute left-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-6"
          >
            <ChevronLeftIcon className="h-6 w-6" aria-hidden="true" />
          </button>

          <div className="absolute inset-x-14 bottom-20 top-20 sm:inset-x-20 sm:bottom-24 sm:top-20">
            <Image
              src={`/img/SUNGAM/${activeImage}`}
              alt={`Aswatha TVS Sungam showroom opening, photo ${activeIndex + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              setActiveIndex((current) =>
                current === null ? current : (current + 1) % images.length,
              )
            }
            aria-label="Next image"
            className="absolute right-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-6"
          >
            <ChevronRightIcon className="h-6 w-6" aria-hidden="true" />
          </button>

          <p aria-live="polite" className="absolute inset-x-0 bottom-5 text-center text-sm font-medium text-white">
            {activeIndex + 1} / {images.length}
          </p>
        </div>
      )}
    </>
  );
}
