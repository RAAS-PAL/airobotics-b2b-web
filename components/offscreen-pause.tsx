"use client";

import { useEffect, useRef } from "react";

/** Marks its parent `data-offscreen` while the parent is out of view, so the
 *  looping decoration inside (scan beam, point cloud, underglows) stops
 *  instead of running for nobody. The CSS that pauses them is in globals.css.
 *  Renders nothing visible. */
export function OffscreenPause() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) delete host.dataset.offscreen;
      else host.dataset.offscreen = "";
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return <span ref={ref} hidden />;
}
