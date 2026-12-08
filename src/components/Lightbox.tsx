import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryImage } from "../lib/types";

type Props = { images: GalleryImage[]; index: number; onIndex: (i: number) => void; onClose: () => void };

export default function Lightbox({ images, index, onIndex, onClose }: Props) {
  const img = images[index];
  const go = (d: number) => onIndex((index + d + images.length) % images.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  });

  // preload neighbours for instant next/prev
  useEffect(() => {
    [1, -1].forEach((d) => {
      const n = images[(index + d + images.length) % images.length];
      if (n) new Image().src = n.src;
    });
  }, [index, images]);

  if (!img) return null;
  const btn = "absolute z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/5 text-white/70 backdrop-blur transition hover:bg-white/15 hover:text-white";

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <button aria-label="Close" className={`${btn} right-4 top-4`} onClick={onClose}><X size={22} /></button>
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
          alt={img.tags.length ? `Chef Gurvinder's dish — ${img.tags.join(", ")}` : "Chef Gurvinder's dish"}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.35}
          onDragEnd={(_, info) => {
            if (info.offset.x < -80) go(1);
            else if (info.offset.x > 80) go(-1);
          }}
          className="max-h-full max-w-full cursor-grab select-none object-contain shadow-2xl ring-1 ring-white/10 active:cursor-grabbing"
          onClick={(e) => e.stopPropagation()}
          draggable={false}
        />
      </AnimatePresence>
      <p className="absolute bottom-4 font-mono text-[10px] uppercase tracking-[0.25em] text-white/40">{index + 1} / {images.length}</p>
    </motion.div>
  );
}
