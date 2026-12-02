import { useEffect, useRef, useState } from "react";
import type { AnyPoster } from "@/lib/poster-templates";
import { AnyPosterView } from "./AnyPosterView";

const DESIGN_WIDTH = 1280;

/** Shows the fixed-width poster scaled down to the available width. */
export function PosterPreview({ data }: { data: AnyPoster }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  const [height, setHeight] = useState(1810);

  useEffect(() => {
    const box = boxRef.current;
    const poster = posterRef.current;
    if (!box || !poster) return;
    const measure = () => {
      setScale(box.clientWidth / DESIGN_WIDTH);
      setHeight(poster.offsetHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    ro.observe(poster);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={boxRef} className="w-full overflow-hidden rounded-lg bg-card shadow-soft" style={{ height: height * scale }}>
      <div style={{ width: DESIGN_WIDTH, transform: `scale(${scale})`, transformOrigin: "top left" }}>
        <AnyPosterView ref={posterRef} data={data} />
      </div>
    </div>
  );
}
