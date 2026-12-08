import { useCallback, useState } from "react";

export type Toast = { id: number; text: string; kind: "ok" | "error" };

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const notify = useCallback((text: string, kind: Toast["kind"] = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, kind }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);
  return { toasts, notify };
}

export function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[200] flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`pointer-events-auto max-w-md rounded-sm border px-4 py-3 text-sm shadow-xl backdrop-blur ${t.kind === "error" ? "border-destructive/60 bg-card text-destructive" : "border-primary/40 bg-card text-foreground"}`}>
          {t.text}
        </div>
      ))}
    </div>
  );
}
