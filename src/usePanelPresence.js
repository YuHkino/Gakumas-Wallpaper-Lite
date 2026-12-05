import { useLayoutEffect, useState } from "react";

// Keep the panel mounted for the CSS exit animation in index.css.
const exitDuration = 150;

export default function usePanelPresence(open) {
  const [mounted, setMounted] = useState(open);

  useLayoutEffect(() => {
    if (open || !window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches) {
      setMounted(open);
      return;
    }
    if (!mounted) return;
    const timeout = window.setTimeout(() => setMounted(false), exitDuration);
    return () => window.clearTimeout(timeout);
  }, [open, mounted]);

  return {
    present: open || mounted,
    panelProps: open ? undefined : { "data-panel-closing": "", inert: "" },
  };
}
