import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryImage } from "../lib/types";

type Props = { images: GalleryImage[]; index: number; caption: (img: GalleryImage) => string; onIndex: (i: number) => void; onClose: () => void };

export default function Lightbox({ images, index, caption, onIndex, onClose }: Props) {
  const img = images[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const go = (d: number) => onIndex((index + d + images.length) % images.length);

  // focus: move into the dialog on open, give it back to the tile on close
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        // keep Tab inside the dialog
        const f = Array.from(document.querySelectorAll<HTMLElement>("[data-lb] button"));
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    [1, -1].forEach((d) => {
      const n = images[(index + d + images.length) % images.length];
      if (n) new Image().src = n.src;
    });
  }, [index, images]);

  if (!img) return null;
  const btn = "absolute z-10 flex h-12 w-12 items-center justify-center rounded-sm bg-black/50 text-white transition-colors hover:bg-black/70";

  return (
    <motion.div
      data-lb
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 pb-14"
      onClick={onClose}
    >
      <button ref={closeRef} aria-label="Close viewer" className={`${btn} right-4 top-4`} onClick={onClose}><X size={22} /></button>
      {images.length > 1 && (
        <>
          <button aria-label="Previous photo" className={`${btn} left-3 top-1/2 -translate-y-1/2`} onClick={(e) => { e.stopPropagation(); go(-1); }}><ChevronLeft size={24} /></button>
          <button aria-label="Next photo" className={`${btn} right-3 top-1/2 -translate-y-1/2`} onClick={(e) => { e.stopPropagation(); go(1); }}><ChevronRight size={24} /></button>
        </>
      )}
      <AnimatePresence mode="wait">
        <motion.img
          key={img.id}
          src={img.src}
          alt={caption(img)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.35}
          onDragEnd={(_, info) => { if (info.offset.x < -80) go(1); else if (info.offset.x > 80) go(-1); }}
          className="max-h-full max-w-full select-none object-contain"
          onClick={(e) => e.stopPropagation()}
          draggable={false}
        />
      </AnimatePresence>
      <p className="absolute bottom-4 px-4 text-center text-sm text-white/80" aria-live="polite">{caption(img)}</p>
    </motion.div>
  );
}
